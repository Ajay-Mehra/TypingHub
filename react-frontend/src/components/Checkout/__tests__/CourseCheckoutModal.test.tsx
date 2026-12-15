/// <reference types="jest" />
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CourseCheckoutModal } from '../CourseCheckoutModal';

const mockPurchase = jest.fn();
const mockOpen = jest.fn();
const mockOrder = jest.fn();
const success = jest.fn();
const close = jest.fn();
const gtag = jest.fn();
const course = { id: 'mp-hc', priceNumeric: 99, title: 'Court practice' };

jest.mock('../../../contexts/AuthContext', () => ({ useAuth: () => ({ user: { name: 'private-user' } }) }));
jest.mock('../../../contexts/CourseContext', () => ({
  useCourse: () => ({
    purchaseCourse: mockPurchase, getCourseAccess: () => ({ status: 'none' }),
    purchasesLoaded: true, isCoursePurchased: () => false, refreshPurchases: jest.fn(),
  }),
}));
jest.mock('../../../services/paymentService', () => ({
  __esModule: true, default: {
    loadRazorpaySDK: async () => {}, createCourseOrder: (...args: any[]) => mockOrder(...args),
    openCheckout: (...args: any[]) => mockOpen(...args),
  },
}));
jest.mock('../../../services/courseService', () => ({
  courseService: {
    getActiveCoupons: async () => [],
    validateCoupon: async () => ({ success: true, code: 'XMAS15', discountAmount: 15, finalPrice: 84 }),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  (window as any).gtag = gtag;
  mockOrder.mockResolvedValue({ amountInPaise: 8400 });
  mockOpen.mockResolvedValue({ razorpay_payment_id: 'test-transaction', razorpay_signature: 'private-signature' });
  mockPurchase.mockResolvedValue({ ok: true });
});
afterEach(() => {
  delete (window as any).gtag;
  jest.restoreAllMocks();
});

const events = (name: string) => gtag.mock.calls.filter(call => call[1] === name).map(call => call[2]);
const pay = () => fireEvent.click(screen.getByRole('button', { name: /Place Order/ }));
const modal = (reportOffer?: object) => (
  <React.StrictMode>
    <MemoryRouter initialEntries={[{ pathname: '/courses/mp-hc', state: { reportOffer } }]}>
      <CourseCheckoutModal course={course} isOpen onClose={close} onSuccess={success} />
    </MemoryRouter>
  </React.StrictMode>
);

test('credited report link, validated coupon and verified charge use separate fields', async () => {
  render(modal({ courseId: course.id, promotionId: 'XMAS15', shownAt: Date.now() }));
  expect(events('begin_checkout')).toHaveLength(1);
  expect(events('begin_checkout')[0].items[0]).toMatchObject({ promotion_id: 'XMAS15', price: 99 });
  expect(events('begin_checkout')[0].coupon).toBeUndefined();
  fireEvent.change(screen.getByPlaceholderText(/Enter code/), { target: { value: 'xmas15' } });
  fireEvent.click(screen.getByText('Apply'));
  await screen.findByText(/XMAS15 Applied/);
  pay();
  await waitFor(() => expect(success).toHaveBeenCalledTimes(1));
  expect(mockOrder).toHaveBeenCalledWith(course.id, 'XMAS15');
  expect(events('payment_started')).toHaveLength(1);
  expect(events('purchase')).toHaveLength(1);
  expect(events('purchase')[0]).toMatchObject({
    value: 84, transaction_id: 'test-transaction', coupon: 'XMAS15',
    items: [expect.objectContaining({ item_id: course.id, price: 84, promotion_id: 'XMAS15', coupon: 'XMAS15' })],
  });
  expect(JSON.stringify(gtag.mock.calls)).not.toContain('private-');
});

test('clicking an offer without applying it does not count as redeeming it', async () => {
  mockOrder.mockResolvedValueOnce({ amountInPaise: 9900 });
  render(modal({ courseId: course.id, promotionId: 'XMAS15', shownAt: Date.now() }));
  pay();
  await waitFor(() => expect(success).toHaveBeenCalledTimes(1));
  const [paid] = events('purchase');
  expect(paid.value).toBe(99);
  expect(paid.items[0].promotion_id).toBe('XMAS15');
  expect(paid.coupon).toBeUndefined();
  expect(paid.items[0].coupon).toBeUndefined();
});

test('a free order bypasses the gateway and paid revenue events', async () => {
  mockOrder.mockResolvedValueOnce({ free: true });
  render(modal());
  pay();
  await waitFor(() => expect(success).toHaveBeenCalledTimes(1));
  expect(mockOpen).not.toHaveBeenCalled();
  expect(events('payment_started')).toHaveLength(0);
  expect(events('purchase')).toHaveLength(0);
});

test.each([undefined, { courseId: 'other', promotionId: 'XMAS15', shownAt: Date.now() },
  { courseId: course.id, promotionId: 'XMAS15', shownAt: Date.now() - 3600000 }])(
  'direct, different course and stale visits get no promotion credit (%#)', async state => {
    render(modal(state));
    fireEvent.click(screen.getByLabelText('Close modal'));
    await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
    expect(events('begin_checkout')[0].items[0].promotion_id).toBeUndefined();
    expect(events('checkout_closed')).toHaveLength(1);
    expect(events('payment_cancelled')).toHaveLength(0);
  });

test.each([['Payment cancelled', 'payment_cancelled'], ['private-error', 'checkout_error']])(
  'distinguishes %s without sending provider text', async (message, event) => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockOpen.mockRejectedValueOnce(new Error(message));
    render(modal());
    pay();
    await waitFor(() => expect(events(event)).toHaveLength(1));
    expect(mockPurchase).not.toHaveBeenCalled();
    expect(events('purchase')).toHaveLength(0);
    expect(JSON.stringify(gtag.mock.calls)).not.toContain(message);
  });

test('pending confirmation closes without recording a payment or manual dismissal', async () => {
  mockPurchase.mockResolvedValueOnce({ ok: false, pending: true });
  render(modal());
  pay();
  await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
  expect(events('verification_pending')).toHaveLength(1);
  expect(events('checkout_closed')).toHaveLength(0);
  expect(events('purchase')).toHaveLength(0);
});

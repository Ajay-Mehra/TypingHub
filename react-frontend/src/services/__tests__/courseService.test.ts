export {};

jest.mock('../../utils/api', () => ({ api: { get: jest.fn(), put: jest.fn(), post: jest.fn(), delete: jest.fn() } }));
jest.mock('../../utils/authToken', () => ({ getAccessToken: () => null }));
let service: typeof import('../courseService').courseService;
let api: { get: jest.Mock; put: jest.Mock; post: jest.Mock; delete: jest.Mock };
const oldCourse = { courseId: 'ssc-cgl', discountedPrice: 79 };
const newCourse = { ...oldCourse, discountedPrice: 99 };
beforeEach(() => {
  jest.resetModules();
  document.body.innerHTML = '';
  service = require('../courseService').courseService;
  api = require('../../utils/api').api;
});
afterEach(() => { document.body.innerHTML = ''; });
const bootstrap = (extra = {}) => {
  const block = document.createElement('script');
  block.id = 'th-course-bootstrap'; block.type = 'application/json';
  block.textContent = JSON.stringify({ generatedAt: Date.now(), courses: [oldCourse], coupons: [], ...extra });
  document.body.append(block);
};

test('header and cards share an in-flight anonymous request, without timestamp cache busting', async () => {
  let finish!: (rows: unknown[]) => void;
  api.get.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  const header = service.getAllCourses(), cards = service.getAllCourses();
  expect(api.get).toHaveBeenCalledTimes(1);
  expect(api.get).toHaveBeenCalledWith('/api/courses');
  finish([oldCourse]);
  expect(await header).toEqual(await cards);
});

test('a failed request can retry instead of poisoning the shared catalogue', async () => {
  api.get.mockRejectedValueOnce(new Error('Unavailable')).mockResolvedValueOnce([newCourse]);
  await expect(service.getAllCourses()).rejects.toThrow('Unavailable');
  await expect(service.getAllCourses()).resolves.toEqual([newCourse]);
});

test('a successful admin edit invalidates cached and bootstrapped public pricing', async () => {
  bootstrap();
  expect(await service.getAllCourses()).toEqual([oldCourse]);
  expect(api.get).not.toHaveBeenCalled();
  api.put.mockResolvedValue(newCourse); api.get.mockResolvedValue([newCourse]);
  await service.updateCourse('course-id', newCourse);
  expect(await service.getAllCourses()).toEqual([newCourse]);
  expect(api.get).toHaveBeenCalledTimes(1);
});

test('a request started before an admin edit cannot refill the current price cache', async () => {
  let finish!: (rows: unknown[]) => void;
  api.get.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; })).mockResolvedValueOnce([newCourse]);
  const oldRequest = service.getAllCourses();
  api.put.mockResolvedValue(newCourse);
  await service.updateCourse('course-id', newCourse);
  finish([oldCourse]); await oldRequest;
  expect(await service.getAllCourses()).toEqual([newCourse]);
});

test('a cached Christmas offer is replaced at midnight IST even with fresh HTML', async () => {
  const validTo = '2026-12-25T18:29:59.999Z';
  const now = jest.spyOn(Date, 'now').mockReturnValue(Date.parse(validTo));
  try {
    const coupon = { code: 'XMAS15', appliesTo: ['all'], validTo };
    bootstrap({ coupons: [coupon] });
    expect(await service.getActiveCoupons('ssc-cgl')).toEqual([coupon]);
    now.mockReturnValue(Date.parse(validTo) + 1);
    const next = { code: 'NEXT', validTo: '2026-12-31T18:29:59.999Z' };
    api.get.mockResolvedValueOnce([next]);
    expect(await service.getActiveCoupons('ssc-cgl')).toEqual([next]);
    expect(api.get).toHaveBeenCalledWith('/api/courses/coupons/active?courseId=ssc-cgl');
  } finally {
    now.mockRestore();
  }
});

test('expired and differently scoped offers never come from the HTML bootstrap', async () => {
  const live = { code: 'LIVE', validTo: new Date(Date.now() + 60000).toISOString(), appliesTo: ['ssc-cgl'] };
  bootstrap({ coupons: [live, { ...live, code: 'OLD', validTo: '2000-01-01' }] });
  expect(await service.getActiveCoupons('ssc-cgl')).toEqual([live]);
  expect(await service.getActiveCoupons('rrb-ntpc')).toEqual([]);
  api.post.mockResolvedValue({ code: 'NEW' }); api.get.mockResolvedValue([{ code: 'NEW' }]);
  await service.createCoupon({ code: 'NEW' });
  expect(await service.getActiveCoupons()).toEqual([{ code: 'NEW' }]);
});

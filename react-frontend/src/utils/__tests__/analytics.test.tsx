import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RouteAnalyticsTracker from '../../components/common/RouteAnalyticsTracker';
import { analyticsAllowed, GA_MEASUREMENT_ID, trackEvent } from '../analytics';

describe('GA4 analytics gating', () => {
  const analyticsWindow = window as unknown as Record<string, unknown>;
  const optOutKey = `ga-disable-${GA_MEASUREMENT_ID}`;
  const originalPath = window.location.pathname;

  beforeEach(() => {
    analyticsWindow.gtag = jest.fn();
    delete analyticsWindow[optOutKey];
    localStorage.removeItem('admin_accessToken');
    Object.defineProperty(window.navigator, 'webdriver', { configurable: true, value: false });
    window.history.replaceState(null, '', '/typing-test');
  });

  afterEach(() => {
    cleanup();
    delete analyticsWindow.gtag;
    delete analyticsWindow[optOutKey];
    localStorage.removeItem('admin_accessToken');
    window.history.replaceState(null, '', originalPath);
  });

  test('blocks events on admin routes, admin sessions, webdriver, and opt-out', () => {
    expect(analyticsAllowed()).toBe(true);
    trackEvent('test_start', { test_name: 'Public Test' });
    expect(analyticsWindow.gtag).toHaveBeenCalledTimes(1);

    window.history.replaceState(null, '', '/admin/dashboard');
    expect(analyticsAllowed()).toBe(false);
    trackEvent('test_start', { test_name: 'Admin View' });

    window.history.replaceState(null, '', '/typing-test');
    localStorage.setItem('admin_accessToken', 'admin-jwt');
    expect(analyticsAllowed()).toBe(false);
    trackEvent('test_start', { test_name: 'Admin Public' });

    localStorage.removeItem('admin_accessToken');
    Object.defineProperty(window.navigator, 'webdriver', { configurable: true, value: true });
    expect(analyticsAllowed()).toBe(false);
    trackEvent('test_start', { test_name: 'WebDriver' });

    Object.defineProperty(window.navigator, 'webdriver', { configurable: true, value: false });
    analyticsWindow[optOutKey] = true;
    expect(analyticsAllowed()).toBe(false);
    trackEvent('test_start', { test_name: 'Opted Out' });

    expect(analyticsWindow.gtag).toHaveBeenCalledTimes(1);
  });

  test('RouteAnalyticsTracker suppresses page_view for admin routes and admin sessions', () => {
    render(
      <MemoryRouter initialEntries={['/typing-test']}>
        <RouteAnalyticsTracker />
      </MemoryRouter>,
    );
    expect(analyticsWindow.gtag).toHaveBeenCalledWith('event', 'page_view', expect.objectContaining({
      send_to: GA_MEASUREMENT_ID,
    }));

    (analyticsWindow.gtag as jest.Mock).mockClear();
    localStorage.setItem('admin_accessToken', 'admin-jwt');
    render(
      <MemoryRouter initialEntries={['/typing-test']}>
        <RouteAnalyticsTracker />
      </MemoryRouter>,
    );
    expect(analyticsWindow.gtag).not.toHaveBeenCalled();

    localStorage.removeItem('admin_accessToken');
    window.history.replaceState(null, '', '/admin/department/passage-management');
    render(
      <MemoryRouter initialEntries={['/admin/department/passage-management']}>
        <RouteAnalyticsTracker />
      </MemoryRouter>,
    );
    expect(analyticsWindow.gtag).not.toHaveBeenCalled();
  });
});

import React from 'react';
import { render, cleanup } from '@testing-library/react';
import AdSlot, { createAdSlotBox, observeAndMountAdUnit } from '../AdSlot';

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

describe('AdSlot viewability and environment gating', () => {
  const originalLocation = window.location;
  const originalIntersectionObserver = window.IntersectionObserver;
  const originalInnerWidth = window.innerWidth;
  let observerCallback: ObserverCallback | null = null;
  let observeMock: jest.Mock;
  let disconnectMock: jest.Mock;

  const setEnv = (opts: { hostname?: string; pathname?: string; webdriver?: boolean; allowed?: boolean; width?: number }) => {
    delete (window as unknown as { location?: unknown }).location;
    (window as unknown as { location: unknown }).location = {
      hostname: opts.hostname ?? 'typinghub.in',
      pathname: opts.pathname ?? '/ssc-cgl-test',
    };
    Object.defineProperty(window.navigator, 'webdriver', {
      configurable: true,
      value: opts.webdriver ?? false,
    });
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: opts.width ?? 1280,
    });
    (window as unknown as { thAdsAllowed?: (p: string) => boolean }).thAdsAllowed = () => opts.allowed ?? true;
    (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle = [];
  };

  beforeEach(() => {
    observerCallback = null;
    observeMock = jest.fn();
    disconnectMock = jest.fn();
    window.IntersectionObserver = jest.fn((cb: ObserverCallback) => {
      observerCallback = cb;
      return {
        observe: observeMock,
        disconnect: disconnectMock,
        unobserve: jest.fn(),
        takeRecords: () => [],
        root: null,
        rootMargin: '150px 0px',
        thresholds: [0],
      } as unknown as IntersectionObserver;
    }) as unknown as typeof IntersectionObserver;
    setEnv({});
  });

  afterEach(() => {
    cleanup();
    localStorage.removeItem('admin_accessToken');
    delete (window as unknown as { location?: unknown }).location;
    (window as unknown as { location: Location }).location = originalLocation;
    window.IntersectionObserver = originalIntersectionObserver;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalInnerWidth });
    delete (window as unknown as { thAdsAllowed?: unknown }).thAdsAllowed;
    delete (window as unknown as { adsbygoogle?: unknown }).adsbygoogle;
  });

  test('top-banner and below-test mount immediately on desktop', () => {
    const { container } = render(<><AdSlot kind="top-banner" /><AdSlot kind="below-test" /></>);
    expect(container.querySelectorAll('ins.adsbygoogle').length).toBe(2);
    expect(observeMock).not.toHaveBeenCalled();
    expect(((window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle || []).length).toBe(2);
  });

  test('deferred kinds wait for IntersectionObserver before mounting <ins>', () => {
    const { container, unmount } = render(<AdSlot kind="multiplex" />);
    const host = container.firstElementChild as HTMLElement;
    expect(host.classList.contains('th-ad-slot--pending')).toBe(true);
    expect(container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(observeMock).toHaveBeenCalledTimes(1);

    // Non-intersecting callback leaves unit unmounted
    observerCallback?.([{ isIntersecting: false }]);
    expect(container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(host.classList.contains('th-ad-slot--pending')).toBe(true);

    // Intersecting mounts the unit and clears pending class
    observerCallback?.([{ isIntersecting: true }]);
    expect(disconnectMock).toHaveBeenCalledTimes(1);
    expect(host.classList.contains('th-ad-slot--pending')).toBe(false);
    expect(container.querySelectorAll('ins.adsbygoogle').length).toBe(1);
    expect(((window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle || []).length).toBe(1);

    unmount();
  });

  test('localhost, 127.0.0.1, webdriver, and ad-free routes never mount ads or observe', () => {
    setEnv({ hostname: '127.0.0.1' });
    const r1 = render(<AdSlot kind="display" />);
    expect(r1.container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(observeMock).not.toHaveBeenCalled();
    r1.unmount();

    setEnv({ hostname: 'localhost' });
    const r2 = render(<AdSlot kind="in-article" />);
    expect(r2.container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(observeMock).not.toHaveBeenCalled();
    r2.unmount();

    setEnv({ webdriver: true });
    const r3 = render(<AdSlot kind="multiplex" />);
    expect(r3.container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(observeMock).not.toHaveBeenCalled();
    r3.unmount();

    setEnv({ allowed: false, pathname: '/courses/ssc-cgl' });
    const r4 = render(<AdSlot kind="display" />);
    expect(r4.container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(observeMock).not.toHaveBeenCalled();
    r4.unmount();

    setEnv({});
    localStorage.setItem('admin_accessToken', 'admin-jwt');
    const r5 = render(<AdSlot kind="display" />);
    expect(r5.container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(observeMock).not.toHaveBeenCalled();
  });

  test('below-test and top-banner stay unmounted on mobile viewports', () => {
    setEnv({ width: 390 });
    const { container } = render(<><AdSlot kind="top-banner" /><AdSlot kind="below-test" /></>);
    expect(container.querySelector('ins.adsbygoogle')).toBeNull();
  });

  test('observeAndMountAdUnit cleans up pending class and disconnects on cancel', () => {
    const box = createAdSlotBox('in-article');
    const cleanupFn = observeAndMountAdUnit(box, 'in-article');
    expect(box.classList.contains('th-ad-slot--pending')).toBe(true);
    cleanupFn();
    expect(disconnectMock).toHaveBeenCalledTimes(1);
    expect(box.classList.contains('th-ad-slot--pending')).toBe(false);
    expect(box.querySelector('ins.adsbygoogle')).toBeNull();
  });
});

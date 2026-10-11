/**
 * The learner's course progress v2 (readProgressV2) as React state. It
 * re-reads on PROGRESS_CHANGED_EVENT (a level or practice was recorded here,
 * or a server sync changed localStorage) and on storage events from other
 * tabs.
 *
 * Pass { sync: true } on a page that does not already call
 * syncCourseProgress() on load; it then syncs once on mount. Pages that sync
 * themselves should leave it off, since a second call while one is out
 * triggers another round trip.
 */
import { useEffect, useState } from 'react';
import { CourseProgressV2, PROGRESS_CHANGED_EVENT, readProgressV2 } from './progressStore';
import { COURSE_PROGRESS_KEY, syncCourseProgress } from '../utils/courseProgressSync';

export function useCourseProgress(options: { sync?: boolean } = {}): CourseProgressV2 {
  const { sync = false } = options;
  const [progress, setProgress] = useState<CourseProgressV2>(() => readProgressV2());

  useEffect(() => {
    let alive = true;
    const refresh = () => {
      if (alive) setProgress(readProgressV2());
    };
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === COURSE_PROGRESS_KEY) refresh();
    };
    window.addEventListener(PROGRESS_CHANGED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    if (sync) {
      void syncCourseProgress().then((changed) => {
        if (changed) refresh();
      });
    }
    return () => {
      alive = false;
      window.removeEventListener(PROGRESS_CHANGED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, [sync]);

  return progress;
}

export default useCourseProgress;

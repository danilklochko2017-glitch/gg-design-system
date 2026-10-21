'use client';

import { useEffect } from 'react';
import { worker } from './browser';

// React у dev запускає ефекти двічі, а повторний worker.start() падає — стартуємо один раз.
let started: Promise<unknown> | undefined;

/** Стартує MSW. Вантажиться лише в браузері: msw/browser не існує на сервері. */
export default function MockWorker({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    started ??= worker.start();
    started.then(onReady);
  }, [onReady]);

  return null;
}

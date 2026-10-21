'use client';

import { useEffect } from 'react';
import { worker } from './browser';

// React в dev запускает эффекты дважды, а повторный worker.start() падает — стартуем один раз.
let started: Promise<unknown> | undefined;

/** Стартует MSW. Грузится только в браузере: msw/browser не существует на сервере. */
export default function MockWorker({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    started ??= worker.start();
    started.then(onReady);
  }, [onReady]);

  return null;
}

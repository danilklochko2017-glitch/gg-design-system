'use client';

import { useEffect } from 'react';
import { worker } from './browser';

/** Стартует MSW. Грузится только в браузере: msw/browser не существует на сервере. */
export default function MockWorker({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    worker.start().then(onReady);
  }, [onReady]);

  return null;
}

'use client';

import dynamic from 'next/dynamic';
import { useCallback, useState, type ReactNode } from 'react';

const mockingEnabled = process.env.NEXT_PUBLIC_API_MOCKING === 'enabled';

const MockWorker = dynamic(() => import('./MockWorker'), { ssr: false });

/** Запускає MSW у браузері до першого рендера екранів, щоб запити одразу йшли в моки. */
export function MockProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!mockingEnabled);
  const handleReady = useCallback(() => setReady(true), []);

  return (
    <>
      {mockingEnabled && <MockWorker onReady={handleReady} />}
      {ready && children}
    </>
  );
}

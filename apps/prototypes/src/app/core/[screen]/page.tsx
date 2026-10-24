import { notFound } from 'next/navigation';
import { coreSlugs } from '@/core/slugs';
import { ScreenView } from './ScreenView';

// Екран прототипу: /core/<slug>?state=<id>. Самі екрани — клієнтські, тут лише вибір за адресою.
export function generateStaticParams() {
  return coreSlugs.map((screen) => ({ screen }));
}

export default async function ScreenPage({ params, searchParams }: { params: Promise<{ screen: string }>; searchParams: Promise<{ state?: string }> }) {
  const { screen } = await params;
  const { state } = await searchParams;
  if (!(coreSlugs as readonly string[]).includes(screen)) notFound();
  return <ScreenView slug={screen} state={state} />;
}

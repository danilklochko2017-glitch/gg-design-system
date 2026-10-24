import { notFound } from 'next/navigation';
import { coreFlows } from '@/core/slugs';
import { FlowView } from './FlowView';

// Флоу прототипу: /core/<flow>?step=<id>. Самі флоу — клієнтські, тут лише вибір за адресою.
export function generateStaticParams() {
  return coreFlows.map((screen) => ({ screen }));
}

export default async function FlowPage({ params, searchParams }: { params: Promise<{ screen: string }>; searchParams: Promise<{ step?: string; state?: string }> }) {
  const { screen } = await params;
  const { step, state } = await searchParams;
  if (!(coreFlows as readonly string[]).includes(screen)) notFound();
  return <FlowView key={screen} slug={screen} initialStep={step ?? state} />;
}

import type { Metadata } from 'next';
import { AppShell } from '@/components/app-shell';
import { DemoView } from '@/components/demo-view';
export const metadata: Metadata = {
  title: 'Interactive demo',
  description:
    'Explore NodeSweep with sample projects. No install or filesystem access required.',
};
export default function DemoPage() {
  return (
    <AppShell demo>
      <DemoView />
    </AppShell>
  );
}

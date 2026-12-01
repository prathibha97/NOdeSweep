import type { Metadata } from 'next';
import { AppShell } from '@/components/app-shell';
export const metadata: Metadata = {
  title: 'Local workspace',
  robots: { index: false, follow: false },
};
export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}

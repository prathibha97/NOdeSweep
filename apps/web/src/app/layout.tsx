import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  ),
  title: {
    default: 'NodeSweep — Understand your node_modules',
    template: '%s · NodeSweep',
  },
  description:
    'Discover local Node.js projects, inspect dependency storage, and preview cleanup before deleting. A developer utility built with Next.js and NestJS.',
  openGraph: {
    title: 'NodeSweep — Projects move on. Dependencies stay.',
    description:
      'A clearer view of your node_modules. Discover, inspect, and review cleanup on your own machine.',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

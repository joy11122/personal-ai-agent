import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Personal AI Agent API', description: 'Backend service for Personal AI Agent.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

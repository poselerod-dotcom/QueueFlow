
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { QueueProvider } from '@/lib/queue-context';
import { AIAssistant } from '@/components/queue/AIAssistant';
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'QueueFlow | Smart Queue Management',
  description: 'Join queues remotely and track your wait time in real-time.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background">
        <FirebaseClientProvider>
          <QueueProvider>
            <main className="min-h-screen">
              {children}
            </main>
            <AIAssistant />
            <Toaster />
          </QueueProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}

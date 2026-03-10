
"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { QueueProvider } from '@/lib/queue-context';
import { StatusDisplay } from '@/components/queue/StatusDisplay';
import Link from 'next/link';
import { ArrowLeft, RefreshCcw } from 'lucide-react';

export default function StatusPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <QueueProvider>
      <div className="min-h-screen bg-[#E6F0F8] p-4 md:p-8">
        <div className="max-w-7xl mx-auto flex flex-col h-full">
          <header className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <RefreshCcw className="text-white w-5 h-5" />
              </div>
              <span className="font-headline font-bold text-xl tracking-tighter text-primary">QueueFlow</span>
            </div>
            <Link href="/" className="text-sm font-medium text-slate-500 hover:text-primary transition-colors flex items-center gap-1">
              <ArrowLeft size={16} /> Exit Queue
            </Link>
          </header>

          <main className="flex-1 flex items-center justify-center">
            <StatusDisplay customerId={id} />
          </main>
          
          <footer className="mt-12 text-center text-slate-400 text-sm py-8 border-t border-slate-200/50">
            &copy; 2024 QueueFlow Smart Management System
          </footer>
        </div>
      </div>
    </QueueProvider>
  );
}

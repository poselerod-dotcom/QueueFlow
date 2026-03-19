"use client"

import React from 'react';
import { useQueue } from '@/lib/queue-context';
import { StaffDashboard } from '@/components/queue/StaffDashboard';
import { ArrowLeft, Settings, Bell, Search, User, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function StaffPage() {
  return (
    <div className="min-h-screen bg-[#E6F0F8]">
      {/* Top bar */}
      <header className="bg-white border-b px-6 h-16 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <RefreshCcw className="text-white w-5 h-5" />
            </div>
            <span className="font-headline font-bold text-xl tracking-tighter text-primary">QueueFlow</span>
          </Link>
          <div className="h-6 w-px bg-slate-200 hidden md:block" />
          <div className="hidden md:flex items-center gap-1 text-sm font-bold text-slate-500">
            Staff Portal <span className="text-primary/50 mx-1">/</span> <span className="text-primary">Service Desk</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="hidden md:flex text-slate-500 hover:text-primary gap-2">
            <Link href="/admin"><ShieldCheck size={16} /> Admin Dashboard</Link>
          </Button>
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              className="pl-9 h-9 w-64 bg-slate-50 border-none rounded-lg text-sm" 
              placeholder="Find customer number..." 
            />
          </div>
          <Button variant="ghost" size="icon" className="text-slate-500 relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-white" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-500">
            <Settings size={20} />
          </Button>
          <div className="flex items-center gap-2 ml-2 pl-4 border-l">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-900 leading-none">Officer Sarah</p>
              <p className="text-[10px] text-primary font-bold uppercase tracking-tighter mt-1">Counter 01</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <User size={18} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <StaffDashboard />
      </main>
    </div>
  );
}

const RefreshCcw = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/>
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
    <path d="M16 16h5v5"/>
  </svg>
);

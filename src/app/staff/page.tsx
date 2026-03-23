
"use client"

import React, { useState, useEffect } from 'react';
import { useQueue } from '@/lib/queue-context';
import { StaffDashboard } from '@/components/queue/StaffDashboard';
import { Settings, Bell, Search, User, ShieldCheck, RefreshCcw, ArrowLeft, ChevronDown, LogOut } from 'lucide-react';
import Link from 'next/link';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function StaffPage() {
  const { staff, userRole, setUserRole, logoutStaff } = useQueue();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Find current session staff - tied to sessionStorage or context
  const savedId = typeof window !== 'undefined' ? sessionStorage.getItem('session-staff-id') : null;
  const currentStaff = staff.find(s => s.id === savedId);

  const handleManualLogout = () => {
    if (savedId) {
      logoutStaff(savedId);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#E6F0F8]">
      {/* Top bar */}
      <header className="bg-white border-b px-6 h-16 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <Link href="/portal" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <RefreshCcw className="text-white v-5 h-5" />
            </div>
            <span className="font-headline font-bold text-xl tracking-tighter text-primary">QueueFlow</span>
          </Link>
          <div className="h-6 w-px bg-slate-200 hidden md:block" />
          <div className="hidden md:flex items-center gap-1 text-sm font-bold text-slate-500">
            Staff Portal <span className="text-primary/50 mx-1">/</span> <span className="text-primary">Service Desk</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {userRole === 'staff' && (
            <Button variant="ghost" size="sm" asChild className="hidden md:flex text-slate-500 hover:text-primary gap-2">
              <Link href="/portal"><ArrowLeft size={16} /> Exit to Portal</Link>
            </Button>
          )}
          
          <div className="h-8 w-px bg-slate-100 mx-2" />

          {userRole === 'staff' && currentStaff ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-3 px-2 h-10 hover:bg-slate-50">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary overflow-hidden">
                    {currentStaff.photoUrl ? (
                      <img src={currentStaff.photoUrl} alt={currentStaff.name} className="w-full h-full object-cover" />
                    ) : (
                      <User size={18} />
                    )}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 leading-none">{currentStaff.name}</p>
                    <p className="text-[10px] text-primary font-bold uppercase tracking-tighter mt-1">Counter {currentStaff.counter}</p>
                  </div>
                  <ChevronDown size={14} className="text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-slate-200">
                <DropdownMenuLabel>Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={`/profile/${currentStaff.name}`} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" /> View My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/portal" className="cursor-pointer">
                    <RefreshCcw className="mr-2 h-4 w-4" /> Switch Workspace
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleManualLogout} className="text-destructive cursor-pointer font-bold">
                  <LogOut className="mr-2 h-4 w-4" /> Close Counter & Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
             <Badge variant="outline" className="text-slate-400 font-bold tracking-widest text-[9px]">GUEST ACCESS</Badge>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <StaffDashboard />
      </main>
    </div>
  );
}

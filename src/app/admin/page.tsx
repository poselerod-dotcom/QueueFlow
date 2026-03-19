
"use client"

import React from 'react';
import { useQueue } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Clock, 
  TrendingUp, 
  Activity, 
  Accessibility, 
  Building2, 
  AlertCircle,
  BarChart3,
  Calendar,
  LayoutDashboard
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export default function AdminPage() {
  const { queue } = useQueue();

  const totalServed = queue.filter(q => q.status === 'served').length;
  const waitingCount = queue.filter(q => q.status === 'waiting').length;
  const priorityCount = queue.filter(q => q.serviceType === 'Priority' && q.status === 'waiting').length;
  const situations = queue.filter(q => q.situation).slice().reverse();

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-8 h-20 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-primary p-2 rounded-xl">
            <LayoutDashboard className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-headline font-bold text-slate-900">Admin Control Center</h1>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">System Overview & Situation Tracker</p>
          </div>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" asChild>
            <Link href="/staff">Staff Dashboard</Link>
          </Button>
          <Button asChild>
            <Link href="/">Public View</Link>
          </Button>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto p-8 space-y-8">
        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-none shadow-md overflow-hidden bg-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                  <Users size={24} />
                </div>
                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">+12%</Badge>
              </div>
              <h3 className="text-3xl font-headline font-black text-slate-900">{queue.length}</h3>
              <p className="text-sm font-bold text-slate-500 uppercase">Total Visits Today</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md overflow-hidden bg-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-orange-50 p-3 rounded-2xl text-orange-600">
                  <Activity size={24} />
                </div>
                <Badge variant="secondary" className="bg-orange-500 text-white">{priorityCount} Waiting</Badge>
              </div>
              <h3 className="text-3xl font-headline font-black text-slate-900">{priorityCount}</h3>
              <p className="text-sm font-bold text-slate-500 uppercase">Priority Situations</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md overflow-hidden bg-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-green-50 p-3 rounded-2xl text-green-600">
                  <TrendingUp size={24} />
                </div>
              </div>
              <h3 className="text-3xl font-headline font-black text-slate-900">{totalServed}</h3>
              <p className="text-sm font-bold text-slate-500 uppercase">Served Successfully</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md overflow-hidden bg-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-purple-50 p-3 rounded-2xl text-purple-600">
                  <Clock size={24} />
                </div>
              </div>
              <h3 className="text-3xl font-headline font-black text-slate-900">8.4m</h3>
              <p className="text-sm font-bold text-slate-500 uppercase">Avg. Service Time</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Situation Tracker Feed */}
          <Card className="lg:col-span-2 border-none shadow-xl bg-white flex flex-col h-[700px]">
            <CardHeader className="border-b pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-headline">Live Situation Tracker</CardTitle>
                  <CardDescription>Real-time AI alerts for customer needs</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Live Feed</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-hidden">
              <ScrollArea className="h-full p-6">
                <div className="space-y-6">
                  {situations.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-4">
                      <AlertCircle size={48} className="opacity-20" />
                      <p className="font-medium">No situations reported yet.</p>
                    </div>
                  ) : (
                    situations.map((item) => (
                      <div key={item.id} className="group relative pl-8 border-l-2 border-slate-100 hover:border-primary transition-colors pb-6">
                        <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-slate-200 group-hover:border-primary group-hover:bg-primary transition-all" />
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-primary uppercase">#{item.number.toString().padStart(3, '0')}</span>
                            <h4 className="font-bold text-slate-900">{item.name}</h4>
                            {item.serviceType === 'Priority' ? (
                              <Badge className="bg-orange-500 border-none"><Accessibility size={12} className="mr-1" /> Priority</Badge>
                            ) : item.serviceType === 'Corporate' ? (
                              <Badge className="bg-blue-600 border-none"><Building2 size={12} className="mr-1" /> Corporate</Badge>
                            ) : null}
                          </div>
                          <span className="text-xs font-medium text-slate-400">
                            {new Date(item.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 group-hover:border-primary/20 group-hover:bg-primary/5 transition-all">
                          <div className="flex items-start gap-3">
                            <div className="bg-white p-2 rounded-xl shadow-sm text-primary">
                              <Activity size={16} />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-500 uppercase tracking-tighter mb-1">AI Detected Situation:</p>
                              <p className="text-slate-800 font-medium">{item.situation}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Sidebar Analytics */}
          <div className="space-y-8">
            <Card className="border-none shadow-xl bg-white overflow-hidden">
              <CardHeader className="bg-slate-900 text-white pb-8">
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                  <BarChart3 size={20} /> Service Volume
                </CardTitle>
                <CardDescription className="text-slate-400">Distribution of customers</CardDescription>
              </CardHeader>
              <CardContent className="pt-8 space-y-6">
                {[
                  { label: 'General', count: queue.filter(q => q.serviceType === 'General').length, color: 'bg-slate-200' },
                  { label: 'Corporate', count: queue.filter(q => q.serviceType === 'Corporate').length, color: 'bg-blue-600' },
                  { label: 'Priority', count: queue.filter(q => q.serviceType === 'Priority').length, color: 'bg-orange-500' },
                ].map((s) => (
                  <div key={s.label} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-bold text-slate-700">{s.label}</span>
                      <span className="text-xs font-black">{s.count} users</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${s.color} transition-all duration-1000`} 
                        style={{ width: `${queue.length > 0 ? (s.count / queue.length) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-gradient-to-br from-primary to-blue-700 text-white p-8">
              <Calendar className="mb-4 opacity-50" size={40} />
              <h3 className="text-2xl font-headline font-bold mb-2">Weekly Summary</h3>
              <p className="text-white/80 text-sm mb-6">Your organization is operating at 94% efficiency today compared to last week.</p>
              <Button className="w-full bg-white text-primary hover:bg-slate-100 font-bold h-12 rounded-xl">
                Download Report
              </Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

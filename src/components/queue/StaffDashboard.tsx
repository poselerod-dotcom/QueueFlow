
"use client"

import React, { useState, useEffect } from 'react';
import { useQueue, QueueItem, ServiceType } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  SkipForward, 
  CheckCircle2, 
  RefreshCcw, 
  Users, 
  Clock,
  ChevronRight,
  Accessibility,
  Building2,
  User,
  AlertCircle
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from '@/lib/utils';

export const StaffDashboard: React.FC = () => {
  const { 
    queue, 
    callNext, 
    skipCurrent, 
    recallCurrent, 
    currentCalling 
  } = useQueue();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  const waitingQueue = queue.filter(q => q.status === 'waiting');
  const finishedQueue = queue.filter(q => q.status === 'served' || q.status === 'skipped').slice().reverse();

  const getServiceBadge = (type: ServiceType) => {
    switch (type) {
      case 'Priority': 
        return <Badge className="bg-orange-500 hover:bg-orange-600 gap-1"><Accessibility size={10} /> Priority</Badge>;
      case 'Corporate': 
        return <Badge className="bg-blue-600 hover:bg-blue-700 gap-1"><Building2 size={10} /> Corporate</Badge>;
      default: 
        return <Badge variant="outline" className="gap-1"><User size={10} /> General</Badge>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Main Controls */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-primary to-primary/80 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Users size={120} />
          </div>
          <CardHeader>
            <CardTitle className="text-3xl font-headline">Service Counter 01</CardTitle>
            <CardDescription className="text-primary-foreground/80">Active Management Dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-8 py-4">
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-8 text-center min-w-[200px] border border-white/30 relative">
                {currentCalling?.serviceType === 'Priority' && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-orange-500 animate-bounce">PRIORITY NEED</Badge>
                  </div>
                )}
                <p className="text-sm font-bold uppercase tracking-widest text-white/80 mb-2">Currently Calling</p>
                <h2 className="text-6xl font-headline font-black">
                  {currentCalling ? `#${currentCalling.number.toString().padStart(3, '0')}` : '---'}
                </h2>
                <div className="mt-2 flex flex-col items-center gap-1">
                  <p className="font-medium opacity-90">
                    {currentCalling ? currentCalling.name : 'Waiting for next'}
                  </p>
                  {currentCalling && getServiceBadge(currentCalling.serviceType)}
                </div>
              </div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <Button 
                  size="lg" 
                  onClick={callNext}
                  className="bg-white text-primary hover:bg-white/90 h-20 text-xl font-bold rounded-xl shadow-xl transition-all active:scale-95"
                >
                  <Play className="mr-2 fill-current" />
                  Call Next
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    disabled={!currentCalling}
                    onClick={() => currentCalling && skipCurrent(currentCalling.id)}
                    className="bg-white/10 hover:bg-white/20 border-white/30 text-white h-20 rounded-xl"
                  >
                    <div className="flex flex-col items-center">
                      <SkipForward className="mb-1" />
                      <span className="text-xs">Skip</span>
                    </div>
                  </Button>
                  <Button 
                    variant="outline" 
                    disabled={!currentCalling}
                    onClick={() => currentCalling && recallCurrent(currentCalling.id)}
                    className="bg-white/10 hover:bg-white/20 border-white/30 text-white h-20 rounded-xl"
                  >
                    <div className="flex flex-col items-center">
                      <RefreshCcw className="mb-1" />
                      <span className="text-xs">Recall</span>
                    </div>
                  </Button>
                </div>
              </div>
            </div>

            {currentCalling?.situation && (
              <div className="mt-6 bg-white/10 p-4 rounded-xl border border-white/20 flex items-start gap-3">
                <AlertCircle className="shrink-0" size={20} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-70">Client Situation</p>
                  <p className="text-sm font-medium">{currentCalling.situation}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Waiting List */}
        <Card className="border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-xl font-headline">Waiting List</CardTitle>
              <CardDescription>{waitingQueue.length} customers in line</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
                Live Updates
              </Badge>
              {waitingQueue.some(q => q.serviceType === 'Priority') && (
                <Badge className="bg-orange-500 animate-pulse">Priority Waiting</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[100px]">Number</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Situation</TableHead>
                    <TableHead>Wait Time</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {waitingQueue.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No customers waiting.
                      </TableCell>
                    </TableRow>
                  ) : (
                    waitingQueue.map((item, idx) => (
                      <TableRow 
                        key={item.id} 
                        className={cn(
                          item.serviceType === 'Priority' ? "bg-orange-50/50" : "",
                          idx === 0 ? "border-l-4 border-l-primary" : ""
                        )}
                      >
                        <TableCell className="font-bold text-primary">#{item.number.toString().padStart(3, '0')}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{item.name}</span>
                            <span className="text-[10px] uppercase text-muted-foreground font-bold">{item.serviceType}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-slate-500 italic max-w-[200px] truncate block">
                            {item.situation || "---"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {Math.floor((new Date().getTime() - item.joinedAt.getTime()) / 60000)}m
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => {}} className="text-muted-foreground hover:text-primary">
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar Stats */}
      <div className="space-y-6">
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Daily Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
              <span className="text-sm font-medium">Priority Cases</span>
              <span className="text-lg font-bold text-orange-600">{queue.filter(q => q.serviceType === 'Priority').length}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
              <span className="text-sm font-medium">Corporate</span>
              <span className="text-lg font-bold text-blue-600">{queue.filter(q => q.serviceType === 'Corporate').length}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
              <span className="text-sm font-medium">Avg. Wait</span>
              <span className="text-lg font-bold">12m</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Recently Served</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {finishedQueue.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">No recent activity</div>
              ) : (
                finishedQueue.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className={`p-1 rounded ${item.status === 'served' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {item.status === 'served' ? <CheckCircle2 size={14} /> : <SkipForward size={14} />}
                      </div>
                      <div>
                        <p className="text-sm font-bold">#{item.number.toString().padStart(3, '0')}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{item.serviceType}</p>
                      </div>
                    </div>
                    <Badge variant="ghost" className="text-[10px] text-muted-foreground font-normal">
                      Done
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

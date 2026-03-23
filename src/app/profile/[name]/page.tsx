
"use client"

import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueue, QueueItem } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  User, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Award,
  Calendar,
  Zap,
  ShieldCheck,
  Timer,
  ExternalLink,
  MessageSquare
} from "lucide-react";
import { useRouter as useNextRouter } from 'next/navigation';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const name = decodeURIComponent(params.name as string);
  const { queue, staff, avgServiceTime } = useQueue();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isStaff = name !== 'Admin';
  
  const myHistory = useMemo(() => {
    if (!isStaff) {
      // For Admin profile view, show the entire branch history
      return queue.filter(q => q.status === 'served' || q.status === 'calling').reverse();
    }
    // For Staff profile view, show only transactions assigned to them (case-insensitive)
    return queue.filter(q => 
      q.assignedStaff?.toLowerCase() === name.toLowerCase() && 
      (q.status === 'served' || q.status === 'calling')
    ).reverse();
  }, [queue, name, isStaff]);

  const stats = useMemo(() => {
    if (!isStaff) {
      return {
        totalServed: queue.filter(q => q.status === 'served').length,
        priorityHandled: queue.filter(q => q.serviceType === 'Priority' && q.status === 'served').length,
        systemEfficiency: 94,
        role: 'System Administrator',
        avgServiceTime: `${avgServiceTime}m`
      };
    }

    const myServed = queue.filter(q => 
      q.assignedStaff?.toLowerCase() === name.toLowerCase() && 
      q.status === 'served'
    );
    
    let avgMins = 0;
    if (myServed.length > 0) {
      const totalDiff = myServed.reduce((acc, q) => {
        if (q.calledAt && q.servedAt) return acc + (q.servedAt.getTime() - q.calledAt.getTime());
        return acc;
      }, 0);
      avgMins = Math.floor(totalDiff / myServed.length / 60000);
    }

    return {
      totalServed: myServed.length,
      priorityHandled: myServed.filter(q => q.serviceType === 'Priority').length,
      efficiency: myServed.length > 5 ? 98 : 85,
      avgServiceTime: avgMins > 0 ? `${avgMins}m` : '---',
      role: 'Service Officer',
      lastActive: new Date().toLocaleDateString()
    };
  }, [queue, name, isStaff, avgServiceTime]);

  const activityData = [
    { name: 'Mon', served: Math.round(stats.totalServed * 0.4) },
    { name: 'Tue', served: Math.round(stats.totalServed * 0.6) },
    { name: 'Wed', served: Math.round(stats.totalServed * 0.5) },
    { name: 'Thu', served: Math.round(stats.totalServed * 0.8) },
    { name: 'Fri', served: stats.totalServed },
  ];

  const formatTime = (date?: Date) => {
    if (!date) return '---';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const calculateDuration = (start?: Date, end?: Date) => {
    if (!start || !end) return '---';
    const diff = Math.abs(end.getTime() - start.getTime());
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}m ${secs}s`;
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.back()} className="rounded-xl font-bold">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
          {!isStaff && <Badge className="bg-primary px-4 py-1 text-xs">ROOT AUTHORITY</Badge>}
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <Card className="border-none shadow-xl overflow-hidden bg-white h-fit col-span-1">
            <div className={`h-24 ${isStaff ? 'bg-primary' : 'bg-slate-900'}`} />
            <CardContent className="pt-0 -mt-12 text-center pb-8">
              <div className="inline-flex p-1 bg-white rounded-full mb-4 shadow-lg">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center ${isStaff ? 'bg-blue-50 text-primary' : 'bg-slate-800 text-white'}`}>
                  {isStaff ? <User size={48} /> : <ShieldCheck size={48} />}
                </div>
              </div>
              <h1 className="text-2xl font-headline font-black text-slate-900">{name}</h1>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">{stats.role}</p>
              
              <div className="mt-8 space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-xs font-bold text-slate-500 uppercase">Avg Time</span>
                  <span className="text-sm font-bold text-primary">{stats.avgServiceTime}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-xs font-bold text-slate-500 uppercase">Satisfaction</span>
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-none">92%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-none shadow-md bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 text-primary mb-2">
                    <CheckCircle2 size={20} />
                    <span className="text-xs font-bold uppercase tracking-widest">Total Served</span>
                  </div>
                  <p className="text-3xl font-black font-headline text-slate-900">{stats.totalServed}</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-md bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 text-orange-500 mb-2">
                    <Zap size={20} />
                    <span className="text-xs font-bold uppercase tracking-widest">Priority Handled</span>
                  </div>
                  <p className="text-3xl font-black font-headline text-slate-900">{stats.priorityHandled}</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-md bg-slate-900 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 text-primary mb-2">
                    <Award size={20} />
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">System Grade</span>
                  </div>
                  <p className="text-3xl font-black font-headline text-white">A+</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-md bg-white overflow-hidden">
              <CardHeader className="bg-slate-50 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline flex items-center gap-2">
                    <Calendar size={18} className="text-primary" /> {isStaff ? `${name}'s Service History` : 'Global Transaction Log'}
                  </CardTitle>
                  <CardDescription>Detailed audit of all desk activities and service durations</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader className="bg-slate-50/50">
                      <TableRow>
                        <TableHead className="w-[80px]">Case #</TableHead>
                        <TableHead>Customer</TableHead>
                        {!isStaff && <TableHead>Officer</TableHead>}
                        <TableHead>Reason / Need</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead className="text-right">Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {myHistory.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={isStaff ? 6 : 7} className="h-32 text-center text-slate-400 font-medium">
                            No service history available yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        myHistory.map((item) => (
                          <TableRow key={item.id} className="hover:bg-slate-50 transition-colors">
                            <TableCell className="font-black text-primary">#{item.number.toString().padStart(3, '0')}</TableCell>
                            <TableCell className="font-bold text-slate-900">{item.name}</TableCell>
                            {!isStaff && <TableCell className="text-xs font-bold">{item.assignedStaff || '---'}</TableCell>}
                            <TableCell>
                              <div className="flex items-start gap-2 max-w-[200px]">
                                <MessageSquare size={12} className="mt-1 text-slate-400 shrink-0" />
                                <span className="text-xs text-slate-600 italic line-clamp-2">{item.situation || "Standard banking visit"}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {item.serviceType === 'Priority' ? (
                                <Badge className="bg-orange-500 text-[10px] h-5">Priority</Badge>
                              ) : item.serviceType === 'Corporate' ? (
                                <Badge className="bg-blue-600 text-[10px] h-5">Corporate</Badge>
                              ) : (
                                <Badge variant="outline" className="text-[10px] h-5">General</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black">
                                <Timer size={10} /> {calculateDuration(item.calledAt, item.servedAt)}
                              </span>
                            </TableCell>
                            <TableCell className="text-right text-[10px] text-slate-500 font-medium whitespace-nowrap">
                              {formatTime(item.calledAt)} - {formatTime(item.servedAt)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            <div className="h-[250px] w-full bg-white p-6 rounded-2xl shadow-md">
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <TrendingUp size={16} /> Volume Analytics
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="served" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

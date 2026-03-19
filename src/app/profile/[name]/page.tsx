
"use client"

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueue } from '@/lib/queue-context';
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
  ShieldCheck
} from "lucide-react";
import Link from 'next/link';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const name = decodeURIComponent(params.name as string);
  const { queue, staff } = useQueue();

  const isStaff = name !== 'Admin';
  
  // Stats calculation
  const stats = useMemo(() => {
    if (!isStaff) {
      return {
        totalServed: queue.filter(q => q.status === 'served').length,
        priorityHandled: queue.filter(q => q.serviceType === 'Priority' && q.status === 'served').length,
        systemEfficiency: 94,
        role: 'System Administrator'
      };
    }

    const myServed = queue.filter(q => q.assignedStaff === name && q.status === 'served');
    return {
      totalServed: myServed.length,
      priorityHandled: myServed.filter(q => q.serviceType === 'Priority').length,
      efficiency: myServed.length > 5 ? 98 : 85,
      role: 'Service Officer',
      lastActive: new Date().toLocaleDateString()
    };
  }, [queue, name, isStaff]);

  const activityData = [
    { name: 'Mon', served: 12 },
    { name: 'Tue', served: 19 },
    { name: 'Wed', served: 15 },
    { name: 'Thu', served: 22 },
    { name: 'Fri', served: stats.totalServed },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.back()} className="rounded-xl font-bold">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          {!isStaff && <Badge className="bg-primary px-4 py-1 text-xs">ROOT AUTHORITY</Badge>}
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Sidebar / User Info */}
          <Card className="border-none shadow-xl overflow-hidden bg-white h-fit">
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
                  <span className="text-xs font-bold text-slate-500 uppercase">Status</span>
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-none">Active</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-xs font-bold text-slate-500 uppercase">Since</span>
                  <span className="text-sm font-bold text-slate-700">Jan 2024</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Stats */}
          <div className="md:col-span-2 space-y-6">
            <div className="grid grid-cols-2 gap-4">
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
            </div>

            <Card className="border-none shadow-md bg-white overflow-hidden">
              <CardHeader className="bg-slate-50 border-b">
                <CardTitle className="text-sm font-headline flex items-center gap-2">
                  <TrendingUp size={16} className="text-primary" /> Performance History
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        cursor={{ fill: '#f1f5f9' }}
                      />
                      <Bar dataKey="served" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md bg-slate-900 text-white">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/20 rounded-2xl text-primary">
                    <Award size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold">Elite Performance</h3>
                    <p className="text-xs text-slate-400">Maintained {isStaff ? stats.efficiency : stats.systemEfficiency}% satisfaction rating</p>
                  </div>
                </div>
                <div className="h-10 w-10 border-2 border-primary/30 rounded-full flex items-center justify-center font-bold text-xs">
                  A+
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

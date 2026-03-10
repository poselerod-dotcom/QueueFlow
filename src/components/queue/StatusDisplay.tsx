
"use client"

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, ArrowRight, Bell } from "lucide-react";
import { useQueue, QueueItem } from '@/lib/queue-context';
import { Progress } from "@/components/ui/progress";

export const StatusDisplay: React.FC<{ customerId: string }> = ({ customerId }) => {
  const { queue, getQueuePosition, currentCalling } = useQueue();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);

  const customer = queue.find(q => q.id === customerId);
  const position = getQueuePosition(customerId);

  if (!mounted || !customer) return null;

  const isNext = position === 1;
  const isCalling = customer.status === 'calling';
  const isServed = customer.status === 'served';
  const estTime = position > 0 ? position * 5 : 0;

  return (
    <div className="space-y-6 w-full max-w-md mx-auto">
      <Card className="border-2 border-primary/20 shadow-xl overflow-hidden">
        <div className="h-2 bg-primary w-full" />
        <CardHeader className="text-center bg-primary/5 pb-8">
          <CardTitle className="text-4xl font-headline font-bold text-primary mb-2">
            #{customer.number.toString().padStart(3, '0')}
          </CardTitle>
          <CardDescription className="text-lg font-medium">
            {customer.name}
          </CardDescription>
          <div className="mt-4">
            <Badge variant={isCalling ? "default" : isServed ? "secondary" : "outline"} className="px-4 py-1 text-sm uppercase tracking-wider bg-accent text-accent-foreground border-none font-bold">
              {isCalling ? "Your Turn Now!" : isServed ? "Service Complete" : `Waiting - Position ${position}`}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-8 space-y-6">
          {isCalling ? (
            <div className="bg-accent/10 border border-accent/30 rounded-lg p-6 text-center animate-pulse">
              <Bell className="w-12 h-12 text-accent mx-auto mb-4" />
              <h3 className="text-xl font-headline font-bold text-accent-foreground">Please proceed to Counter 1</h3>
              <p className="text-muted-foreground mt-2">The staff is ready to serve you.</p>
            </div>
          ) : isServed ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <CardTitle className="text-green-700">Thank you!</CardTitle>
              <p className="text-green-600 mt-2">We hope your visit was satisfactory.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary/30 p-4 rounded-xl text-center">
                  <Users className="w-5 h-5 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">People Ahead</p>
                  <p className="text-2xl font-headline font-bold text-primary">{position - 1}</p>
                </div>
                <div className="bg-secondary/30 p-4 rounded-xl text-center">
                  <Clock className="w-5 h-5 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Est. Wait</p>
                  <p className="text-2xl font-headline font-bold text-primary">{estTime} min</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Queue Progress</span>
                  <span className="font-bold">{Math.round((1 - (position / queue.length)) * 100)}%</span>
                </div>
                <Progress value={(1 - (position / queue.length)) * 100} className="h-2" />
              </div>
            </>
          )}

          {currentCalling && !isCalling && (
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg text-sm">
              <div className="bg-primary text-white p-2 rounded">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <span className="text-muted-foreground">Currently Serving:</span>
                <span className="ml-1 font-bold text-primary">#{currentCalling.number.toString().padStart(3, '0')}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      {!isCalling && !isServed && (
        <div className="bg-white/50 border border-dashed border-primary/30 p-4 rounded-lg text-center text-xs text-muted-foreground">
          Keep this page open. We will notify you when you are next.
        </div>
      )}
    </div>
  );
};

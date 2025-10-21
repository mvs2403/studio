"use client"

import React, { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { Receipt } from '@/lib/types';
import { BarChart as BarChartIcon } from 'lucide-react';

interface SpendingAnalyticsProps {
  receipts: Receipt[];
}

const chartConfig = {
  amount: {
    label: "Spending",
    color: "hsl(var(--primary))",
  },
} satisfies React.ComponentProps<typeof ChartContainer>["config"]

export default function SpendingAnalytics({ receipts }: SpendingAnalyticsProps) {

  const monthlySpending = useMemo(() => {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const spending = receipts
        .filter(r => new Date(r.date) >= sixMonthsAgo)
        .reduce((acc, receipt) => {
            const month = new Date(receipt.date).toLocaleString('default', { month: 'short', year: 'numeric' });
            acc[month] = (acc[month] || 0) + receipt.amount;
            return acc;
        }, {} as Record<string, number>);

    // Ensure we have entries for all last 6 months
    const monthSeries = Array.from({ length: 6 }).map((_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      return d.toLocaleString('default', { month: 'short', year: 'numeric' });
    }).reverse();

    return monthSeries.map(month => ({
      month,
      total: spending[month] || 0,
    }));
  }, [receipts]);
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <BarChartIcon className="h-5 w-5" />
            Spending Analytics
        </CardTitle>
        <CardDescription>Your spending summary over the last 6 months.</CardDescription>
      </CardHeader>
      <CardContent>
        {receipts.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <ResponsiveContainer>
                <BarChart data={monthlySpending} margin={{ top: 20, right: 0, left: -20, bottom: 5 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                    />
                    <YAxis tickFormatter={(value) => formatCurrency(value as number)} />
                    <ChartTooltip 
                        cursor={false}
                        content={<ChartTooltipContent 
                            labelFormatter={(label, payload) => formatCurrency(payload?.[0]?.value as number ?? 0)}
                            indicator="dot" 
                        />}
                    />
                    <Bar dataKey="total" fill="var(--color-amount)" radius={4} />
                </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="h-[250px] flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 rounded-lg">
            <BarChartIcon className="h-10 w-10 mb-2" />
            <p>No spending data yet.</p>
            <p className="text-sm">Upload a receipt to see your analytics.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

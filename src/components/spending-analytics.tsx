
"use client"

import React, { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Line, ComposedChart } from 'recharts';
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
  total: {
    label: "Spending",
    color: "hsl(var(--chart-1))",
  },
  efficiency: {
    label: "L/100km",
    color: "hsl(var(--chart-2))",
  },
} satisfies React.ComponentProps<typeof ChartContainer>["config"]

export default function SpendingAnalytics({ receipts }: SpendingAnalyticsProps) {

  const analyticsData = useMemo(() => {
    const sortedReceipts = [...(receipts || [])]
        .filter(r => r.odometer && r.liters)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const monthlyData = sortedReceipts.reduce((acc, receipt, index) => {
        const month = new Date(receipt.date).toLocaleString('default', { month: 'short', year: 'numeric' });
        
        if (!acc[month]) {
            acc[month] = {
                month,
                total: 0,
                totalLiters: 0,
                receipts: []
            };
        }
        
        acc[month].total += receipt.amount;
        acc[month].totalLiters += receipt.liters;
        acc[month].receipts.push(receipt);

        return acc;
    }, {} as Record<string, { month: string; total: number; totalLiters: number; receipts: Receipt[] }>);

    const monthSeries = Array.from({ length: 6 }).map((_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return d.toLocaleString('default', { month: 'short', year: 'numeric' });
    }).reverse();
    
    return monthSeries.map(monthStr => {
        const data = monthlyData[monthStr];
        if (!data || data.receipts.length < 2) {
            return { month: monthStr.slice(0,3), total: data?.total || 0, efficiency: null };
        }

        const receiptsInMonth = data.receipts.sort((a, b) => a.odometer - b.odometer);
        const startOdo = receiptsInMonth[0].odometer;
        const endOdo = receiptsInMonth[receiptsInMonth.length - 1].odometer;
        const distance = endOdo - startOdo;
        
        // Sum liters from all but the last fill-up for efficiency calculation
        const litersConsumed = receiptsInMonth.slice(0, -1).reduce((sum, r) => sum + r.liters, 0);

        if (distance <= 0 || litersConsumed <= 0) {
            return { month: monthStr.slice(0,3), total: data.total, efficiency: null };
        }
        
        const efficiency = (litersConsumed / distance) * 100;
        
        return {
            month: monthStr.slice(0,3),
            total: data.total,
            efficiency: parseFloat(efficiency.toFixed(2)),
            startOdo,
            endOdo
        };
    });
  }, [receipts]);
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const spendingPayload = payload.find((p:any) => p.dataKey === 'total');
      const efficiencyPayload = payload.find((p:any) => p.dataKey === 'efficiency');
      const { startOdo, endOdo } = efficiencyPayload?.payload || {};

      return (
        <div className="p-2 text-xs text-popover-foreground bg-popover rounded-md border">
            <div className="font-bold">{label}</div>
            {spendingPayload && <p style={{ color: spendingPayload.color }}>Spending: {formatCurrency(spendingPayload.value)}</p>}
            {efficiencyPayload?.value && <p style={{ color: efficiencyPayload.color }}>Efficiency: {efficiencyPayload.value} L/100km</p>}
            {startOdo && endOdo && <p className="text-muted-foreground pt-1 mt-1 border-t">Odometer: {startOdo}km - {endOdo}km</p>}
        </div>
      );
    }
  
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <BarChartIcon className="h-5 w-5" />
            Spending & Efficiency
        </CardTitle>
        <CardDescription>Your spending and fuel efficiency over the last 6 months.</CardDescription>
      </CardHeader>
      <CardContent>
        {(receipts || []).length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <ResponsiveContainer>
                <ComposedChart data={analyticsData} margin={{ top: 20, right: 0, left: -20, bottom: 5 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="month"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                    />
                    <YAxis yAxisId="left" tickFormatter={(value) => formatCurrency(value as number)} />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `${value}`} domain={[0, 'dataMax + 2']} />
                    <ChartTooltip 
                        cursor={false}
                        content={<CustomTooltip />}
                    />
                    <Bar dataKey="total" yAxisId="left" fill="var(--color-total)" radius={4} name="Spending" />
                    <Line type="monotone" dataKey="efficiency" yAxisId="right" stroke="var(--color-efficiency)" strokeWidth={2} dot={false} name="L/100km" />
                </ComposedChart>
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

"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import type { ExtractReceiptDataOutput } from '@/ai/flows/extract-receipt-data';
import { format } from 'date-fns';

interface ManualReceiptFormProps {
  onNewManualReceipt: (data: ExtractReceiptDataOutput) => void;
}

const FormSchema = z.object({
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date format",
  }),
  amount: z.coerce.number().positive({ message: "Amount must be positive" }),
  location: z.string().min(1, { message: "Location is required" }),
  currency: z.string().min(2, { message: "Currency code is required (e.g., ZAR)" }).max(3),
  odometer: z.coerce.number().positive({ message: "Odometer reading must be a positive number" }),
  liters: z.coerce.number().positive({ message: "Liters must be a positive number" }),
});

export default function ManualReceiptForm({ onNewManualReceipt }: ManualReceiptFormProps) {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      date: format(new Date(), 'yyyy-MM-dd'),
      amount: '' as any, // Prevent uncontrolled to controlled error
      location: "",
      currency: "ZAR",
      odometer: '' as any,
      liters: '' as any,
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    onNewManualReceipt({
      ...data,
      date: new Date(data.date).toISOString(), // Ensure date is in consistent format
    });
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Engen, Shell" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., ZAR" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="odometer"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Odometer (km)</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="12345" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="liters"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Liters</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="40.5" {...field} step="0.01" />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <Button type="submit" className="w-full">
          Add Transaction
        </Button>
      </form>
    </Form>
  );
}

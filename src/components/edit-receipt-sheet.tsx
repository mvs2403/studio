"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import type { Receipt } from '@/lib/types';
import { format } from 'date-fns';

interface EditReceiptSheetProps {
  receipt: Receipt | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (receipt: Receipt) => void;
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

type FormValues = z.infer<typeof FormSchema>;

export function EditReceiptSheet({ receipt, isOpen, onClose, onSave }: EditReceiptSheetProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
  });

  useEffect(() => {
    if (receipt) {
      form.reset({
        date: format(new Date(receipt.date), 'yyyy-MM-dd'),
        amount: receipt.amount,
        location: receipt.location,
        currency: receipt.currency,
        odometer: receipt.odometer,
        liters: receipt.liters,
      });
    }
  }, [receipt, form]);

  function onSubmit(data: FormValues) {
    if (!receipt) return;
    onSave({
      ...receipt,
      ...data,
      date: new Date(data.date).toISOString(),
    });
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit Transaction</SheetTitle>
          <SheetDescription>
            Make changes to your transaction here. Click save when you're done.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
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
             <SheetFooter className="pt-4">
                <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}

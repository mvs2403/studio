
"use client";

import React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Edit, Camera, FileText, Gauge, List } from 'lucide-react';
import type { Receipt } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface ReceiptListProps {
  receipts: Receipt[];
  onDeleteReceipt: (id: string) => void;
  onEditReceipt: (receipt: Receipt) => void;
}

export default function ReceiptList({ receipts, onDeleteReceipt, onEditReceipt }: ReceiptListProps) {
    
  const formatCurrency = (amount: number, currency = 'ZAR') => {
    let code = currency;
    try {
      // Test if the currency code is valid
      new Intl.NumberFormat('en-ZA', { style: 'currency', currency: code }).format(0);
    } catch (e) {
      // Default to ZAR if the code is invalid
      code = 'ZAR';
    }

    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: code,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }
      return date.toLocaleDateString('en-ZA', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
      });
    } catch (e) {
      return "Invalid Date";
    }
  }

  const sortedReceipts = [...(receipts || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <List className="h-5 w-5" />
            Recent Transactions
        </CardTitle>
        <CardDescription>A list of your most recent petrol purchases.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] w-full">
            {(receipts || []).length > 0 ? (
                <Table className="min-w-[600px]">
                    <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Liters</TableHead>
                        <TableHead className="text-right">Odometer</TableHead>
                        <TableHead className="text-center">Entry</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {sortedReceipts.map((receipt) => (
                        <TableRow key={receipt.id}>
                        <TableCell className="whitespace-nowrap">{formatDate(receipt.date)}</TableCell>
                        <TableCell className="font-medium">{receipt.location}</TableCell>
                        <TableCell className="text-right whitespace-nowrap">{formatCurrency(receipt.amount, receipt.currency)}</TableCell>
                        <TableCell className="text-right whitespace-nowrap">{receipt.liters.toFixed(2)} L</TableCell>
                        <TableCell className="text-right whitespace-nowrap">{receipt.odometer} km</TableCell>
                         <TableCell className="text-center">
                          {receipt.imageUrl ? (
                             <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" title="View Receipt Image">
                                  <Camera className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-md">
                                <DialogHeader>
                                  <DialogTitle>Receipt for {receipt.location}</DialogTitle>
                                </DialogHeader>
                                <div className="relative w-full h-96 rounded-md overflow-hidden border-2 border-dashed border-border flex items-center justify-center bg-muted/50 mt-4">
                                    <Image src={receipt.imageUrl} alt={`Receipt for ${receipt.location}`} layout="fill" objectFit="contain" />
                                </div>
                              </DialogContent>
                            </Dialog>
                          ) : (
                            <div title="Manual Entry">
                              <FileText className="h-4 w-4 mx-auto text-muted-foreground" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                           <Button variant="ghost" size="icon" title="Edit Transaction" onClick={() => onEditReceipt(receipt)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" title="Delete Transaction">
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete this transaction.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => onDeleteReceipt(receipt.id!)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground">
                    <Gauge className="h-10 w-10 mb-2" />
                    <p>No transactions yet.</p>
                    <p className="text-sm">Upload a receipt or add one manually to get started.</p>
                </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

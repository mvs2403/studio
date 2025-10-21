"use client";

import React, { useState, useEffect, useMemo } from 'react';
import type { Receipt } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { extractDataFromReceipt } from '@/app/actions';
import ReceiptList from '@/components/receipt-list';
import BudgetTracker from '@/components/budget-tracker';
import SpendingAnalytics from '@/components/spending-analytics';
import ReceiptEntry from './receipt-entry';
import { ExtractReceiptDataOutput } from '@/ai/flows/extract-receipt-data';

const BUDGET_STORAGE_KEY = 'fuelwise_budget';
const RECEIPTS_STORAGE_KEY = 'fuelwise_receipts';

export default function Dashboard() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [budget, setBudget] = useState<number>(3000);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedBudget = localStorage.getItem(BUDGET_STORAGE_KEY);
      if (storedBudget) {
        setBudget(JSON.parse(storedBudget));
      }
      const storedReceipts = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      if (storedReceipts) {
        setReceipts(JSON.parse(storedReceipts));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
      toast({
        title: "Could not load saved data",
        description: "There was an error reading your saved budget and receipts.",
        variant: "destructive",
      });
    }
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budget));
    } catch (error) {
      console.error("Failed to save budget to localStorage", error);
    }
  }, [budget]);

  useEffect(() => {
    try {
        localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(receipts));
    } catch (error) {
        console.error("Failed to save receipts to localStorage", error);
    }
  }, [receipts]);

  const handleNewReceiptUpload = async (dataUri: string) => {
    setIsLoading(true);
    const result = await extractDataFromReceipt({ receiptDataUri: dataUri });
    
    if (result.error || !result.data) {
      toast({
        title: 'Extraction Failed',
        description: result.error,
        variant: 'destructive',
      });
    } else {
      const newReceipt: Receipt = {
        id: new Date().toISOString() + Math.random(),
        ...result.data,
        imageUrl: dataUri,
      };
      setReceipts(prev => [newReceipt, ...prev]);
      toast({
        title: 'Success!',
        description: `Added transaction from ${result.data.location}.`,
      });
    }
    setIsLoading(false);
  };

  const handleNewManualReceipt = (data: ExtractReceiptDataOutput) => {
    const newReceipt: Receipt = {
      id: new Date().toISOString() + Math.random(),
      ...data,
      imageUrl: '', // No image for manual entry
    };
    setReceipts(prev => [newReceipt, ...prev]);
    toast({
      title: 'Success!',
      description: `Added transaction from ${data.location}.`,
    });
  };

  const handleDeleteReceipt = (id: string) => {
    setReceipts(prev => prev.filter(receipt => receipt.id !== id));
    toast({
      title: 'Receipt Removed',
      description: 'The transaction has been deleted.',
    });
  };

  const currentMonthSpending = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return receipts
      .filter(receipt => {
        const receiptDate = new Date(receipt.date);
        return receiptDate.getMonth() === currentMonth && receiptDate.getFullYear() === currentYear;
      })
      .reduce((total, receipt) => total + receipt.amount, 0);
  }, [receipts]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <ReceiptEntry onNewReceiptUpload={handleNewReceiptUpload} onNewManualReceipt={handleNewManualReceipt} isLoading={isLoading} />
        <BudgetTracker
          budget={budget}
          onBudgetChange={setBudget}
          currentSpending={currentMonthSpending}
        />
      </div>
      <div className="lg:col-span-2 flex flex-col gap-6">
        <SpendingAnalytics receipts={receipts} />
        <ReceiptList receipts={receipts} onDeleteReceipt={handleDeleteReceipt} />
      </div>
    </div>
  );
}

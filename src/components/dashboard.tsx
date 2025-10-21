"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { Receipt } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { extractDataFromReceipt } from '@/app/actions';
import ReceiptList from '@/components/receipt-list';
import BudgetTracker from '@/components/budget-tracker';
import SpendingAnalytics from '@/components/spending-analytics';
import ReceiptEntry from './receipt-entry';
import { ExtractReceiptDataOutput } from '@/ai/flows/extract-receipt-data';
import { EditReceiptSheet } from './edit-receipt-sheet';

const BUDGET_STORAGE_KEY = 'fuelwise_budget';
const RECEIPTS_STORAGE_KEY = 'fuelwise_receipts';

type ToastInfo = {
  type: 'add' | 'update' | 'delete' | 'edit';
  location?: string;
};

export default function Dashboard() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [budget, setBudget] = useState<number>(3000);
  const [isLoading, setIsLoading] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const { toast } = useToast();
  const lastToastInfo = useRef<ToastInfo | null>(null);
  const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);


  // Effect for loading data from localStorage on initial render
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
      setStorageError("There was an error reading your saved budget and receipts.");
    }
  }, []);

  // Effect for showing toast on storage error
  useEffect(() => {
    if (storageError) {
      toast({
        title: "Could not load saved data",
        description: storageError,
        variant: "destructive",
      });
    }
  }, [storageError, toast]);

  // Effect for saving budget to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budget));
    } catch (error) {
      console.error("Failed to save budget to localStorage", error);
      setStorageError("Could not save your budget settings.");
    }
  }, [budget]);

  // Effect for saving receipts to localStorage and showing toasts
  useEffect(() => {
    try {
        localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(receipts));
        if (lastToastInfo.current) {
            const { type, location } = lastToastInfo.current;
            if (type === 'add' && location) {
                toast({
                    title: 'Success!',
                    description: `Added transaction from ${location}.`,
                });
            } else if (type === 'update' && location) {
                toast({
                    title: 'Transaction Updated',
                    description: `Updated transaction from ${location}.`,
                });
            } else if (type === 'delete') {
                toast({
                    title: 'Receipt Removed',
                    description: 'The transaction has been deleted.',
                });
            } else if (type === 'edit') {
              toast({
                  title: 'Transaction Updated',
                  description: 'Your changes have been saved.',
              });
            }
            lastToastInfo.current = null; // Reset after showing
        }
    } catch (error) {
        console.error("Failed to save receipts to localStorage", error);
        setStorageError("Could not save your receipts.");
    }
  }, [receipts, toast]);

  const addOrUpdateReceipt = (receiptData: ExtractReceiptDataOutput, imageUrl: string) => {
    let isUpdate = false;
    setReceipts(prev => {
      const existingReceiptIndex = prev.findIndex(
        (r) =>
          new Date(r.date).toDateString() === new Date(receiptData.date).toDateString() &&
          r.location.toLowerCase() === receiptData.location.toLowerCase() &&
          r.amount === receiptData.amount
      );

      let updatedReceipts;

      if (existingReceiptIndex !== -1) {
        // Update existing receipt
        isUpdate = true;
        updatedReceipts = [...prev];
        const existingReceipt = updatedReceipts[existingReceiptIndex];
        updatedReceipts[existingReceiptIndex] = {
          ...existingReceipt,
          ...receiptData,
          imageUrl: imageUrl || existingReceipt.imageUrl,
        };
      } else {
        // Add new receipt
        isUpdate = false;
        const newReceipt: Receipt = {
          id: new Date().toISOString() + Math.random(),
          ...receiptData,
          imageUrl,
        };
        updatedReceipts = [newReceipt, ...prev];
      }
      return updatedReceipts;
    });
    lastToastInfo.current = { type: isUpdate ? 'update' : 'add', location: receiptData.location };
  };
  
  const handleUpdateReceipt = (updatedReceipt: Receipt) => {
    setReceipts(prev => 
      prev.map(r => r.id === updatedReceipt.id ? updatedReceipt : r)
    );
    lastToastInfo.current = { type: 'edit' };
    setEditingReceipt(null);
  }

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
      addOrUpdateReceipt(result.data, dataUri);
    }
    setIsLoading(false);
  };

  const handleNewManualReceipt = (data: ExtractReceiptDataOutput) => {
    addOrUpdateReceipt(data, ''); // No image for manual entry
  };

  const handleDeleteReceipt = (id: string) => {
    setReceipts(prev => prev.filter(receipt => receipt.id !== id));
    lastToastInfo.current = { type: 'delete' };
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
    <>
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
          <ReceiptList receipts={receipts} onDeleteReceipt={handleDeleteReceipt} onEditReceipt={setEditingReceipt} />
        </div>
      </div>
      <EditReceiptSheet
        receipt={editingReceipt}
        isOpen={!!editingReceipt}
        onClose={() => setEditingReceipt(null)}
        onSave={handleUpdateReceipt}
      />
    </>
  );
}


"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useToast } from "@/hooks/use-toast";
import { extractDataFromReceipt } from '@/app/actions';
import ReceiptList from '@/components/receipt-list';
import BudgetTracker from '@/components/budget-tracker';
import SpendingAnalytics from '@/components/spending-analytics';
import ReceiptEntry from './receipt-entry';
import { ExtractReceiptDataOutput } from '@/ai/flows/extract-receipt-data';
import { EditReceiptSheet } from './edit-receipt-sheet';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, serverTimestamp, getDocs, query, where } from 'firebase/firestore';
import type { Receipt } from '@/lib/types';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';


export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  
  const receiptsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/fuel_receipts`) : null, [user, firestore]);
  const { data: receipts = [], isLoading: receiptsLoading } = useCollection<Receipt>(receiptsRef);

  const budgetsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/budgets`) : null, [user, firestore]);
  const { data: budgets, isLoading: budgetsLoading } = useCollection(budgetsRef);

  const [budget, setBudget] = useState<number>(3000);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);

  const currentMonthId = useMemo(() => new Date().toISOString().slice(0, 7), []); // YYYY-MM
  
  useEffect(() => {
    if (budgets && budgets.length > 0) {
      const currentMonthBudget = budgets.find(b => b.id === currentMonthId);
      if (currentMonthBudget) {
        setBudget(currentMonthBudget.amount);
      }
    }
  }, [budgets, currentMonthId]);

  const handleBudgetChange = (newBudget: number) => {
    setBudget(newBudget);
    if(user && firestore) {
      const budgetDocRef = doc(firestore, `users/${user.uid}/budgets`, currentMonthId);
      setDocumentNonBlocking(budgetDocRef, { amount: newBudget, month: currentMonthId }, { merge: true });
    }
  };
  
  const addOrUpdateReceipt = async (receiptData: ExtractReceiptDataOutput, imageUrl: string) => {
    if (!user || !firestore || !receiptsRef) return;
    
    // Check for duplicates
    const q = query(
      receiptsRef,
      where("date", "==", receiptData.date),
      where("location", "==", receiptData.location),
      where("amount", "==", receiptData.amount)
    );

    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      // Update existing receipt
      const docToUpdate = querySnapshot.docs[0];
      updateDocumentNonBlocking(docToUpdate.ref, { 
        ...receiptData, 
        imageUrl: imageUrl || docToUpdate.data().imageUrl,
        updatedAt: serverTimestamp(),
      });
      toast({
          title: 'Transaction Updated',
          description: `Updated transaction from ${receiptData.location}.`,
      });
    } else {
      // Add new receipt
      const newReceipt = {
        ...receiptData,
        imageUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      addDocumentNonBlocking(receiptsRef, newReceipt);
      toast({
          title: 'Success!',
          description: `Added transaction from ${receiptData.location}.`,
      });
    }
  };
  
  const handleUpdateReceipt = (updatedReceipt: Receipt) => {
    if (!user || !firestore || !updatedReceipt.id) return;
    const docRef = doc(firestore, `users/${user.uid}/fuel_receipts`, updatedReceipt.id);
    updateDocumentNonBlocking(docRef, { ...updatedReceipt, updatedAt: serverTimestamp() });
    setEditingReceipt(null);
    toast({
        title: 'Transaction Updated',
        description: 'Your changes have been saved.',
    });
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
      await addOrUpdateReceipt(result.data, dataUri);
    }
    setIsLoading(false);
  };

  const handleNewManualReceipt = async (data: ExtractReceiptDataOutput) => {
    await addOrUpdateReceipt(data, ''); // No image for manual entry
  };

  const handleDeleteReceipt = (id: string) => {
    if(!user || !firestore) return;
    const docRef = doc(firestore, `users/${user.uid}/fuel_receipts`, id);
    deleteDocumentNonBlocking(docRef);
    toast({
        title: 'Receipt Removed',
        description: 'The transaction has been deleted.',
    });
  };

  const currentMonthSpending = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return (receipts || [])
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
            onBudgetChange={handleBudgetChange}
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

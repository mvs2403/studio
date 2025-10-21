"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReceiptUploader from './receipt-uploader';
import ManualReceiptForm from './manual-receipt-form';
import { Upload, FilePlus } from 'lucide-react';
import type { ExtractReceiptDataOutput } from '@/ai/flows/extract-receipt-data';


interface ReceiptEntryProps {
  onNewReceiptUpload: (dataUri: string) => void;
  onNewManualReceipt: (data: ExtractReceiptDataOutput) => void;
  isLoading: boolean;
}

export default function ReceiptEntry({ onNewReceiptUpload, onNewManualReceipt, isLoading }: ReceiptEntryProps) {
  return (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
            <FilePlus className="h-5 w-5" />
            Add Transaction
            </CardTitle>
            <CardDescription>Upload a receipt or enter details manually.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload
                </TabsTrigger>
                <TabsTrigger value="manual">
                    <FilePlus className="mr-2 h-4 w-4" />
                    Manual
                </TabsTrigger>
            </TabsList>
            <TabsContent value="upload" className="pt-4">
                <ReceiptUploader onNewReceipt={onNewReceiptUpload} isLoading={isLoading} />
            </TabsContent>
            <TabsContent value="manual" className="pt-4">
                <ManualReceiptForm onNewManualReceipt={onNewManualReceipt} />
            </TabsContent>
            </Tabs>
        </CardContent>
    </Card>
  );
}

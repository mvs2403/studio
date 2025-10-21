"use client";

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Loader2, Image as ImageIcon } from 'lucide-react';

interface ReceiptUploaderProps {
  onNewReceipt: (dataUri: string) => void;
  isLoading: boolean;
}

export default function ReceiptUploader({ onNewReceipt, isLoading }: ReceiptUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (preview) {
      onNewReceipt(preview);
      // Reset after submission
      setFile(null);
      setPreview(null);
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Receipt
        </CardTitle>
        <CardDescription>Take a picture of your petrol receipt to add a new transaction.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="receipt-upload">Receipt Image</Label>
            <Input
              id="receipt-upload"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="file:text-primary-foreground"
              disabled={isLoading}
            />
          </div>
          {preview && (
            <div className="relative w-full h-48 rounded-md overflow-hidden border-2 border-dashed border-border flex items-center justify-center bg-muted/50">
                <Image src={preview} alt="Receipt preview" layout="fill" objectFit="contain" />
            </div>
          )}
          {!preview && (
            <div className="relative w-full h-48 rounded-md overflow-hidden border-2 border-dashed border-border flex flex-col items-center justify-center bg-muted/50 text-muted-foreground">
                <ImageIcon className="h-10 w-10 mb-2" />
                <p>Image preview will appear here</p>
            </div>
          )}
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={!preview || isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              'Extract Data'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

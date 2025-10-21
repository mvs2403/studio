"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Wallet, Check, Edit } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";

interface BudgetTrackerProps {
  budget: number;
  onBudgetChange: (newBudget: number) => void;
  currentSpending: number;
}

export default function BudgetTracker({ budget, onBudgetChange, currentSpending }: BudgetTrackerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState(String(budget));
  const { toast } = useToast();

  const progress = budget > 0 ? (currentSpending / budget) * 100 : 0;
  const remaining = budget - currentSpending;

  const handleSave = () => {
    const budgetValue = parseFloat(newBudget);
    if (!isNaN(budgetValue) && budgetValue > 0) {
      onBudgetChange(budgetValue);
      setIsEditing(false);
      toast({
        title: "Budget Updated",
        description: `Your new monthly budget is ${formatCurrency(budgetValue)}.`,
      });
    } else {
        toast({
            title: "Invalid Input",
            description: "Please enter a valid positive number for your budget.",
            variant: "destructive",
        });
    }
  };

  const formatCurrency = (amount: number, currency = 'ZAR') => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };
  
  const progressColor = progress > 100 ? "bg-destructive" : "bg-primary";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Monthly Budget
        </CardTitle>
        <CardDescription>Keep an eye on your spending this month.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <div className="relative h-4 w-full overflow-hidden rounded-full bg-secondary">
                <Progress value={progress} className="h-full" indicatorClassName={progressColor} />
            </div>
            <div className="flex justify-between text-sm">
                <span className="font-medium">{formatCurrency(currentSpending)}</span>
                <span className="text-muted-foreground"> of {formatCurrency(budget)}</span>
            </div>
        </div>
        
        {remaining >= 0 ? (
          <p className="text-sm text-center text-muted-foreground">You have <span className="font-semibold text-green-600">{formatCurrency(remaining)}</span> left.</p>
        ) : (
          <p className="text-sm text-center text-muted-foreground">You are <span className="font-semibold text-red-600">{formatCurrency(Math.abs(remaining))}</span> over budget.</p>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-2">
        <Label htmlFor="budget-input" className="text-xs">Set Your Budget</Label>
        <div className="flex w-full items-center gap-2">
          <Input
            id="budget-input"
            type="number"
            value={newBudget}
            onChange={(e) => setNewBudget(e.target.value)}
            disabled={!isEditing}
            className="disabled:opacity-100 disabled:cursor-default"
          />
          {isEditing ? (
            <Button size="icon" onClick={handleSave} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Check className="h-4 w-4" />
            </Button>
          ) : (
            <Button size="icon" variant="outline" onClick={() => setIsEditing(true)}>
              <Edit className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

// Custom Progress component to allow indicator color change
const CustomProgress = React.forwardRef<
  React.ElementRef<typeof Progress>,
  React.ComponentPropsWithoutRef<typeof Progress> & { indicatorClassName?: string }
>(({ className, value, indicatorClassName, ...props }, ref) => (
  <Progress ref={ref} className={className} value={value} {...props}>
    <Progress.Indicator
      className={`h-full w-full flex-1 transition-all ${indicatorClassName}`}
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </Progress>
));
CustomProgress.displayName = "CustomProgress";
import Dashboard from "@/components/dashboard";
import { Fuel } from "lucide-react";

export default function Home() {
  return (
    <main className="container mx-auto p-4 md:p-8">
       <header className="mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-lg">
            <Fuel className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">FuelWise</h1>
        </div>
        <p className="mt-2 text-muted-foreground">
          Your smart assistant for tracking petrol spending and staying on budget.
        </p>
      </header>
      <Dashboard />
    </main>
  );
}

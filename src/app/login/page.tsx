
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getAuth,
  signInAnonymously,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Fuel, Mail, KeyRound, User as UserIcon } from 'lucide-react';
import { useFirebase } from '@/firebase';

// Inline SVGs for provider icons
const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083L43.595 20L42 20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.012 36.49 44 30.823 44 24c0-1.341-.138-2.65-.389-3.917z" />
  </svg>
);

const AppleIcon = () => (
    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
        <path d="M12.01,2.07c-2.02,0-3.03,1.3-4.04,2.61c-1.02,1.31-2.03,3.01-2.03,4.83c0,2.37,1.17,3.75,2.98,3.75 c0.88,0,1.52-0.5,2.53-0.5s1.61,0.5,2.57,0.5c1.81,0,3.03-1.38,3.03-3.75c0-2.31-1.63-3.8-2.98-3.8c-0.63,0-1.45,0.4-2.03,0.4 c-0.58,0-1.22-0.4-1.93-0.4c-0.01,0-0.02,0-0.03,0C13.52,6.01,14.02,3.95,12.01,2.07z M14.3,0C12.39,0,10.74,1.12,9.6,2.61 c-1.03,1.37-2.3,3.34-2.3,5.55c0,3.4,2.2,4.8,4.64,4.8c1.17,0,2.02-0.74,3.2-0.74s2,0.74,3.2,0.74c2.4,0,4.6-1.4,4.6-4.8 c0-3.08-2.73-5.22-5.04-5.22C16.51,2.74,15.65,0,14.3,0z" />
    </svg>
);


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const { auth } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();

  const handleAuthAction = async (action: Promise<any>, successMessage: string) => {
    setIsSigningIn(true);
    try {
      await action;
      toast({
        title: 'Success',
        description: successMessage,
      });
      router.push('/');
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Authentication Failed',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleEmailSignUp = () => {
    handleAuthAction(
      createUserWithEmailAndPassword(auth, email, password),
      'Account created successfully! Welcome.'
    );
  };
  
  const handleEmailSignIn = () => {
    handleAuthAction(
      signInWithEmailAndPassword(auth, email, password),
      'Signed in successfully! Welcome back.'
    );
  };

  const handleGoogleSignIn = () => {
    const provider = new GoogleAuthProvider();
    handleAuthAction(signInWithPopup(auth, provider), 'Signed in with Google successfully.');
  };
  
  const handleAppleSignIn = () => {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
    handleAuthAction(signInWithPopup(auth, provider), 'Signed in with Apple successfully.');
  };

  const handleAnonymousSignIn = () => {
    handleAuthAction(signInAnonymously(auth), 'Signed in anonymously.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/20 p-3 rounded-lg w-fit mb-4">
            <Fuel className="h-10 w-10 text-primary" />
          </div>
          <CardTitle>Welcome to Fuel Tracker</CardTitle>
          <CardDescription>Sign in to track your fuel expenses.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="email">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="social">Social & Anynomous</TabsTrigger>
            </TabsList>
            <TabsContent value="email" className="pt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email"><Mail className="inline-block mr-2" />Email</Label>
                  <Input id="email" type="email" placeholder="m@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSigningIn} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password"><KeyRound className="inline-block mr-2" />Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSigningIn} />
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleEmailSignIn} className="w-full" disabled={isSigningIn}>
                        Sign In
                    </Button>
                    <Button onClick={handleEmailSignUp} variant="secondary" className="w-full" disabled={isSigningIn}>
                        Sign Up
                    </Button>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="social" className="pt-4">
              <div className="space-y-4">
                <Button onClick={handleGoogleSignIn} variant="outline" className="w-full" disabled={isSigningIn}>
                  <GoogleIcon /> Sign in with Google
                </Button>
                <Button onClick={handleAppleSignIn} variant="outline" className="w-full" disabled={isSigningIn}>
                  <AppleIcon /> Sign in with Apple
                </Button>
                <Button onClick={handleAnonymousSignIn} variant="secondary" className="w-full" disabled={isSigningIn}>
                  <UserIcon /> Continue Anonymously
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="text-center text-xs text-muted-foreground justify-center">
            <p>Your smart assistant for tracking fuel spending.</p>
        </CardFooter>
      </Card>
    </div>
  );
}




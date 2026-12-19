'use client';

import React, { createContext, useContext } from 'react';
import { clearDemoState } from '@/lib/demo-store';

export interface DemoContextValue {
  isDemo: boolean;
  userName: string;
  partnerName: string;
  exitDemoToLogin: () => void;
}

const DemoContext = createContext<DemoContextValue>({
  isDemo: false,
  userName: 'You',
  partnerName: 'your partner',
  exitDemoToLogin: () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },
});

export function DemoProvider({
  isDemo,
  userName = 'You',
  partnerName = 'your partner',
  children,
}: {
  isDemo: boolean;
  userName?: string;
  partnerName?: string;
  children: React.ReactNode;
}) {
  const exitDemoToLogin = () => {
    clearDemoState();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  return (
    <DemoContext.Provider value={{ isDemo, userName, partnerName, exitDemoToLogin }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  return useContext(DemoContext);
}

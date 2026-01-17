'use client';

import '@/lib/polyfills';

import { DynamicContextProvider } from '@dynamic-labs/sdk-react-core';
import { TonWalletConnectors } from '@dynamic-labs/ton';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DynamicContextProvider
      settings={{
        environmentId: process.env.NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID!,
        apiBaseUrl: process.env.NEXT_PUBLIC_DYNAMIC_API_BASE_URL,
        walletConnectors: [TonWalletConnectors],
      }}
    >
      {children}
    </DynamicContextProvider>
  );
}


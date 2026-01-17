# Dynamic WaaS TON Wallet Example

A demo application showcasing [Dynamic](https://dynamic.xyz) Wallet-as-a-Service (WaaS) integration with TON blockchain. This example demonstrates how to create embedded TON wallets, send transactions, transfer Jettons, and generate TON Connect proofs.

![Dynamic SDK](https://img.shields.io/badge/Dynamic-4.54.0-6366f1)
![TON](https://img.shields.io/badge/TON-Blockchain-0098EA)

## Getting Started

### Prerequisites

- Node.js 18+
- A [Dynamic](https://app.dynamic.xyz) account with:
  - [Embedded Wallets enabled](https://www.dynamic.xyz/docs/wallets/embedded-wallets/mpc/setup) with TON chain selected
  - TON wallet connectors configured

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Required: Your Dynamic environment ID
NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID=your-environment-id

# Optional: Custom Dynamic API base URL
# NEXT_PUBLIC_DYNAMIC_API_BASE_URL=https://app.dynamic.xyz/api/v0

# Optional: Custom TON RPC endpoint
# NEXT_PUBLIC_TON_RPC_URL=https://toncenter.com/api/v2/jsonRPC?api_key=YOUR_API_KEY
```

### Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Key Implementation Details

### Dynamic SDK Setup

The Dynamic SDK is configured with TON wallet connectors in `providers.tsx`:

```tsx
import { DynamicContextProvider } from '@dynamic-labs/sdk-react-core';
import { TonWalletConnectors } from '@dynamic-labs/ton';

<DynamicContextProvider
  settings={{
    environmentId: process.env.NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID!,
    walletConnectors: [TonWalletConnectors],
  }}
>
  {children}
</DynamicContextProvider>
```

### Creating Embedded Wallets

```tsx
import { useDynamicWaas } from '@dynamic-labs/sdk-react-core';
import { ChainEnum } from '@dynamic-labs/sdk-api-core';

const { createWalletAccount } = useDynamicWaas();

await createWalletAccount([ChainEnum.Ton]);
```

### Sending TON

```tsx
import { isTonWallet } from '@dynamic-labs/ton';

if (isTonWallet(primaryWallet)) {
  const txHash = await primaryWallet.sendBalance({
    amount: '0.1',
    toAddress: 'UQ...',
  });
}
```

### Sending Jettons

```tsx
if (isTonWallet(primaryWallet)) {
  const txHash = await primaryWallet.sendJetton({
    jettonMasterAddress: 'EQ...', // Jetton contract address
    recipientAddress: 'UQ...',
    jettonAmount: BigInt(1000000), // Amount in smallest units
    forwardTonAmount: BigInt(50000000), // 0.05 TON for gas
    forwardPayload: 'optional memo',
  });
}
```

### Generating TON Connect Proof

```tsx
if (isTonWallet(primaryWallet)) {
  const proof = await primaryWallet.generateTonConnectProof('your-challenge-payload');
  // Send proof to your backend for verification
}
```

## Documentation

- [Dynamic TON Documentation](https://www.dynamic.xyz/docs/wallets/using-wallets/ton/overview)
- [Send TON Guide](https://www.dynamic.xyz/docs/wallets/using-wallets/ton/send-ton)
- [Send Jettons Guide](https://www.dynamic.xyz/docs/wallets/using-wallets/ton/send-jettons)
- [TON Connect Proof Guide](https://www.dynamic.xyz/docs/wallets/using-wallets/ton/generate-ton-connect-proof)

## License

MIT

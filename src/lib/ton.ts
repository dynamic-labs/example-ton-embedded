const TON_RPC_URL = process.env.NEXT_PUBLIC_TON_RPC_URL || 'https://toncenter.com/api/v2/jsonRPC';

export async function getBalance(address: string): Promise<string> {
  try {
    const response = await fetch(TON_RPC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: 1,
        jsonrpc: '2.0',
        method: 'getAddressBalance',
        params: {
          address: address,
        },
      }),
    });

    const data = await response.json();
    
    if (data.error) {
      console.error('TON RPC Error:', data.error);
      return '0';
    }

    const balanceInNanoTon = BigInt(data.result || '0');
    const balanceInTon = Number(balanceInNanoTon) / 1e9;
    
    return balanceInTon.toFixed(4);
  } catch (error) {
    console.error('Error fetching balance:', error);
    return '0';
  }
}

export function formatAddress(address: string): string {
  if (!address) return '';
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}


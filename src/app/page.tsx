'use client';

import '@/lib/polyfills';

import { useState, useEffect, useCallback } from 'react';
import { useDynamicContext, useUserWallets, DynamicWidget, useDynamicWaas, useSwitchWallet } from '@dynamic-labs/sdk-react-core';
import { ChainEnum } from '@dynamic-labs/sdk-api-core';
import { isTonWallet, TonConnectProof } from '@dynamic-labs/ton';
import { getBalance, formatAddress } from '@/lib/ton';

export default function Home() {
  const { user, primaryWallet, setShowAuthFlow } = useDynamicContext();
  const userWallets = useUserWallets();
  const { createWalletAccount } = useDynamicWaas();
  const switchWallet = useSwitchWallet();
  
  const tonWallets = userWallets.filter(wallet => wallet.chain === 'TON');
  
  const [creatingWallet, setCreatingWallet] = useState(false);
  const [switchingWalletId, setSwitchingWalletId] = useState<string | null>(null);
  
  const [balance, setBalance] = useState<string>('0');
  const [loadingBalance, setLoadingBalance] = useState(false);

  const [sendTonAddress, setSendTonAddress] = useState('');
  const [sendTonAmount, setSendTonAmount] = useState('');
  const [sendingTon, setSendingTon] = useState(false);
  const [sendTonResult, setSendTonResult] = useState<string | null>(null);

  const [jettonMasterAddress, setJettonMasterAddress] = useState('');
  const [jettonRecipient, setJettonRecipient] = useState('');
  const [jettonAmount, setJettonAmount] = useState('');
  const [jettonDecimals, setJettonDecimals] = useState('6'); // USDT uses 6 decimals, most jettons use 9
  const [jettonForwardTon, setJettonForwardTon] = useState('0.05');
  const [jettonMemo, setJettonMemo] = useState('');
  const [sendingJetton, setSendingJetton] = useState(false);
  const [sendJettonResult, setSendJettonResult] = useState<string | null>(null);

  const [proofPayload, setProofPayload] = useState('ton-proof');
  const [generatingProof, setGeneratingProof] = useState(false);
  const [proof, setProof] = useState<TonConnectProof | null>(null);

  const [activeTab, setActiveTab] = useState<'send' | 'jetton' | 'proof'>('send');

  const fetchBalance = useCallback(async () => {
    if (!primaryWallet || !isTonWallet(primaryWallet)) return;
    
    setLoadingBalance(true);
    try {
      const address = primaryWallet.address;
      const bal = await getBalance(address);
      setBalance(bal);
    } catch (error) {
      console.error('Error fetching balance:', error);
    } finally {
      setLoadingBalance(false);
    }
  }, [primaryWallet]);

  useEffect(() => {
    if (primaryWallet && isTonWallet(primaryWallet)) {
      fetchBalance();
    }
  }, [primaryWallet, fetchBalance]);

  const handleCreateWallet = async () => {
    setCreatingWallet(true);
    try {
      await createWalletAccount([ChainEnum.Ton]);
    } catch (error) {
      console.error('Error creating wallet:', error);
      alert(`Error creating wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setCreatingWallet(false);
    }
  };

  const handleSwitchWallet = async (walletId: string) => {
    setSwitchingWalletId(walletId);
    try {
      await switchWallet(walletId);
    } catch (error) {
      console.error('Error switching wallet:', error);
      alert(`Error switching wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSwitchingWalletId(null);
    }
  };

  const handleSendTon = async () => {
    if (!primaryWallet || !isTonWallet(primaryWallet)) {
      alert('TON wallet not found');
      return;
    }
    
    setSendingTon(true);
    setSendTonResult(null);
    
    try {
      const txHash = await primaryWallet.sendBalance({
        amount: sendTonAmount,
        toAddress: sendTonAddress,
      });
      setSendTonResult(`Success! TX: ${txHash}`);
      setSendTonAddress('');
      setSendTonAmount('');
      setTimeout(fetchBalance, 3000);
    } catch (error) {
      console.error('Error sending TON:', error);
      setSendTonResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSendingTon(false);
    }
  };

  const handleSendJetton = async () => {
    if (!primaryWallet || !isTonWallet(primaryWallet)) {
      alert('TON wallet not found');
      return;
    }
    
    setSendingJetton(true);
    setSendJettonResult(null);
    
    try {
      const decimals = parseInt(jettonDecimals) || 9;
      const jettonAmountBigInt = BigInt(Math.floor(parseFloat(jettonAmount) * Math.pow(10, decimals)));
      const forwardTonBigInt = BigInt(Math.floor(parseFloat(jettonForwardTon) * 1e9));
      
      const txHash = await primaryWallet.sendJetton({
        jettonMasterAddress: jettonMasterAddress,
        recipientAddress: jettonRecipient,
        jettonAmount: jettonAmountBigInt,
        forwardTonAmount: forwardTonBigInt,
        forwardPayload: jettonMemo || undefined,
      });
      
      setSendJettonResult(`Success! TX: ${txHash}`);
      setJettonMasterAddress('');
      setJettonRecipient('');
      setJettonAmount('');
      setJettonMemo('');
      setTimeout(fetchBalance, 3000);
    } catch (error) {
      console.error('Error sending Jetton:', error);
      setSendJettonResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSendingJetton(false);
    }
  };

  const handleGenerateProof = async () => {
    if (!primaryWallet || !isTonWallet(primaryWallet)) {
      alert('TON wallet not found');
      return;
    }
    
    setGeneratingProof(true);
    setProof(null);
    
    try {
      const generatedProof = await primaryWallet.generateTonConnectProof(proofPayload);
      setProof(generatedProof);
    } catch (error) {
      console.error('Error generating proof:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setGeneratingProof(false);
    }
  };

  // Login Screen
  if (!user) {
  return (
      <main style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0f 0%, #0d1117 50%, #0a0a0f 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          right: '-10%',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(0,152,234,0.15) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(60px)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30%',
          left: '-15%',
          width: '800px',
          height: '800px',
          background: 'radial-gradient(circle, rgba(0,152,234,0.08) 0%, transparent 60%)',
          borderRadius: '50%',
          filter: 'blur(80px)',
        }} />
        
        <section style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 10,
          padding: '48px',
        }}>
          <h1 style={{
            fontSize: '72px',
            fontWeight: 800,
            lineHeight: 1,
            margin: 0,
            marginBottom: '48px',
            color: '#0098EA',
            letterSpacing: '-2px',
            textAlign: 'center',
          }}>
            Dynamic TON Embedded Wallet
          </h1>
          
          <DynamicWidget />
        </section>
        
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </main>
    );
  }

  // Dashboard
  return (
    <main style={{
      minHeight: '100vh',
      background: '#050507',
      color: '#ffffff',
    }}>
      {/* Top Bar */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '72px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        background: 'rgba(5,5,7,0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        zIndex: 100,
      }}>
        <span style={{ fontWeight: 700, fontSize: '18px', letterSpacing: '-0.5px' }}>TON Demo</span>
        
        <DynamicWidget />
      </header>

      {/* Main Content */}
      <div style={{
        minHeight: '100vh',
        maxWidth: '640px',
        margin: '0 auto',
        padding: '96px 20px 40px',
      }}>
        {/* Balance and Wallets Row */}
        <div style={{
          display: 'flex',
          gap: '16px',
          marginBottom: '32px',
          flexWrap: 'wrap',
        }}>
          {/* Balance Card */}
          <article style={{
            flex: '1 1 280px',
            background: 'linear-gradient(135deg, rgba(0,152,234,0.15) 0%, rgba(0,212,255,0.05) 100%)',
            border: '1px solid rgba(0,152,234,0.2)',
            borderRadius: '16px',
            padding: '20px',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Balance
              </span>
              <button
                onClick={fetchBalance}
                disabled={loadingBalance}
                style={{
                  background: 'rgba(0,152,234,0.1)',
                  border: '1px solid rgba(0,152,234,0.3)',
                  borderRadius: '6px',
                  cursor: loadingBalance ? 'not-allowed' : 'pointer',
                  padding: '5px 10px',
                  opacity: loadingBalance ? 0.6 : 1,
                  color: '#0098EA',
                  fontSize: '11px',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                }}
              >
                {loadingBalance ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
            
            <div style={{ 
              fontSize: '32px', 
              fontWeight: 800, 
              marginBottom: '8px',
              letterSpacing: '-1px',
            }}>
              {loadingBalance ? '...' : balance}
              <span style={{ fontSize: '16px', fontWeight: 500, marginLeft: '6px', color: '#0098EA' }}>TON</span>
            </div>
            
            <div style={{
              fontFamily: 'monospace',
              fontSize: '11px',
              color: 'rgba(255,255,255,0.4)',
              padding: '6px 10px',
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '6px',
            }}>
              {primaryWallet ? primaryWallet.address : 'No wallet'}
            </div>
          </article>

          {/* Wallets Card */}
          <article style={{
            flex: '1 1 280px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px',
            padding: '20px',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Wallets
              </span>
              <button
                onClick={handleCreateWallet}
                disabled={creatingWallet}
                style={{
                  background: 'transparent',
                  border: '1px dashed rgba(255,255,255,0.2)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  color: 'rgba(255,255,255,0.6)',
                  fontSize: '11px',
                  cursor: creatingWallet ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  opacity: creatingWallet ? 0.6 : 1,
                }}
              >
                {creatingWallet ? 'Creating...' : '+ Add'}
              </button>
            </div>

            {tonWallets.length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', margin: 0 }}>
                No TON wallets connected
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {tonWallets.map((wallet, idx) => {
                  const isPrimary = primaryWallet?.address === wallet.address;
                  const isSwitching = switchingWalletId === wallet.id;
                  
                  return (
                    <div
                      key={wallet.id || idx}
                      style={{
                        padding: '12px',
                        background: isPrimary 
                          ? 'rgba(0,152,234,0.1)' 
                          : 'rgba(255,255,255,0.02)',
                        border: isPrimary
                          ? '1px solid rgba(0,152,234,0.3)'
                          : '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '10px',
                        cursor: isPrimary || isSwitching ? 'default' : 'pointer',
                        transition: 'all 0.2s',
                        opacity: isSwitching ? 0.6 : 1,
                      }}
                      onClick={() => {
                        if (!isPrimary && wallet.id && !isSwitching) {
                          handleSwitchWallet(wallet.id);
                        }
                      }}
                      title={isPrimary ? 'Current primary wallet' : 'Click to set as primary'}
                    >
                      <div style={{ 
                        fontSize: '10px', 
                        color: isPrimary ? '#0098EA' : 'rgba(255,255,255,0.4)',
                        marginBottom: '4px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        {isSwitching ? '● Switching...' : isPrimary ? '● Primary' : `Wallet ${idx + 1} · Click to select`}
                      </div>
                      <div style={{ fontFamily: 'monospace', fontSize: '11px', color: 'rgba(255,255,255,0.7)' }}>
                        {formatAddress(wallet.address)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        </div>

        {/* Tab Navigation */}
        <nav style={{
          display: 'flex',
          gap: '4px',
          marginBottom: '24px',
          background: 'rgba(255,255,255,0.03)',
          padding: '4px',
          borderRadius: '12px',
          width: '100%',
          overflowX: 'auto',
        }}>
          {[
            { id: 'send', label: 'Send TON' },
            { id: 'jetton', label: 'Jettons' },
            { id: 'proof', label: 'TON Connect Proof' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              style={{
                flex: 1,
                padding: '12px 16px',
                background: activeTab === tab.id ? 'rgba(0,152,234,0.15)' : 'transparent',
                border: activeTab === tab.id ? '1px solid rgba(0,152,234,0.3)' : '1px solid transparent',
                borderRadius: '8px',
                color: activeTab === tab.id ? '#ffffff' : 'rgba(255,255,255,0.5)',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>

          {/* Send TON Panel */}
          {activeTab === 'send' && (
            <article>
              <header style={{ marginBottom: '32px' }}>
                <h2 style={{ 
                  fontSize: '28px', 
                  fontWeight: 700, 
                  marginBottom: '8px',
                  letterSpacing: '-0.5px',
                }}>
                  Send TON
                </h2>
                <a 
                  href="https://www.dynamic.xyz/docs/wallets/using-wallets/ton/send-ton"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '13px',
                    color: '#0098EA',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    opacity: 0.8,
                    transition: 'opacity 0.2s',
                  }}
                >
                  View implementation guide →
                </a>
              </header>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'rgba(255,255,255,0.5)',
                    marginBottom: '10px',
                  }}>
                    Recipient
                  </label>
              <input
                type="text"
                value={sendTonAddress}
                onChange={(e) => setSendTonAddress(e.target.value)}
                placeholder="UQ... or EQ..."
                    style={{
                      width: '100%',
                      padding: '18px 20px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '14px',
                      color: '#ffffff',
                      fontSize: '15px',
                      fontFamily: 'monospace',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box',
                    }}
                  />
                </fieldset>

                <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'rgba(255,255,255,0.5)',
                    marginBottom: '10px',
                  }}>
                    Amount
                  </label>
                  <div style={{ position: 'relative' }}>
              <input
                type="number"
                value={sendTonAmount}
                onChange={(e) => setSendTonAmount(e.target.value)}
                      placeholder="0.00"
                step="0.01"
                min="0"
                      style={{
                        width: '100%',
                        padding: '18px 20px',
                        paddingRight: '80px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '14px',
                        color: '#ffffff',
                        fontSize: '24px',
                        fontWeight: 600,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <span style={{
                      position: 'absolute',
                      right: '20px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#0098EA',
                      fontWeight: 600,
                    }}>
                      TON
                    </span>
            </div>
                </fieldset>

              <button
                onClick={handleSendTon}
                disabled={sendingTon || !sendTonAddress || !sendTonAmount}
                  style={{
                    width: '100%',
                    padding: '20px',
                    background: sendingTon || !sendTonAddress || !sendTonAmount
                      ? 'rgba(255,255,255,0.1)'
                      : 'linear-gradient(135deg, #0098EA 0%, #00B4FF 100%)',
                    border: 'none',
                    borderRadius: '14px',
                    color: '#ffffff',
                    fontSize: '16px',
                    fontWeight: 600,
                    cursor: sendingTon || !sendTonAddress || !sendTonAmount ? 'not-allowed' : 'pointer',
                    marginTop: '16px',
                    opacity: sendingTon || !sendTonAddress || !sendTonAmount ? 0.5 : 1,
                    transition: 'all 0.2s',
                  }}
                >
                  {sendingTon ? '● Sending...' : 'Send Transaction'}
              </button>

            {sendTonResult && (
                  <output style={{
                    padding: '16px 20px',
                    background: sendTonResult.startsWith('Success') 
                      ? 'rgba(34,197,94,0.1)' 
                      : 'rgba(239,68,68,0.1)',
                    border: `1px solid ${sendTonResult.startsWith('Success') ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                    borderRadius: '12px',
                    color: sendTonResult.startsWith('Success') ? '#22c55e' : '#ef4444',
                    fontSize: '14px',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all',
                  }}>
                {sendTonResult}
                  </output>
                )}
              </div>
            </article>
          )}

          {/* Jetton Panel */}
          {activeTab === 'jetton' && (
            <article>
              <header style={{ marginBottom: '32px' }}>
                <h2 style={{ 
                  fontSize: '28px', 
                  fontWeight: 700, 
                  marginBottom: '8px',
                  letterSpacing: '-0.5px',
                }}>
                  Send Jetton
                </h2>
                <a 
                  href="https://www.dynamic.xyz/docs/wallets/using-wallets/ton/send-jettons"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '13px',
                    color: '#0098EA',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    opacity: 0.8,
                    transition: 'opacity 0.2s',
                  }}
                >
                  View implementation guide →
                </a>
              </header>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'rgba(255,255,255,0.5)',
                    marginBottom: '10px',
                  }}>
                    Jetton Contract
                  </label>
              <input
                type="text"
                value={jettonMasterAddress}
                onChange={(e) => setJettonMasterAddress(e.target.value)}
                    placeholder="EQ... (Master contract address)"
                    style={{
                      width: '100%',
                      padding: '16px 18px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </fieldset>

                <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'rgba(255,255,255,0.5)',
                    marginBottom: '10px',
                  }}>
                    Recipient
                  </label>
              <input
                type="text"
                value={jettonRecipient}
                onChange={(e) => setJettonRecipient(e.target.value)}
                placeholder="UQ... or EQ..."
                    style={{
                      width: '100%',
                      padding: '16px 18px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '13px',
                      fontFamily: 'monospace',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </fieldset>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                  <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      color: 'rgba(255,255,255,0.5)',
                      marginBottom: '10px',
                    }}>
                      Amount
                    </label>
                <input
                  type="number"
                  value={jettonAmount}
                  onChange={(e) => setJettonAmount(e.target.value)}
                      placeholder="0"
                  step="0.000001"
                  min="0"
                      style={{
                        width: '100%',
                        padding: '16px 18px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '16px',
                        fontWeight: 600,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </fieldset>

                  <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      color: 'rgba(255,255,255,0.5)',
                      marginBottom: '10px',
                    }}>
                      Decimals
                    </label>
                <input
                  type="number"
                  value={jettonDecimals}
                  onChange={(e) => setJettonDecimals(e.target.value)}
                  placeholder="6"
                  step="1"
                  min="0"
                  max="18"
                      style={{
                        width: '100%',
                        padding: '16px 18px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '16px',
                        fontWeight: 600,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </fieldset>

                  <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      color: 'rgba(255,255,255,0.5)',
                      marginBottom: '10px',
                    }}>
                      Forward TON
                    </label>
                <input
                  type="number"
                  value={jettonForwardTon}
                  onChange={(e) => setJettonForwardTon(e.target.value)}
                  placeholder="0.05"
                  step="0.01"
                  min="0"
                      style={{
                        width: '100%',
                        padding: '16px 18px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '16px',
                        fontWeight: 600,
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </fieldset>
            </div>
            
                <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'rgba(255,255,255,0.5)',
                    marginBottom: '10px',
                  }}>
                    Memo <span style={{ opacity: 0.5 }}>(optional)</span>
                  </label>
              <input
                type="text"
                value={jettonMemo}
                onChange={(e) => setJettonMemo(e.target.value)}
                    placeholder="Add a note..."
                    style={{
                      width: '100%',
                      padding: '16px 18px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </fieldset>

              <button
                onClick={handleSendJetton}
                disabled={sendingJetton || !jettonMasterAddress || !jettonRecipient || !jettonAmount}
                  style={{
                    width: '100%',
                    padding: '20px',
                    background: sendingJetton || !jettonMasterAddress || !jettonRecipient || !jettonAmount
                      ? 'rgba(255,255,255,0.1)'
                      : 'linear-gradient(135deg, #0098EA 0%, #00B4FF 100%)',
                    border: 'none',
                    borderRadius: '14px',
                    color: '#ffffff',
                    fontSize: '16px',
                    fontWeight: 600,
                    cursor: sendingJetton || !jettonMasterAddress || !jettonRecipient || !jettonAmount ? 'not-allowed' : 'pointer',
                    marginTop: '8px',
                    opacity: sendingJetton || !jettonMasterAddress || !jettonRecipient || !jettonAmount ? 0.5 : 1,
                    transition: 'all 0.2s',
                  }}
                >
                  {sendingJetton ? '● Sending...' : 'Send Jetton'}
              </button>
            
            {sendJettonResult && (
                  <output style={{
                    padding: '16px 20px',
                    background: sendJettonResult.startsWith('Success') 
                      ? 'rgba(34,197,94,0.1)' 
                      : 'rgba(239,68,68,0.1)',
                    border: `1px solid ${sendJettonResult.startsWith('Success') ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                    borderRadius: '12px',
                    color: sendJettonResult.startsWith('Success') ? '#22c55e' : '#ef4444',
                    fontSize: '14px',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all',
                  }}>
                {sendJettonResult}
                  </output>
                )}
              </div>
            </article>
          )}

          {/* Proof Panel */}
          {activeTab === 'proof' && (
            <article>
              <header style={{ marginBottom: '32px' }}>
                <h2 style={{ 
                  fontSize: '28px', 
                  fontWeight: 700, 
                  marginBottom: '8px',
                  letterSpacing: '-0.5px',
                }}>
                  TON Connect Proof
                </h2>
                <a 
                  href="https://www.dynamic.xyz/docs/wallets/using-wallets/ton/generate-ton-connect-proof"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '13px',
                    color: '#0098EA',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    opacity: 0.8,
                    transition: 'opacity 0.2s',
                  }}
                >
                  View implementation guide →
                </a>
              </header>

              <div style={{
                padding: '20px',
                background: 'rgba(0,152,234,0.05)',
                border: '1px solid rgba(0,152,234,0.15)',
                borderRadius: '12px',
                marginBottom: '28px',
              }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
                    The proof demonstrates wallet ownership. Your backend sends a challenge payload, 
                    and this generates a signed proof that can be verified server-side.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: 'rgba(255,255,255,0.5)',
                    marginBottom: '10px',
                  }}>
                    Challenge Payload
                  </label>
            <input
              type="text"
              value={proofPayload}
              onChange={(e) => setProofPayload(e.target.value)}
              placeholder="authentication-challenge"
                    style={{
                      width: '100%',
                      padding: '18px 20px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '14px',
                      color: '#ffffff',
                      fontSize: '15px',
                      fontFamily: 'monospace',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </fieldset>

              <button
                onClick={handleGenerateProof}
                disabled={generatingProof || !proofPayload}
                  style={{
                    width: '100%',
                    padding: '20px',
                    background: generatingProof || !proofPayload
                      ? 'rgba(255,255,255,0.1)'
                      : 'linear-gradient(135deg, #0098EA 0%, #00B4FF 100%)',
                    border: 'none',
                    borderRadius: '14px',
                    color: '#ffffff',
                    fontSize: '16px',
                    fontWeight: 600,
                    cursor: generatingProof || !proofPayload ? 'not-allowed' : 'pointer',
                    opacity: generatingProof || !proofPayload ? 0.5 : 1,
                    transition: 'all 0.2s',
                  }}
                >
                  {generatingProof ? '● Generating...' : 'Generate Proof'}
              </button>
          
          {proof && (
                  <div style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '16px',
                    padding: '24px',
                    marginTop: '8px',
                  }}>
                    <h4 style={{ 
                      margin: 0, 
                      marginBottom: '20px', 
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      color: '#0098EA',
                    }}>
                      Generated Proof
                    </h4>
                    
                    <dl style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '16px',
                      margin: 0,
                    }}>
                      {[
                        { label: 'Address', value: proof.address },
                        { label: 'Domain', value: `${proof.domain.value} (${proof.domain.lengthBytes} bytes)` },
                        { label: 'Timestamp', value: `${proof.timestamp} (${new Date(proof.timestamp * 1000).toISOString()})` },
                        { label: 'Payload', value: proof.payload },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <dt style={{ 
                            fontSize: '11px', 
                            color: 'rgba(255,255,255,0.4)', 
                            marginBottom: '4px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                          }}>
                            {label}
                          </dt>
                          <dd style={{ 
                            margin: 0, 
                            fontFamily: 'monospace', 
                            fontSize: '13px',
                            color: 'rgba(255,255,255,0.8)',
                            wordBreak: 'break-all',
                          }}>
                            {value}
                          </dd>
                </div>
                      ))}
                      
                      <div>
                        <dt style={{ 
                          fontSize: '11px', 
                          color: 'rgba(255,255,255,0.4)', 
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}>
                          Signature
                        </dt>
                        <dd style={{ 
                          margin: 0, 
                          fontFamily: 'monospace', 
                          fontSize: '11px',
                          color: 'rgba(255,255,255,0.6)',
                          wordBreak: 'break-all',
                          background: 'rgba(0,0,0,0.3)',
                          padding: '12px',
                          borderRadius: '8px',
                        }}>
                          {proof.signature}
                        </dd>
                </div>
                    </dl>

                <button 
                  onClick={() => navigator.clipboard.writeText(JSON.stringify(proof, null, 2))}
                      style={{
                        width: '100%',
                        padding: '14px',
                        marginTop: '20px',
                        background: 'transparent',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '10px',
                        color: 'rgba(255,255,255,0.7)',
                        fontSize: '14px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      Copy JSON
                </button>
                  </div>
                )}
              </div>
            </article>
          )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input::placeholder {
          color: rgba(255,255,255,0.25);
        }
        input:focus {
          border-color: rgba(0,152,234,0.5) !important;
        }
        button:hover:not(:disabled) {
          transform: translateY(-1px);
        }
        * {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
      `}</style>
    </main>
  );
}

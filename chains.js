/*
 * Real testnet chain adapters for Base Sepolia, Solana Devnet and Stellar Testnet.
 * Read operations (balance/history) and writes (send/faucet) use public endpoints.
 * Everything is testnet only.
 */
(function () {
  'use strict';

  const CONFIG = {
    base: {
      id: 'base',
      name: 'Base',
      network: 'Base Sepolia',
      symbol: 'ETH',
      explorerName: 'BaseScan',
      txUrl: (hash) => `https://sepolia.basescan.org/tx/${hash}`,
      addressUrl: (addr) => `https://sepolia.basescan.org/address/${addr}`,
      faucet: 'https://www.alchemy.com/faucets/base-sepolia'
    },
    solana: {
      id: 'solana',
      name: 'Solana',
      network: 'Solana Devnet',
      symbol: 'SOL',
      explorerName: 'Solana Explorer',
      txUrl: (hash) => `https://explorer.solana.com/tx/${hash}?cluster=devnet`,
      addressUrl: (addr) => `https://explorer.solana.com/address/${addr}?cluster=devnet`,
      faucet: 'https://faucet.solana.com/'
    },
    stellar: {
      id: 'stellar',
      name: 'Stellar',
      network: 'Stellar Testnet',
      symbol: 'XLM',
      explorerName: 'Stellar Expert',
      txUrl: (hash) => `https://stellar.expert/explorer/testnet/tx/${hash}`,
      addressUrl: (addr) => `https://stellar.expert/explorer/testnet/account/${addr}`,
      faucet: 'https://laboratory.stellar.org/#account-creator?network=test'
    }
  };

  const BASE_RPC = 'https://sepolia.base.org';
  const BASE_CHAIN_ID = 84532;
  const BLOCKSCOUT = 'https://base-sepolia.blockscout.com/api';
  const STELLAR_HORIZON = 'https://horizon-testnet.stellar.org';

  let baseProvider = null;
  let solanaConnection = null;
  let stellarServer = null;

  function getBaseProvider() {
    if (!baseProvider) baseProvider = new ethers.JsonRpcProvider(BASE_RPC, BASE_CHAIN_ID);
    return baseProvider;
  }

  function getSolanaConnection() {
    if (!solanaConnection) solanaConnection = new solanaWeb3.Connection(solanaWeb3.clusterApiUrl('devnet'), 'confirmed');
    return solanaConnection;
  }

  function getStellarServer() {
    if (!stellarServer) stellarServer = new StellarSdk.Horizon.Server(STELLAR_HORIZON);
    return stellarServer;
  }

  /* ---------- Address validation ---------- */

  function validateAddress(chain, address) {
    const value = String(address || '').trim();
    if (!value) return false;
    try {
      if (chain === 'base') return ethers.isAddress(value);
      if (chain === 'solana') {
        const key = new solanaWeb3.PublicKey(value);
        return solanaWeb3.PublicKey.isOnCurve(key.toBytes());
      }
      if (chain === 'stellar') return StellarSdk.StrKey.isValidEd25519PublicKey(value);
    } catch (err) {
      return false;
    }
    return false;
  }

  /* ---------- Balances ---------- */

  async function getBaseBalance(address) {
    const wei = await getBaseProvider().getBalance(address);
    return { value: Number(ethers.formatEther(wei)), formatted: ethers.formatEther(wei), symbol: 'ETH' };
  }

  async function getSolanaBalance(address) {
    const lamports = await getSolanaConnection().getBalance(new solanaWeb3.PublicKey(address));
    return { value: lamports / solanaWeb3.LAMPORTS_PER_SOL, formatted: (lamports / solanaWeb3.LAMPORTS_PER_SOL).toString(), symbol: 'SOL' };
  }

  async function getStellarBalance(address) {
    try {
      const account = await getStellarServer().loadAccount(address);
      const native = account.balances.find((b) => b.asset_type === 'native');
      const value = native ? Number(native.balance) : 0;
      return { value, formatted: native ? native.balance : '0', symbol: 'XLM', funded: true };
    } catch (err) {
      if (err && err.response && err.response.status === 404) {
        return { value: 0, formatted: '0', symbol: 'XLM', funded: false };
      }
      throw err;
    }
  }

  async function getBalance(chain, address) {
    if (chain === 'base') return getBaseBalance(address);
    if (chain === 'solana') return getSolanaBalance(address);
    if (chain === 'stellar') return getStellarBalance(address);
    throw new Error('Unknown chain: ' + chain);
  }

  /* ---------- History (normalised) ---------- */

  async function getBaseHistory(address) {
    let response;
    try {
      response = await fetch(`${BLOCKSCOUT}?module=account&action=txlist&address=${address}&page=1&offset=15&sort=desc`);
    } catch (err) {
      return [];
    }
    if (!response.ok) return [];
    const data = await response.json();
    if (!data || !Array.isArray(data.result)) return [];
    const lower = address.toLowerCase();
    return data.result
      .filter((tx) => tx.value && tx.value !== '0')
      .map((tx) => {
        const outgoing = String(tx.from).toLowerCase() === lower;
        return {
          chain: 'base',
          hash: tx.hash,
          direction: outgoing ? 'out' : 'in',
          amount: Number(ethers.formatEther(tx.value)),
          symbol: 'ETH',
          address: outgoing ? tx.to : tx.from,
          timestamp: Number(tx.timeStamp) * 1000,
          success: tx.isError !== '1'
        };
      });
  }

  async function getSolanaHistory(address) {
    try {
      const connection = getSolanaConnection();
      const publicKey = new solanaWeb3.PublicKey(address);
      const signatures = await connection.getSignaturesForAddress(publicKey, { limit: 15 });
      const items = [];
      for (const sig of signatures) {
        try {
          const tx = await connection.getParsedTransaction(sig.signature, { maxSupportedTransactionVersion: 0, commitment: 'confirmed' });
          if (!tx || !tx.meta) continue;
          const keys = tx.transaction.message.accountKeys.map((k) => (k.pubkey ? k.pubkey.toBase58() : String(k)));
          const index = keys.indexOf(address);
          if (index < 0) continue;
          const delta = (tx.meta.postBalances[index] - tx.meta.preBalances[index]) / solanaWeb3.LAMPORTS_PER_SOL;
          if (delta === 0) continue;
          let counterparty = '';
          for (let i = 0; i < keys.length; i += 1) {
            if (i === index) continue;
            const otherDelta = tx.meta.postBalances[i] - tx.meta.preBalances[i];
            if (otherDelta !== 0) {
              counterparty = keys[i];
              break;
            }
          }
          items.push({
            chain: 'solana',
            hash: sig.signature,
            direction: delta < 0 ? 'out' : 'in',
            amount: Math.abs(delta),
            symbol: 'SOL',
            address: counterparty,
            timestamp: (sig.blockTime || 0) * 1000,
            success: !sig.err
          });
        } catch (err) {
          /* skip malformed entries */
        }
      }
      return items;
    } catch (err) {
      return [];
    }
  }

  async function getStellarHistory(address) {
    try {
      const page = await getStellarServer().payments().forAccount(address).order('desc').limit(15).call();
      return page.records
        .filter((op) => op.type === 'payment' && op.asset_type === 'native')
        .map((op) => {
          const incoming = op.to === address;
          return {
            chain: 'stellar',
            hash: op.transaction_hash,
            direction: incoming ? 'in' : 'out',
            amount: Number(op.amount),
            symbol: 'XLM',
            address: incoming ? op.from : op.to,
            timestamp: new Date(op.created_at).getTime(),
            success: true
          };
        });
    } catch (err) {
      return [];
    }
  }

  async function getHistory(chain, address) {
    if (chain === 'base') return getBaseHistory(address);
    if (chain === 'solana') return getSolanaHistory(address);
    if (chain === 'stellar') return getStellarHistory(address);
    throw new Error('Unknown chain: ' + chain);
  }

  /* ---------- Sending ---------- */

  async function sendBase(evmWallet, to, amount) {
    const connected = evmWallet.connect(getBaseProvider());
    const tx = await connected.sendTransaction({ to, value: ethers.parseEther(String(amount)) });
    await tx.wait();
    return tx.hash;
  }

  async function sendSolana(keypair, to, amount) {
    const connection = getSolanaConnection();
    const recipient = new solanaWeb3.PublicKey(to);
    const lamports = Math.round(Number(amount) * solanaWeb3.LAMPORTS_PER_SOL);
    const transaction = new solanaWeb3.Transaction().add(
      solanaWeb3.SystemProgram.transfer({ fromPubkey: keypair.publicKey, toPubkey: recipient, lamports })
    );
    return solanaWeb3.sendAndConfirmTransaction(connection, transaction, [keypair]);
  }

  async function sendStellar(keypair, to, amount) {
    const server = getStellarServer();
    const account = await server.loadAccount(keypair.publicKey());
    const fee = await server.fetchBaseFee();
    const transaction = new StellarSdk.TransactionBuilder(account, {
      fee: String(fee),
      networkPassphrase: StellarSdk.Networks.TESTNET
    })
      .addOperation(StellarSdk.Operation.payment({ destination: to, asset: StellarSdk.Asset.native(), amount: String(amount) }))
      .setTimeout(60)
      .build();
    transaction.sign(keypair);
    const result = await server.submitTransaction(transaction);
    return result.hash;
  }

  async function send(chain, keys, to, amount) {
    if (chain === 'base') return sendBase(keys.evm.wallet, to, amount);
    if (chain === 'solana') return sendSolana(keys.solana.keypair, to, amount);
    if (chain === 'stellar') return sendStellar(keys.stellar.keypair, to, amount);
    throw new Error('Unknown chain: ' + chain);
  }

  /* ---------- Faucets ---------- */

  async function faucet(chain, address) {
    if (chain === 'solana') {
      const connection = getSolanaConnection();
      const signature = await connection.requestAirdrop(new solanaWeb3.PublicKey(address), solanaWeb3.LAMPORTS_PER_SOL);
      await connection.confirmTransaction(signature, 'confirmed');
      return { funded: true, hash: signature };
    }
    if (chain === 'stellar') {
      const response = await fetch('https://friendbot.stellar.org/?addr=' + encodeURIComponent(address));
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text ? 'Friendbot could not fund this account (it may already be funded).' : 'Friendbot request failed.');
      }
      return { funded: true };
    }
    if (chain === 'base') {
      return { external: CONFIG.base.faucet };
    }
    throw new Error('Unknown chain: ' + chain);
  }

  window.Chains = {
    config: CONFIG,
    order: ['base', 'solana', 'stellar'],
    validateAddress,
    getBalance,
    getHistory,
    send,
    faucet
  };
})();

/*
 * Non-custodial wallet core.
 * - Generates/validates BIP39 seed phrases (via ethers).
 * - Derives Base (secp256k1 / BIP44), Solana (SLIP-0010 ed25519) and
 *   Stellar (SLIP-0010 ed25519 / SEP-0005) keys from the same seed.
 * - Encrypts the seed phrase with AES-256-GCM using a PBKDF2 derived key.
 * - Persists only the encrypted phrase + public addresses in localStorage.
 * Nothing secret is ever sent anywhere or logged.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'ncw.testnet.wallet.v1';
  const PBKDF2_ITERATIONS = 150000;

  const te = new TextEncoder();
  const td = new TextDecoder();

  function assertCrypto() {
    if (!(window.crypto && window.crypto.subtle)) {
      throw new Error('Web Crypto is unavailable. Open this app over http://localhost or https://.');
    }
  }

  function bytesToB64(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let str = '';
    for (let i = 0; i < arr.length; i += 1) str += String.fromCharCode(arr[i]);
    return btoa(str);
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function pbkdf2Key(password, salt) {
    const baseKey = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptPhrase(phrase, password) {
    assertCrypto();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await pbkdf2Key(password, salt);
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(phrase));
    return { salt: bytesToB64(salt), iv: bytesToB64(iv), data: bytesToB64(cipher) };
  }

  async function decryptPhrase(record, password) {
    assertCrypto();
    const salt = b64ToBytes(record.kdf.salt);
    const iv = b64ToBytes(record.cipher.iv);
    const data = b64ToBytes(record.cipher.data);
    const key = await pbkdf2Key(password, salt);
    try {
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
      return td.decode(plain);
    } catch (err) {
      throw new Error('Incorrect password.');
    }
  }

  /* ---------- BIP39 helpers ---------- */

  function normalizePhrase(phrase) {
    return String(phrase || '').trim().toLowerCase().split(/\s+/).filter(Boolean).join(' ');
  }

  function generateMnemonic(wordCount) {
    const strength = wordCount === 24 ? 256 : 128;
    return ethers.Mnemonic.fromEntropy(ethers.randomBytes(strength / 8)).phrase;
  }

  function isValidMnemonic(phrase) {
    return ethers.Mnemonic.isValidMnemonic(normalizePhrase(phrase));
  }

  /* ---------- SLIP-0010 ed25519 derivation ---------- */

  async function hmacSha512(keyBytes, dataBytes) {
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, dataBytes);
    return new Uint8Array(sig);
  }

  async function slip10Ed25519(seed, path) {
    let node = await hmacSha512(te.encode('ed25519 seed'), seed);
    let key = node.slice(0, 32);
    let chainCode = node.slice(32);
    const segments = path.split('/').slice(1);
    for (const segment of segments) {
      const index = (parseInt(segment.replace("'", ''), 10) + 0x80000000) >>> 0;
      const data = new Uint8Array(1 + 32 + 4);
      data[0] = 0;
      data.set(key, 1);
      new DataView(data.buffer).setUint32(33, index, false);
      node = await hmacSha512(chainCode, data);
      key = node.slice(0, 32);
      chainCode = node.slice(32);
    }
    return key;
  }

  /* ---------- Key derivation for the three chains ---------- */

  async function deriveKeys(phrase) {
    assertCrypto();
    const mnemonic = normalizePhrase(phrase);
    if (!isValidMnemonic(mnemonic)) throw new Error('Invalid seed phrase.');

    const seed = ethers.getBytes(ethers.Mnemonic.fromPhrase(mnemonic).computeSeed(''));

    const evmWallet = ethers.HDNodeWallet.fromPhrase(mnemonic, '', "m/44'/60'/0'/0/0");

    const solanaSeed = await slip10Ed25519(seed, "m/44'/501'/0'/0'");
    const solanaKeypair = solanaWeb3.Keypair.fromSeed(solanaSeed);

    const stellarSeed = await slip10Ed25519(seed, "m/44'/148'/0'");
    const stellarKeypair = StellarSdk.Keypair.fromRawEd25519Seed(stellarSeed);

    return {
      mnemonic,
      evm: { address: evmWallet.address, wallet: evmWallet },
      solana: { address: solanaKeypair.publicKey.toBase58(), keypair: solanaKeypair },
      stellar: { address: stellarKeypair.publicKey(), keypair: stellarKeypair }
    };
  }

  /* ---------- Persistence ---------- */

  function walletExists() {
    return !!localStorage.getItem(STORAGE_KEY);
  }

  function loadRecord() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  function storedAddresses() {
    const record = loadRecord();
    return record ? record.addresses || null : null;
  }

  async function createWallet(phrase, password) {
    const keys = await deriveKeys(phrase);
    const cipher = await encryptPhrase(keys.mnemonic, password);
    const record = {
      version: 1,
      createdAt: Date.now(),
      kdf: { salt: cipher.salt, iterations: PBKDF2_ITERATIONS },
      cipher: { iv: cipher.iv, data: cipher.data },
      addresses: {
        base: keys.evm.address,
        solana: keys.solana.address,
        stellar: keys.stellar.address
      }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    return keys;
  }

  async function unlock(password) {
    const record = loadRecord();
    if (!record) throw new Error('No wallet found on this device.');
    const phrase = await decryptPhrase(record, password);
    return deriveKeys(phrase);
  }

  async function revealPhrase(password) {
    const record = loadRecord();
    if (!record) throw new Error('No wallet found on this device.');
    return decryptPhrase(record, password);
  }

  async function changePassword(oldPassword, newPassword) {
    const keys = await unlock(oldPassword);
    await createWallet(keys.mnemonic, newPassword);
    return keys;
  }

  function deleteWallet() {
    localStorage.removeItem(STORAGE_KEY);
  }

  window.WalletCore = {
    generateMnemonic,
    isValidMnemonic,
    normalizePhrase,
    deriveKeys,
    walletExists,
    loadRecord,
    storedAddresses,
    createWallet,
    unlock,
    revealPhrase,
    changePassword,
    deleteWallet
  };
})();

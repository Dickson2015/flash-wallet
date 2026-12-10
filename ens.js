/*
 * ENS resolution helper.
 *
 * ENS names (.eth) live on Ethereum mainnet, so resolving them cannot use the
 * Base RPC. We resolve against keyless public mainnet RPCs here so no API key
 * is ever shipped to the browser. Resolved addresses are cached per session.
 */
(function () {
  'use strict';

  const RPCS = [
    'https://ethereum-rpc.publicnode.com',
    'https://eth.llamarpc.com',
    'https://cloudflare-eth.com'
  ];

  const cache = new Map();
  const providers = new Map();

  function providerFor(url) {
    if (!providers.has(url)) {
      providers.set(url, new ethers.JsonRpcProvider(url, 1, { staticNetwork: true }));
    }
    return providers.get(url);
  }

  function isEnsName(value) {
    const v = String(value == null ? '' : value).trim().toLowerCase();
    if (v.length < 5 || !v.endsWith('.eth')) return false;
    if (/\s/.test(v)) return false;
    return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/.test(v);
  }

  async function resolve(name) {
    const key = String(name == null ? '' : name).trim().toLowerCase();
    if (!isEnsName(key)) throw new Error('Enter an ENS name ending in .eth.');
    if (cache.has(key)) return cache.get(key);

    let lastError = null;
    let lookedUp = false;
    for (const url of RPCS) {
      try {
        const address = await providerFor(url).resolveName(key);
        lookedUp = true;
        if (address) {
          const checksummed = ethers.getAddress(address);
          cache.set(key, checksummed);
          return checksummed;
        }
        break;
      } catch (err) {
        lastError = err;
        // A resolver revert means the name simply isn't registered; anything
        // else (network/HTTP) means we should try the next provider.
        if (err && err.code === 'CALL_EXCEPTION') {
          lookedUp = true;
          break;
        }
      }
    }

    if (lookedUp) throw new Error('That ENS name is not registered or has no address.');
    throw new Error('Could not reach an ENS resolver. Check your connection and try again.');
  }

  window.Ens = { isEnsName, resolve, rpcs: RPCS.slice() };
})();

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

function loadEnv(file) {
  const out = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const env = loadEnv(join(here, ".env"));
const key = env.ALCHEMY_API_KEY;
if (!key) {
  console.error("Missing ALCHEMY_API_KEY in .env");
  process.exit(1);
}

const address = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";
const url = `https://base-mainnet.g.alchemy.com/v2/${encodeURIComponent(key)}`;

console.log(`RPC: ${url.replace(key, "<key>")}`);
console.log(`Address: ${address} (vitalik.eth)`);

const started = Date.now();
let res;
try {
  res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_getBalance",
      params: [address, "latest"],
    }),
  });
} catch (err) {
  console.error("Network error calling Alchemy:", err.message);
  process.exit(1);
}

const text = await res.text();
if (!res.ok) {
  console.error(`HTTP ${res.status} ${res.statusText}`);
  console.error(text.slice(0, 500));
  process.exit(1);
}

let json;
try {
  json = JSON.parse(text);
} catch {
  console.error("Non-JSON response:", text.slice(0, 500));
  process.exit(1);
}

if (json.error) {
  console.error("JSON-RPC error:", JSON.stringify(json.error));
  process.exit(1);
}

const weiHex = json.result;
if (typeof weiHex !== "string") {
  console.error("Unexpected result:", JSON.stringify(json));
  process.exit(1);
}

const wei = BigInt(weiHex);
const whole = wei / 10n ** 18n;
const frac = (wei % 10n ** 18n).toString().padStart(18, "0").replace(/0+$/, "");
const eth = frac ? `${whole}.${frac}` : `${whole}`;

console.log(`Round-trip: ${Date.now() - started} ms`);
console.log(`Balance (wei): ${wei}`);
console.log(`Balance (ETH): ${eth}`);

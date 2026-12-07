import type { BackupData } from '../types/dashboard';

const GZIP_PREFIX = '10KH1:';
const PLAIN_PREFIX = '10KH0:';

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64Url: string): Uint8Array {
  const padded = b64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function gzipBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([new Uint8Array(input)]).stream().pipeThrough(new CompressionStream('gzip'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function gunzipBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([new Uint8Array(input)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Encodes BackupData into a compact, copy-friendly sync code string.
 * Uses gzip + base64url when CompressionStream is available, with plain base64url fallback.
 */
export async function encodeSyncCode(data: BackupData): Promise<string> {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(data));
  if (typeof CompressionStream !== 'undefined') {
    const compressed = await gzipBytes(jsonBytes);
    return `${GZIP_PREFIX}${toBase64Url(compressed)}`;
  }
  return `${PLAIN_PREFIX}${toBase64Url(jsonBytes)}`;
}

/**
 * Decodes a sync code (or raw JSON backup string) into validated BackupData.
 */
export async function decodeSyncCode(rawInput: string): Promise<BackupData> {
  const cleaned = rawInput.trim().replace(/\s+/g, '');
  if (!cleaned) {
    throw new Error('Empty code');
  }

  let jsonStr: string;
  if (rawInput.trim().startsWith('{')) {
    jsonStr = rawInput.trim();
  } else if (cleaned.startsWith(GZIP_PREFIX)) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Browser does not support DecompressionStream');
    }
    const bytes = fromBase64Url(cleaned.slice(GZIP_PREFIX.length));
    const unzipped = await gunzipBytes(bytes);
    jsonStr = new TextDecoder().decode(unzipped);
  } else if (cleaned.startsWith(PLAIN_PREFIX)) {
    const bytes = fromBase64Url(cleaned.slice(PLAIN_PREFIX.length));
    jsonStr = new TextDecoder().decode(bytes);
  } else {
    throw new Error('Unrecognized sync code prefix');
  }

  const parsed = JSON.parse(jsonStr) as BackupData;
  if (!parsed || !Array.isArray(parsed.projects)) {
    throw new Error('Invalid backup structure');
  }
  return parsed;
}

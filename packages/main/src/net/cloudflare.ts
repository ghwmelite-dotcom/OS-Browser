import { safeStorage, app } from 'electron';
import fs from 'fs';
import path from 'path';

const API_BASE = 'https://os-browser-api.ghwmelite.workers.dev';

const ENC_FILE = '.device-token';
const LEGACY_PLAIN_FILE = '.device-token.plain';

let cachedToken: string | null = null;

function getEncPath(): string {
  return path.join(app.getPath('userData'), ENC_FILE);
}
function getLegacyPlainPath(): string {
  return path.join(app.getPath('userData'), LEGACY_PLAIN_FILE);
}

function getDeviceToken(): string | null {
  // Remove tokens written by the former plaintext fallback.
  try { fs.unlinkSync(getLegacyPlainPath()); } catch {}

  if (cachedToken) return cachedToken;

  // Try encrypted first
  try {
    const encPath = getEncPath();
    if (fs.existsSync(encPath) && safeStorage.isEncryptionAvailable()) {
      const encrypted = fs.readFileSync(encPath);
      const decoded = safeStorage.decryptString(encrypted);
      if (decoded) { cachedToken = decoded; return decoded; }
    }
  } catch (err) {
    console.warn('[device-token] encrypted read failed:', (err as Error).message);
  }

  return null;
}


function clearDeviceToken(): void {
  cachedToken = null;
  try { fs.unlinkSync(getEncPath()); } catch {}
  try { fs.unlinkSync(getLegacyPlainPath()); } catch {}
}

export async function ensureDeviceRegistered(): Promise<string> {
  const existing = getDeviceToken();
  if (existing) return existing;

  throw new Error('Device enrollment is not configured');
}

async function postAI(endpoint: string, body: Record<string, any>, token: string): Promise<Response> {
  return fetch(`${API_BASE}/api/v1/ai/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
}

export async function aiRequest(endpoint: string, body: Record<string, any>): Promise<any> {
  const token = await ensureDeviceRegistered();
  const response = await postAI(endpoint, body, token);

  // Rejected legacy tokens are removed but never replaced through shared-secret enrollment.
  if (response.status === 401) {
    clearDeviceToken();
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error((err as any).error || `AI request failed: ${response.status}`);
  }

  // Check if streaming response
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/event-stream')) {
    return response; // Return raw response for streaming
  }

  return response.json();
}

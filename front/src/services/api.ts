import type {
  PointsBalance,
  PointsPurchaseResponse,
  PointsTransaction,
} from '../../../shared/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

export const apiFetch = async (path: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const raw = await response.text();
    let message = raw;
    try {
      const parsed = JSON.parse(raw) as { message?: string };
      if (parsed.message) {
        message = parsed.message;
      }
    } catch {
      // Keep raw text for non-JSON responses.
    }
    const error = new Error(message || `Request failed: ${response.status}`);
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
};

export const getApiBaseUrl = () => API_BASE_URL;

export const fetchPointsBalance = async (): Promise<PointsBalance> =>
  apiFetch('/points/balance');

export const fetchPointsTransactions = async (limit = 10): Promise<PointsTransaction[]> =>
  apiFetch(`/points/transactions?limit=${limit}`);

export const createPointsPurchase = async (
  packageId: string
): Promise<PointsPurchaseResponse> =>
  apiFetch('/points/purchase', {
    method: 'POST',
    body: JSON.stringify({ packageId }),
  });

export type HttpMethod = 'GET' | 'POST' | 'PATCH';

export interface HttpOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
  retries?: number;
}

export interface HttpResponse<T = unknown> {
  status: number;
  data: T;
  ok: boolean;
}

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_RETRIES = 3;

function isRetryable(status: number): boolean {
  return status === 429 || status >= 500;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Cliente HTTP con reintentos (solo para 429/5xx), timeout y tipado.
 * No devuelve nunca "a ciegas": o data válida o lanza.
 */
export async function request<T = unknown>(
  method: HttpMethod,
  url: string,
  body?: object,
  options: HttpOptions = {}
): Promise<HttpResponse<T>> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retries = options.retries ?? DEFAULT_RETRIES;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);

      const res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeout);

      let data: T;
      const text = await res.text();
      if (text.length > 0) {
        try {
          data = JSON.parse(text) as T;
        } catch {
          throw new Error(`Respuesta no JSON de ${url}: ${text.slice(0, 200)}`);
        }
      } else {
        data = undefined as T;
      }

      const response: HttpResponse<T> = {
        status: res.status,
        data,
        ok: res.ok,
      };

      if (res.ok) {
        return response;
      }

      if (isRetryable(res.status) && attempt < retries) {
        const delay = Math.min(1000 * 2 ** attempt, 10_000);
        await sleep(delay);
        lastError = new Error(`HTTP ${res.status} (reintento ${attempt + 1}/${retries})`);
        continue;
      }

      throw new Error(
        `HTTP ${res.status} ${res.statusText}${typeof data === 'object' && data !== null && 'message' in data ? `: ${String((data as { message?: string }).message)}` : ''}`
      );
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < retries && (lastError.name === 'AbortError' || lastError.message.includes('fetch'))) {
        await sleep(1000 * 2 ** attempt);
        continue;
      }
      throw lastError;
    }
  }

  throw lastError ?? new Error('Error HTTP desconocido');
}

export async function get<T>(url: string, options?: HttpOptions): Promise<HttpResponse<T>> {
  return request<T>('GET', url, undefined, options);
}

export async function post<T>(url: string, body: object, options?: HttpOptions): Promise<HttpResponse<T>> {
  return request<T>('POST', url, body, options);
}

export async function patch<T>(url: string, body: object, options?: HttpOptions): Promise<HttpResponse<T>> {
  return request<T>('PATCH', url, body, options);
}

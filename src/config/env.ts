import 'dotenv/config';
import { z } from 'zod';
import { ConfigError } from '../Core/errors.js';

const envSchema = z.object({
  SIIGO_AUTH_URL: z.string().url('SIIGO_AUTH_URL debe ser una URL válida'),
  SIIGO_API_BASE_URL: z.string().url('SIIGO_API_BASE_URL debe ser una URL válida'),
  SIIGO_CLIENT_ID: z.string().min(1, 'SIIGO_CLIENT_ID es obligatorio'),
  SIIGO_CLIENT_SECRET: z.string().min(1, 'SIIGO_CLIENT_SECRET es obligatorio'),
  HUBSPOT_ACCESS_TOKEN: z.string().min(1, 'HUBSPOT_ACCESS_TOKEN es obligatorio'),
  HUBSPOT_API_BASE_URL: z.string().url().optional().default('https://api.hubapi.com'),
  HTTP_TIMEOUT_MS: z.string().optional(),
  HTTP_RETRIES: z.string().optional(),
  /** Si está definido, el sync se ejecuta en bucle cada N minutos (modo “siempre activo”). Si no, se ejecuta una vez y termina. */
  SYNC_INTERVAL_MINUTES: z.string().optional(),
});

export type Env = {
  siigo: {
    authUrl: string;
    apiBaseUrl: string;
    clientId: string;
    clientSecret: string;
  };
  hubspot: {
    apiBaseUrl: string;
    accessToken: string;
  };
  httpTimeoutMs: number;
  httpRetries: number;
  /** Minutos entre ejecuciones (0 = solo una vez y salir) */
  syncIntervalMinutes: number;
};

let cached: Env | null = null;

/** Carga y valida variables de entorno; lanza ConfigError si algo falla. Se cachea tras la primera llamada. */
export function getEnv(): Env {
  if (cached) return cached;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new ConfigError(`Variables de entorno inválidas o faltantes:\n${issues}`);
  }

  const raw = parsed.data;
  cached = {
    siigo: {
      authUrl: raw.SIIGO_AUTH_URL,
      apiBaseUrl: raw.SIIGO_API_BASE_URL.replace(/\/$/, ''),
      clientId: raw.SIIGO_CLIENT_ID,
      clientSecret: raw.SIIGO_CLIENT_SECRET,
    },
    hubspot: {
      apiBaseUrl: raw.HUBSPOT_API_BASE_URL.replace(/\/$/, ''),
      accessToken: raw.HUBSPOT_ACCESS_TOKEN,
    },
    httpTimeoutMs: raw.HTTP_TIMEOUT_MS ? Number(raw.HTTP_TIMEOUT_MS) : 30_000,
    httpRetries: raw.HTTP_RETRIES ? Math.min(10, Math.max(1, Number(raw.HTTP_RETRIES))) : 3,
    syncIntervalMinutes: raw.SYNC_INTERVAL_MINUTES ? Math.max(1, Number(raw.SYNC_INTERVAL_MINUTES)) : 0,
  };
  return cached;
}

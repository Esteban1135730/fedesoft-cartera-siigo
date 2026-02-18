import { z } from 'zod';

/** Configuración validada: ningún valor inseguro o vacío */
export const SiigoConfigSchema = z.object({
  authUrl: z.string().url('authUrl debe ser una URL válida'),
  apiBaseUrl: z.string().url('apiBaseUrl debe ser una URL válida'),
  clientId: z.string().min(1, 'clientId es obligatorio'),
  clientSecret: z.string().min(1, 'clientSecret es obligatorio'),
});

export const HubSpotConfigSchema = z.object({
  apiBaseUrl: z.string().url().default('https://api.hubapi.com'),
  accessToken: z.string().min(1, 'HubSpot accessToken es obligatorio'),
});

export const AppConfigSchema = z.object({
  siigo: SiigoConfigSchema,
  hubspot: HubSpotConfigSchema,
  /** Reintentos en llamadas HTTP (default 3) */
  httpRetries: z.number().int().min(1).max(10).default(3),
  /** Timeout en ms (default 30_000) */
  httpTimeoutMs: z.number().int().min(1000).default(30_000),
});

export type SiigoConfig = z.infer<typeof SiigoConfigSchema>;
export type HubSpotConfig = z.infer<typeof HubSpotConfigSchema>;
export type AppConfig = z.infer<typeof AppConfigSchema>;

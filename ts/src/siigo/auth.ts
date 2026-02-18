import { z } from 'zod';
import { post } from '../core/http.js';
import { SiigoError } from '../core/errors.js';
import type { SiigoConfig } from '../config/schema.js';

const AuthResponseSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().optional(),
});

/**
 * Obtiene un access token de Siigo (OAuth2 client_credentials).
 * Falla explícitamente si la respuesta no es válida.
 */
export async function getSiigoAccessToken(
  config: SiigoConfig,
  options: { timeoutMs?: number; retries?: number } = {}
): Promise<string> {
  const res = await post<unknown>(
    config.authUrl,
    {
      grant_type: 'client_credentials',
      client_id: config.clientId,
      client_secret: config.clientSecret,
    },
    {
      timeoutMs: options.timeoutMs,
      retries: options.retries,
    }
  );

  if (!res.ok || res.status !== 200) {
    throw new SiigoError(
      `Auth falló: HTTP ${res.status}`,
      res.data
    );
  }

  const parsed = AuthResponseSchema.safeParse(res.data);
  if (!parsed.success) {
    throw new SiigoError(
      `Respuesta de auth inválida: ${parsed.error.message}`,
      res.data
    );
  }

  return parsed.data.access_token;
}

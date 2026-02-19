import { z } from 'zod';
import { post } from '../Core/http.js';
import { SiigoError } from '../Core/errors.js';
import type { Env } from '../config/env.js';


const AuthResponseSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().optional(),
});

/** Obtiene access token de Siigo (OAuth2 client_credentials). */
export async function getSiigoAccessToken(
  env: Env,
  options: { timeoutMs?: number; retries?: number } = {}
): Promise<string> {
  const res = await post<unknown>(
    env.siigo.authUrl,
    {
      grant_type: 'client_credentials',
      client_id: env.siigo.clientId,
      client_secret: env.siigo.clientSecret,
    },
    { timeoutMs: options.timeoutMs, retries: options.retries }
  );

  if (!res.ok || res.status !== 200) {
    throw new SiigoError(`Auth falló: HTTP ${res.status}`, res.data);
  }

  const parsed = AuthResponseSchema.safeParse(res.data);
  if (!parsed.success) {
    throw new SiigoError(`Respuesta de auth inválida: ${parsed.error.message}`, res.data);
  }

  return parsed.data.access_token;
}

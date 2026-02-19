import { getEnv } from '../config/env.js';
import { getSiigoAccessToken } from '../siigo/auth.js';
import { getOpenInvoices } from '../siigo/invoices.js';
import { mapInvoicesToCarteraByNit } from '../mapper/cartera.js';
import { updateCompanyCartera } from '../hubspot/company.js';
import { SyncError } from '../Core/errors.js';

/** Ejecuta el flujo completo: Siigo (auth + facturas) → mapeo → actualización HubSpot. */
export async function runSync(): Promise<{ updated: number; skipped: number }> {
  const env = getEnv();
  const opts = {
    timeoutMs: env.httpTimeoutMs,
    retries: env.httpRetries,
  };

  const token = await getSiigoAccessToken(env, opts);
  const invoices = await getOpenInvoices(env, token, opts);
  const byNit = mapInvoicesToCarteraByNit(invoices);

  let updated = 0;
  let skipped = 0;

  for (const [nit, cartera] of byNit) {
    try {
      const ok = await updateCompanyCartera(env, nit, cartera, opts);
      if (ok) updated++;
      else skipped++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new SyncError(`Error actualizando NIT ${nit} en HubSpot: ${msg}`, 'HUBSPOT_UPDATE', err);
    }
  }

  return { updated, skipped };
}

import { loadConfig } from '../config/index.js';
import { getSiigoAccessToken } from '../siigo/auth.js';
import { getOpenInvoices } from '../siigo/invoices.js';
import { mapInvoicesToCarteraByNit } from '../mapper/cartera.js';
import { updateCompanyCartera } from '../hubspot/company.js';
import { SyncError } from '../core/errors.js';

/**
 * Ejecuta el flujo completo: Siigo (auth + facturas) → mapeo → actualización HubSpot.
 * Cualquier error se propaga con mensaje claro; no falla en silencio.
 */
export async function runSync(): Promise<{ updated: number; skipped: number }> {
  const config = loadConfig();
  const opts = {
    timeoutMs: config.httpTimeoutMs,
    retries: config.httpRetries,
  };

  const token = await getSiigoAccessToken(config.siigo, opts);
  const invoices = await getOpenInvoices(config.siigo, token, opts);
  const byNit = mapInvoicesToCarteraByNit(invoices);

  let updated = 0;
  let skipped = 0;

  for (const [nit, cartera] of byNit) {
    try {
      const ok = await updateCompanyCartera(config.hubspot, nit, cartera, opts);
      if (ok) updated++;
      else skipped++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new SyncError(
        `Error actualizando NIT ${nit} en HubSpot: ${msg}`,
        'HUBSPOT_UPDATE',
        err
      );
    }
  }

  return { updated, skipped };
}

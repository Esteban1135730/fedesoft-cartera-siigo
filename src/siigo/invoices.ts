import { get } from '../Core/http.js';
import { SiigoError } from '../Core/errors.js';
import {
  SiigoInvoicesResponseSchema,
  type NormalizedInvoice,
  type SiigoInvoiceItem,
} from './types.js';
import type { Env } from '../config/env.js';

function normalizeItem(item: SiigoInvoiceItem): NormalizedInvoice | null {
  if (item.balance == null || item.balance <= 0) return null;
  const date = new Date(item.issue_date);
  const year = date.getFullYear();
  if (Number.isNaN(year)) return null;
  return {
    nit: item.customer.identification,
    year,
    invoice_number: String(item.number),
    balance: Number(item.balance),
    cost_center: item.cost_center?.name ?? '',
    date: item.issue_date,
  };
}

/** Obtiene facturas abiertas de Siigo y las normaliza; valida con Zod. */
export async function getOpenInvoices(
  env: Env,
  accessToken: string,
  options: { timeoutMs?: number; retries?: number } = {}
): Promise<NormalizedInvoice[]> {
  const url = `${env.siigo.apiBaseUrl}/invoices`;
  const res = await get<unknown>(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    timeoutMs: options.timeoutMs,
    retries: options.retries,
  });

  if (!res.ok) {
    throw new SiigoError(`Error obteniendo facturas: HTTP ${res.status}`, res.data);
  }
  if (res.data == null || !Array.isArray(res.data)) {
    throw new SiigoError('Respuesta de facturas no es un array', res.data);
  }

  const parsed = SiigoInvoicesResponseSchema.safeParse(res.data);
  if (!parsed.success) {
    throw new SiigoError(`Datos de facturas inválidos: ${parsed.error.message}`, res.data);
  }

  const normalized: NormalizedInvoice[] = [];
  for (const item of parsed.data) {
    const n = normalizeItem(item);
    if (n) normalized.push(n);
  }
  return normalized;
}

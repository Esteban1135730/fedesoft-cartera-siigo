import type { NormalizedInvoice } from '../siigo/types.js';

/** Datos de cartera por empresa listos para HubSpot */
export interface CompanyCartera {
  cartera_2023: number;
  numero_factura_2023: string;
  cartera_2024: number;
  numero_factura_2024: string;
  saldo_2025: number;
  numero_factura_2025: string;
  centro_de_costo: string;
}

const EMPTY_CARTERA: CompanyCartera = {
  cartera_2023: 0,
  numero_factura_2023: '',
  cartera_2024: 0,
  numero_factura_2024: '',
  saldo_2025: 0,
  numero_factura_2025: '',
  centro_de_costo: '',
};

function accumulate(
  company: CompanyCartera,
  saldoField: keyof Pick<CompanyCartera, 'cartera_2023' | 'cartera_2024' | 'saldo_2025'>,
  facturaField: keyof Pick<CompanyCartera, 'numero_factura_2023' | 'numero_factura_2024' | 'numero_factura_2025'>,
  invoice: NormalizedInvoice
): void {
  (company as Record<string, number>)[saldoField] += invoice.balance;
  const current = company[facturaField];
  (company as Record<string, string>)[facturaField] =
    current ? `${current}, ${invoice.invoice_number}` : invoice.invoice_number;
}

/**
 * Agrupa facturas por NIT y genera el payload de cartera por año para HubSpot.
 * Inmutable: no modifica el array de entrada.
 */
export function mapInvoicesToCarteraByNit(invoices: NormalizedInvoice[]): Map<string, CompanyCartera> {
  const result = new Map<string, CompanyCartera>();
  const costCenters = new Map<string, Set<string>>();

  for (const invoice of invoices) {
    const nit = invoice.nit;
    const year = invoice.year;

    if (!result.has(nit)) {
      result.set(nit, { ...EMPTY_CARTERA });
      costCenters.set(nit, new Set());
    }

    const company = result.get(nit)!;
    if (year <= 2023) {
      accumulate(company, 'cartera_2023', 'numero_factura_2023', invoice);
    } else if (year === 2024) {
      accumulate(company, 'cartera_2024', 'numero_factura_2024', invoice);
    } else if (year === 2025) {
      accumulate(company, 'saldo_2025', 'numero_factura_2025', invoice);
    }

    if (invoice.cost_center.trim() !== '') {
      costCenters.get(nit)!.add(invoice.cost_center);
    }
  }

  for (const [nit, company] of result) {
    const set = costCenters.get(nit);
    company.centro_de_costo = set ? [...set].sort().join(', ') : '';
  }

  return result;
}

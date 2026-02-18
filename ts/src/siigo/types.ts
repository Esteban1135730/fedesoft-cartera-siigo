import { z } from 'zod';

/** Factura normalizada interna (después de validar respuesta de Siigo) */
export interface NormalizedInvoice {
  nit: string;
  year: number;
  invoice_number: string;
  balance: number;
  cost_center: string;
  date: string;
}

/** Esquema para validar un ítem de factura de la API Siigo */
const SiigoInvoiceItemSchema = z.object({
  number: z.string(),
  balance: z.number(),
  issue_date: z.string(),
  customer: z.object({
    identification: z.string(),
  }),
  cost_center: z
    .object({
      name: z.string(),
    })
    .optional()
    .nullable(),
});

export const SiigoInvoicesResponseSchema = z.array(SiigoInvoiceItemSchema);

export type SiigoInvoiceItem = z.infer<typeof SiigoInvoiceItemSchema>;

import { post, patch } from '../core/http.js';
import { HubSpotError } from '../core/errors.js';
import type { HubSpotConfig } from '../config/schema.js';
import type { CompanyCartera } from '../mapper/cartera.js';

import { z } from 'zod';

/**
 * Busca company en HubSpot por propiedad nit2.
 */
async function getCompanyIdByNit(config: HubSpotConfig, nit: string): Promise<string | null> {
  const url = `${config.apiBaseUrl.replace(/\/$/, '')}/crm/v3/objects/companies/search`;
  const res = await post<unknown>(url, {
    filterGroups: [
      {
        filters: [
          {
            propertyName: 'nit2',
            operator: 'EQ',
            value: nit,
          },
        ],
      },
    ],
    limit: 1,
  }, {
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
    },
  });

  if (!res.ok) {
    throw new HubSpotError(`Búsqueda HubSpot falló: HTTP ${res.status}`, res.data);
  }

  const parsed = z.object({ results: z.array(z.object({ id: z.string() })) }).safeParse(res.data);
  if (!parsed.success || parsed.data.results.length === 0) {
    return null;
  }
  return parsed.data.results[0]!.id;
}

/** Convierte CompanyCartera a propiedades HubSpot */
function toHubSpotProperties(data: CompanyCartera): Record<string, string | number> {
  return {
    cartera_2023: data.cartera_2023,
    numero_factura_2023: data.numero_factura_2023,
    cartera_2024: data.cartera_2024,
    numero_factura_2024: data.numero_factura_2024,
    saldo_2025: data.saldo_2025,
    numero_factura_2025: data.numero_factura_2025,
    centro_de_costo: data.centro_de_costo,
  };
}

/**
 * Actualiza la empresa en HubSpot con los datos de cartera.
 * Si no existe empresa con ese NIT, no hace nada (no lanza).
 */
export async function updateCompanyCartera(
  config: HubSpotConfig,
  nit: string,
  data: CompanyCartera,
  options: { timeoutMs?: number; retries?: number } = {}
): Promise<boolean> {
  const companyId = await getCompanyIdByNit(config, nit);
  if (companyId == null) {
    return false;
  }

  const url = `${config.apiBaseUrl.replace(/\/$/, '')}/crm/v3/objects/companies/${companyId}`;
  const res = await patch<unknown>(
    url,
    { properties: toHubSpotProperties(data) },
    {
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
      },
      timeoutMs: options.timeoutMs,
      retries: options.retries,
    }
  );

  if (!res.ok) {
    throw new HubSpotError(
      `Error actualizando empresa ${nit} (${companyId}): HTTP ${res.status}`,
      res.data
    );
  }

  return true;
}

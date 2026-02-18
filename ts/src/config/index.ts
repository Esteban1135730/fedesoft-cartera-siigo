import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AppConfigSchema, type AppConfig } from './schema.js';

const CONFIG_PATH = resolve(process.cwd(), 'config.json');

/**
 * Carga y valida la configuración. Falla de forma explícita si falta algo o es inválido.
 */
export function loadConfig(): AppConfig {
  let raw: unknown;
  try {
    const content = readFileSync(CONFIG_PATH, 'utf-8');
    raw = JSON.parse(content) as unknown;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`No se pudo cargar config (${CONFIG_PATH}): ${message}`);
  }

  const result = AppConfigSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Configuración inválida: ${issues}`);
  }

  return result.data;
}

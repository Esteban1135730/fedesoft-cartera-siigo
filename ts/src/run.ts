import { runSync } from './sync/runner.js';
import { SyncError, ConfigError } from './core/errors.js';

async function main(): Promise<void> {
  try {
    const result = await runSync();
    console.log(`Sync OK. Actualizadas: ${result.updated}, Sin empresa en HubSpot: ${result.skipped}`);
    process.exit(0);
  } catch (err) {
    if (err instanceof ConfigError) {
      console.error('Configuración:', err.message);
      process.exit(2);
    }
    if (err instanceof SyncError) {
      console.error('Sync:', err.message);
      if (err.cause) console.error(err.cause);
      process.exit(1);
    }
    console.error('Error inesperado:', err);
    process.exit(1);
  }
}

main();

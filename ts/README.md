# Sincronización Siigo → HubSpot (TypeScript)

Versión en **TypeScript** del sync de cartera: facturas abiertas en Siigo se agrupan por NIT y se actualizan en HubSpot. Diseñada para ser **segura y predecible** (tipado estricto, validación, reintentos, errores explícitos).

## Requisitos

- Node.js **18+**
- Cuenta Siigo (OAuth client_credentials) y HubSpot (token de API privada o OAuth).

## Instalación

```bash
cd ts
npm install
```

## Configuración

1. Copia el ejemplo de configuración:
   ```bash
   copy config.example.json config.json
   ```
2. Edita `config.json` con tus credenciales reales (Siigo y HubSpot).
3. **No subas `config.json` a git** (contiene secretos). Usa variables de entorno o un secret manager en producción.

## Uso

```bash
npm run build
npm start
```

O en un solo paso:

```bash
npm run sync
```

## Cómo está hecho (seguridad y robustez)

- **TypeScript estricto**: `strict`, `noUncheckedIndexedAccess` para evitar accesos indefinidos.
- **Validación con Zod**: la config y las respuestas de Siigo/HubSpot se validan; no se confía en datos crudos.
- **HTTP con reintentos**: solo para errores reintentables (429, 5xx) y timeouts; backoff exponencial.
- **Errores de dominio**: `SyncError`, `ConfigError`, `SiigoError`, `HubSpotError` con mensajes claros; el proceso termina con códigos de salida (0 = OK, 1 = error de sync, 2 = config inválida).
- **Sin fallos silenciosos**: si algo falla, se lanza y se escribe en stderr; no se traga la excepción.

## Estructura

```
ts/
  config.example.json   → plantilla de config
  config.json           → (no commitear) tu config real
  src/
    config/             → carga y validación de config
    core/               → HTTP, errores
    siigo/              → auth + facturas
    hubspot/            → actualización de companies
    mapper/             → facturas → cartera por NIT
    sync/               → orquestación
    run.ts              → punto de entrada
```

## Nota

Ningún código puede “nunca fallar” (red, APIs externas, disco). Este proyecto **reduce fallos** con validación, reintentos y manejo explícito de errores, y **evita fallar en silencio** para que siempre sepas qué ha pasado.

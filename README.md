# Fedesoft – Sincronización cartera Siigo → HubSpot

Sincroniza la **cartera por cobrar** (facturas abiertas) desde **Siigo** a **HubSpot**, agrupada por NIT. Desarrollado en **Node.js (TypeScript)**.

## Requisitos

- **Node.js 18+**
- Cuenta Siigo (credenciales OAuth) y HubSpot (token de API).

## Instalación y uso

```bash
npm install
copy .env.example .env
# Editar .env con tus credenciales (Siigo y HubSpot)
npm run build
npm start
```

O en un solo paso: `npm run sync`

## Cómo dejarlo activo sin tocar código ni terminal (recomendado)

**Opción 1 – Docker en modo automático (recomendado)**  
El sync puede ejecutarse **cada X minutos** dentro del mismo contenedor. Solo hace falta:

1. En tu `.env` añadir, por ejemplo: **`SYNC_INTERVAL_MINUTES=360`** (cada 6 horas; o `60` para cada hora, `1440` para 1 vez al día).
2. Levantar el contenedor y olvidarte:  
   `docker compose up -d`  
   El contenedor queda en segundo plano, hace sync cada X minutos y si falla se reinicia (`restart: unless-stopped`). No tienes que volver a ejecutar nada ni tocar la terminal.

```bash
copy .env.example .env
# Editar .env: credenciales + SYNC_INTERVAL_MINUTES=360 (o el intervalo que quieras)

docker compose build
docker compose up -d
```

**Opción 2 – Una sola ejecución**  
Si no defines `SYNC_INTERVAL_MINUTES`, el proceso hace **un solo sync y termina**. Útil para cron o para lanzar a mano:  
`docker compose run --rm sync`

## En un servidor

Para que el sync quede corriendo en un servidor (VPS, cloud, etc.):

1. **Sube el proyecto** al servidor (git clone, rsync, o copia de archivos).
2. **Crea el `.env`** en la carpeta del proyecto (credenciales + `SYNC_INTERVAL_MINUTES=360` o el intervalo que quieras).
3. **Construye y arranca en segundo plano:**
   ```bash
   docker compose build
   docker compose up -d
   ```
4. **(Opcional)** Si quieres que el contenedor vuelva a arrancar **tras un reinicio del servidor**, asegúrate de que Docker se inicie con el sistema (habitual en Linux con Docker instalado por paquete) y de que el servicio tenga `restart: unless-stopped` (ya está así en `docker-compose.yml`).

Para ver logs: `docker compose logs -f sync`. Para parar: `docker compose down`.

## Variables de entorno

| Variable | Obligatoria | Descripción |
|----------|-------------|-------------|
| `SIIGO_AUTH_URL` | Sí | URL de autenticación Siigo |
| `SIIGO_API_BASE_URL` | Sí | URL base API Siigo |
| `SIIGO_CLIENT_ID` | Sí | Client ID Siigo |
| `SIIGO_CLIENT_SECRET` | Sí | Client secret Siigo |
| `HUBSPOT_ACCESS_TOKEN` | Sí | Token API HubSpot |
| `HUBSPOT_API_BASE_URL` | No | Por defecto `https://api.hubapi.com` |
| `HTTP_TIMEOUT_MS` | No | Timeout HTTP (default 30000) |
| `HTTP_RETRIES` | No | Reintentos (default 3) |
| `SYNC_INTERVAL_MINUTES` | No | Si lo defines, el sync se repite cada N minutos (modo “siempre activo”). Si no, se ejecuta una vez y termina. |

Detalle de flujo, datos y códigos de salida: **[FUNCIONAMIENTO.md](./FUNCIONAMIENTO.md)**.

## Códigos de salida

- **0** – Sync correcto  
- **1** – Error en sync (Siigo/HubSpot)  
- **2** – Configuración inválida (variables de entorno)

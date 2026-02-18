<?php

namespace Sync;

use Siigo\AuthService;

class SyncRunner
{
    public function run()
    {
        // 1. Cargar configuración de Siigo
        $siigoConfig = require __DIR__ . '/../../Config/siigo.php';

        // 2. Crear el servicio de autenticación
        $authService = new AuthService(
            $siigoConfig['auth_url'],
            $siigoConfig['client_id'],
            $siigoConfig['client_secret']
        );

        // 3. Probar flujo (por ahora sin token real)
        echo "AuthService cargado correctamente 🚀\n";
    }
}

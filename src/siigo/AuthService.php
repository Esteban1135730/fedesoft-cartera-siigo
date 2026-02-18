<?php

namespace Siigo;

use Core\HttpClient;

class AuthService
{
    private HttpClient $http;
    private string $authUrl;
    private string $clientId;
    private string $clientSecret;

    public function __construct(
        string $authUrl,
        string $clientId,
        string $clientSecret
    ) {
        $this->http = new HttpClient();
        $this->authUrl = $authUrl;
        $this->clientId = $clientId;
        $this->clientSecret = $clientSecret;
    }

    public function getAccessToken(): string
    {
        $response = $this->http->post($this->authUrl, [
            'grant_type'    => 'client_credentials',
            'client_id'     => $this->clientId,
            'client_secret' => $this->clientSecret
        ]);

        if ($response['status'] !== 200 || !isset($response['data']['access_token'])) {
            throw new \Exception('Error obteniendo access token de Siigo');
        }

        return $response['data']['access_token'];
    }
}

<?php

namespace HubSpot;

use Core\HttpClient;

class CompanyService
{
    private HttpClient $http;
    private string $baseUrl;

    public function __construct(string $token)
    {
        $this->http = new HttpClient([
            'Authorization: Bearer ' . $token
        ]);

        $this->baseUrl = 'https://api.hubapi.com';
    }

    /**
     * Actualiza los campos de cartera de una empresa por NIT
     */
    public function updateCompanyByNit(string $nit, array $data): void
    {
        $companyId = $this->getCompanyIdByNit($nit);

        if (!$companyId) {
            // Empresa no existe en HubSpot
            return;
        }

        $endpoint = $this->baseUrl . "/crm/v3/objects/companies/{$companyId}";

        $payload = [
            'properties' => $data
        ];

        $response = $this->http->patch($endpoint, $payload);

        if ($response['status'] !== 200) {
            throw new \Exception("Error actualizando empresa {$nit} en HubSpot");
        }
    }

    /**
     * Busca una empresa en HubSpot por NIT
     */
    private function getCompanyIdByNit(string $nit): ?string
    {
        $endpoint = $this->baseUrl . '/crm/v3/objects/companies/search';

        $payload = [
            'filterGroups' => [
                [
                    'filters' => [
                        [
                            'propertyName' => 'nit2',
                            'operator' => 'EQ',
                            'value' => $nit
                        ]
                    ]
                ]
            ],
            'limit' => 1
        ];

        $response = $this->http->post($endpoint, $payload);

        if ($response['status'] !== 200 || empty($response['data']['results'])) {
            return null;
        }

        return $response['data']['results'][0]['id'];
    }
}

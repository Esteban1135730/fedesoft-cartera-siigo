<?php

namespace Siigo;

use Core\HttpClient;

class InvoiceService
{
    private HttpClient $http;
    private string $baseUrl;
    private string $token;

    public function __construct(string $baseUrl, string $token)
    {
        $this->http = new HttpClient([
            'Authorization: Bearer ' . $token
        ]);

        $this->baseUrl = rtrim($baseUrl, '/');
        $this->token = $token;
    }

    /**
     * Obtiene facturas abiertas desde Siigo
     */
    public function getOpenInvoices(): array
    {
        $endpoint = $this->baseUrl . '/invoices';

        $response = $this->http->get($endpoint);

        if ($response['status'] !== 200 || empty($response['data'])) {
            throw new \Exception('Error obteniendo facturas desde Siigo');
        }

        return $this->normalizeInvoices($response['data']);
    }

    /**
     * Normaliza la respuesta de Siigo al formato interno
     */
    private function normalizeInvoices(array $rawInvoices): array
    {
        $normalized = [];

        foreach ($rawInvoices as $invoice) {
            // Solo facturas con saldo pendiente
            if (empty($invoice['balance']) || $invoice['balance'] <= 0) {
                continue;
            }

            $date = $invoice['issue_date'];
            $year = (int) date('Y', strtotime($date));

            $normalized[] = [
                'nit'            => $invoice['customer']['identification'],
                'year'           => $year,
                'invoice_number' => $invoice['number'],
                'balance'        => (float) $invoice['balance'],
                'cost_center'    => $invoice['cost_center']['name'] ?? '',
                'date'           => $date
            ];
        }

        return $normalized;
    }
}

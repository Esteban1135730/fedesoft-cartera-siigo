<?php

namespace Core;

class HttpClient
{
    private array $defaultHeaders = [];

    public function __construct(array $defaultHeaders = [])
    {
        $this->defaultHeaders = $defaultHeaders;
    }

    public function get(string $url, array $headers = []): array
    {
        return $this->request('GET', $url, null, $headers);
    }

    public function post(string $url, array $data, array $headers = []): array
    {
        return $this->request('POST', $url, $data, $headers);
    }

    public function patch(string $url, array $data, array $headers = []): array
    {
        return $this->request('PATCH', $url, $data, $headers);
    }

    private function request(
        string $method,
        string $url,
        ?array $data = null,
        array $headers = []
    ): array {
        $ch = curl_init($url);

        $finalHeaders = array_merge(
            $this->defaultHeaders,
            $headers,
            ['Content-Type: application/json']
        );

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST  => $method,
            CURLOPT_HTTPHEADER     => $finalHeaders,
            CURLOPT_TIMEOUT        => 30,
        ]);

        if ($data !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        if ($response === false) {
            throw new \Exception('cURL error: ' . curl_error($ch));
        }

        curl_close($ch);

        $decoded = json_decode($response, true);

        return [
            'status' => $httpCode,
            'data'   => $decoded,
            'raw'    => $response,
        ];
    }
}

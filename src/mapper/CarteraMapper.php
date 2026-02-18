<?php

namespace Mapper;

class CarteraMapper
{
    /**
     * @param array $invoices  Facturas crudas desde Siigo
     * @return array           Datos listos para HubSpot por empresa
     */
    public function map(array $invoices): array
    {
        $result = [];

        foreach ($invoices as $invoice) {
            $nit = $invoice['nit'];
            $year = (int) $invoice['year'];

            if (!isset($result[$nit])) {
                $result[$nit] = [
                    'cartera_2023' => 0,
                    'numero_factura_2023' => '',
                    'cartera_2024' => 0,
                    'numero_factura_2024' => '',
                    'saldo_2025' => 0,
                    'numero_factura_2025' => '',
                    'centro_de_costo' => []
                ];
            }

            // 🔹 Clasificación por año
            if ($year <= 2023) {
                $this->accumulate(
                    $result[$nit],
                    'cartera_2023',
                    'numero_factura_2023',
                    $invoice
                );
            } elseif ($year === 2024) {
                $this->accumulate(
                    $result[$nit],
                    'cartera_2024',
                    'numero_factura_2024',
                    $invoice
                );
            } elseif ($year === 2025) {
                $this->accumulate(
                    $result[$nit],
                    'saldo_2025',
                    'numero_factura_2025',
                    $invoice
                );
            }

            // 🔹 Centro de costos (únicos)
            if (!empty($invoice['cost_center'])) {
                $result[$nit]['centro_de_costo'][] = $invoice['cost_center'];
            }
        }

        // 🔹 Limpieza final
        foreach ($result as &$company) {
            $company['centro_de_costo'] = implode(
                ', ',
                array_unique($company['centro_de_costo'])
            );
        }

        return $result;
    }

    /**
     * Suma saldo y concatena número de factura
     */
    private function accumulate(
        array &$company,
        string $saldoField,
        string $facturaField,
        array $invoice
    ): void {
        $company[$saldoField] += (float) $invoice['balance'];

        if ($company[$facturaField] !== '') {
            $company[$facturaField] .= ', ';
        }

        $company[$facturaField] .= $invoice['invoice_number'];
    }
}

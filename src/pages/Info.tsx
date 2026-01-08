import React from 'react';
import { Card } from '../components/common';
import { LABELS } from '../utils/constants';

export function Info() {
  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{LABELS.INFO}</h2>

      <div className="space-y-4">
        <Card title="Acerca de esta aplicación">
          <p className="text-gray-700 leading-relaxed">
            La Calculadora de Dosis es una herramienta diseñada para ayudar a
            calcular dosis de medicamentos basadas en el peso del paciente y las
            indicaciones médicas prescritas.
          </p>
        </Card>

        <Card title="Cómo usar" className="bg-blue-50">
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Ingrese los datos del paciente (peso y edad opcional)</li>
            <li>
              Ingrese la información del medicamento y la dosis prescrita por el
              médico
            </li>
            <li>
              La aplicación calculará automáticamente la cantidad exacta a
              administrar
            </li>
            <li>
              Opcionalmente, puede guardar el medicamento para futuros cálculos
            </li>
          </ol>
        </Card>

        <Card title="Advertencia Importante" className="bg-yellow-50 border-yellow-300">
          <p className="text-gray-800 font-medium mb-2">⚠️ {LABELS.DISCLAIMER}</p>
          <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
            <li>Esta calculadora NO sustituye el consejo médico profesional</li>
            <li>Siempre siga las indicaciones de su médico</li>
            <li>Verifique las dosis calculadas antes de administrar</li>
            <li>
              En caso de duda, consulte con su médico o farmacéutico
            </li>
          </ul>
        </Card>

        <Card title="Funcionalidades">
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Cálculo de dosis basado en peso (mg/kg)</li>
            <li>Cálculo de dosis diaria total (mg/kg/día)</li>
            <li>Conversión automática de unidades (kg ↔ lb)</li>
            <li>
              Conversión a unidades de administración (tabletas, ml, gotas)
            </li>
            <li>Advertencias cuando se exceden límites de seguridad</li>
            <li>Guardado local de medicamentos para uso futuro</li>
            <li>Diseño responsivo para móvil, tablet y escritorio</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

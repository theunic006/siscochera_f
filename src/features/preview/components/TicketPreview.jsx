/**
 * Componente de Vista Previa de Ticket
 * Muestra cómo se verá el ticket antes de imprimir
 */

import { Card, Typography, Divider } from 'antd';

const { Text, Title } = Typography;

export default function TicketPreview({ data }) {
  const {
    numero = 'N/A',
    fecha = new Date().toLocaleString('es-PE'),
    placa = 'N/A',
    vehiculo = 'N/A',
    cliente = '',
    observaciones = ''
  } = data || {};

  return (
    <Card 
      title="Vista Previa del Ticket" 
      style={{ 
        maxWidth: 400,
        fontFamily: 'monospace',
        backgroundColor: '#fafafa'
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0, fontFamily: 'monospace' }}>
          GARAGE PERU
        </Title>
        <Text type="secondary">Ticket de Ingreso</Text>
      </div>

      <Divider style={{ margin: '12px 0' }} />

      <div style={{ fontSize: '13px' }}>
        <div style={{ marginBottom: 8 }}>
          <Text strong>Ticket: </Text>
          <Text>{numero}</Text>
        </div>

        <div style={{ marginBottom: 8 }}>
          <Text strong>Fecha: </Text>
          <Text>{fecha}</Text>
        </div>

        <div style={{ marginBottom: 8 }}>
          <Text strong>Placa: </Text>
          <Text style={{ fontSize: '16px', fontWeight: 'bold' }}>{placa}</Text>
        </div>

        <div style={{ marginBottom: 8 }}>
          <Text strong>Vehículo: </Text>
          <Text>{vehiculo}</Text>
        </div>

        {cliente && (
          <div style={{ marginBottom: 8 }}>
            <Text strong>Cliente: </Text>
            <Text>{cliente}</Text>
          </div>
        )}

        {observaciones && (
          <>
            <Divider style={{ margin: '12px 0' }} />
            <div>
              <Text strong>Observaciones:</Text>
              <div style={{ marginTop: 4, fontStyle: 'italic' }}>
                <Text type="secondary">{observaciones}</Text>
              </div>
            </div>
          </>
        )}
      </div>

      <Divider style={{ margin: '12px 0' }} />

      <div style={{ textAlign: 'center', fontSize: '11px' }}>
        <Text type="secondary">
          Este es un ejemplo de cómo se verá<br />
          el ticket impreso en papel térmico
        </Text>
      </div>
    </Card>
  );
}

import { useState } from 'react';
import { Card, Button, Space, Typography, Alert, Divider, Input, Form, message, Row, Col } from 'antd';
import { PrinterOutlined, CheckCircleOutlined, SyncOutlined, WarningOutlined, EyeOutlined } from '@ant-design/icons';
import { usePrint } from '../hooks/usePrint';
import TicketPreview from './TicketPreview';

const { Title, Text, Paragraph } = Typography;

/**
 * Componente de prueba de impresión POS
 * Permite probar la impresora T21 sin diálogos emergentes
 */
const PrintTest = () => {
  const { print, testPrint, checkStatus, isPrinting, error, lastPrintResult, clearError } = usePrint();
  const [printerStatus, setPrinterStatus] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [form] = Form.useForm();

  /**
   * Ejecuta prueba de impresión
   */
  const handleTestPrint = async () => {
    try {
      clearError();
      const result = await testPrint();
      message.success('Prueba de impresión enviada correctamente');
      console.log('Resultado:', result);
    } catch (err) {
      message.error(`Error: ${err.message}`);
    }
  };

  /**
   * Imprime ticket personalizado
   */
  const handleCustomPrint = async (values) => {
    try {
      clearError();
      const ticketData = {
        numero: values.numero || `TICKET-${Date.now()}`,
        fecha: new Date().toLocaleString('es-PE'),
        placa: values.placa,
        vehiculo: values.vehiculo,
        cliente: values.cliente,
        observaciones: values.observaciones
      };

      // Actualizar vista previa
      setPreviewData(ticketData);

      const result = await print(ticketData);
      message.success('Ticket impreso correctamente');
      console.log('Resultado:', result);
      form.resetFields();
    } catch (err) {
      message.error(`Error: ${err.message}`);
    }
  };

  /**
   * Actualiza la vista previa sin imprimir
   */
  const handlePreview = () => {
    const values = form.getFieldsValue();
    const ticketData = {
      numero: values.numero || `TICKET-${Date.now()}`,
      fecha: new Date().toLocaleString('es-PE'),
      placa: values.placa || 'XXX-XXX',
      vehiculo: values.vehiculo || 'Sin especificar',
      cliente: values.cliente,
      observaciones: values.observaciones
    };
    setPreviewData(ticketData);
  };

  /**
   * Verifica estado de la impresora
   */
  const handleCheckStatus = async () => {
    try {
      const status = await checkStatus();
      setPrinterStatus(status);
      
      if (status.success) {
        message.success('Impresora disponible');
      } else {
        message.warning('Impresora no disponible');
      }
    } catch (err) {
      message.error(`Error al verificar estado: ${err.message}`);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Title level={2}>
        <PrinterOutlined /> Prueba de Impresión POS - Impresora T21
      </Title>
      
      <Paragraph>
        Esta página te permite probar la impresión directa sin ventanas emergentes.
        La impresora <Text strong>T21</Text> debe estar conectada por USB y compartida.
      </Paragraph>

      <Divider />

      {/* Alertas */}
      {error && (
        <Alert
          message="Error de Impresión"
          description={error}
          type="error"
          closable
          onClose={clearError}
          style={{ marginBottom: 16 }}
          icon={<WarningOutlined />}
        />
      )}

      {lastPrintResult && lastPrintResult.success && (
        <Alert
          message="Impresión Exitosa"
          description={`Método usado: ${lastPrintResult.method}`}
          type="success"
          closable
          style={{ marginBottom: 16 }}
          icon={<CheckCircleOutlined />}
        />
      )}

      {/* Panel de control */}
      <Card 
        title="Controles de Prueba" 
        style={{ marginBottom: 24 }}
        extra={
          <Button 
            icon={<SyncOutlined />} 
            onClick={handleCheckStatus}
            loading={isPrinting}
          >
            Verificar Estado
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* Estado de la impresora */}
          {printerStatus && (
            <Alert
              message={printerStatus.success ? 'Impresora Lista' : 'Impresora No Disponible'}
              description={printerStatus.message || 'Sin información'}
              type={printerStatus.success ? 'success' : 'warning'}
              showIcon
            />
          )}

          {/* Botón de prueba rápida */}
          <div>
            <Title level={4}>Prueba Rápida</Title>
            <Button
              type="primary"
              size="large"
              icon={<PrinterOutlined />}
              onClick={handleTestPrint}
              loading={isPrinting}
              disabled={isPrinting}
              block
            >
              {isPrinting ? 'Imprimiendo...' : 'Imprimir Ticket de Prueba'}
            </Button>
          </div>
        </Space>
      </Card>

      {/* Formulario de ticket personalizado */}
      <Row gutter={24}>
        <Col xs={24} lg={14}>
          <Card title="Ticket Personalizado">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleCustomPrint}
              onValuesChange={handlePreview}
              initialValues={{
                numero: `TICKET-${Date.now()}`,
                fecha: new Date().toLocaleString('es-PE')
              }}
            >
              <Form.Item
                label="Número de Ticket"
                name="numero"
                rules={[{ required: true, message: 'Ingrese el número de ticket' }]}
              >
                <Input placeholder="TICKET-001" />
              </Form.Item>

              <Form.Item
                label="Placa del Vehículo"
                name="placa"
                rules={[{ required: true, message: 'Ingrese la placa' }]}
              >
                <Input placeholder="ABC-123" style={{ textTransform: 'uppercase' }} />
              </Form.Item>

              <Form.Item
                label="Vehículo"
                name="vehiculo"
                rules={[{ required: true, message: 'Ingrese el vehículo' }]}
              >
                <Input placeholder="Toyota Corolla" />
              </Form.Item>

              <Form.Item
                label="Cliente (Opcional)"
                name="cliente"
              >
                <Input placeholder="Nombre del cliente" />
              </Form.Item>

              <Form.Item
                label="Observaciones (Opcional)"
                name="observaciones"
              >
                <Input.TextArea 
                  rows={3} 
                  placeholder="Notas adicionales sobre el ingreso" 
                />
              </Form.Item>

              <Form.Item>
                <Space style={{ width: '100%' }} direction="vertical">
                  <Button
                    icon={<EyeOutlined />}
                    onClick={handlePreview}
                    block
                  >
                    Actualizar Vista Previa
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    icon={<PrinterOutlined />}
                    loading={isPrinting}
                    disabled={isPrinting}
                    block
                  >
                    {isPrinting ? 'Imprimiendo...' : 'Imprimir Ticket'}
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          {previewData && <TicketPreview data={previewData} />}
        </Col>
      </Row>

      {/* Información técnica */}
      <Card title="Información Técnica" style={{ marginTop: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>Impresora configurada:</Text> T21
          </div>
          <div>
            <Text strong>Métodos de impresión disponibles:</Text>
            <ul>
              <li>Web USB API (Chrome/Edge) - Impresión directa sin servidor</li>
              <li>Backend API - A través del servicio de impresión</li>
              <li>Silent Frame - Para documentos PDF</li>
            </ul>
          </div>
          <div>
            <Text strong>Protocolo:</Text> ESC/POS (Comandos para impresoras térmicas)
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default PrintTest;

import { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Alert, Space, Descriptions, Tag } from 'antd';
import { PrinterOutlined, CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { printerConfigService } from '../services/printerConfigService';
import { useAuth } from '@stores/authStore';

/**
 * Componente para configurar la impresora del usuario
 */
export default function PrinterConfigForm() {
  const [form] = Form.useForm();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [config, setConfig] = useState(null);
  const [testResult, setTestResult] = useState(null);

  // Cargar configuración al montar
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const response = await printerConfigService.getUserPrinterConfig();
      
      if (response.success && response.data) {
        setConfig(response.data);
        form.setFieldsValue({
          printer_name: response.data.printer_name,
          printer_url: response.data.printer_url,
          token: response.data.token || '',
          description: response.data.description || '',
        });
      }
    } catch (error) {
      console.error('Error al cargar configuración:', error);
      message.error('Error al cargar la configuración de impresora');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values) => {
    try {
      setLoading(true);
      const response = await printerConfigService.savePrinterConfig({
        ...values,
        is_active: true
      });

      if (response.success) {
        message.success(response.message || 'Configuración guardada correctamente');
        setConfig(response.data);
        setTestResult(null); // Limpiar resultado de prueba anterior
      } else {
        message.error(response.message || 'Error al guardar la configuración');
      }
    } catch (error) {
      console.error('Error al guardar configuración:', error);
      message.error('Error al guardar la configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    try {
      setTesting(true);
      setTestResult(null);
      
      const response = await printerConfigService.testPrinterConnection();

      if (response.success) {
        setTestResult({
          success: true,
          message: response.message,
          printer_url: response.printer_url,
          printer_name: response.printer_name
        });
        message.success('✅ Conexión exitosa con la impresora');
      } else {
        setTestResult({
          success: false,
          message: response.message
        });
        message.error('❌ No se pudo conectar con la impresora');
      }
    } catch (error) {
      console.error('Error al probar conexión:', error);
      setTestResult({
        success: false,
        message: error.response?.data?.message || error.message || 'Error al probar la conexión'
      });
      message.error('❌ Error al probar la conexión');
    } finally {
      setTesting(false);
    }
  };

  const handleDeactivate = async () => {
    try {
      setLoading(true);
      const response = await printerConfigService.deactivatePrinterConfig();

      if (response.success) {
        message.success('Configuración desactivada');
        loadConfig();
      }
    } catch (error) {
      console.error('Error al desactivar:', error);
      message.error('Error al desactivar la configuración');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card 
      title={
        <Space>
          <PrinterOutlined />
          <span>Configuración de Impresora</span>
        </Space>
      }
      extra={
        <Button 
          icon={<ReloadOutlined />} 
          onClick={loadConfig}
          loading={loading}
        >
          Recargar
        </Button>
      }
    >
      {/* Información del usuario y empresa */}
      <Descriptions bordered size="small" style={{ marginBottom: 24 }}>
        <Descriptions.Item label="Usuario">{user?.name || 'N/A'}</Descriptions.Item>
        <Descriptions.Item label="Empresa">{user?.empresa?.data?.nombre || user?.company?.nombre || 'N/A'}</Descriptions.Item>
        <Descriptions.Item label="ID Empresa">{user?.id_company || user?.company?.id || 'N/A'}</Descriptions.Item>
        <Descriptions.Item label="Estado de configuración" span={3}>
          {config?.is_active ? (
            <Tag color="success" icon={<CheckCircleOutlined />}>Configuración Personal Activa</Tag>
          ) : config?.is_default ? (
            <Tag color="warning">Usando configuración de empresa</Tag>
          ) : (
            <Tag color="error" icon={<CloseCircleOutlined />}>Inactiva</Tag>
          )}
        </Descriptions.Item>
      </Descriptions>

      {/* Alerta informativa */}
      <Alert
        message="Configuración de impresora local"
        description={
          <div>
            <p>Esta configuración permite que cada usuario tenga su propia impresora configurada.</p>
            <p><strong>Pasos para configurar:</strong></p>
            <ol style={{ paddingLeft: 20 }}>
              <li>Ejecuta el archivo <code>EJECUTAR.bat</code> en tu computadora con la impresora</li>
              <li>El servicio se iniciará en <code>http://localhost:3001</code></li>
              <li>Configura el nombre de tu impresora (por ejemplo: "T21", "EPSON TM-T20")</li>
              <li>Guarda la configuración y prueba la conexión</li>
            </ol>
          </div>
        }
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      {/* Formulario de configuración */}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={{
          printer_name: 'T21',
          printer_url: 'http://localhost:3001',
          token: '',
          description: ''
        }}
      >
        <Form.Item
          label="Nombre de la Impresora"
          name="printer_name"
          rules={[
            { required: true, message: 'Por favor ingresa el nombre de la impresora' },
            { max: 255, message: 'Máximo 255 caracteres' }
          ]}
          tooltip="Nombre exacto de la impresora configurada en Windows"
        >
          <Input 
            placeholder="Ej: T21, EPSON TM-T20, POS Printer" 
            prefix={<PrinterOutlined />}
          />
        </Form.Item>

        <Form.Item
          label="URL del Servicio Local"
          name="printer_url"
          rules={[
            { required: true, message: 'Por favor ingresa la URL del servicio' },
            { type: 'url', message: 'Por favor ingresa una URL válida' },
            { max: 255, message: 'Máximo 255 caracteres' }
          ]}
          tooltip="URL donde está corriendo el servicio local de impresión (EJECUTAR.bat)"
        >
          <Input 
            placeholder="http://localhost:3001" 
            disabled={true}
          />
        </Form.Item>

        <Form.Item
          label="Token (Ngrok o Autenticación)"
          name="token"
          rules={[
            { max: 500, message: 'Máximo 500 caracteres' }
          ]}
          tooltip="Token para ngrok u otro servicio de túnel (opcional)"
        >
          <Input 
            placeholder="Ej: 2abc123def456ghi789jkl012mno345pqr678stu" 
          />
        </Form.Item>

        <Form.Item
          label="Descripción (Opcional)"
          name="description"
          rules={[
            { max: 500, message: 'Máximo 500 caracteres' }
          ]}
        >
          <Input.TextArea 
            rows={3}
            placeholder="Ej: Impresora ubicada en la recepción principal"
          />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button 
              type="primary" 
              htmlType="submit" 
              icon={<CheckCircleOutlined />}
              loading={loading}
            >
              Guardar Configuración
            </Button>

            <Button 
              icon={<PrinterOutlined />}
              onClick={handleTest}
              loading={testing}
              disabled={!config || !config.is_active}
            >
              Probar Conexión
            </Button>

            {config && config.is_active && !config.is_default && (
              <Button 
                danger
                icon={<CloseCircleOutlined />}
                onClick={handleDeactivate}
                loading={loading}
              >
                Desactivar
              </Button>
            )}
          </Space>
        </Form.Item>
      </Form>

      {/* Resultado de la prueba */}
      {testResult && (
        <Alert
          message={testResult.success ? 'Conexión exitosa' : 'Error de conexión'}
          description={
            <div>
              <p>{testResult.message}</p>
              {testResult.success && (
                <>
                  <p><strong>URL:</strong> {testResult.printer_url}</p>
                  <p><strong>Impresora:</strong> {testResult.printer_name}</p>
                </>
              )}
            </div>
          }
          type={testResult.success ? 'success' : 'error'}
          showIcon
          closable
          onClose={() => setTestResult(null)}
          style={{ marginTop: 16 }}
        />
      )}
    </Card>
  );
}

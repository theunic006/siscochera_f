import { useState, useEffect, useCallback, useMemo } from 'react';
import { Row, Col } from 'antd';
import { 
  LogoutOutlined, 
  DollarOutlined, 
  CreditCardOutlined,
  WalletOutlined 
} from '@ant-design/icons';
import { salidaService } from '../services/salidaService';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';

const SalidasList = () => {
  const [loading, setLoading] = useState(false);
  const [salidas, setSalidas] = useState([]);
  const [searchValue, setSearchValue] = useState('');

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Cargar salidas
   */
  const loadSalidas = useCallback(async (page = 1, pageSize = 1000) => {
    try {
      setLoading(true);
      const response = await salidaService.getSalidas(page, pageSize);
      const data = response.data || [];
      setSalidas(data);
      setPagination(prev => ({
        ...prev,
        total: response.total || data.length,
        current: page,
        pageSize: pageSize,
      }));
    } catch (error) {
      console.error('Error al cargar salidas:', error);
      setSalidas([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSalidas();
  }, [loadSalidas]);

  /**
   * ✅ Manejar búsqueda (igual que Roles)
   */
  const handleSearch = (value) => {
    setSearchValue(value);
  };

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Manejar cambio de paginación
   */
  const handlePageChange = useCallback((page, pageSize) => {
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize,
    }));
  }, []);

  /**
   * ✅ OPTIMIZACIÓN: useMemo - Filtrar salidas por búsqueda (igual que Roles)
   */
  const filteredSalidas = useMemo(() => {
    if (!searchValue) return salidas;
    const searchLower = searchValue.toLowerCase();
    return salidas.filter(item => {
      const placa = item.placa?.toLowerCase() || '';
      const tipoPago = item.tipo_pago?.toLowerCase() || '';
      const usuario = item.usuario?.toLowerCase() || '';
      return placa.includes(searchLower) || 
             tipoPago.includes(searchLower) || 
             usuario.includes(searchLower);
    });
  }, [salidas, searchValue]);

  /**
   * ✅ OPTIMIZACIÓN: useMemo - Calcular estadísticas
   */
  const estadisticas = useMemo(() => {
    const totalSalidas = salidas.length;
    const totalEfectivo = salidas
      .filter(s => s.tipo_pago === 'EFECTIVO')
      .reduce((sum, s) => sum + parseFloat(s.precio || 0), 0);
    const totalYape = salidas
      .filter(s => s.tipo_pago === 'YAPE')
      .reduce((sum, s) => sum + parseFloat(s.precio || 0), 0);
    const totalMonto = totalEfectivo + totalYape;
    const cantidadEfectivo = salidas.filter(s => s.tipo_pago === 'EFECTIVO').length;
    const cantidadYape = salidas.filter(s => s.tipo_pago === 'YAPE').length;

    return {
      totalSalidas,
      totalEfectivo,
      totalYape,
      totalMonto,
      cantidadEfectivo,
      cantidadYape,
    };
  }, [salidas]);

  /**
   * ✅ OPTIMIZACIÓN: useMemo - Columnas de la tabla
   */
  const columns = useMemo(() => [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      sorter: (a, b) => a.id - b.id,
    },
    {
      title: 'Placa',
      dataIndex: 'placa',
      key: 'placa',
      sorter: (a, b) => (a.placa || '').localeCompare(b.placa || ''),
      render: (placa) => (
        <strong style={{ color: '#1890ff' }}>{placa}</strong>
      ),
    },
    {
      title: 'Fecha Salida',
      dataIndex: 'fecha_salida',
      key: 'fecha_salida',
      sorter: (a, b) => new Date(a.fecha_salida) - new Date(b.fecha_salida),
    },
    {
      title: 'Hora Salida',
      dataIndex: 'hora_salida',
      key: 'hora_salida',
      sorter: (a, b) => (a.hora_salida || '').localeCompare(b.hora_salida || ''),
    },
    {
      title: 'Precio',
      dataIndex: 'precio',
      key: 'precio',
      sorter: (a, b) => parseFloat(a.precio || 0) - parseFloat(b.precio || 0),
      render: (precio) => (
        <strong style={{ color: '#52c41a' }}>
          S/ {parseFloat(precio || 0).toFixed(2)}
        </strong>
      ),
    },
    {
      title: 'Tipo Pago',
      dataIndex: 'tipo_pago',
      key: 'tipo_pago',
      sorter: (a, b) => (a.tipo_pago || '').localeCompare(b.tipo_pago || ''),
      render: (tipo_pago) => (
        <StatusBadge 
          status={tipo_pago === 'YAPE' ? 'processing' : 'success'} 
          text={tipo_pago} 
        />
      ),
    },
    {
      title: 'Usuario',
      dataIndex: 'usuario',
      key: 'usuario',
      sorter: (a, b) => (a.usuario || '').localeCompare(b.usuario || ''),
    },
  ], []);

  return (
    <AppLayout>
      <div>
        {/* Título con icono (igual que Roles) */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ 
            fontSize: 24, 
            fontWeight: 600, 
            margin: 0, 
            color: '#858585ff',
            display: 'flex',
            alignItems: 'center',
            gap: 12
          }}>
            <LogoutOutlined style={{ color: '#1890ff' }} />
            Gestión de Salidas
          </h1>
        </div>

        {/* Estadísticas con StatCard (igual que Roles) */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Salidas"
              value={estadisticas.totalSalidas}
              prefix={<LogoutOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Efectivo"
              value={estadisticas.cantidadEfectivo}
              prefix={<DollarOutlined />}
              color="success"
              footer={`S/ ${estadisticas.totalEfectivo.toFixed(2)}`}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Yape"
              value={estadisticas.cantidadYape}
              prefix={<CreditCardOutlined />}
              color="warning"
              footer={`S/ ${estadisticas.totalYape.toFixed(2)}`}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Monto Total"
              value={`S/ ${estadisticas.totalMonto.toFixed(2)}`}
              prefix={<WalletOutlined />}
              color="info"
              footer={`${estadisticas.totalSalidas} salidas`}
            />
          </Col>
        </Row>

        {/* DataTable con búsqueda integrada (igual que Roles) */}
        <DataTable
          title=""
          dataSource={filteredSalidas}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredSalidas.length,
            onChange: handlePageChange,
          }}
          onRefresh={loadSalidas}
          searchPlaceholder="Buscar por placa, tipo de pago o usuario..."
          onSearch={handleSearch}
          searchBarWidth={300}
          showSearchBar={true}
          showRefreshButton={true}
          refreshButtonText="Actualizar"
          refreshButtonColor="primary"
          emptyText="No hay salidas registradas"
          emptyDescription="Las salidas aparecerán aquí cuando se registren"
        />
      </div>
    </AppLayout>
  );
};

export default SalidasList;

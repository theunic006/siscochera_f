import { useEffect, useState, useCallback, useMemo } from 'react';
import { Row, Col, Alert, message } from 'antd';
import { 
  EyeOutlined, 
  FileTextOutlined, 
  CarOutlined,
  UserOutlined,
  CalendarOutlined,
  DatabaseOutlined
} from '@ant-design/icons';
import { observacionService } from '../services/observacionService';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * Componente de lista de observaciones con componentes atómicos
 * Patrón: Atoms → Molecules → Organisms
 */

const ObservacionesList = () => {
  const [observaciones, setObservaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });

  // ✅ OPTIMIZACIÓN: useMemo - Filtrado de datos
  const filteredObservaciones = useMemo(() => {
    if (!searchValue) return observaciones;
    
    const searchLower = searchValue.toLowerCase();
    return observaciones.filter(obs => {
      const tipo = (obs.tipo || '').toLowerCase();
      const descripcion = (obs.descripcion || '').toLowerCase();
      const placa = (obs.vehiculo?.placa || '').toLowerCase();
      const usuario = (obs.usuario?.name || '').toLowerCase();
      
      return tipo.includes(searchLower) || 
             descripcion.includes(searchLower) ||
             placa.includes(searchLower) ||
             usuario.includes(searchLower);
    });
  }, [observaciones, searchValue]);

  // ✅ OPTIMIZACIÓN: useMemo - Estadísticas
  const stats = useMemo(() => {
    const total = observaciones.length;
    const tiposCount = {};
    
    observaciones.forEach(obs => {
      const tipo = obs.tipo || 'Sin tipo';
      tiposCount[tipo] = (tiposCount[tipo] || 0) + 1;
    });

    const tipoMasComun = Object.entries(tiposCount).sort((a, b) => b[1] - a[1])[0];
    
    const hoy = new Date().toISOString().split('T')[0];
    const observacionesHoy = observaciones.filter(obs => 
      obs.created_at?.startsWith(hoy)
    ).length;
    
    return {
      total,
      tipoMasComun: tipoMasComun ? tipoMasComun[0] : 'N/A',
      cantidadTipoMasComun: tipoMasComun ? tipoMasComun[1] : 0,
      observacionesHoy
    };
  }, [observaciones]);

  // ✅ Handler de búsqueda
  const handleSearch = (value) => {
    setSearchValue(value);
  };

  // ✅ Handler de cambio de página
  const handlePageChange = (page, pageSize) => {
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize
    }));
  };

  useEffect(() => {
    loadObservaciones();
  }, []);

  const loadObservaciones = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await observacionService.getObservaciones();
      if (response.success) {
        const data = Array.isArray(response.data) ? response.data : [];
        setObservaciones(data);
        setPagination(prev => ({
          ...prev,
          total: data.length
        }));
      } else {
        setObservaciones([]);
        setError('Error al cargar observaciones');
        message.error('Error al cargar observaciones');
      }
    } catch (err) {
      setError('Error al cargar observaciones');
      message.error('Error al cargar observaciones');
    } finally {
      setLoading(false);
    }
  }, []);

  // Función helper para obtener el color del badge según el tipo
  const getTipoBadgeStatus = (tipo) => {
    switch ((tipo || '').toLowerCase()) {
      case 'leve':
        return 'success';
      case 'grave':
        return 'danger';
      case 'advertencia':
        return 'warning';
      case 'información':
        return 'info';
      case 'otro':
        return 'default';
      default:
        return 'default';
    }
  };

  const columns = useMemo(() => [
    {
      title: 'Tipo',
      dataIndex: 'tipo',
      key: 'tipo',
      width: 120,
      sorter: (a, b) => (a.tipo || '').localeCompare(b.tipo || ''),
      render: (tipo) => (
        <StatusBadge
          status={getTipoBadgeStatus(tipo)}
          text={tipo || 'Sin tipo'}
        />
      )
    },
    {
      title: 'Descripción',
      dataIndex: 'descripcion',
      key: 'descripcion',
      render: (descripcion) => (
        <div style={{ maxWidth: 300 }}>
          {descripcion || '-'}
        </div>
      ),
    },
    {
      title: 'Vehículo (Placa)',
      dataIndex: ['vehiculo', 'placa'],
      key: 'placa',
      width: 150,
      sorter: (a, b) => (a.vehiculo?.placa || '').localeCompare(b.vehiculo?.placa || ''),
      render: (_, record) => {
        const placa = record.vehiculo?.placa;
        return placa ? (
          <span style={{ color: '#505aec', fontWeight: 600 }}>
            <CarOutlined /> {placa}
          </span>
        ) : '-';
      },
    },
    {
      title: 'Frecuencia',
      dataIndex: ['vehiculo', 'frecuencia'],
      key: 'frecuencia',
      width: 100,
      align: 'center',
      sorter: (a, b) => (a.vehiculo?.frecuencia || 0) - (b.vehiculo?.frecuencia || 0),
      render: (_, record) => (
        <StatusBadge
          status={(record.vehiculo?.frecuencia || 0) > 5 ? 'success' : 'default'}
          text={record.vehiculo?.frecuencia || 0}
        />
      ),
    },
    {
      title: 'Fecha de Registro',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      render: (date) => {
        if (!date) return '-';
        const formattedDate = new Date(date).toLocaleDateString('es-ES', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });
        const formattedTime = new Date(date).toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        });
        return (
          <div>
            <div><CalendarOutlined /> {formattedDate}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{formattedTime}</div>
          </div>
        );
      },
    },
    {
      title: 'Usuario',
      dataIndex: ['usuario', 'name'],
      key: 'usuario',
      width: 120,
      sorter: (a, b) => (a.usuario?.name || '').localeCompare(b.usuario?.name || ''),
      render: (_, record) => (
        <span style={{ color: '#2d99b9' }}>
          <UserOutlined /> {record.usuario?.name || '-'}
        </span>
      ),
    },
  ], []);

  return (
    <AppLayout>
      <div>
        {/* Título con icono */}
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
            <EyeOutlined style={{ color: '#722ed1' }} />
            Gestión de Observaciones
          </h1>
        </div>

        {/* Estadísticas con StatCard */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Observaciones"
              value={stats.total}
              prefix={<FileTextOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Observaciones Hoy"
              value={stats.observacionesHoy}
              prefix={<CalendarOutlined />}
              color="success"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Tipo Más Común"
              value={stats.tipoMasComun}
              prefix={<DatabaseOutlined />}
              color="warning"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Cantidad"
              value={stats.cantidadTipoMasComun}
              prefix={<FileTextOutlined />}
              color="info"
            />
          </Col>
        </Row>

        {/* Alerta de error si existe */}
        {error && (
          <Alert 
            type="error" 
            message={error} 
            style={{ marginBottom: 16 }}
            closable
            onClose={() => setError(null)}
          />
        )}

        {/* DataTable con búsqueda integrada */}
        <DataTable
          title=""
          dataSource={filteredObservaciones}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredObservaciones.length,
            onChange: handlePageChange,
          }}
          onRefresh={loadObservaciones}
          refreshButtonText="Actualizar"
          refreshButtonColor="primary"
          searchPlaceholder="Buscar por tipo, descripción, placa o usuario..."
          onSearch={handleSearch}
          searchBarWidth={350}
          showSearchBar={true}
          showCreateButton={false}
          showRefreshButton={true}
          emptyText="No hay observaciones registradas"
          emptyDescription="Las observaciones aparecerán aquí"
          scroll={{ x: 800 }}
        />
      </div>
    </AppLayout>
  );
};

export default ObservacionesList;

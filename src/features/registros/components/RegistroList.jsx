import { useState, useEffect, useCallback, useMemo } from 'react';
import { Row, Col, message } from 'antd';
import { 
  CalendarOutlined, 
  CarOutlined, 
  UserOutlined, 
  TagOutlined,
  FileTextOutlined,
  DatabaseOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { registroService } from '../services/registroService';
import RegistroForm from './RegistroForm';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import DeleteModalCustom from '../../../components/organisms/DeleteModalCustom';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * Componente de lista de registros con componentes atómicos
 * Patrón: Atoms → Molecules → Organisms
 */

const RegistroList = () => {
  const [loading, setLoading] = useState(false);
  const [registros, setRegistros] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [registroToDelete, setRegistroToDelete] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [registroFormVisible, setRegistroFormVisible] = useState(false);
  const [editingRegistro, setEditingRegistro] = useState(null);

  // ✅ OPTIMIZACIÓN: useMemo - Filtrado de datos
  const filteredRegistros = useMemo(() => {
    if (!searchValue) return registros;
    
    const searchLower = searchValue.toLowerCase();
    return registros.filter(registro => {
      const placa = (registro.placa || '').toLowerCase();
      const vehiculoPlaca = (registro.vehiculo?.placa || '').toLowerCase();
      const user = (registro.user || '').toLowerCase();
      
      return placa.includes(searchLower) || 
             vehiculoPlaca.includes(searchLower) ||
             user.includes(searchLower);
    });
  }, [registros, searchValue]);

  // ✅ OPTIMIZACIÓN: useMemo - Estadísticas
  const stats = useMemo(() => {
    const total = registros.length;
    const totalValor = registros.reduce((sum, r) => 
      sum + (parseFloat(r.vehiculo?.tipo_vehiculo?.valor) || 0), 0
    );
    const promedioValor = total > 0 ? totalValor / total : 0;
    const registrosHoy = registros.filter(r => {
      const today = new Date().toISOString().split('T')[0];
      return r.fecha?.startsWith(today);
    }).length;
    
    return {
      total,
      totalValor,
      promedioValor,
      registrosHoy
    };
  }, [registros]);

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
    loadRegistros();
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Carga de registros
  const loadRegistros = useCallback(async () => {
    setLoading(true);
    try {
      const response = await registroService.getRegistros(1, 1000); // Cargar todos
      if (response.success) {
        setRegistros(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.length
        }));
      } else {
        message.error('Error al cargar registros');
      }
    } catch (error) {
      message.error(error.message || 'Error al cargar registros');
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Crear registro
  const handleCreateRegistro = useCallback(() => {
    setEditingRegistro(null);
    setRegistroFormVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Editar registro
  const handleEditRegistro = useCallback((registro) => {
    setEditingRegistro(registro);
    setRegistroFormVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Eliminar registro (modal)
  const handleDeleteRegistro = useCallback((registro) => {
    setRegistroToDelete(registro);
    setDeleteVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Confirmar eliminación
  const handleConfirmDelete = useCallback(async () => {
    if (!registroToDelete) return;

    try {
      const response = await registroService.deleteRegistro(registroToDelete.id);
      if (response.success) {
        message.success('Registro eliminado exitosamente');
        setDeleteVisible(false);
        setRegistroToDelete(null);
        loadRegistros();
      } else {
        message.error('Error al eliminar registro');
      }
    } catch (error) {
      message.error(error.message || 'Error al eliminar registro');
    }
  }, [registroToDelete, loadRegistros]);

  // ✅ OPTIMIZACIÓN: useCallback - Éxito del formulario
  const handleFormSuccess = useCallback(() => { 
    setRegistroFormVisible(false);
    setEditingRegistro(null);
    loadRegistros();
  }, [loadRegistros]);

  // ✅ OPTIMIZACIÓN: useMemo - Configuración de columnas
  const columns = useMemo(() => [
    {
      title: '#',
      key: 'index',
      width: 60,
      render: (_, __, index) => (
        <div style={{ textAlign: 'center', fontWeight: 'bold', color: '#722ed1' }}>
          {(pagination.current - 1) * pagination.pageSize + index + 1}
        </div>
      ),
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      sorter: (a, b) => a.id - b.id,
      render: (id) => <span style={{ fontWeight: 'bold', color: '#722ed1' }}>#{id}</span>,
    },
    {
      title: 'Placa Registro',
      dataIndex: 'placa',
      key: 'placa',
      sorter: (a, b) => (a.placa || '').localeCompare(b.placa || ''),
      render: (placa) => (
        <span style={{ color: '#11f72f', fontWeight: 'bold' }}>
          <CarOutlined /> {placa}
        </span>
      ),
    },
    {
      title: 'Placa Editada',
      dataIndex: ['vehiculo', 'placa'],
      key: 'placa_edit',
      render: (_, record) => record.vehiculo?.placa ? (
        <span style={{ color: '#ee2525', fontWeight: 'bold' }}>
          <CarOutlined /> {record.vehiculo.placa}
        </span>
      ) : (
        <span style={{ color: '#aaa' }}>Sin placa</span>
      ),
    },
    {
      title: 'Tipo de Vehículo',
      dataIndex: ['vehiculo', 'tipo_vehiculo'],
      key: 'tipo_vehiculo',
      render: (_, record) => {
        const tipo = record.vehiculo?.tipo_vehiculo;
        return tipo ? (
          <StatusBadge
            status="primary"
            text={tipo.nombre}
          />
        ) : (
          <span style={{ color: '#aaa' }}>Sin tipo</span>
        );
      },
    },
    {
      title: 'Valor',
      dataIndex: ['vehiculo', 'tipo_vehiculo'],
      key: 'valor',
      width: 120,
      sorter: (a, b) => {
        const valorA = parseFloat(a.vehiculo?.tipo_vehiculo?.valor) || 0;
        const valorB = parseFloat(b.vehiculo?.tipo_vehiculo?.valor) || 0;
        return valorA - valorB;
      },
      render: (_, record) => {
        const tipo = record.vehiculo?.tipo_vehiculo;
        return tipo ? (
          <StatusBadge
            status="success"
            text={`S/. ${tipo.valor}`}
          />
        ) : (
          <span style={{ color: '#aaa' }}>-</span>
        );
      },
    },
    {
      title: 'Usuario',
      dataIndex: 'user',
      key: 'user',
      sorter: (a, b) => (a.user || '').localeCompare(b.user || ''),
      render: (user) => (
        <span style={{ color: '#2d99b9' }}>
          <UserOutlined /> {user}
        </span>
      ),
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      key: 'fecha',
      width: 150,
      sorter: (a, b) => new Date(a.fecha) - new Date(b.fecha),
      render: (fecha) => (
        <span>
          <CalendarOutlined /> {fecha}
        </span>
      ),
    },
  ], [pagination.current, pagination.pageSize]);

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
            <FileTextOutlined style={{ color: '#722ed1' }} />
            Gestión de Registros
          </h1>
        </div>

        {/* Estadísticas con StatCard */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Registros"
              value={stats.total}
              prefix={<FileTextOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Registros Hoy"
              value={stats.registrosHoy}
              prefix={<CalendarOutlined />}
              color="success"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Recaudado"
              value={`S/. ${stats.totalValor.toFixed(2)}`}
              prefix={<DollarOutlined />}
              color="warning"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Promedio Valor"
              value={`S/. ${stats.promedioValor.toFixed(2)}`}
              prefix={<DatabaseOutlined />}
              color="info"
            />
          </Col>
        </Row>

        {/* DataTable con búsqueda integrada */}
        <DataTable
          title=""
          dataSource={filteredRegistros}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredRegistros.length,
            onChange: handlePageChange,
          }}
          onCreate={handleCreateRegistro}
          onRefresh={loadRegistros}
          createButtonText="Nuevo Registro"
          refreshButtonText="Actualizar"
          createButtonColor="purple"
          refreshButtonColor="primary"
          searchPlaceholder="Buscar por placa o usuario..."
          onSearch={handleSearch}
          searchBarWidth={300}
          showSearchBar={true}
          showCreateButton={false}
          showRefreshButton={true}
          emptyText="No hay registros disponibles"
          emptyDescription="Los registros aparecerán aquí"
          scroll={{ x: 800 }}
        />

        {/* DeleteModalCustom - Modal custom para eliminar */}
        <DeleteModalCustom
          visible={deleteVisible}
          title="¿Eliminar registro?"
          itemName={`#${registroToDelete?.id}`}
          onCancel={() => {
            setDeleteVisible(false);
            setRegistroToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        {/* Modal del formulario */}
        <RegistroForm
          visible={registroFormVisible}
          onCancel={() => {
            setRegistroFormVisible(false);
            setEditingRegistro(null);
          }}
          onSuccess={handleFormSuccess}
          editingRegistro={editingRegistro}
        />
      </div>
    </AppLayout>
  );
};

export default RegistroList;

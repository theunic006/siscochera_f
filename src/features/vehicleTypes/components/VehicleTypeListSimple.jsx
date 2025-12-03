import { useState, useEffect, useCallback, useMemo } from 'react';
import { Row, Col, Space, message } from 'antd';
import { 
  CarOutlined, 
  PlusOutlined,
  DollarOutlined,
  DatabaseOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
import { vehicleTypeService } from '../services/vehicleTypeService';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import FormModal from '../../../components/organisms/FormModal';
import DeleteModalCustom from '../../../components/organisms/DeleteModalCustom';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';
import VehicleTypeFormSimple from './VehicleTypeFormSimple';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * VehicleTypeListSimple - Gestión de tipos de vehículos con componentes atómicos
 */
const VehicleTypeListSimple = () => {
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [editingVehicleType, setEditingVehicleType] = useState(null);
  const [vehicleTypeToDelete, setVehicleTypeToDelete] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });

  useEffect(() => {
    loadVehicleTypes();
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Carga de tipos de vehículo
  const loadVehicleTypes = useCallback(async (page = 1, perPage = 15) => {
    setLoading(true);
    try {
      const response = await vehicleTypeService.getVehicleTypes(page, perPage);
      
      if (response.success && response.data) {
        setVehicleTypes(response.data);
        setPagination({
          ...pagination,
          current: response.pagination.current_page,
          pageSize: response.pagination.per_page,
          total: response.pagination.total,
          showSizeChanger: true,
          showQuickJumper: true,
          pageSizeOptions: ['10', '15', '20', '50', '100'],
        });
      } else {
        message.error('Error al cargar tipos de vehículo');
      }
    } catch (error) {
      message.error('Error al cargar tipos de vehículo');
    } finally {
      setLoading(false);
    }
  }, [pagination]);

  // ✅ OPTIMIZACIÓN: useCallback - Crear tipo de vehículo
  const handleCreate = useCallback(() => {
    setEditingVehicleType(null);
    setFormVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Editar tipo de vehículo
  const handleEdit = useCallback((vehicleType) => {
    setEditingVehicleType(vehicleType);
    setFormVisible(true);
  }, []);

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Eliminar tipo de vehículo
   */
  const handleDelete = useCallback((vehicleType) => {
    setVehicleTypeToDelete(vehicleType);
    setDeleteVisible(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!vehicleTypeToDelete) return;
    
    try {
      const response = await vehicleTypeService.deleteVehicleType(vehicleTypeToDelete.id);
      
      if (response.success) {
        message.success(`Tipo "${vehicleTypeToDelete.nombre}" eliminado correctamente`);
        setDeleteVisible(false);
        setVehicleTypeToDelete(null);
        loadVehicleTypes(pagination.current, pagination.pageSize);
      } else {
        message.error(response.message || 'Error al eliminar tipo de vehículo');
      }
    } catch (error) {
      message.error('Error al eliminar el tipo de vehículo');
    }
  }, [vehicleTypeToDelete, loadVehicleTypes, pagination.current, pagination.pageSize]);

  // ✅ OPTIMIZACIÓN: useCallback - Éxito del formulario
  const handleFormSuccess = useCallback(() => {
    setFormVisible(false);
    setEditingVehicleType(null);
    loadVehicleTypes(pagination.current, pagination.pageSize);
  }, [loadVehicleTypes, pagination.current, pagination.pageSize]);

  /**
   * ✅ Manejar búsqueda (igual que Roles)
   */
  const handleSearch = (value) => {
    setSearchValue(value);
  };

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Cambio de paginación
   */
  const handlePageChange = useCallback((page, pageSize) => {
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize,
    }));
  }, []);

  /**
   * ✅ OPTIMIZACIÓN: useMemo - Filtrar tipos de vehículos por búsqueda
   */
  const filteredVehicleTypes = useMemo(() => {
    if (!searchValue) return vehicleTypes;
    const searchLower = searchValue.toLowerCase();
    return vehicleTypes.filter(item => {
      const nombre = item.nombre?.toLowerCase() || '';
      const valor = item.valor?.toString() || '';
      return nombre.includes(searchLower) || valor.includes(searchLower);
    });
  }, [vehicleTypes, searchValue]);

  /**
   * ✅ OPTIMIZACIÓN: useMemo - Calcular estadísticas
   */
  const stats = useMemo(() => {
    const total = vehicleTypes.length;
    const valorPromedio = total > 0 
      ? vehicleTypes.reduce((sum, t) => sum + parseFloat(t.valor || 0), 0) / total
      : 0;
    const valorMaximo = total > 0
      ? Math.max(...vehicleTypes.map(t => parseFloat(t.valor || 0)))
      : 0;
    const valorMinimo = total > 0
      ? Math.min(...vehicleTypes.map(t => parseFloat(t.valor || 0)))
      : 0;

    return { total, valorPromedio, valorMaximo, valorMinimo };
  }, [vehicleTypes]);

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
      render: (id) => (
        <strong style={{ color: '#722ed1' }}>#{id}</strong>
      ),
    },
    {
      title: 'Nombre',
      dataIndex: 'nombre',
      key: 'nombre',
      sorter: (a, b) => (a.nombre || '').localeCompare(b.nombre || ''),
      render: (nombre) => (
        <Space>
          <CarOutlined style={{ color: '#722ed1' }} />
          <strong>{nombre}</strong>
        </Space>
      ),
    },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      width: 150,
      sorter: (a, b) => parseFloat(a.valor || 0) - parseFloat(b.valor || 0),
      render: (valor) => (
        <StatusBadge 
          status="success" 
          text={`S/ ${parseFloat(valor || 0).toFixed(2)}`} 
        />
      ),
    },
    {
      title: 'Fecha Creación',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      render: (date) => {
        if (!date) return '-';
        try {
          return new Date(date).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          });
        } catch (error) {
          return '-';
        }
      },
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
            <CarOutlined style={{ color: '#722ed1' }} />
            Gestión de Tipos de Vehículo
          </h1>
        </div>

        {/* Estadísticas con StatCard (igual que Roles) */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Tipos"
              value={stats.total}
              prefix={<CarOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Valor Promedio"
              value={`S/ ${stats.valorPromedio.toFixed(2)}`}
              prefix={<CalculatorOutlined />}
              color="success"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Valor Máximo"
              value={`S/ ${stats.valorMaximo.toFixed(2)}`}
              prefix={<DollarOutlined />}
              color="warning"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Valor Mínimo"
              value={`S/ ${stats.valorMinimo.toFixed(2)}`}
              prefix={<DatabaseOutlined />}
              color="info"
            />
          </Col>
        </Row>

        {/* DataTable con búsqueda integrada (igual que Roles) */}
        <DataTable
          title=""
          dataSource={filteredVehicleTypes}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredVehicleTypes.length,
            onChange: handlePageChange,
          }}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreate={handleCreate}
          onRefresh={loadVehicleTypes}
          createButtonText="Nuevo Tipo"
          refreshButtonText="Actualizar"
          createButtonColor="purple"
          refreshButtonColor="primary"
          searchPlaceholder="Buscar por nombre o valor..."
          onSearch={handleSearch}
          searchBarWidth={300}
          showSearchBar={true}
          showCreateButton={true}
          showRefreshButton={true}
          emptyText="No hay tipos de vehículo registrados"
          emptyDescription="Crea el primer tipo para empezar"
        />

        {/* DeleteModalCustom - Modal custom para eliminar */}
        <DeleteModalCustom
          visible={deleteVisible}
          title="¿Eliminar tipo de vehículo?"
          itemName={vehicleTypeToDelete?.nombre}
          onCancel={() => {
            setDeleteVisible(false);
            setVehicleTypeToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        {/* Modal del formulario */}
        <VehicleTypeFormSimple
          visible={formVisible}
          onCancel={() => {
            setFormVisible(false);
            setEditingVehicleType(null);
          }}
          onSuccess={handleFormSuccess}
          editingVehicleType={editingVehicleType}
        />
      </div>
    </AppLayout>
  );
};

export default VehicleTypeListSimple;
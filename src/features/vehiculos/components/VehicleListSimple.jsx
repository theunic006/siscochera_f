import { useState, useEffect, useCallback, useMemo } from 'react';
import { Row, Col, Space, message } from 'antd';
import { 
  CarOutlined, 
  PlusOutlined,
  TeamOutlined,
  CalendarOutlined,
  DatabaseOutlined,
  TagsOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
import { vehicleService } from '../services/vehicleService';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import DeleteModalCustom from '../../../components/organisms/DeleteModalCustom';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';
import VehicleFormSimple from './VehicleFormSimple';
import VehicleOwnersModal from './VehicleOwnersModal';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * Componente de lista de vehículos con componentes atómicos
 * Patrón: Atoms → Molecules → Organisms
 */

const VehicleListSimple = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [ownersModalVisible, setOwnersModalVisible] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [selectedVehiclePlaca, setSelectedVehiclePlaca] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });

  // ✅ OPTIMIZACIÓN: useMemo - Filtrado de datos
  const filteredVehicles = useMemo(() => {
    if (!searchValue) return vehicles;
    
    const searchLower = searchValue.toLowerCase();
    return vehicles.filter(vehicle => {
      const placa = (vehicle.placa || '').toLowerCase();
      const marca = (vehicle.marca || '').toLowerCase();
      const modelo = (vehicle.modelo || '').toLowerCase();
      const color = (vehicle.color || '').toLowerCase();
      const tipoVehiculo = (vehicle.tipo_vehiculo?.nombre || '').toLowerCase();
      
      return placa.includes(searchLower) || 
             marca.includes(searchLower) || 
             modelo.includes(searchLower) ||
             color.includes(searchLower) ||
             tipoVehiculo.includes(searchLower);
    });
  }, [vehicles, searchValue]);

  // ✅ OPTIMIZACIÓN: useMemo - Estadísticas
  const stats = useMemo(() => {
    const total = vehicles.length;
    const marcasUnicas = [...new Set(vehicles.map(v => v.marca).filter(Boolean))].length;
    const totalIngresos = vehicles.reduce((sum, v) => sum + (v.frecuencia || 0), 0);
    const promedioIngresos = total > 0 ? Math.round(totalIngresos / total) : 0;
    
    return {
      total,
      marcasUnicas,
      totalIngresos,
      promedioIngresos
    };
  }, [vehicles]);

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

  // ✅ OPTIMIZACIÓN: useCallback para evitar recreación de función
  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await vehicleService.getVehicles(1, 1000); // Cargar todos
      
      if (response.success && response.data) {
        setVehicles(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.length
        }));
      } else {
        message.error('Error al cargar vehículos');
      }
    } catch (error) {
      console.error('Error al cargar vehículos:', error);
      message.error('Error al cargar vehículos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  // ✅ OPTIMIZACIÓN: useCallback para handlers
  const handleCreate = useCallback(() => {
    setEditingVehicle(null);
    setFormVisible(true);
  }, []);

  const handleEdit = useCallback((vehicle) => {
    setEditingVehicle(vehicle);
    setFormVisible(true);
  }, []);

  const handleDelete = useCallback((vehicle) => {
    setVehicleToDelete(vehicle);
    setDeleteVisible(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!vehicleToDelete) return;

    try {
      const response = await vehicleService.deleteVehicle(vehicleToDelete.id);
      
      if (response.success) {
        message.success(`Vehículo con placa "${vehicleToDelete.placa}" eliminado correctamente`);
        setDeleteVisible(false);
        setVehicleToDelete(null);
        loadVehicles();
      } else {
        message.error(response.message || 'Error al eliminar vehículo');
      }
    } catch (error) {
      console.error('Error al eliminar vehículo:', error);
      message.error('Error al eliminar el vehículo');
    }
  }, [vehicleToDelete, loadVehicles]);

  const handleFormSuccess = useCallback(() => {
    setFormVisible(false);
    setEditingVehicle(null);
    loadVehicles();
  }, [loadVehicles]);

  // ✅ OPTIMIZACIÓN: useCallback para handler de modal
  const handleViewOwners = useCallback((vehicleId, vehiclePlaca) => {
    setSelectedVehicleId(vehicleId);
    setSelectedVehiclePlaca(vehiclePlaca);
    setOwnersModalVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useMemo para columnas
  const columns = useMemo(() => [
    {
      title: '#',
      key: 'index',
      width: 60,
      render: (_, __, index) => (
        <div style={{fontWeight: 'bold', color: '#722ed1' }}>
          {(pagination.current - 1) * pagination.pageSize + index + 1}
        </div>
      ),
    },
    {
      title: 'Placa',
      dataIndex: 'placa',
      key: 'placa',
      sorter: (a, b) => (a.placa || '').localeCompare(b.placa || ''),
      render: (placa) => (
        <div style={{ fontWeight: 'bold', color: '#1890ff', fontSize: '14px' }}>
          {placa}
        </div>
      ),
    },
    {
      title: 'Marca',
      dataIndex: 'marca',
      key: 'marca',
      sorter: (a, b) => (a.marca || '').localeCompare(b.marca || ''),
      render: (marca) => (
        <div style={{ color: '#666' }}>
          {marca}
        </div>
      ),
    },
    {
      title: 'Modelo',
      dataIndex: 'modelo',
      key: 'modelo',
      sorter: (a, b) => (a.modelo || '').localeCompare(b.modelo || ''),
      render: (modelo) => (
        <div style={{ color: '#666' }}>
          {modelo}
        </div>
      ),
    },
    {
      title: 'Color',
      dataIndex: 'color',
      key: 'color',
      render: (color) => (
        <StatusBadge
          status="info"
          text={color}
        />
      ),
    },
    {
      title: 'Año',
      dataIndex: 'anio',
      key: 'anio',
      width: 100,
      sorter: (a, b) => a.anio - b.anio,
      render: (anio) => (
        <div style={{ textAlign: 'center' }}>
          <CalendarOutlined style={{ marginRight: '4px', color: '#722ed1' }} />
          {anio}
        </div>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'tipo_vehiculo',
      key: 'tipo_vehiculo',
      render: (tipo_vehiculo) => (
        <StatusBadge
          status="primary"
          text={tipo_vehiculo?.nombre || 'Sin tipo'}
        />
      ),
    },
    {
      title: 'Ingresos',
      dataIndex: 'frecuencia',
      key: 'frecuencia',
      align: 'center',
      width: 100,
      sorter: (a, b) => (a.frecuencia || 0) - (b.frecuencia || 0),
      render: (frecuencia) => (
        <StatusBadge
          status={frecuencia > 10 ? 'success' : frecuencia > 5 ? 'warning' : 'default'}
          text={frecuencia || 0}
        />
      ),
    },
    {
      title: 'Fecha Creación',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      render: (date) => {
        if (!date) return '-';
        try {
          const formattedDate = new Date(date).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          });
          return (
            <span style={{ color: '#666', fontSize: '12px' }}>
              {formattedDate}
            </span>
          );
        } catch (error) {
          return '-';
        }
      },
    },
  ], [pagination.current, pagination.pageSize]);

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
            Gestión de Vehículos
          </h1>
        </div>

        {/* Estadísticas con StatCard (igual que Roles) */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Vehículos"
              value={stats.total}
              prefix={<CarOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Marcas Únicas"
              value={stats.marcasUnicas}
              prefix={<TagsOutlined />}
              color="success"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Ingresos"
              value={stats.totalIngresos}
              prefix={<DatabaseOutlined />}
              color="warning"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Promedio Ingresos"
              value={stats.promedioIngresos}
              prefix={<CalculatorOutlined />}
              color="info"
            />
          </Col>
        </Row>

        {/* DataTable con búsqueda integrada */}
        <DataTable
          title=""
          dataSource={filteredVehicles}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredVehicles.length,
            onChange: handlePageChange,
          }}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreate={handleCreate}
          onRefresh={loadVehicles}
          createButtonText="Nuevo Vehículo"
          refreshButtonText="Actualizar"
          createButtonColor="purple"
          refreshButtonColor="primary"
          searchPlaceholder="Buscar por placa, marca, modelo, color o tipo..."
          onSearch={handleSearch}
          searchBarWidth={350}
          showSearchBar={true}
          showCreateButton={false}
          showRefreshButton={true}
          emptyText="No hay vehículos registrados"
          emptyDescription="Crea el primer vehículo para empezar"
          customActions={(record) => (
            <Space size="small">
              <button
                onClick={() => handleViewOwners(record.id, record.placa)}
                style={{
                  background: '#722ed1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 12px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Ver propietarios"
              >
                <TeamOutlined />
                Propietarios
              </button>
            </Space>
          )}
        />

        {/* DeleteModalCustom - Modal custom para eliminar */}
        <DeleteModalCustom
          visible={deleteVisible}
          title="¿Eliminar vehículo?"
          itemName={vehicleToDelete?.placa}
          onCancel={() => {
            setDeleteVisible(false);
            setVehicleToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        {/* Modal del formulario */}
        <VehicleFormSimple
          visible={formVisible}
          onCancel={() => {
            setFormVisible(false);
            setEditingVehicle(null);
          }}
          onSuccess={handleFormSuccess}
          editingVehicle={editingVehicle}
        />

        {/* Modal de propietarios */}
        <VehicleOwnersModal
          visible={ownersModalVisible}
          onCancel={() => setOwnersModalVisible(false)}
          vehicleId={selectedVehicleId}
          vehiclePlaca={selectedVehiclePlaca}
        />
      </div>
    </AppLayout>
  );
};

export default VehicleListSimple;
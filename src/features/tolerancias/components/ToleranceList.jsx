import { useState, useEffect, useCallback, useMemo } from 'react';
import { Row, Col, Space, message } from 'antd';
import { 
  ClockCircleOutlined, 
  PlusOutlined,
  FieldTimeOutlined,
  DatabaseOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
// ✅ NUEVO: Imports actualizados para arquitectura de features
import { toleranceService } from '../services/toleranceService';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import DeleteModalCustom from '../../../components/organisms/DeleteModalCustom';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';
import ToleranceForm from './ToleranceForm';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * Componente de lista de tolerancias con componentes atómicos
 * Patrón: Atoms → Molecules → Organisms
 */

const ToleranceList = () => {
  const [loading, setLoading] = useState(false);
  const [tolerances, setTolerances] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [editingTolerance, setEditingTolerance] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [toleranceToDelete, setToleranceToDelete] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });

  useEffect(() => {
    loadTolerances();
  }, []);

  // ✅ OPTIMIZACIÓN: useMemo - Filtrado de datos
  const filteredTolerances = useMemo(() => {
    if (!searchValue) return tolerances;
    
    const searchLower = searchValue.toLowerCase();
    return tolerances.filter(tolerance => {
      const descripcion = (tolerance.descripcion || '').toLowerCase();
      const minutos = (tolerance.minutos || '').toString();
      
      return descripcion.includes(searchLower) || minutos.includes(searchLower);
    });
  }, [tolerances, searchValue]);

  // ✅ OPTIMIZACIÓN: useMemo - Estadísticas
  const stats = useMemo(() => {
    const total = tolerances.length;
    const promedioMinutos = total > 0 
      ? Math.round(tolerances.reduce((sum, t) => sum + (t.minutos || 0), 0) / total)
      : 0;
    const maxMinutos = total > 0 
      ? Math.max(...tolerances.map(t => t.minutos || 0))
      : 0;
    const minMinutos = total > 0 
      ? Math.min(...tolerances.map(t => t.minutos || 0))
      : 0;
    
    return {
      total,
      promedioMinutos,
      maxMinutos,
      minMinutos
    };
  }, [tolerances]);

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

  // ✅ OPTIMIZACIÓN: useCallback - Carga de tolerancias
  const loadTolerances = useCallback(async () => {
    setLoading(true);
    try {
      const response = await toleranceService.getTolerances(1, 1000); // Cargar todas
      
      if (response.success) {
        setTolerances(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.length
        }));
      } else {
        message.error('Error al cargar tolerancias');
      }
    } catch (error) {
      console.error('Error al cargar tolerancias:', error);
      message.error('Error al cargar tolerancias');
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Crear tolerancia
  const handleCreate = useCallback(() => {
    setEditingTolerance(null);
    setFormVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Editar tolerancia
  const handleEdit = useCallback((tolerance) => {
    setEditingTolerance(tolerance);
    setFormVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Eliminar tolerancia (modal)
  const handleDelete = useCallback((tolerance) => {
    setToleranceToDelete(tolerance);
    setDeleteVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Confirmar eliminación
  const handleConfirmDelete = useCallback(async () => {
    if (!toleranceToDelete) return;

    try {
      const response = await toleranceService.deleteTolerance(toleranceToDelete.id);
      
      if (response.success) {
        message.success(`Tolerancia "${toleranceToDelete.descripcion}" eliminada correctamente`);
        setDeleteVisible(false);
        setToleranceToDelete(null);
        loadTolerances();
      } else {
        message.error(response.message || 'Error al eliminar tolerancia');
      }
    } catch (error) {
      console.error('Error al eliminar tolerancia:', error);
      message.error('Error al eliminar la tolerancia');
    }
  }, [toleranceToDelete, loadTolerances]);

  // ✅ OPTIMIZACIÓN: useCallback - Éxito del formulario
  const handleFormSuccess = useCallback(() => {
    setFormVisible(false);
    setEditingTolerance(null);
    loadTolerances();
  }, [loadTolerances]);

  // ✅ OPTIMIZACIÓN: useMemo - Configuración de columnas
  const columns = useMemo(() => [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      sorter: (a, b) => a.id - b.id,
      render: (id) => (
        <div style={{ textAlign: 'center', fontWeight: 'bold', color: '#722ed1' }}>
          #{id}
        </div>
      ),
    },
    {
      title: 'Descripción',
      dataIndex: 'descripcion',
      key: 'descripcion',
      sorter: (a, b) => (a.descripcion || '').localeCompare(b.descripcion || ''),
      render: (descripcion) => (
        <div style={{ fontWeight: 500, color: '#333' }}>
          {descripcion}
        </div>
      ),
    },
    {
      title: 'Minutos',
      dataIndex: 'minutos',
      key: 'minutos',
      width: 150,
      sorter: (a, b) => a.minutos - b.minutos,
      render: (minutos) => (
        <StatusBadge
          status={minutos > 30 ? 'warning' : minutos > 15 ? 'success' : 'info'}
          text={`${minutos} min`}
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
        const formattedDate = new Date(date).toLocaleDateString('es-ES', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });
        return formattedDate;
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
            <FieldTimeOutlined style={{ color: '#722ed1' }} />
            Gestión de Tolerancias
          </h1>
        </div>

        {/* Estadísticas con StatCard (igual que Roles) */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Total Tolerancias"
              value={stats.total}
              prefix={<FieldTimeOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Promedio Minutos"
              value={`${stats.promedioMinutos} min`}
              prefix={<CalculatorOutlined />}
              color="success"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Máximo Minutos"
              value={`${stats.maxMinutos} min`}
              prefix={<ClockCircleOutlined />}
              color="warning"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <StatCard
              title="Mínimo Minutos"
              value={`${stats.minMinutos} min`}
              prefix={<DatabaseOutlined />}
              color="info"
            />
          </Col>
        </Row>

        {/* DataTable con búsqueda integrada (igual que Roles) */}
        <DataTable
          title=""
          dataSource={filteredTolerances}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredTolerances.length,
            onChange: handlePageChange,
          }}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreate={handleCreate}
          onRefresh={loadTolerances}
          createButtonText="Nueva Tolerancia"
          refreshButtonText="Actualizar"
          createButtonColor="purple"
          refreshButtonColor="primary"
          searchPlaceholder="Buscar por descripción o minutos..."
          onSearch={handleSearch}
          searchBarWidth={300}
          showSearchBar={true}
          showCreateButton={true}
          showRefreshButton={true}
          emptyText="No hay tolerancias registradas"
          emptyDescription="Crea la primera tolerancia para empezar"
        />

        {/* DeleteModalCustom - Modal custom para eliminar */}
        <DeleteModalCustom
          visible={deleteVisible}
          title="¿Eliminar tolerancia?"
          itemName={toleranceToDelete?.descripcion}
          onCancel={() => {
            setDeleteVisible(false);
            setToleranceToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        {/* Modal del formulario */}
        <ToleranceForm
          visible={formVisible}
          onCancel={() => {
            setFormVisible(false);
            setEditingTolerance(null);
          }}
          onSuccess={handleFormSuccess}
          editingTolerance={editingTolerance}
        />
      </div>
    </AppLayout>
  );
};

export default ToleranceList;

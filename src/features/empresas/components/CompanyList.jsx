import { useState, useEffect, useCallback, useMemo } from 'react';
import { Row, Col, message, Select } from 'antd';
import { 
  BankOutlined, 
  CheckCircleOutlined,
  StopOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  DatabaseOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { companyService } from '../services/companyService';
import CompanyForm from './CompanyForm';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import DeleteModalCustom from '../../../components/organisms/DeleteModalCustom';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * Componente de lista de empresas con componentes atómicos
 * Patrón: Atoms → Molecules → Organisms
 */

const { Option } = Select;

const CompanyList = () => {
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [companyFormVisible, setCompanyFormVisible] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);

  // Estados disponibles
  const availableStatuses = [
    { value: 'activo', label: 'Activo' },
    { value: 'inactivo', label: 'Inactivo' },
    { value: 'suspendido', label: 'Suspendido' },
    { value: 'pendiente', label: 'Pendiente' }
  ];

  // ✅ OPTIMIZACIÓN: useMemo - Filtrado de datos
  const filteredCompanies = useMemo(() => {
    let filtered = companies;

    // Filtro por búsqueda
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(company => {
        const nombre = (company.nombre || '').toLowerCase();
        const ubicacion = (company.ubicacion || '').toLowerCase();
        const estado = (company.estado || '').toLowerCase();
        
        return nombre.includes(searchLower) || 
               ubicacion.includes(searchLower) ||
               estado.includes(searchLower);
      });
    }

    // Filtro por estado
    if (statusFilter) {
      filtered = filtered.filter(company => company.estado === statusFilter);
    }

    return filtered;
  }, [companies, searchValue, statusFilter]);

  // ✅ OPTIMIZACIÓN: useMemo - Estadísticas
  const stats = useMemo(() => {
    const total = companies.length;
    const activas = companies.filter(c => c.estado === 'activo').length;
    const inactivas = companies.filter(c => c.estado === 'inactivo').length;
    const suspendidas = companies.filter(c => c.estado === 'suspendido').length;
    const pendientes = companies.filter(c => c.estado === 'pendiente').length;
    const totalUsuarios = companies.reduce((sum, c) => sum + (c.users_count || 0), 0);
    
    return {
      total,
      activas,
      inactivas,
      suspendidas,
      pendientes,
      totalUsuarios
    };
  }, [companies]);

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

  // ✅ Handler de filtro por estado
  const handleStatusFilter = (status) => {
    setStatusFilter(status);
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Carga de empresas
  const loadCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await companyService.getCompanies(1, 1000); // Cargar todas
      
      if (response.success) {
        const companiesData = response.data || [];
        setCompanies(companiesData);
        setPagination(prev => ({
          ...prev,
          total: companiesData.length
        }));
      } else {
        message.error('Error al cargar empresas');
        setCompanies([]);
      }
    } catch (error) {
      message.error('Error al cargar empresas: ' + (error.message || 'Error desconocido'));
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Crear nueva empresa
  const handleCreateCompany = useCallback(() => {
    setEditingCompany(null);
    setCompanyFormVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Editar empresa
  const handleEditCompany = useCallback((company) => {
    setEditingCompany(company);
    setCompanyFormVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Eliminar empresa (modal)
  const handleDeleteCompany = useCallback((company) => {
    setCompanyToDelete(company);
    setDeleteVisible(true);
  }, []);

  // ✅ OPTIMIZACIÓN: useCallback - Confirmar eliminación
  const handleConfirmDelete = useCallback(async () => {
    if (!companyToDelete) return;

    try {
      const response = await companyService.deleteCompany(companyToDelete.id);
      if (response.success) {
        message.success(`Empresa "${companyToDelete.nombre}" eliminada correctamente`);
        setDeleteVisible(false);
        setCompanyToDelete(null);
        loadCompanies();
      } else {
        message.error(response.message || 'Error al eliminar la empresa');
      }
    } catch (error) {
      message.error('Error al eliminar la empresa');
    }
  }, [companyToDelete, loadCompanies]);

  // ✅ OPTIMIZACIÓN: useCallback - Éxito del formulario
  const handleFormSuccess = useCallback(() => {
    setCompanyFormVisible(false);
    setEditingCompany(null);
    loadCompanies();
  }, [loadCompanies]);

  // Función helper para obtener el estado del badge
  const getStatusBadge = (estado) => {
    switch (estado) {
      case 'activo':
        return 'success';
      case 'inactivo':
        return 'warning';
      case 'suspendido':
        return 'danger';
      case 'pendiente':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (estado) => {
    switch (estado) {
      case 'activo':
        return 'Activo';
      case 'inactivo':
        return 'Inactivo';
      case 'suspendido':
        return 'Suspendido';
      case 'pendiente':
        return 'Pendiente';
      default:
        return estado;
    }
  };

  // ✅ OPTIMIZACIÓN: useMemo - Configuración de columnas
  const columns = useMemo(() => [
    {
      title: 'Empresa',
      dataIndex: 'nombre',
      key: 'nombre',
      sorter: (a, b) => (a.nombre || '').localeCompare(b.nombre || ''),
      render: (nombre, record) => (
        <div>
          <div style={{ fontWeight: 'bold', color: '#1890ff' }}>{nombre}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            <EnvironmentOutlined style={{ marginRight: 4 }} />
            {record.ubicacion || 'Sin ubicación'}
          </div>
        </div>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      width: 120,
      sorter: (a, b) => (a.estado || '').localeCompare(b.estado || ''),
      render: (estado) => (
        <StatusBadge
          status={getStatusBadge(estado)}
          text={getStatusLabel(estado)}
        />
      ),
    },
    {
      title: 'Usuarios',
      dataIndex: 'users_count',
      key: 'users_count',
      width: 100,
      align: 'center',
      sorter: (a, b) => (a.users_count || 0) - (b.users_count || 0),
      render: (count = 0) => (
        <StatusBadge
          status={count > 5 ? 'success' : 'default'}
          text={count}
        />
      ),
    },
    {
      title: 'Creado',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 140,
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
            <BankOutlined style={{ color: '#1890ff' }} />
            Gestión de Empresas
          </h1>
        </div>

        {/* Estadísticas con StatCard */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={8} md={4}>
            <StatCard
              title="Total"
              value={stats.total}
              prefix={<BankOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <StatCard
              title="Activas"
              value={stats.activas}
              prefix={<CheckCircleOutlined />}
              color="success"
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <StatCard
              title="Inactivas"
              value={stats.inactivas}
              prefix={<StopOutlined />}
              color="warning"
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <StatCard
              title="Suspendidas"
              value={stats.suspendidas}
              prefix={<StopOutlined />}
              color="danger"
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <StatCard
              title="Pendientes"
              value={stats.pendientes}
              prefix={<DatabaseOutlined />}
              color="info"
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <StatCard
              title="Usuarios"
              value={stats.totalUsuarios}
              prefix={<TeamOutlined />}
              color="primary"
            />
          </Col>
        </Row>

        {/* Filtro por estado */}
        <div style={{ marginBottom: 16 }}>
          <Select
            placeholder="Filtrar por estado"
            allowClear
            style={{ width: 200 }}
            value={statusFilter}
            onChange={handleStatusFilter}
          >
            {availableStatuses.map(status => (
              <Option key={status.value} value={status.value}>
                {status.label}
              </Option>
            ))}
          </Select>
        </div>

        {/* DataTable con búsqueda integrada */}
        <DataTable
          title=""
          dataSource={filteredCompanies}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredCompanies.length,
            onChange: handlePageChange,
          }}
          onEdit={handleEditCompany}
          onDelete={handleDeleteCompany}
          onCreate={handleCreateCompany}
          onRefresh={loadCompanies}
          createButtonText="Nueva Empresa"
          refreshButtonText="Actualizar"
          createButtonColor="primary"
          refreshButtonColor="primary"
          searchPlaceholder="Buscar por nombre, ubicación o estado..."
          onSearch={handleSearch}
          searchBarWidth={350}
          showSearchBar={true}
          showCreateButton={true}
          showRefreshButton={true}
          emptyText="No hay empresas registradas"
          emptyDescription="Crea la primera empresa para empezar"
          scroll={{ x: 800 }}
        />

        {/* DeleteModalCustom - Modal custom para eliminar */}
        <DeleteModalCustom
          visible={deleteVisible}
          title="¿Eliminar empresa?"
          itemName={companyToDelete?.nombre}
          onCancel={() => {
            setDeleteVisible(false);
            setCompanyToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        {/* Modal del formulario */}
        <CompanyForm
          visible={companyFormVisible}
          onCancel={() => {
            setCompanyFormVisible(false);
            setEditingCompany(null);
          }}
          onSuccess={handleFormSuccess}
          editingCompany={editingCompany}
        />
      </div>
    </AppLayout>
  );
};

export default CompanyList;

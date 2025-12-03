import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Avatar, 
  Row, 
  Col, 
  message,
  Space
} from 'antd';
import { 
  UserOutlined, 
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SafetyOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { userService } from '../services/userService';
import UserForm from './UserForm';
import PermissionsModal from './PermissionsModal';
import AppLayout from '../../../components/AppLayout';
import DataTable from '../../../components/organisms/DataTable';
import DeleteModalCustom from '../../../components/organisms/DeleteModalCustom';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * Componente de lista de usuarios con componentes atómicos
 * Patrón: Atoms → Molecules → Organisms
 */
const UserList = () => {
  // Estados principales
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]); // Todos los usuarios sin filtrar
  const [searchValue, setSearchValue] = useState('');
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  
  // Estados para modales
  const [userFormVisible, setUserFormVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  // Estados para permisos
  const [permissionsModalVisible, setPermissionsModalVisible] = useState(false);
  const [selectedUserForPermissions, setSelectedUserForPermissions] = useState(null);

  // ✅ OPTIMIZACIÓN: useMemo - Usuarios filtrados por búsqueda
  const filteredUsers = useMemo(() => {
    if (!searchValue) return allUsers;
    
    const searchLower = searchValue.toLowerCase();
    return allUsers.filter(user => 
      user.name?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.rol?.nombre?.toLowerCase().includes(searchLower)
    );
  }, [allUsers, searchValue]);

  // ✅ OPTIMIZACIÓN: useMemo - Estadísticas
  const stats = useMemo(() => {
    const total = pagination.total;
    const activos = allUsers.filter(u => u.estado === 'ACTIVO').length;
    const inactivos = allUsers.filter(u => u.estado === 'INACTIVO').length;
    const suspendidos = allUsers.filter(u => u.estado === 'SUSPENDIDO').length;
    
    return { total, activos, inactivos, suspendidos };
  }, [allUsers, pagination.total]);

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
    loadUsers(page, pageSize);
  };

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Cargar usuarios desde la API
   */
  const loadUsers = useCallback(async (page = 1, pageSize = 15) => {
    setLoading(true);
    try {
      const response = await userService.getUsers(page, pageSize);
      
      if (response.success) {
        setAllUsers(response.data); // Guardar todos los usuarios
        setUsers(response.data); // Por compatibilidad
        setPagination({
          current: response.pagination.current_page,
          pageSize: response.pagination.per_page,
          total: response.pagination.total,
        });
      } else {
        message.error('Error al cargar usuarios');
        setAllUsers([]);
        setUsers([]);
      }
    } catch (error) {
      message.error(error.message || 'Error al cargar usuarios');
      setAllUsers([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar usuarios al inicializar
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Abrir modal para crear usuario
   */
  const handleCreateUser = useCallback(() => {
    setEditingUser(null);
    setUserFormVisible(true);
  }, []);

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Abrir modal para editar usuario
   */
  const handleEditUser = useCallback((user) => {
    setEditingUser(user);
    setUserFormVisible(true);
  }, []);

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Eliminar usuario (abrir modal)
   */
  const handleDeleteUser = useCallback((user) => {
    setUserToDelete(user);
    setDeleteVisible(true);
  }, []);

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Confirmar eliminación
   */
  const handleConfirmDelete = useCallback(async () => {
    if (!userToDelete) return;

    try {
      const response = await userService.deleteUser(userToDelete.id);
      
      if (response.success) {
        message.success(`Usuario "${userToDelete.name}" eliminado correctamente`);
        setDeleteVisible(false);
        setUserToDelete(null);
        loadUsers(pagination.current, pagination.pageSize);
      } else {
        message.error('Error al eliminar usuario');
      }
    } catch (error) {
      message.error(error.message || 'Error al eliminar usuario');
    }
  }, [userToDelete, loadUsers, pagination.current, pagination.pageSize]);

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Manejar éxito en formulario
   */
  const handleFormSuccess = useCallback(() => {
    setUserFormVisible(false);
    setEditingUser(null);
    loadUsers(pagination.current, pagination.pageSize);
  }, [loadUsers, pagination.current, pagination.pageSize]);

  /**
   * ✅ OPTIMIZACIÓN: useCallback - Abrir modal de permisos
   */
  const handleOpenPermissions = useCallback((user) => {
    setSelectedUserForPermissions(user);
    setPermissionsModalVisible(true);
  }, []);

  // Función helper para obtener el estado del badge
  const getStatusBadge = (estado) => {
    switch (estado) {
      case 'ACTIVO':
        return 'success';
      case 'INACTIVO':
        return 'danger';
      case 'SUSPENDIDO':
        return 'warning';
      default:
        return 'default';
    }
  };

  // ✅ OPTIMIZACIÓN: useMemo - Configuración de columnas
  const columns = useMemo(() => [
    {
      title: 'Usuario',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => (a.name || '').localeCompare(b.name || ''),
      render: (text, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
          <div>
            <div style={{ fontWeight: 'bold', color: '#1890ff' }}>{text}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.email}</div>
          </div>
        </Space>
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
          text={estado || 'Sin estado'}
        />
      ),
    },
    {
      title: 'Rol',
      dataIndex: ['role', 'descripcion'],
      key: 'role',
      width: 140,
      sorter: (a, b) => (a.role?.descripcion || '').localeCompare(b.role?.descripcion || ''),
      render: (_, record) => (
        <StatusBadge
          status="info"
          text={record.role?.descripcion || 'Sin rol'}
        />
      ),
    },
    {
      title: 'Registrado',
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
  ], [handleOpenPermissions]);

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
            <TeamOutlined style={{ color: '#1890ff' }} />
            Gestión de Usuarios
          </h1>
        </div>

        {/* Estadísticas con StatCard */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={6} md={6}>
            <StatCard
              title="Total"
              value={stats.total}
              prefix={<TeamOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={12} sm={6} md={6}>
            <StatCard
              title="Activos"
              value={stats.activos}
              prefix={<CheckCircleOutlined />}
              color="success"
            />
          </Col>
          <Col xs={12} sm={6} md={6}>
            <StatCard
              title="Inactivos"
              value={stats.inactivos}
              prefix={<UserOutlined />}
              color="danger"
            />
          </Col>
          <Col xs={12} sm={6} md={6}>
            <StatCard
              title="Suspendidos"
              value={stats.suspendidos}
              prefix={<ClockCircleOutlined />}
              color="warning"
            />
          </Col>
        </Row>

        {/* DataTable con búsqueda integrada */}
        <DataTable
          title=""
          dataSource={filteredUsers}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: filteredUsers.length, // Usar total de usuarios filtrados
            onChange: handlePageChange,
          }}
          onEdit={handleEditUser}
          onDelete={handleDeleteUser}
          onCreate={handleCreateUser}
          onRefresh={loadUsers}
          createButtonText="Nuevo Usuario"
          refreshButtonText="Actualizar"
          createButtonColor="primary"
          refreshButtonColor="primary"
          searchPlaceholder="Buscar por nombre, email o rol..."
          onSearch={handleSearch}
          searchBarWidth={350}
          showSearchBar={true}
          showCreateButton={true}
          showRefreshButton={true}
          showActions={true}
          extraActions={[
            {
              icon: <SafetyOutlined />,
              onClick: handleOpenPermissions,
              tooltip: 'Permisos',
              color: 'purple'
            }
          ]}
          emptyText="No hay usuarios registrados"
          emptyDescription="Crea el primer usuario para empezar"
          scroll={{ x: 800 }}
        />

        {/* DeleteModalCustom - Modal custom para eliminar */}
        <DeleteModalCustom
          visible={deleteVisible}
          title="¿Eliminar usuario?"
          itemName={userToDelete?.name}
          onCancel={() => {
            setDeleteVisible(false);
            setUserToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />

        {/* Modal de formulario */}
        <UserForm
          visible={userFormVisible}
          onCancel={() => {
            setUserFormVisible(false);
            setEditingUser(null);
          }}
          onSuccess={handleFormSuccess}
          editingUser={editingUser}
        />

        {/* Modal de permisos */}
        <PermissionsModal
          visible={permissionsModalVisible}
          onCancel={() => {
            setPermissionsModalVisible(false);
            setSelectedUserForPermissions(null);
          }}
          selectedUser={selectedUserForPermissions}
        />
      </div>
    </AppLayout>
  );
};

export default UserList;
import { Typography, Row, Col, Progress, Alert, Card } from 'antd';
import { 
  CarOutlined, 
  TeamOutlined, 
  ClockCircleOutlined, 
  DollarOutlined,
  WarningOutlined,
  BellOutlined,
  ThunderboltOutlined,
  BankOutlined,
  UserOutlined,
  EnvironmentOutlined,
  MailOutlined
} from '@ant-design/icons';
import { useEffect, useRef, useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../../components/AppLayout';
// ✅ ZUSTAND: Migrado desde Context API
import { useAuth } from '../../../stores/authStore';
import { userService } from '../../usuarios/services/userService';
import { STORAGE_BASE_URL } from '../../../utils/apiClient';
import { DashboardSkeleton } from '../../../components/common/LoadingStates';
// ✅ COMPONENTES ATÓMICOS
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';

/**
 * ✅ MIGRADO A MODELO HÍBRIDO ATÓMICO
 * Dashboard principal con componentes atómicos
 * Patrón: Atoms → Molecules → Organisms
 */

const { Title, Text } = Typography;

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const hasRedirected = useRef(false);
  
  // Estado para usuario completo con empresa (como en PerfilUsuario)
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  // Obtener datos de la empresa desde el usuario completo
  const company = usuario?.company || {};

  /**
   * ✅ OPTIMIZACIÓN: useMemo - Datos estadísticos (evita recálculo en cada render)
   */
  const stats = useMemo(() => ({
    totalVehiculos: 156,
    espaciosOcupados: 89,
    ingresosMensuales: 45800,
    tiempoPromedio: 3.2,
  }), []);

  /**
   * ✅ OPTIMIZACIÓN: useMemo - Cálculo de porcentaje de ocupación
   */
  const ocupacionPorcentaje = useMemo(
    () => Math.round((stats.espaciosOcupados / stats.totalVehiculos) * 100),
    [stats.espaciosOcupados, stats.totalVehiculos]
  );

  // Fetch del usuario completo con empresa (como en PerfilUsuario)
  useEffect(() => {
    let isMounted = true;
    
    const fetchUsuario = async () => {
      if (!isMounted) return;
      
      setLoading(true);
      try {
        const id = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")).id : user?.id;
        if (id) {
          const response = await userService.getUserById(id);
          if (response.success && response.data && isMounted) {
            setUsuario(response.data.data || response.data);
          }
        }
      } catch (err) {
        console.error('Error al cargar usuario:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (user) {
      fetchUsuario();
    }

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Redirigir al login si no hay usuario autenticado (solo una vez)
  useEffect(() => {
    if (!authLoading && !user && !hasRedirected.current) {
      hasRedirected.current = true;
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Mostrar loading mientras se verifica la autenticación o carga datos
  if (authLoading || !user || loading) {
    return (
      <AppLayout>
        <DashboardSkeleton />
      </AppLayout>
    );
  }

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
            <ThunderboltOutlined style={{ color: '#1890ff' }} />
            Dashboard Principal
          </h1>
          <Text type="secondary">
            Resumen general del sistema de gestión de cochera
          </Text>
        </div>

        {/* Usuario y empresa logueada */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {/* Empresa con información del usuario */}
          <Col xs={24}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <BankOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                <Title level={5} style={{ margin: 0 }}>Información de la empresa</Title>
              </div>
              
              {!company || (!company.nombre && !company.id) ? (
                <Text strong>Sin empresa asignada</Text>
              ) : (
                <Row gutter={[24, 24]}>
                  {/* Columna izquierda: Logo y nombre de empresa */}
                  <Col xs={24} md={8} style={{ textAlign: 'center' }}>
                    {/* Logo de la empresa - MÁS GRANDE */}
                    {company.logo ? (
                      <div style={{ marginBottom: 16 }}>
                        <img
                          src={`${STORAGE_BASE_URL}/${company.logo}`}
                          alt="Logo empresa"
                          style={{
                            width: '100%',
                            maxWidth: 200,
                            height: 200,
                            objectFit: 'contain',
                            borderRadius: 12,
                            background: 'var(--color-bg-container)',
                            border: '2px solid var(--color-border)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                            padding: 16
                          }}
                        />
                      </div>
                    ) : (
                      <div style={{ 
                        width: '100%',
                        maxWidth: 200,
                        height: 200,
                        margin: '0 auto 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 12,
                        background: 'var(--color-bg-container)',
                        border: '2px dashed var(--color-border)'
                      }}>
                        <BankOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />
                      </div>
                    )}
                    
                    <Title level={3} style={{ margin: '0 0 8px 0' }}>
                      {company.nombre || 'Sin nombre'}
                    </Title>
                    {company.descripcion && (
                      <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>
                        {company.descripcion}
                      </Text>
                    )}
                  </Col>

                  {/* Columna derecha: Información de empresa y usuario */}
                  <Col xs={24} md={16}>
                    {/* Información del Usuario */}
                    <div style={{ 
                      marginBottom: 24, 
                      padding: '16px 20px',
                      background: 'rgba(24, 144, 255, 0.05)',
                      borderLeft: '4px solid #1890ff',
                      borderRadius: 4
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <UserOutlined style={{ fontSize: 16, color: '#1890ff' }} />
                        <Text strong style={{ fontSize: 15, color: '#1890ff' }}>Usuario logueado</Text>
                      </div>
                      <Text strong style={{ fontSize: 16, display: 'block', marginBottom: 4 }}>
                        {usuario?.name || usuario?.nombre || 'Sin usuario'}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 14 }}>
                        <MailOutlined style={{ marginRight: 6 }} />
                        {usuario?.email || '---'}
                      </Text>
                    </div>

                    {/* Información de la Empresa */}
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <div style={{ marginBottom: 16 }}>
                          <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>
                            <EnvironmentOutlined style={{ marginRight: 6 }} />
                            Ubicación
                          </Text>
                          <Text strong style={{ fontSize: 14 }}>
                            {company.ubicacion || 'No especificada'}
                          </Text>
                        </div>
                      </Col>

                      <Col xs={24} sm={12}>
                        <div style={{ marginBottom: 16 }}>
                          <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>
                            Estado
                          </Text>
                          <StatusBadge
                            status={
                              company.estado === 'activo' ? 'success' :
                              company.estado === 'inactivo' ? 'warning' :
                              company.estado === 'suspendido' ? 'danger' : 'info'
                            }
                            text={company.estado || 'Sin estado'}
                          />
                        </div>
                      </Col>

                    </Row>
                  </Col>
                </Row>
              )}
            </Card>
          </Col>
        </Row>

        {/* Estadísticas con StatCard */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={12} md={6}>
            <StatCard
              title="Total Vehículos"
              value={stats.totalVehiculos}
              prefix={<CarOutlined />}
              color="primary"
            />
          </Col>
          <Col xs={12} sm={12} md={6}>
            <StatCard
              title="Espacios Ocupados"
              value={stats.espaciosOcupados}
              prefix={<TeamOutlined />}
              color="success"
              suffix={
                <Progress 
                  percent={ocupacionPorcentaje} 
                  size="small" 
                  showInfo={false}
                  strokeColor="#52c41a"
                  style={{ marginTop: 8, marginBottom: -8 }}
                />
              }
            />
          </Col>
          <Col xs={12} sm={12} md={6}>
            <StatCard
              title="Ingresos Mensuales"
              value={`$${stats.ingresosMensuales.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              prefix={<DollarOutlined />}
              color="warning"
            />
          </Col>
          <Col xs={12} sm={12} md={6}>
            <StatCard
              title="Tiempo Promedio"
              value={`${stats.tiempoPromedio} hrs`}
              prefix={<ClockCircleOutlined />}
              color="info"
            />
          </Col>
        </Row>

        {/* Widgets adicionales */}
        <Row gutter={[16, 16]}>
          {/* Alertas de ocupación */}
          <Col xs={24} sm={12} md={8}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <WarningOutlined style={{ fontSize: 20, color: ocupacionPorcentaje > 70 ? '#ff4d4f' : '#52c41a' }} />
                <Title level={5} style={{ margin: 0 }}>Alertas de ocupación</Title>
              </div>
              {ocupacionPorcentaje > 70 ? (
                <Alert
                  message={`¡Atención! La ocupación supera el 70% (${ocupacionPorcentaje}%).`}
                  type="error"
                  showIcon
                  style={{ marginBottom: 0 }}
                />
              ) : (
                <Alert
                  message={`Ocupación en niveles óptimos (${ocupacionPorcentaje}%).`}
                  type="success"
                  showIcon
                  style={{ marginBottom: 0 }}
                />
              )}
            </Card>
          </Col>

          {/* Última actividad */}
          <Col xs={24} sm={12} md={8}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <ClockCircleOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                <Title level={5} style={{ margin: 0 }}>Última actividad</Title>
              </div>
              <Text>Vehículo placa <b style={{ color: '#1890ff' }}>ABC-123</b> ingresó hace 12 min.</Text>
              <br />
              <Text type="secondary">Operador: Juan Pérez</Text>
            </Card>
          </Col>

          {/* Notificaciones */}
          <Col xs={24} sm={12} md={8}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <BellOutlined style={{ fontSize: 20, color: '#faad14' }} />
                <Title level={5} style={{ margin: 0 }}>Notificaciones</Title>
              </div>
              <ul style={{ paddingLeft: 18, margin: 0, listStyle: 'none' }}>
                <li style={{ marginBottom: 8 }}>
                  <StatusBadge status="success" text="●" />
                  <Text style={{ marginLeft: 8 }}>Nuevo usuario registrado</Text>
                </li>
                <li style={{ marginBottom: 8 }}>
                  <StatusBadge status="info" text="●" />
                  <Text style={{ marginLeft: 8 }}>Pago recibido por Yape</Text>
                </li>
                <li>
                  <StatusBadge status="warning" text="●" />
                  <Text style={{ marginLeft: 8 }}>Espacio 15 liberado</Text>
                </li>
              </ul>
            </Card>
          </Col>
        </Row>
      </div>
    </AppLayout>
  );
};

export default Dashboard;

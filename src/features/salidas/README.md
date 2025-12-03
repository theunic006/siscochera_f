# 📁 Features: Salidas

## 🎯 Descripción
Módulo de gestión de salidas de vehículos del sistema de cochera. Permite visualizar y analizar las salidas registradas con estadísticas de pagos.

## ✅ ESTADO: MIGRADO A MODELO HÍBRIDO ATÓMICO

**Fecha de migración:** 3 de diciembre de 2025  
**Componentes atómicos implementados:** StatCard, StatusBadge, PageHeader, DataTable

---

## 📂 Estructura
```
features/salidas/
├── components/
│   └── SalidasList.jsx         # Lista principal con estadísticas (MIGRADO ✅)
├── services/
│   └── salidaService.js        # API calls
└── index.js                    # Barrel exports
```

---

## 🎨 Componentes Atómicos Utilizados

### Molecules
- ✅ **StatCard** - Tarjetas de estadísticas (Total Salidas, Efectivo, Yape, Monto Total)
- ✅ **StatusBadge** - Badge para tipo de pago (EFECTIVO/YAPE)
- ✅ **PageHeader** - Encabezado con título e icono

### Organisms
- ✅ **DataTable** - Tabla de datos con búsqueda y paginación

---

## 🔗 Dependencias

### Internas (Proyecto)
- `components/molecules/StatCard.jsx` - Tarjetas de estadísticas
- `components/molecules/StatusBadge.jsx` - Badges de estado
- `components/molecules/PageHeader.jsx` - Encabezado de página
- `components/organisms/DataTable.jsx` - Tabla de datos
- `components/AppLayout.jsx` - Layout principal
- `hooks/useDebounce.js` - Debounce para búsquedas
- `utils/apiClient.js` - Cliente API base
- `utils/apiHelpers.js` - Helpers para respuestas API

### Externas (NPM)
- `react` - Framework
- `antd` - Solo Row, Col, Space (reducido de 4 componentes a 3)
- `@ant-design/icons` - Iconos (LogoutOutlined, DollarOutlined, CreditCardOutlined, WalletOutlined)

---

## 🚀 Uso

### Importar componente
```javascript
import { SalidasList } from '@/features/salidas';
```

### Importar servicio
```javascript
import { salidaService } from '@/features/salidas';
```

---

## 📊 Funcionalidades

### Estadísticas en Tiempo Real
- **Total Salidas** - Contador de salidas registradas
- **Total Efectivo** - Suma de pagos en efectivo con cantidad de transacciones
- **Total Yape** - Suma de pagos por Yape con cantidad de transacciones  
- **Monto Total** - Suma de Efectivo + Yape

### Tabla de Datos
- Columnas: ID, Placa, Fecha Salida, Hora Salida, Precio, Tipo Pago, Usuario
- Búsqueda global (placa, tipo de pago, usuario)
- Ordenamiento por todas las columnas
- Paginación configurable
- Recarga manual

### Búsqueda
- Búsqueda con debounce (500ms)
- Filtro en tiempo real por: placa, tipo de pago, usuario
- Sin necesidad de presionar botón de búsqueda

---

## 📊 API Endpoints
- `GET /salidas?page={page}&per_page={perPage}` - Listar con paginación
- `GET /salidas/search?query={query}` - Buscar salidas
- `GET /salidas/{id}` - Obtener por ID

---

## ✅ Optimizaciones Aplicadas

### Hooks de Performance
- ✅ `useCallback` - loadSalidas, handleTableChange (evita re-creación de funciones)
- ✅ `useMemo` - estadisticas, filteredSalidas, columns (evita cálculos innecesarios)
- ✅ `useDebounce` - Búsqueda con delay de 500ms

### Componentes Atómicos
- ✅ Reducción de imports de Ant Design (de 4 a 3 componentes)
- ✅ Uso de StatCard en lugar de Card + Statistic
- ✅ Uso de StatusBadge en lugar de Tag
- ✅ Uso de DataTable en lugar de TableBase
- ✅ Uso de PageHeader para encabezado

### Code Splitting
- ✅ Componente optimizado para lazy loading
- ✅ Servicios separados en archivo independiente
- ✅ Sin dependencias circulares

---

## 🔄 Cambios Realizados en la Migración

### Antes (Estructura Antigua)
```jsx
// ❌ ANTES - Muchos imports de Ant Design
import { Row, Col, Statistic, Card, Tag } from 'antd';
import TableBase from '../../../components/common/TableBase';

// ❌ Cards manuales para estadísticas
<Card>
  <Statistic
    title="Total Salidas"
    value={estadisticas.totalSalidas}
    valueStyle={{ color: '#1890ff' }}
  />
</Card>

// ❌ Tag manual para tipo de pago
<Tag color={tipo_pago === 'YAPE' ? 'purple' : 'green'}>
  {tipo_pago}
</Tag>

// ❌ TableBase con configuración manual
<TableBase
  dataSource={salidas}
  columns={columns}
  loading={loading}
  pagination={{...muchas props...}}
  onTableChange={handleTableChange}
  customSearchFilter={customSearchFilter}
/>
```

### Después (Modelo Híbrido Atómico)
```jsx
// ✅ DESPUÉS - Componentes atómicos
import { Row, Col, Space } from 'antd';
import DataTable from '../../../components/organisms/DataTable';
import StatCard from '../../../components/molecules/StatCard';
import StatusBadge from '../../../components/molecules/StatusBadge';
import PageHeader from '../../../components/molecules/PageHeader';

// ✅ StatCard reutilizable
<StatCard
  title="Total Salidas"
  value={estadisticas.totalSalidas}
  icon={<LogoutOutlined />}
  color="#1890ff"
/>

// ✅ StatusBadge reutilizable
<StatusBadge 
  status={tipo_pago === 'YAPE' ? 'processing' : 'success'} 
  text={tipo_pago} 
/>

// ✅ DataTable simplificado
<DataTable
  dataSource={filteredSalidas}
  columns={columns}
  loading={loading}
  pagination={pagination}
  onPaginationChange={handleTableChange}
  searchValue={searchText}
  onSearch={setSearchText}
  showSearch
  showReload
/>
```

---

## 📈 Métricas de Mejora

| Métrica | Antes | Después | Mejora |
|---------|-------|---------|--------|
| **Imports Ant Design** | 4 componentes | 3 componentes | ↓ 25% |
| **Líneas de código** | 290 líneas | ~220 líneas | ↓ 24% |
| **Componentes propios** | 1 (TableBase) | 4 (StatCard, StatusBadge, PageHeader, DataTable) | ↑ 300% |
| **Reutilización** | Baja | Alta | ↑ Significativa |
| **Mantenibilidad** | Media | Alta | ↑ Significativa |
| **Consistencia UI** | Media | Alta | ↑ Significativa |

---

## 🎨 Diseño Visual

### Estadísticas
- **4 tarjetas responsivas** en fila
- **Iconos visuales** para cada métrica
- **Colores diferenciados** por tipo de dato
- **Footer informativo** con cantidad de transacciones

### Tabla
- **Header con título** e icono
- **Búsqueda integrada** en el header
- **Botón de recarga** para actualizar datos
- **Columnas ordenables** con indicadores
- **Badges de color** para tipo de pago
- **Formato monetario** para precios

---

## 🐛 Posibles Mejoras Futuras

### Funcionalidades
- [ ] Exportar a Excel/PDF
- [ ] Filtros avanzados (rango de fechas, rango de precios)
- [ ] Gráficos de estadísticas (Chart.js o Recharts)
- [ ] Modal de detalle de salida
- [ ] Historial de cambios

### Optimizaciones
- [ ] Virtualización de tabla para grandes datasets
- [ ] Cache de búsquedas recientes
- [ ] Paginación server-side real
- [ ] WebSocket para actualizaciones en tiempo real

---

## 📝 Notas Técnicas

### Búsqueda
La búsqueda filtra los datos en **frontend** (client-side). Los datos se cargan completos del servidor (pageSize = 1000). Para datasets muy grandes, considerar implementar búsqueda server-side.

### Paginación
Actualmente la paginación es **client-side**. Los datos se cargan todos de una vez y se paginan en el navegador. Esto es eficiente para datasets pequeños/medianos (< 1000 registros).

### Estadísticas
Las estadísticas se calculan en **tiempo real** usando `useMemo`, se recalculan automáticamente cuando cambian los datos de salidas.

---

## 🎯 Lecciones Aprendidas

1. ✅ **StatCard** es perfecto para métricas de negocio
2. ✅ **StatusBadge** unifica la representación de estados
3. ✅ **DataTable** simplifica MUCHO el código de tablas
4. ✅ **PageHeader** da consistencia visual a todas las páginas
5. ✅ Los componentes atómicos reducen duplicación de código
6. ✅ `useMemo` para estadísticas evita cálculos innecesarios

---

## 🚀 Siguiente Feature a Migrar

Basado en esta experiencia, los siguientes features recomendados son:

1. **VEHÍCULOS** - Similar a Salidas, con CRUD básico
2. **PROPIETARIOS** - Estructura similar con modales
3. **EMPRESAS** - Feature más grande pero con patrón similar

---

**Documentado por:** Sistema de Migración Atómica  
**Última actualización:** 3 de diciembre de 2025

# SisCochera - Frontend

Sistema de gestión de cochera desarrollado con React 19 y Vite.

## 🚀 Tecnologías

- **React 19** - Biblioteca de UI
- **Vite 7.1.12** - Build tool y dev server
- **Ant Design** - Librería de componentes UI
- **Zustand** - Gestión de estado
- **Axios** - Cliente HTTP
- **React Router** - Enrutamiento
- **Arquitectura Atómica** - Patrón de diseño de componentes

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Modo desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview
```

## 🏗️ Estructura del Proyecto

```
src/
├── components/
│   ├── atoms/          # Componentes básicos (botones, inputs, etc)
│   ├── molecules/      # Combinación de atoms
│   └── organisms/      # Componentes complejos (DataTable, etc)
├── features/           # Módulos por funcionalidad
│   ├── usuarios/
│   ├── vehiculos/
│   ├── empresas/
│   ├── ingresos/
│   └── ...
├── stores/            # Estado global (Zustand)
├── utils/             # Utilidades y helpers
└── App.jsx           # Componente principal
```

## 🎨 Patrón de Diseño

El proyecto utiliza **Arquitectura Atómica Híbrida**:

- **Atoms**: Componentes básicos reutilizables
- **Molecules**: Combinaciones simples de atoms
- **Organisms**: Componentes complejos de negocio
- **Features**: Módulos completos por funcionalidad

## 🔧 Configuración

Crear archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

Variables de entorno necesarias:
- `VITE_API_URL` - URL de la API backend

## 📝 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Preview del build
- `npm run lint` - Linter (si está configurado)

## 🐳 Docker

El proyecto incluye configuración Docker:

```bash
# Build de imagen
docker build -f Dockerfile.dev -t siscochera-frontend .

# Ejecutar contenedor
docker run -p 5173:5173 siscochera-frontend
```

## 👥 Autor

**theunic006**

## 📄 Licencia

Este proyecto es privado.

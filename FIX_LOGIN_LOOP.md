# Fix: Bucle Infinito en Login

## 🐛 Problema Identificado

Cuando un usuario ingresa al sistema después de mucho tiempo, se producía un bucle infinito debido a:

1. **Datos expirados en localStorage**: Tokens y datos de usuario antiguos permanecían en localStorage
2. **Validación insuficiente**: El sistema no verificaba si los datos cargados eran válidos
3. **Redireccionamiento en bucle**: Usuario parecía autenticado → redirigía a dashboard → API rechazaba token → volvía a intentar

## ✅ Soluciones Implementadas

### 1. **Validación mejorada en authStore** (`src/stores/authStore.js`)

```javascript
// Antes: Cargaba cualquier dato sin validar
if (savedToken && savedUser) {
  set({
    token: savedToken,
    user: JSON.parse(savedUser),
    loading: false
  });
}

// Ahora: Valida datos y limpia si son inválidos
if (savedToken && savedUser) {
  const parsedUser = JSON.parse(savedUser);
  
  // Validar que el usuario tenga datos mínimos requeridos
  if (parsedUser && parsedUser.id && parsedUser.email) {
    set({ token: savedToken, user: parsedUser, loading: false });
  } else {
    // Limpiar datos inválidos
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    set({ user: null, token: null, loading: false });
  }
}
```

**Beneficios:**
- ✅ Detecta datos corruptos o incompletos
- ✅ Limpia automáticamente sesiones inválidas
- ✅ Previene bucles de redirección
- ✅ Maneja datos parciales (solo token o solo user)

### 2. **Interceptor mejorado en axios** (`src/utils/axios.js`)

```javascript
// Antes: Solo limpiaba localStorage
if (error.response?.status === 401) {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

// Ahora: Usa authStore.logout() para limpieza completa
if (error.response?.status === 401) {
  console.warn('🔒 Token inválido o expirado, cerrando sesión...');
  
  const logout = useAuthStore.getState().logout;
  logout(); // Limpia store + localStorage
  
  if (!window.location.pathname.includes('/login')) {
    window.location.href = '/login';
  }
}
```

**Beneficios:**
- ✅ Limpieza consistente usando el método oficial del store
- ✅ Previene redirecciones múltiples al login
- ✅ Logs para debugging

### 3. **Utilidad de limpieza manual** (`src/utils/cleanExpiredSession.js`)

Nueva utilidad para limpiar sesiones manualmente desde la consola:

```javascript
import { cleanExpiredSession, checkSessionData } from '@utils/cleanExpiredSession';

// Ver estado de la sesión
checkSessionData();

// Limpiar sesión corrupta
cleanExpiredSession();
```

## 🔍 Casos de Uso Resueltos

### Caso 1: Usuario con token expirado
1. Usuario abre la app después de días/semanas
2. authStore detecta datos antiguos
3. Intenta cargar pero valida primero
4. Si los datos están bien estructurados → carga temporal
5. Al hacer primera API call → 401
6. Interceptor limpia sesión y redirige a login
7. **✅ Sin bucle**

### Caso 2: Datos corruptos en localStorage
1. JSON malformado o datos parciales
2. authStore.initialize() detecta el error
3. Limpia localStorage automáticamente
4. Establece loading: false
5. Usuario ve pantalla de login
6. **✅ Sin bucle, sin errores**

### Caso 3: Solo token sin user (o viceversa)
1. authStore detecta datos parciales
2. Limpia TODO localStorage
3. Usuario no autenticado
4. **✅ Estado limpio**

## 🛠️ Testing Manual

### Probar el fix:

1. **Simular sesión expirada:**
```javascript
// En consola del navegador
localStorage.setItem('access_token', 'token_invalido_xyz');
localStorage.setItem('user', '{"id":1,"email":"test@test.com"}');
location.reload();
```

**Resultado esperado:** Login limpio, sin bucles

2. **Simular datos corruptos:**
```javascript
localStorage.setItem('user', 'datos_corruptos_no_json');
location.reload();
```

**Resultado esperado:** Limpia automáticamente, muestra login

3. **Ver estado de sesión:**
```javascript
import { checkSessionData } from './utils/cleanExpiredSession';
checkSessionData();
```

## 📊 Logs para Debugging

El sistema ahora incluye logs informativos:

```
✅ Sesión restaurada: usuario@email.com
⚠️ Datos de usuario inválidos en localStorage, limpiando...
❌ Error al parsear datos del usuario: [error]
⚠️ Datos parciales en localStorage, limpiando...
🔒 Token inválido o expirado, cerrando sesión...
```

## 🚀 Deployment

Los cambios son **seguros** y **retrocompatibles**:
- ✅ No rompe sesiones válidas existentes
- ✅ Solo limpia datos corruptos/expirados
- ✅ Mejora la experiencia del usuario
- ✅ Sin cambios en el backend necesarios

## 📝 Archivos Modificados

1. `/opt/cochera/siscochera/src/stores/authStore.js` - Validación mejorada
2. `/opt/cochera/siscochera/src/utils/axios.js` - Interceptor mejorado
3. `/opt/cochera/siscochera/src/utils/cleanExpiredSession.js` - Nueva utilidad

## 🔄 Próximos Pasos (Opcional)

Para una solución más robusta, considerar:
1. Validar expiración del token JWT antes de usarlo
2. Implementar refresh tokens
3. Agregar timeout de sesión automático
4. Implementar "remember me" con tokens de larga duración

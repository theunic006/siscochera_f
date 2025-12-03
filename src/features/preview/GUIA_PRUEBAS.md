# 🧪 GUÍA DE PRUEBAS - SISTEMA DE IMPRESIÓN POS

## 📋 Pre-requisitos

Antes de comenzar las pruebas, asegúrate de tener:

- ✅ Servidor de desarrollo corriendo en modo desarrollo
- ✅ Impresora T21 conectada por USB
- ✅ Impresora compartida con el nombre "T21"
- ✅ Navegador Chrome o Edge (para Web USB API)
- ✅ Usuario autenticado en el sistema

---

## 🚀 PASO 1: Acceder a la Página de Pruebas

### 1.1 Abrir el navegador
```
URL: https://garage-peru.shop/print-test
```

### 1.2 Iniciar sesión (si no lo has hecho)
- Usuario y contraseña del sistema

### 1.3 Verificar que la página cargue correctamente
- ✅ Deberías ver el título "Prueba de Impresión POS - Impresora T21"
- ✅ Card de "Controles de Prueba"
- ✅ Card de "Ticket Personalizado"
- ✅ Card de "Información Técnica"

---

## 🔧 PASO 2: Verificar Estado de la Impresora

### 2.1 Hacer clic en "Verificar Estado"
- Ubicación: Botón en la esquina superior derecha del card "Controles de Prueba"

### 2.2 Observar el resultado
**Resultado esperado:**
- 🟢 Alerta verde: "Impresora Lista" - La impresora está disponible
- 🟡 Alerta amarilla: "Impresora No Disponible" - Verificar conexión

**Si aparece error:**
1. Verificar que la impresora T21 esté encendida
2. Verificar que esté conectada por USB
3. Verificar que esté compartida en el sistema
4. Ver la consola del navegador (F12) para más detalles

---

## 🖨️ PASO 3: Prueba Rápida de Impresión

### 3.1 Hacer clic en "Imprimir Ticket de Prueba"
- Ubicación: Botón azul grande en el card "Controles de Prueba"

### 3.2 Observar lo que sucede
**En el navegador:**
1. El botón debe mostrar "Imprimiendo..."
2. Debe aparecer un spinner de carga

**Escenarios posibles:**

#### ✅ Escenario A: Usando Web USB (Chrome/Edge)
- Aparecerá un diálogo del navegador pidiendo permiso para acceder a dispositivo USB
- Seleccionar la impresora T21
- Dar permiso
- La impresora debe imprimir un ticket de prueba
- Mensaje de éxito: "Prueba de impresión enviada correctamente"

#### ✅ Escenario B: Usando Backend API
- No aparece diálogo (impresión silenciosa)
- La impresora debe imprimir automáticamente
- Mensaje de éxito: "Prueba de impresión enviada correctamente"

#### ❌ Escenario C: Error
- Mensaje de error en pantalla
- Revisar consola del navegador (F12)
- Verificar logs en terminal

### 3.3 Verificar el ticket impreso
**El ticket debe contener:**
- Título: "GARAGE PERU"
- Subtítulo: "Ticket de Ingreso"
- Ticket: TEST-001
- Fecha y hora actual
- Placa: ABC-123
- Vehículo: Toyota Corolla

---

## 📝 PASO 4: Prueba con Ticket Personalizado

### 4.1 Llenar el formulario
```
Número de Ticket: TICKET-001
Placa del Vehículo: XYZ-789
Vehículo: Honda Civic
Cliente: Juan Pérez (opcional)
Observaciones: Primera prueba (opcional)
```

### 4.2 Ver la vista previa en tiempo real
- A medida que escribes, la vista previa debe actualizarse
- La vista previa aparece en el panel derecho (desktop) o abajo (mobile)

### 4.3 Hacer clic en "Imprimir Ticket"
- Botón verde grande al final del formulario

### 4.4 Verificar el ticket impreso
**Debe contener exactamente:**
- Los datos que ingresaste
- Fecha y hora automática
- Formato similar al ticket de prueba

---

## 🔍 PASO 5: Verificar la Consola del Navegador

### 5.1 Abrir las herramientas de desarrollo
- Presiona `F12` o `Ctrl+Shift+I` (Windows/Linux)
- Presiona `Cmd+Option+I` (Mac)

### 5.2 Ir a la pestaña "Console"

### 5.3 Buscar mensajes de impresión
**Mensajes esperados después de imprimir:**
```javascript
Resultado: {
  success: true,
  message: "Ticket impreso correctamente",
  method: "WebUSB" // o "Backend"
}
```

**Si hay errores:**
```javascript
Error al imprimir: [mensaje de error]
```

### 5.4 Verificar Network (si usa Backend)
- Ir a pestaña "Network"
- Buscar petición a `/api/print/ticket`
- Verificar status: 200 OK
- Ver la respuesta JSON

---

## 🧪 PASO 6: Pruebas de Casos Extremos

### 6.1 Probar sin llenar campos requeridos
- Dejar campos vacíos
- Intentar enviar el formulario
- **Esperado:** Mensajes de validación en rojo

### 6.2 Probar con caracteres especiales
```
Placa: ÑÑÑ-123
Vehículo: Vehiculö con tíldés
Observaciones: Símbolos: @#$%&*()
```
- **Esperado:** Debe imprimir correctamente o mostrar caracteres alternativos

### 6.3 Probar con texto muy largo
```
Observaciones: [Escribir más de 200 caracteres]
```
- **Esperado:** El texto debe truncarse o dividirse en líneas

### 6.4 Probar imprimir múltiples veces seguidas
- Imprimir 3-5 tickets seguidos
- **Esperado:** Todos deben imprimirse sin errores
- Verificar que no haya desbordamiento de cola

---

## 📊 PASO 7: Verificar Logs del Sistema

### 7.1 Ver logs del frontend (en terminal del servidor)
```bash
docker logs -f siscochera_frontend_1
```

**Buscar:**
- Errores de compilación
- Warnings de React
- Errores de importación

### 7.2 Ver logs del navegador
- Tab Console
- Tab Network
- Tab Application (para LocalStorage)

---

## ✅ CHECKLIST DE VALIDACIÓN

Marca cada item al completarlo:

### Funcionalidad Básica
- [ ] La página `/print-test` carga correctamente
- [ ] El botón "Verificar Estado" funciona
- [ ] El botón "Imprimir Ticket de Prueba" funciona
- [ ] El formulario de ticket personalizado se renderiza

### Vista Previa
- [ ] La vista previa aparece al escribir
- [ ] Los datos se actualizan en tiempo real
- [ ] El formato se ve correcto

### Impresión
- [ ] Se puede imprimir usando Web USB
- [ ] Se puede imprimir usando Backend API
- [ ] Los tickets se imprimen con el formato correcto
- [ ] Los datos son legibles en el papel

### Manejo de Errores
- [ ] Los errores se muestran en pantalla
- [ ] Las validaciones funcionan
- [ ] Los mensajes son claros

### UX/UI
- [ ] Los botones están habilitados/deshabilitados correctamente
- [ ] El loading spinner aparece durante la impresión
- [ ] Los mensajes de éxito/error son claros
- [ ] El diseño responsive funciona en móvil

---

## 🐛 PROBLEMAS COMUNES Y SOLUCIONES

### Problema 1: "Impresora No Disponible"
**Soluciones:**
1. Verificar que la impresora esté encendida
2. Verificar conexión USB
3. Verificar que esté compartida como "T21"
4. Reiniciar el servicio de impresión

### Problema 2: "Error: Permission denied"
**Solución:**
- En Web USB: Dar permisos al navegador
- En Backend: Verificar permisos del usuario del servidor

### Problema 3: La página no carga
**Soluciones:**
1. Verificar que el servidor esté corriendo:
   ```bash
   cd /opt/siscochera
   docker-compose ps
   ```
2. Verificar logs:
   ```bash
   docker logs siscochera_frontend_1
   ```

### Problema 4: Errores de CORS
**Solución:**
- Verificar que la API backend tenga CORS habilitado
- Headers correctos en la respuesta

### Problema 5: Hot Reload no funciona
**Solución:**
- Verificar que el servidor esté en modo desarrollo
- Verificar configuración de Vite
- Hacer hard refresh: `Ctrl+Shift+R`

---

## 📸 CAPTURAS DE PANTALLA ESPERADAS

### Vista Principal
```
┌─────────────────────────────────────────────┐
│  🖨️ Prueba de Impresión POS - T21          │
├─────────────────────────────────────────────┤
│  📋 Controles de Prueba                     │
│  [Verificar Estado]                          │
│  ✅ Impresora Lista                          │
│  [Imprimir Ticket de Prueba]                 │
├─────────────────────────────────────────────┤
│  📝 Formulario  │  👁️ Vista Previa          │
│  [Campos...]    │  [Ticket...]               │
└─────────────────────────────────────────────┘
```

---

## 🎯 CRITERIOS DE ÉXITO

La prueba es exitosa si:

1. ✅ La página carga sin errores
2. ✅ El estado de la impresora se puede verificar
3. ✅ Se puede imprimir al menos un ticket de prueba
4. ✅ Se puede imprimir un ticket personalizado
5. ✅ Los datos impresos son correctos y legibles
6. ✅ La vista previa funciona correctamente
7. ✅ No hay errores en la consola del navegador
8. ✅ No hay errores en los logs del servidor

---

## 📞 SIGUIENTE PASO

Una vez completadas todas las pruebas exitosamente:
- Informar al desarrollador: "Todas las pruebas pasaron ✅"
- Se procederá a crear el README final con la documentación completa

---

**Fecha de creación:** 27 de Noviembre, 2025
**Versión:** 1.0
**Autor:** Sistema de Impresión POS - Garage Peru

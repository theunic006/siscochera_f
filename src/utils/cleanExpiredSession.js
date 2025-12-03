/**
 * Utilidad para limpiar sesiones expiradas o corruptas
 * 
 * Esta función se puede ejecutar manualmente desde la consola del navegador:
 * import { cleanExpiredSession } from '@utils/cleanExpiredSession';
 * cleanExpiredSession();
 */

export const cleanExpiredSession = () => {
  try {
    console.log('🧹 Limpiando datos de sesión...');
    
    // Limpiar localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    localStorage.removeItem('auth-storage');
    
    // Limpiar sessionStorage por si acaso
    sessionStorage.clear();
    
    console.log('✅ Sesión limpiada correctamente');
    console.log('🔄 Recarga la página para empezar de nuevo');
    
    return true;
  } catch (error) {
    console.error('❌ Error al limpiar la sesión:', error);
    return false;
  }
};

/**
 * Verificar si hay datos de sesión en localStorage
 */
export const checkSessionData = () => {
  const token = localStorage.getItem('access_token');
  const user = localStorage.getItem('user');
  const authStorage = localStorage.getItem('auth-storage');
  
  console.log('📊 Estado de la sesión:');
  console.log('Token:', token ? '✅ Existe' : '❌ No existe');
  console.log('Usuario:', user ? '✅ Existe' : '❌ No existe');
  console.log('Auth Storage (Zustand):', authStorage ? '✅ Existe' : '❌ No existe');
  
  if (user) {
    try {
      const parsedUser = JSON.parse(user);
      console.log('Datos del usuario:', parsedUser);
    } catch (error) {
      console.error('❌ Error al parsear datos del usuario:', error);
    }
  }
  
  if (authStorage) {
    try {
      const parsedStorage = JSON.parse(authStorage);
      console.log('Estado de Zustand:', parsedStorage);
    } catch (error) {
      console.error('❌ Error al parsear estado de Zustand:', error);
    }
  }
};

export default cleanExpiredSession;

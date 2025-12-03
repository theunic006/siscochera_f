import apiClient from '../../../utils/apiClient';

/**
 * Servicio para gestionar la configuración de impresoras por usuario
 */
class PrinterConfigService {
  /**
   * Obtener la configuración de impresora del usuario autenticado
   * @returns {Promise<Object>} Configuración de la impresora
   */
  async getUserPrinterConfig() {
    try {
      const response = await apiClient.get('/printer-config');
      return response.data;
    } catch (error) {
      // ⚠️ NO lanzar error - devolver objeto indicando fallo
      // Esto evita que se muestre error rojo en consola
      console.warn('⚠️ No se pudo obtener configuración de impresora del servidor');
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }

  /**
   * Guardar o actualizar la configuración de impresora
   * @param {Object} config - Configuración de la impresora
   * @param {string} config.printer_name - Nombre de la impresora
   * @param {string} config.printer_url - URL del servicio local
   * @param {string} config.description - Descripción opcional
   * @param {boolean} config.is_active - Si está activa
   * @returns {Promise<Object>} Respuesta del servidor
   */
  async savePrinterConfig(config) {
    try {
      const response = await apiClient.post('/printer-config', config);
      return response.data;
    } catch (error) {
      console.error('Error al guardar configuración de impresora:', error);
      throw error;
    }
  }

  /**
   * Desactivar la configuración de impresora del usuario
   * @returns {Promise<Object>} Respuesta del servidor
   */
  async deactivatePrinterConfig() {
    try {
      const response = await apiClient.post('/printer-config/deactivate');
      return response.data;
    } catch (error) {
      console.error('Error al desactivar configuración de impresora:', error);
      throw error;
    }
  }

  /**
   * Probar la conexión con la impresora configurada
   * @returns {Promise<Object>} Resultado de la prueba
   */
  async testPrinterConnection() {
    try {
      const response = await apiClient.post('/printer-config/test');
      return response.data;
    } catch (error) {
      console.error('Error al probar conexión con impresora:', error);
      throw error;
    }
  }
}

export const printerConfigService = new PrinterConfigService();

/**
 * Servicio de Impresión Directa POS
 * Maneja la comunicación con impresoras térmicas sin diálogos emergentes
 */

import { printerConfigService } from './printerConfigService';

class PrintService {
  constructor() {
    this.printerName = 'T21';
    this.apiBaseUrl = 'https://api.garage-peru.shop/api';
    this.localServiceUrl = 'http://localhost:3001'; // URL por defecto
    this.configCache = null; // Cache de configuración
    this.configCacheTime = null;
    this.CACHE_DURATION = 5 * 60 * 1000; // 5 minutos
  }

  /**
   * Obtiene la configuración de impresora del usuario
   * Usa caché para evitar llamadas constantes al API
   */
  async getPrinterConfig() {
    try {
      // Verificar si el caché es válido
      const now = Date.now();
      if (this.configCache && this.configCacheTime && (now - this.configCacheTime) < this.CACHE_DURATION) {
        return this.configCache;
      }

      // Obtener configuración del backend
      const response = await printerConfigService.getUserPrinterConfig();
      
      if (response.success && response.data) {
        this.configCache = response.data;
        this.configCacheTime = now;
        
        // Actualizar configuración local
        if (response.data.printer_name) {
          this.printerName = response.data.printer_name;
        }
        if (response.data.printer_url) {
          this.localServiceUrl = response.data.printer_url;
        }
        
        return response.data;
      }
      
      // Si no hay configuración, usar valores por defecto
      return {
        printer_name: this.printerName,
        printer_url: this.localServiceUrl,
        is_active: false,
        is_default: true
      };
    } catch (error) {
      // ⚠️ SILENCIAR ERROR: No mostrar al usuario si la tabla no existe
      // El ticket se imprime correctamente con la configuración por defecto
      console.warn('⚠️ No se pudo cargar configuración de impresora del servidor, usando valores por defecto');
      
      // Retornar configuración por defecto en caso de error
      return {
        printer_name: this.printerName,
        printer_url: this.localServiceUrl,
        is_active: false,
        is_default: true
      };
    }
  }

  /**
   * Invalida el caché de configuración
   */
  invalidateConfigCache() {
    this.configCache = null;
    this.configCacheTime = null;
  }

  /**
   * Imprime un ticket directamente en la impresora POS
   * @param {Object} ticketData - Datos del ticket a imprimir
   * @param {String} method - Método preferido: 'local', 'backend', 'webusb', 'auto'
   * @returns {Promise<Object>} Resultado de la impresión
   */
  async printTicket(ticketData, method = 'auto') {
    try {
      // 🔥 NUEVO: Obtener configuración de impresora del usuario
      const printerConfig = await this.getPrinterConfig();
      
      console.log('📄 Configuración de impresora cargada:', {
        printer_name: printerConfig.printer_name,
        printer_url: printerConfig.printer_url,
        is_active: printerConfig.is_active,
        is_default: printerConfig.is_default
      });

      // Validar que el usuario tenga una impresora configurada y activa
      if (!printerConfig.is_active && !printerConfig.is_default) {
        throw new Error('No tienes una impresora configurada. Por favor, configura tu impresora en el perfil.');
      }

      // PRIORIDAD 1: Servicio local (más confiable)
      if (method === 'local' || method === 'auto') {
        try {
          return await this.printViaLocalService(ticketData, printerConfig);
        } catch (localError) {
          console.warn('Servicio local no disponible:', localError.message);
          
          // Si es 'auto', intentar otros métodos
          if (method !== 'auto') {
            throw localError;
          }
        }
      }
      
      // PRIORIDAD 2: Backend API
      if (method === 'backend' || method === 'auto') {
        try {
          return await this.printViaBackend(ticketData);
        } catch (backendError) {
          console.warn('Backend no disponible:', backendError.message);
          
          if (method !== 'auto') {
            throw backendError;
          }
        }
      }
      
      // PRIORIDAD 3: Web USB (última opción)
      if (method === 'webusb' || method === 'auto') {
        if ('usb' in navigator) {
          return await this.printViaWebUSB(ticketData);
        }
      }
      
      throw new Error('Ningún método de impresión disponible');
    } catch (error) {
      console.error('Error al imprimir:', error);
      throw error;
    }
  }

  /**
   * Imprime usando el servicio local en Windows
   * @param {Object} ticketData - Datos del ticket
   * @param {Object} printerConfig - Configuración de la impresora del usuario
   */
  async printViaLocalService(ticketData, printerConfig) {
    try {
      // Usar la URL configurada por el usuario
      const serviceUrl = printerConfig?.printer_url || this.localServiceUrl;
      const printerName = printerConfig?.printer_name || this.printerName;

      const response = await fetch(`${serviceUrl}/print`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          printer: printerName,
          data: ticketData
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Error desconocido' }));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Error al imprimir');
      }

      return {
        success: true,
        message: 'Ticket impreso correctamente',
        method: 'LocalService',
        printerUrl: serviceUrl,
        printerName: printerName,
        data: result
      };
    } catch (error) {
      // Si es un error de red (servicio no disponible)
      if (error.name === 'TypeError' || error.message.includes('fetch')) {
        throw new Error('Servicio local no disponible. Asegúrate de ejecutar EJECUTAR.bat en tu computadora');
      }
      throw error;
    }
  }

  /**
   * Imprime usando Web USB API (Navegadores Chrome/Edge)
   */
  async printViaWebUSB(ticketData) {
    try {
      // Solicitar acceso a la impresora USB
      const device = await navigator.usb.requestDevice({
        filters: [
          { vendorId: 0x0483 }, // Ejemplo: Vendor ID común de impresoras POS
          { vendorId: 0x04b8 }, // Epson
          { vendorId: 0x1504 }, // Otras marcas
        ]
      });

      await device.open();
      await device.selectConfiguration(1);
      await device.claimInterface(0);

      // Generar comandos ESC/POS
      const escposCommands = this.generateESCPOS(ticketData);

      // Enviar a la impresora
      await device.transferOut(1, escposCommands);

      await device.close();

      return {
        success: true,
        message: 'Ticket impreso correctamente',
        method: 'WebUSB'
      };
    } catch (error) {
      console.error('Error en Web USB:', error);
      throw error;
    }
  }

  /**
   * Imprime a través del servicio backend
   */
  async printViaBackend(ticketData) {
    try {
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`${this.apiBaseUrl}/print/ticket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          printer: this.printerName,
          data: ticketData
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Error al imprimir');
      }

      return {
        success: true,
        message: 'Ticket impreso correctamente',
        method: 'Backend',
        data: result
      };
    } catch (error) {
      console.error('Error en impresión por backend:', error);
      throw error;
    }
  }

  /**
   * Imprime usando iframe invisible (para PDFs)
   */
  async printViaSilentFrame(pdfUrl) {
    return new Promise((resolve, reject) => {
      try {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = pdfUrl;
        
        iframe.onload = () => {
          setTimeout(() => {
            try {
              iframe.contentWindow.print();
              setTimeout(() => {
                document.body.removeChild(iframe);
                resolve({
                  success: true,
                  message: 'Impresión iniciada',
                  method: 'SilentFrame'
                });
              }, 1000);
            } catch (error) {
              reject(error);
            }
          }, 100);
        };

        iframe.onerror = reject;
        document.body.appendChild(iframe);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Genera comandos ESC/POS para impresora térmica
   */
  generateESCPOS(ticketData) {
    const ESC = 0x1B;
    const GS = 0x1D;
    const LF = 0x0A;
    const commands = [];

    // Inicializar impresora
    commands.push(ESC, 0x40);

    // Centrar texto
    commands.push(ESC, 0x61, 0x01);

    // Título en negrita y doble tamaño
    commands.push(ESC, 0x21, 0x30); // Doble altura y ancho
    commands.push(...this.textToBytes('GARAGE PERU'));
    commands.push(LF);

    // Tamaño normal
    commands.push(ESC, 0x21, 0x00);
    commands.push(...this.textToBytes('Ticket de Ingreso'));
    commands.push(LF, LF);

    // Alinear a la izquierda
    commands.push(ESC, 0x61, 0x00);

    // Información del ticket
    if (ticketData.numero) {
      commands.push(...this.textToBytes(`Ticket: ${ticketData.numero}`));
      commands.push(LF);
    }

    if (ticketData.fecha) {
      commands.push(...this.textToBytes(`Fecha: ${ticketData.fecha}`));
      commands.push(LF);
    }

    if (ticketData.placa) {
      commands.push(...this.textToBytes(`Placa: ${ticketData.placa}`));
      commands.push(LF);
    }

    if (ticketData.vehiculo) {
      commands.push(...this.textToBytes(`Vehículo: ${ticketData.vehiculo}`));
      commands.push(LF);
    }

    commands.push(LF);

    // Línea separadora
    commands.push(...this.textToBytes('--------------------------------'));
    commands.push(LF, LF);

    // Cortar papel
    commands.push(GS, 0x56, 0x00);

    return new Uint8Array(commands);
  }

  /**
   * Convierte texto a bytes
   */
  textToBytes(text) {
    const encoder = new TextEncoder();
    return Array.from(encoder.encode(text));
  }

  /**
   * Prueba de impresión
   */
  async testPrint() {
    const testData = {
      numero: 'TEST-001',
      fecha: new Date().toLocaleString('es-PE'),
      placa: 'ABC-123',
      vehiculo: 'Toyota Corolla'
    };

    return await this.printTicket(testData);
  }

  /**
   * Verifica si la impresora está disponible
   */
  async checkPrinterStatus() {
    try {
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`${this.apiBaseUrl}/print/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error al verificar estado de impresora:', error);
      return {
        success: false,
        message: error.message
      };
    }
  }
}

export default new PrintService();

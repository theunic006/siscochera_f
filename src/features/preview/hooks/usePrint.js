import { useState, useCallback } from 'react';
import printService from '../services/printService';

/**
 * Hook personalizado para manejar impresión POS
 */
export const usePrint = () => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [error, setError] = useState(null);
  const [lastPrintResult, setLastPrintResult] = useState(null);

  /**
   * Imprime un ticket
   */
  const print = useCallback(async (ticketData) => {
    setIsPrinting(true);
    setError(null);

    try {
      const result = await printService.printTicket(ticketData);
      setLastPrintResult(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Error al imprimir';
      setError(errorMessage);
      throw err;
    } finally {
      setIsPrinting(false);
    }
  }, []);

  /**
   * Prueba de impresión
   */
  const testPrint = useCallback(async () => {
    setIsPrinting(true);
    setError(null);

    try {
      const result = await printService.testPrint();
      setLastPrintResult(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Error al imprimir prueba';
      setError(errorMessage);
      throw err;
    } finally {
      setIsPrinting(false);
    }
  }, []);

  /**
   * Verifica el estado de la impresora
   */
  const checkStatus = useCallback(async () => {
    try {
      const status = await printService.checkPrinterStatus();
      return status;
    } catch (err) {
      const errorMessage = err.message || 'Error al verificar estado';
      setError(errorMessage);
      throw err;
    }
  }, []);

  /**
   * Limpia el error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    print,
    testPrint,
    checkStatus,
    isPrinting,
    error,
    lastPrintResult,
    clearError
  };
};

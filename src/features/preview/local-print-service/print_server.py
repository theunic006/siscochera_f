#!/usr/bin/env python3
"""
Servicio Local de Impresión para Garage Peru
Un servidor HTTP simple que maneja impresión directa en impresoras locales
Sin necesidad de ngrok ni configuraciones complejas
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import sys
from datetime import datetime
import win32print
import win32ui
from PIL import Image, ImageDraw, ImageFont
import io

# Configuración
PORT = 3001
PRINTER_NAME = "T21"  # Nombre de tu impresora

class PrintHandler(BaseHTTPRequestHandler):
    """
    Manejador de peticiones HTTP para impresión
    """
    
    def _set_cors_headers(self):
        """Agregar headers CORS para permitir peticiones desde el navegador"""
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    
    def do_OPTIONS(self):
        """Manejar peticiones OPTIONS (CORS preflight)"""
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()
    
    def do_GET(self):
        """Manejar peticiones GET"""
        if self.path == '/status':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            # Listar impresoras disponibles
            printers = [printer[2] for printer in win32print.EnumPrinters(2)]
            
            response = {
                'success': True,
                'message': 'Servicio de impresión activo',
                'printer': PRINTER_NAME,
                'available_printers': printers,
                'printer_exists': PRINTER_NAME in printers
            }
            
            self.wfile.write(json.dumps(response).encode())
        else:
            self.send_response(404)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            response = {'success': False, 'message': 'Ruta no encontrada'}
            self.wfile.write(json.dumps(response).encode())
    
    def do_POST(self):
        """Manejar peticiones POST para imprimir"""
        if self.path == '/print':
            try:
                # Leer datos del cuerpo de la petición
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                data = json.loads(post_data.decode('utf-8'))
                
                # Extraer datos del ticket
                ticket_data = data.get('data', {})
                printer_name = data.get('printer', PRINTER_NAME)
                
                # Imprimir ticket
                result = self.print_ticket(printer_name, ticket_data)
                
                if result['success']:
                    self.send_response(200)
                else:
                    self.send_response(500)
                
                self.send_header('Content-type', 'application/json')
                self._set_cors_headers()
                self.end_headers()
                
                self.wfile.write(json.dumps(result).encode())
                
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self._set_cors_headers()
                self.end_headers()
                
                response = {
                    'success': False,
                    'message': f'Error al procesar solicitud: {str(e)}'
                }
                
                self.wfile.write(json.dumps(response).encode())
        else:
            self.send_response(404)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            
            response = {'success': False, 'message': 'Ruta no encontrada'}
            self.wfile.write(json.dumps(response).encode())
    
    def print_ticket(self, printer_name, ticket_data):
        """
        Imprime un ticket en la impresora especificada
        """
        try:
            # Verificar que la impresora existe
            printers = [printer[2] for printer in win32print.EnumPrinters(2)]
            
            if printer_name not in printers:
                return {
                    'success': False,
                    'message': f'Impresora "{printer_name}" no encontrada',
                    'available_printers': printers
                }
            
            # Crear el contenido del ticket
            ticket_text = self.generate_ticket_text(ticket_data)
            
            # Imprimir usando win32print
            hPrinter = win32print.OpenPrinter(printer_name)
            try:
                hJob = win32print.StartDocPrinter(hPrinter, 1, ("Ticket Garage Peru", None, "RAW"))
                try:
                    win32print.StartPagePrinter(hPrinter)
                    win32print.WritePrinter(hPrinter, ticket_text.encode('utf-8'))
                    win32print.EndPagePrinter(hPrinter)
                finally:
                    win32print.EndDocPrinter(hPrinter)
            finally:
                win32print.ClosePrinter(hPrinter)
            
            return {
                'success': True,
                'message': 'Ticket impreso correctamente',
                'printer': printer_name,
                'method': 'LocalService'
            }
            
        except Exception as e:
            return {
                'success': False,
                'message': f'Error al imprimir: {str(e)}',
                'printer': printer_name
            }
    
    def generate_ticket_text(self, data):
        """
        Genera el texto del ticket en formato ESC/POS
        """
        ESC = chr(27)
        
        lines = []
        
        # Encabezado centrado
        lines.append(f"{ESC}@")  # Inicializar impresora
        lines.append(f"{ESC}a1")  # Centrar
        lines.append(f"{ESC}!0x30")  # Doble tamaño
        lines.append("GARAGE PERU\n")
        lines.append(f"{ESC}!0x00")  # Tamaño normal
        lines.append("Ticket de Ingreso\n")
        lines.append("\n")
        
        # Alinear a la izquierda
        lines.append(f"{ESC}a0")
        
        # Contenido del ticket
        if data.get('numero'):
            lines.append(f"Ticket: {data['numero']}\n")
        
        if data.get('fecha'):
            lines.append(f"Fecha: {data['fecha']}\n")
        else:
            lines.append(f"Fecha: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
        
        if data.get('placa'):
            lines.append(f"Placa: {data['placa']}\n")
        
        if data.get('vehiculo'):
            lines.append(f"Vehiculo: {data['vehiculo']}\n")
        
        if data.get('cliente'):
            lines.append(f"\nCliente: {data['cliente']}\n")
        
        if data.get('observaciones'):
            lines.append(f"\nObservaciones:\n{data['observaciones']}\n")
        
        # Pie del ticket
        lines.append("\n")
        lines.append("--------------------------------\n")
        lines.append(f"{ESC}a1")  # Centrar
        lines.append("Gracias por su visita\n")
        lines.append("\n\n\n")
        
        # Cortar papel (si la impresora lo soporta)
        lines.append(f"{ESC}i")  # Corte parcial
        
        return ''.join(lines)
    
    def log_message(self, format, *args):
        """Sobrescribir para personalizar los logs"""
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        print(f"[{timestamp}] {format % args}")


def main():
    """Función principal"""
    print("=" * 60)
    print("  SERVICIO LOCAL DE IMPRESIÓN - GARAGE PERU")
    print("=" * 60)
    print(f"Impresora configurada: {PRINTER_NAME}")
    print(f"Puerto: {PORT}")
    print(f"Iniciando servidor en http://localhost:{PORT}")
    print("\nPresiona Ctrl+C para detener el servicio")
    print("=" * 60)
    print()
    
    try:
        # Listar impresoras disponibles
        printers = [printer[2] for printer in win32print.EnumPrinters(2)]
        print(f"Impresoras disponibles ({len(printers)}):")
        for printer in printers:
            marker = " ← CONFIGURADA" if printer == PRINTER_NAME else ""
            print(f"  • {printer}{marker}")
        print()
        
        if PRINTER_NAME not in printers:
            print(f"⚠️  ADVERTENCIA: La impresora '{PRINTER_NAME}' no fue encontrada")
            print()
        
        # Crear y arrancar servidor
        server = HTTPServer(('localhost', PORT), PrintHandler)
        print("✅ Servidor iniciado correctamente")
        print(f"🌐 Escuchando en http://localhost:{PORT}")
        print()
        print("Endpoints disponibles:")
        print(f"  • GET  http://localhost:{PORT}/status - Ver estado")
        print(f"  • POST http://localhost:{PORT}/print  - Imprimir ticket")
        print()
        
        server.serve_forever()
        
    except KeyboardInterrupt:
        print("\n\n👋 Deteniendo servidor...")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)


if __name__ == '__main__':
    main()

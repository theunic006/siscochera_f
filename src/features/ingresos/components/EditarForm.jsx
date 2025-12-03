import React, { useEffect, useCallback } from "react";
import { Modal, Form, Input, Button, Space, Select, message } from "antd";
// ✅ ZUSTAND: Migrado desde Context API
import { useAuth } from '../../../stores/authStore';
import "./EditarForm.css";
import { PrinterOutlined } from "@ant-design/icons";
import { ingresoService } from "../services/ingresoService";
import { usePrint } from '@features/preview';

const EditarForm = ({
  visible,
  onCancel,
  onFinish,
  loading,
  ingresoEdit,
  tiposVehiculo,
}) => {
  const { user, token } = useAuth();
  const [form] = Form.useForm();
  const { print, isPrinting } = usePrint();


  useEffect(() => {
    if (visible && ingresoEdit) {
      form.setFieldsValue({
        placa: ingresoEdit.vehiculo?.placa || "",
        fecha_ingreso: ingresoEdit.fecha_ingreso || "",
        hora_ingreso: ingresoEdit.hora_ingreso || "",
        usuario: ingresoEdit.user?.name || "",
        tipo_vehiculo: ingresoEdit.vehiculo?.tipo_vehiculo_id || undefined,
        frecuencia: ingresoEdit.vehiculo?.frecuencia || "",
      });
    } else if (!visible) {
      form.resetFields();
    }
  }, [visible, ingresoEdit, form]);


  // ✅ OPTIMIZACIÓN: useCallback - Click en observación
  const handleObsClick = useCallback((descripcion) => {
    form.setFieldsValue({ observaciones: descripcion });
  }, [form]);

  // ✅ NUEVO: Imprimir ticket con servicio local usando datos del formulario
  const handlePrintTicket = useCallback(async () => {
    if (!ingresoEdit?.id) {
      message.error("No se encontró el ingreso para imprimir");
      return;
    }

    try {
      // Obtener valores actuales del formulario
      const formValues = form.getFieldsValue();
      
      // Buscar el tipo de vehículo seleccionado para obtener su nombre y precio
      const tipoVehiculoSeleccionado = tiposVehiculo?.find(
        tv => tv.id === formValues.tipo_vehiculo
      );

      // Preparar los datos del ticket con los valores del formulario
      const ticketData = {
        empresa: user?.empresa?.data?.nombre || "COCHERA",
        direccion: user?.empresa?.data?.direccion || "",
        telefono: user?.empresa?.data?.telefono || "",
        ruc: user?.empresa?.data?.ruc || "",
        placa: (formValues.placa || ingresoEdit.vehiculo?.placa || "").toUpperCase(),
        tipoVehiculo: tipoVehiculoSeleccionado?.nombre || "N/A",
        precio: tipoVehiculoSeleccionado?.valor || "0.00",
        fechaIngreso: formValues.fecha_ingreso || ingresoEdit.fecha_ingreso || "",
        horaIngreso: formValues.hora_ingreso || ingresoEdit.hora_ingreso || "",
        usuario: user?.name || ingresoEdit.user?.name || "",
        observaciones: formValues.observaciones || "",
        tipoObservacion: formValues.tipo_observacion || "Ninguno",
        frecuencia: formValues.frecuencia || ingresoEdit.vehiculo?.frecuencia || ""
      };

      console.log("Datos del ticket a imprimir:", ticketData);

      // Llamar al servicio de impresión local
      const result = await print(ticketData);
      
      if (result.success) {
        message.success("Ticket impreso correctamente");
      } else {
        message.error(result.message || "Error al imprimir el ticket");
      }
    } catch (error) {
      console.error("Error al imprimir:", error);
      message.error(`Error al imprimir: ${error.message}`);
    }
  }, [ingresoEdit, form, tiposVehiculo, user, print]);

  // ✅ OPTIMIZACIÓN: useCallback - Finalización del formulario
  const handleFinish = useCallback(async (values) => {
    if (!ingresoEdit?.id) {
      message.error("No se encontró el ingreso a editar");
      return;
    }
    const payload = {
      fecha_ingreso: values.fecha_ingreso,
      hora_ingreso: values.hora_ingreso,
      vehiculo: {
        placa: (values.placa || '').toUpperCase(),
        tipo_vehiculo_id: values.tipo_vehiculo,
      },
      observacion: {
        id_vehiculo: ingresoEdit.vehiculo?.id,
        tipo: values.tipo_observacion,
        descripcion: values.observaciones,
      },
    };
    try {
      const response = await ingresoService.updateIngreso(
        ingresoEdit.id,
        payload
      );
      if (response.success) {
        message.success("Ingreso actualizado correctamente");
        if (onFinish) onFinish(payload);
      } else {
        message.error(response.message || "Error al actualizar el ingreso");
      }
    } catch (error) {
      message.error("Error al actualizar el ingreso");
    }
  }, [ingresoEdit, onFinish]);

  return (
    <Modal
      title="Modificar Ingreso"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: 16,
            gap: 16,
          }}
        >
          <Button
            color="danger"
            variant="solid"
            onClick={handlePrintTicket}
            icon={<PrinterOutlined />}
            type="primary"
            loading={isPrinting}
            disabled={isPrinting}
          >
            {isPrinting ? 'Imprimiendo...' : 'Imprimir Ticket'}
          </Button>
          
          {/* Mostrar nombre de impresora de la empresa */}
          {user?.empresa?.data?.imp_input && (
            <span style={{ color: "#722ed1", fontWeight: 500, fontSize: 16 }}>
              Impresora: {user.empresa.data.imp_input}
            </span>
          )}
          {ingresoEdit?.user?.name && (
            <span style={{ color: "#fff", fontWeight: 500, fontSize: 16 }}>
              <span style={{ opacity: 0.7, marginRight: 4 }}>Usuario:</span>{" "}
              {ingresoEdit.user.name}
            </span>
          )}
        </div>

        {/* Ticket se imprime directamente con API Parzibyte */}
        <div className="form-row-group">
          <label className="form-label">Placa:</label>
          <Form.Item
            name="placa"
            rules={[{ required: true, message: "Ingrese la placa" }]}
            className="form-item-inline"
          >
            <Input maxLength={15} style={{ textTransform: "uppercase" }} />
          </Form.Item>
        </div>
        <div className="form-row-group">
          <label className="form-label">Fecha:</label>
          <Form.Item
            name="fecha_ingreso"
            rules={[{ required: true, message: "Ingrese la fecha" }]}
            className="form-item-inline"
          >
            <Input type="date" />
          </Form.Item>
        </div>
        <div className="form-row-group">
          <label className="form-label">Hora Ingreso:</label>
          <Form.Item
            name="hora_ingreso"
            rules={[{ required: true, message: "Ingrese la hora" }]}
            className="form-item-inline"
          >
            <Input type="time" />
          </Form.Item>
        </div>
        <div className="form-row-group">
          <label className="form-label">Tipo Vehículo:</label>
          <Form.Item
            name="tipo_vehiculo"
            rules={[{ required: true, message: "Seleccione tipo de vehículo" }]}
            className="form-item-inline"
          >
            <Select
              showSearch
              optionFilterProp="children"
              placeholder="Seleccione tipo de vehículo"
              disabled={loading}
              filterOption={(input, option) =>
                (option?.children ?? "")
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            >
              {Array.isArray(tiposVehiculo) &&
                tiposVehiculo.map((tv) => (
                  <Select.Option key={tv.id} value={tv.id}>
                    {tv.nombre} - S/ {tv.valor}
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>
        </div>
        <div className="form-row-group">
          <label className="form-label">Frecuencia:</label>
          <Form.Item name="frecuencia" className="form-item-inline">
            <Input
              maxLength={15}
              style={{ textTransform: "uppercase" }}
              disabled
            />
          </Form.Item>
        </div>

        <div className="form-row-group">
          <label className="form-label">Tipo Observación:</label>
          <Form.Item name="tipo_observacion" className="form-item-inline" initialValue="Ninguno">
            <Select>
              <Select.Option value="Ninguno">
                <span className="obs-opcion-ninguno">Ninguno</span>
              </Select.Option>
              <Select.Option value="Leve">
                <span className="obs-opcion-leve">Leve</span>
              </Select.Option>
              <Select.Option value="Grave">
                <span className="obs-opcion-grave">Grave</span>
              </Select.Option>
              <Select.Option value="Advertencia">
                <span className="obs-opcion-advertencia">Advertencia</span>
              </Select.Option>
              <Select.Option value="Información">
                <span className="obs-opcion-info">Información</span>
              </Select.Option>
              <Select.Option value="Otro">
                <span className="obs-opcion-otro">Otro</span>
              </Select.Option>
            </Select>
          </Form.Item>
        </div>
        <div className="form-row-group">
          <label className="form-label">Observaciones:</label>
          <Form.Item name="observaciones" className="form-item-inline">
            <Input.TextArea
              rows={3}
              maxLength={255}
              placeholder="Ingrese observaciones (opcional)"
            />
          </Form.Item>
        </div>

        {/* Mostrar las dos últimas observaciones del vehículo si existen */}
          {Array.isArray(ingresoEdit?.vehiculo?.observaciones) && ingresoEdit.vehiculo.observaciones.length > 0 && (
            <div className="observaciones-panel">
              <div className="observaciones-titulo">Últimas observaciones del vehículo:</div>
              {ingresoEdit.vehiculo.observaciones.slice(-2).map((obs, idx) => (
                <div
                  key={obs.id || idx}
                  className="observacion-item"
                  title="Click para copiar la descripción al campo de observaciones"
                  onClick={() => handleObsClick(obs.descripcion)}
                >
                  <div className="observacion-tipo-desc">
                    <span className="observacion-tipo">{obs.tipo}:</span>
                    {obs.descripcion}
                  </div>
                  <div className="observacion-meta">
                    {obs.created_at ? new Date(obs.created_at).toLocaleString('es-PE') : 'Sin fecha'}
                    {obs.usuario?.name ? ` | Por: ${obs.usuario.name}` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}

        <Form.Item style={{ textAlign: "right" }}>
          <Space>
            <Button onClick={onCancel} disabled={loading}>
              Atrás
            </Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              Actualizar
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditarForm;

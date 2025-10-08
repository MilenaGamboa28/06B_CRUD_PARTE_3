import { useState, useEffect } from "react";
import { Container, Row, Col, Button, Alert, Spinner } from "react-bootstrap";

import TablaProductos from "./TablaProductos";
import FormularioProducto from "./FormularioProducto";

import {
  listarProductos,
  eliminarProducto,
  crearProducto,
  obtenerProducto,
  modificarProducto,
} from "../../services/productoService";

export default function GestionProductos() {
  // --- Estados principales ---
  const [productos, setProductos] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formulario, setFormulario] = useState({
    id: null,
    nombre: "",
    precio: "",
    disponible: true,
    descripcion: "",
  });

  // --- Cargar lista de productos ---
  async function listar() {
    try {
      setCargando(true);
      const data = await listarProductos();
      setProductos(data);
    } catch (e) {
      setMensaje({ tipo: "danger", texto: e?.message });
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    listar();
  }, []);

  // --- Eliminar producto con confirmación ---
  async function onEliminar(producto) {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas eliminar el producto "${producto.nombre}"?`
    );
    if (!confirmar) return;

    setCargando(true);
    try {
      await eliminarProducto(producto.id);
      setMensaje({
        tipo: "success",
        texto: `✅ Producto "${producto.nombre}" eliminado con éxito.`,
      });
      await listar();
    } catch (e) {
      setMensaje({ tipo: "danger", texto: e.message });
    } finally {
      setCargando(false);
    }
  }

  // --- Crear nuevo producto ---
  function onNuevo() {
    limpiar();
    setMostrarFormulario(true);
  }

  // --- Guardar o modificar producto con confirmación ---
  async function onGuardar() {
    const accion = formulario.id ? "modificar" : "crear";

    if (
      formulario.id &&
      !window.confirm(
        `¿Estás seguro de que deseas modificar el producto "${formulario.nombre}"?`
      )
    ) {
      return;
    }

    setCargando(true);
    try {
      if (formulario.id) {
        await modificarProducto(formulario.id, formulario);
        setMensaje({
          tipo: "success",
          texto: `✏️ Producto "${formulario.nombre}" modificado correctamente.`,
        });
      } else {
        await crearProducto(formulario);
        setMensaje({
          tipo: "success",
          texto: `🆕 Producto "${formulario.nombre}" creado correctamente.`,
        });
      }

      setMostrarFormulario(false);
      await listar();
    } catch (e) {
      setMensaje({ tipo: "danger", texto: e?.message || String(e) });
    } finally {
      setCargando(false);
    }
  }

  // --- Editar producto existente ---
  async function onModificar(producto) {
    const confirmar = window.confirm(
      `¿Deseas modificar el producto "${producto.nombre}"?`
    );
    if (!confirmar) return;

    const data = await obtenerProducto(producto.id);
    setFormulario(data);
    setMostrarFormulario(true);
  }

  // --- Limpiar formulario ---
  function limpiar() {
    setFormulario({
      id: null,
      nombre: "",
      precio: "",
      disponible: true,
      descripcion: "",
    });
    setMensaje(null);
  }

  // --- Cancelar acción ---
  function onCancelar() {
    setMostrarFormulario(false);
  }

  // --- Renderizado ---
  return (
    <Container className="py-4">
      {/* Mensajes de alerta */}
      {mensaje && (
        <Row className="mb-3">
          <Col>
            <Alert
              variant={mensaje.tipo}
              onClose={() => setMensaje(null)}
              dismissible
              className="text-center shadow-sm fw-semibold"
            >
              {mensaje.texto}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Spinner de carga */}
      {cargando && (
        <div className="d-flex justify-content-center my-4">
          <Spinner animation="border" variant="primary" />
        </div>
      )}

      {/* Vista principal */}
      {!mostrarFormulario && !cargando && (
        <>
          <Row className="align-items-center mb-3">
            <Col md={10}>
              <h4 className="fw-bold text-primary">📦 Listado de Productos</h4>
            </Col>
            <Col md={2} className="text-end">
              <Button variant="success" onClick={onNuevo}>
                + Nuevo
              </Button>
            </Col>
          </Row>

          <TablaProductos
            productos={productos}
            onEliminar={onEliminar}
            onModificar={onModificar}
          />
        </>
      )}

      {/* Formulario de producto */}
      {mostrarFormulario && (
        <FormularioProducto
          cargando={cargando}
          formulario={formulario}
          setFormulario={setFormulario}
          onGuardar={onGuardar}
          onCancelar={onCancelar}
        />
      )}
    </Container>
  );
}

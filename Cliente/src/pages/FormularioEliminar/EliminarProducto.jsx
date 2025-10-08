/**
 * Componente: EliminarProducto
 * ------------------------------------------------------------
 * Permite eliminar un producto mediante su ID.
 * - Usa el servicio eliminarProducto()
 * - Incluye validación, confirmación y alertas informativas
 * - Mantiene coherencia visual con los demás componentes del CRUD
 */

import { useState } from "react";
import { Container, Row, Col, Form, Button, Alert, Card } from "react-bootstrap";
import { eliminarProducto } from "./ProductoServicio";
import { BsTrash } from "react-icons/bs";

export default function EliminarProducto() {
  // ---------------------------------------------------------------------------
  // ESTADOS
  // ---------------------------------------------------------------------------
  const [productoId, setProductoId] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  // ---------------------------------------------------------------------------
  // FUNCIÓN PRINCIPAL: ELIMINAR PRODUCTO
  // ---------------------------------------------------------------------------
  async function eliminar() {
    if (!productoId.trim()) {
      setMensaje({ tipo: "warning", texto: "⚠️ Por favor ingresa un ID válido." });
      return;
    }

    const confirmar = window.confirm("¿Seguro que deseas eliminar este producto?");
    if (!confirmar) return;

    setEliminando(true);
    setMensaje(null);

    try {
      await eliminarProducto(productoId);
      setMensaje({ tipo: "success", texto: "✅ Producto eliminado con éxito." });
      setProductoId("");
    } catch (e) {
      setMensaje({
        tipo: "danger",
        texto: e?.message || "❌ Error al eliminar el producto.",
      });
    } finally {
      setEliminando(false);
    }
  }

  // ---------------------------------------------------------------------------
  // RENDER PRINCIPAL
  // ---------------------------------------------------------------------------
  return (
    <Container fluid className="py-4">
      {/* ENCABEZADO */}
      <Row className="mb-4">
        <Col>
          <h3 className="d-flex align-items-center gap-2 mb-1 text-danger">
            <BsTrash /> Eliminar producto
          </h3>
          <small className="text-muted">
            Ingrese el ID del producto que desea eliminar.
          </small>
        </Col>
      </Row>

      {/* CARD PRINCIPAL */}
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Row className="g-2 align-items-center">
            <Col md={11}>
              <Form.Control
                type="text"
                placeholder="🆔 Id del producto"
                value={productoId}
                onChange={(e) => setProductoId(e.target.value)}
              />
            </Col>
            <Col md={1}>
              <Button
                variant="danger"
                onClick={eliminar}
                disabled={!productoId || eliminando}
                className="w-100 d-flex align-items-center justify-content-center gap-1"
              >
                <BsTrash />
                {eliminando ? "Eliminando..." : "Eliminar"}
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* ALERTAS */}
      {mensaje && (
        <Row>
          <Col>
            <Alert
              variant={mensaje.tipo}
              onClose={() => setMensaje(null)}
              dismissible
              className="py-2"
            >
              {mensaje.texto}
            </Alert>
          </Col>
        </Row>
      )}
    </Container>
  );
}

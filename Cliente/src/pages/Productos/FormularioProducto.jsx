

import { useEffect, useState } from "react";
import { Container, Row, Col, Form, Button, Alert } from "react-bootstrap";
import { listarCategorias } from "../../services/productoService";

export default function FormularioProducto({ formulario, setFormulario, cargando, onGuardar, onCancelar }) {

  const [categorias, setCategorias] = useState([]);

  async function cargarCategoria() {
    const data = await listarCategorias();
    setCategorias(data);
  }

  useEffect(() => {
    cargarCategoria();

  }, []);

  return (
    <Container className="py-4">

      <Row className="mb-3">
        <Col>
          <h3 className="mb-0"> {formulario.id ? "Modificar" : "Agregar"} productos</h3>
          <small className="text-muted">Página para {formulario.id ? "modificar" : "crear"} productos</small>
        </Col>
      </Row>

      <Row>
        <Col md={12}>



          <Form className="border rounded p-3 bg-body">

            <Row className="mb-3">
              <Form.Group as={Col} md={6} controlId="nombre">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                  type="text"
                  value={formulario.nombre}
                  placeholder="Ej: Teclado"

                  onChange={(e) =>
                    setFormulario({ ...formulario, nombre: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Group as={Col} md={6} controlId="precio">
                <Form.Label>Precio</Form.Label>
                <Form.Control
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  value={formulario.precio}
                  placeholder="0"

                  onChange={(e) =>
                    setFormulario({ ...formulario, precio: e.target.value })
                  }
                />
              </Form.Group>
            </Row>


            <Row className="mb-3">
              <Form.Group as={Col} md={6} controlId="disponible">
                <Form.Check
                  type="switch"
                  label="Disponible"
                  checked={formulario.disponible}
                  // Actualiza sólo "disponible" (boolean)
                  onChange={(e) =>
                    setFormulario({ ...formulario, disponible: e.target.checked })
                  }
                />
              </Form.Group>

              <Form.Group as={Col} md={6} controlId="descripcion">
                <Form.Label>Descripción</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={1}
                  value={formulario.descripcion}
                  placeholder="Opcional"

                  onChange={(e) =>
                    setFormulario({ ...formulario, descripcion: e.target.value })
                  }
                />
              </Form.Group>
            </Row>



            <Row>

              <Form.Group as={Col} md={12} controlId="categoria">
                <Form.Label>Categoria</Form.Label>
                <Form.Select>

                  <option value={0}>Seleccionar categoria</option>
                  {categorias.map((categoria, index) => (
                    <option key={index} value={categoria.id}>{categoria.nombre}</option>
                  ))}
                </Form.Select>

              </Form.Group>


            </Row>


            <div className="d-flex gap-2">
              <Button onClick={onGuardar} disabled={cargando}>
                {cargando ? "Guardando..." : "Guardar"}
              </Button>


              <Button
                variant="secondary"
                type="button"
                onClick={onCancelar}
                disabled={cargando}
              >
                Cancelar
              </Button>
            </div>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}

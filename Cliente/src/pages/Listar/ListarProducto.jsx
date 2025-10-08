import { Container, Row, Col, Button, Alert, Table, Spinner } from "react-bootstrap";
import { listarProductos } from "./ProductoServicio";
import { useEffect, useState } from "react";
import { BsStar, BsStarFill, BsPencilSquare, BsTrash, BsListUl } from "react-icons/bs";

export default function ListarProducto() {

  const [productos, setProductos] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  // 🔹 Función para listar productos
  async function listar() {
    try {
      setCargando(true);
      const data = await listarProductos();

      // Si el producto no tiene la propiedad "destacado", se agrega en false
      const dataConDestacado = data.map(p => ({
        ...p,
        destacado: p.destacado ?? false
      }));

      setProductos(dataConDestacado);
      setCargando(false);
    } catch (e) {
      setMensaje({ tipo: "danger", texto: e?.message });
      setCargando(false);
    }
  }

  useEffect(() => {
    listar();
  }, []);

  // 🔹 Alternar el estado destacado
  function toggleDestacado(index) {
    setProductos(prev =>
      prev.map((p, i) =>
        i === index ? { ...p, destacado: !p.destacado } : p
      )
    );
  }

  return (
    <Container className="py-4">
      {/* 🔹 Encabezado atractivo */}
      <div
        className="d-flex align-items-center justify-content-between p-3 mb-4 rounded shadow-sm"
        style={{
          background: "linear-gradient(90deg, #0d6efd, #0a58ca)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-2">
          <BsListUl size={28} />
          <h4 className="m-0 fw-bold">Listado de Productos</h4>
        </div>
        <Button variant="light" size="sm" className="fw-semibold">
          🔄 Actualizar
        </Button>
      </div>

      {/* Bloque de alertas */}
      {mensaje && (
        <Row>
          <Col md={12}>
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

      {/* Spinner de carga */}
      {cargando && (
        <div className="text-center my-4">
          <Spinner animation="border" variant="primary" />
        </div>
      )}

      {/* Tabla de productos */}
      {!cargando &&
        <Table striped bordered hover responsive className="shadow-sm">
          <thead className="table-primary">
            <tr>
              <th>No</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Disponible</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>
                  {producto.nombre}{" "}
                  {producto.destacado && <BsStarFill color="gold" />}
                </td>
                <td>${producto.precio}</td>
                <td>{producto.disponible ? "Sí" : "No"}</td>
                <td>
                  <Button size="sm" variant="primary" className="me-2">
                    <BsPencilSquare /> Modificar
                  </Button>
                  <Button size="sm" variant="danger" className="me-2">
                    <BsTrash /> Eliminar
                  </Button>
                  <Button
                    size="sm"
                    variant={producto.destacado ? "secondary" : "warning"}
                    onClick={() => toggleDestacado(index)}
                  >
                    {producto.destacado ? <BsStarFill /> : <BsStar />}{" "}
                    {producto.destacado ? "Quitar" : "Destacar"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      }
    </Container>
  );
}


import { Container, Row, Col, Form, Button, Alert, Table, Spinner } from "react-bootstrap";
import { listarProductos } from "../../services/productoService";
import { useEffect, useState } from "react";

export default function TablaProductos({ productos, onEliminar, onModificar }) {

  return (
    <>




      <Table>
        <thead>
          <tr>
            <th>No</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Disponinble</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto, index) => (
            <tr key={index}>
              <td>{index + 1} </td>
              <td>{producto.nombre}</td>
              <td>{producto.precio}</td>
              <td>{producto.disponible ? "Sí" : "No"}</td>
              <td>
                <Button size="sm" onClick={() => onModificar(producto)}>Modificar</Button>


                <Button size="sm" variant="danger"
                  onClick={() => onEliminar(producto)}
                >Eliminar</Button>
              </td>
            </tr>
          ))}

        </tbody>

      </Table>

    </>
  );
}

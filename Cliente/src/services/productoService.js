import axios from "axios";

export const API_BASE = "http://localhost:8001";

const cliente = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

export async function listarProductos() {
  const { data } = await cliente.get("/productos");
  return data;
}

export async function eliminarProducto(productoId) {
  const { data } = await cliente.delete("/productos/" + productoId);
  return data;
}

export async function crearProducto(datos) {
  const { data } = await cliente.post("/productos", datos);
  return data;
}

export async function obtenerProducto(productoId) {
  const { data } = await cliente.get("/productos/" + productoId);
  return data;
}

export async function modificarProducto(productoId, datos) {
  const { data } = await cliente.put("/productos/" + productoId, datos);
  return data;
}



export async function listarCategorias() {
  const { data } = await cliente.get("/productos");
  return data;
}

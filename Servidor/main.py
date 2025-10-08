# main.py
# ===============================================================
# API REST para la gestión de productos con FastAPI y MySQL.
#
# OPERACIONES DISPONIBLES:
#   - Listar productos      (GET    /productos)
#   - Obtener por ID        (GET    /productos/{id})
#   - Crear producto        (POST   /productos)
#   - Actualizar producto   (PUT    /productos/{id})
#   - Eliminar producto     (DELETE /productos/{id})
#
# ---------------------------------------------------------------
# INSTALACIÓN DE DEPENDENCIAS:
#   1. Instalar Python 3.9+ y MySQL.
#   2. Instalar librerías necesarias:
#        pip install fastapi uvicorn mysql-connector-python
#
# ---------------------------------------------------------------
# CREACIÓN DE TABLA EN MYSQL:
#   Usar la base de datos "clases" o crearla con:
#        CREATE DATABASE clases;
#        USE clases;
#        CREATE TABLE productos (
#            id INT AUTO_INCREMENT PRIMARY KEY,
#            nombre VARCHAR(100) NOT NULL,
#            precio DECIMAL(10,2) NOT NULL,
#            disponible TINYINT(1) DEFAULT 1,
#            descripcion TEXT
#        );
#
#   Insertar registros de prueba (opcional):
#        INSERT INTO productos (nombre, precio, disponible, descripcion)
#        VALUES ('Laptop', 2500.00, 1, 'Laptop de 15 pulgadas'),
#               ('Mouse', 50.00, 1, 'Mouse inalámbrico');
#
# ---------------------------------------------------------------
# EJECUCIÓN DEL SERVIDOR:
#   Iniciar el servidor con:
#        uvicorn main:app --reload --port 8001
#
#   Documentación automática disponible en:
#        http://127.0.0.1:8001/docs   (Swagger UI)
#        http://127.0.0.1:8001/redoc  (ReDoc)
#
# ---------------------------------------------------------------
# NOTA:
#   Esta documentación fue desarrollada con el apoyo de IA.
# ===============================================================

import mysql.connector                       # Librería para conexión con MySQL
from fastapi import FastAPI, HTTPException   # Framework FastAPI y manejo de excepciones HTTP
from pydantic import BaseModel               # Clase para definición y validación de modelos de datos
from typing import Optional, List            # Tipado: valores opcionales y listas
from fastapi.middleware.cors import CORSMiddleware   # Middleware para permitir CORS
import asyncio

# Se crea la aplicación principal de FastAPI
app = FastAPI(title="Gestión de productos")

# Configuración de CORS (Cross-Origin Resource Sharing)
# Permite que el backend acepte solicitudes desde diferentes dominios o puertos
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # En entorno de desarrollo se acepta cualquier origen; en producción se recomienda restringir
    allow_credentials=True, # Habilita el uso de cookies o autenticación
    allow_methods=["*"],    # Métodos HTTP permitidos
    allow_headers=["*"],    # Encabezados permitidos
)

# ------------------------
# Definición del modelo de datos
# ------------------------
class Producto(BaseModel):
    id: Optional[int] = None   # Identificador único generado por la base de datos
    nombre: str                # Nombre del producto
    precio: float              # Precio del producto
    disponible: bool = True    # Estado de disponibilidad
    descripcion: Optional[str] = None  # Descripción opcional del producto

# ------------------------
# Función de conexión a MySQL
# ------------------------
def get_conn():
    # Retorna un objeto de conexión a la base de datos MySQL
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="12345678",
        database="clases"
    )

# ===============================================================
# ENDPOINTS
# ===============================================================

# Listar todos los productos
@app.get("/productos", response_model=List[Producto])
async def listar_productos():


    #await asyncio.sleep(2)

    conn = get_conn()                          # Se abre la conexión
    cursor = conn.cursor(dictionary=True)      # Se obtiene cursor en formato diccionario

    sql = "SELECT id, nombre, precio, disponible, descripcion FROM productos"
    cursor.execute(sql)                        # Ejecución de consulta SQL
    rows = cursor.fetchall()                   # Se recuperan todos los registros

    cursor.close()
    conn.close()

    productos: List[Producto] = []             # Lista para almacenar los productos
    for r in rows:
        # Se transforma cada fila en un objeto Producto
        producto = Producto(
            id=r["id"],
            nombre=r["nombre"],
            precio=float(r["precio"]),
            disponible=bool(r["disponible"]),
            descripcion=r["descripcion"],
        )
        productos.append(producto)

    return productos                           # Retorna la lista de productos


# Crear un nuevo producto
@app.post("/productos")
def crear_producto(p: Producto):
    conn = get_conn()
    try:
        cur = conn.cursor()
        # Sentencia SQL de inserción con parámetros
        sql = "INSERT INTO productos (nombre, precio, disponible, descripcion) VALUES (%s, %s, %s, %s)"
        cur.execute(sql, (p.nombre, p.precio, int(p.disponible), p.descripcion))

        conn.commit()   # Se confirman los cambios
        cur.close()
        conn.close()

        return {"mensaje": "Producto creado con éxito"}
    except mysql.connector.Error as e:
        conn.rollback()   # Se revierten cambios en caso de error
        conn.close()
        raise HTTPException(status_code=400, detail=f"Error al crear producto: {str(e)}")
    

# Eliminar un producto por ID
@app.delete("/productos/{producto_id}")
async def eliminar_producto(producto_id: int):

    await asyncio.sleep(2)


    conn = get_conn()
    cur = conn.cursor()

    sql = "DELETE FROM productos WHERE id = %s"  # Sentencia SQL de eliminación
    cur.execute(sql, (producto_id,))
    conn.commit()

    cantidad_eliminados = cur.rowcount  # Número de filas eliminadas
    cur.close()
    conn.close()

    if cantidad_eliminados == 0:  # Si no se elimina ningún registro, se retorna error
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    return {"mensaje": "Producto eliminado con éxito"}


# Obtener un producto por ID
@app.get("/productos/{producto_id}", response_model=Producto)
def obtener_producto(producto_id: int):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)

    sql = "SELECT id, nombre, precio, disponible, descripcion FROM productos WHERE id = %s"
    cur.execute(sql, (producto_id,))
    r = cur.fetchone()    # Se recupera un único registro

    cur.close()
    conn.close()

    if not r:  # Si no se encuentra el producto, se retorna error
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    # Se transforma la fila en un objeto Producto
    return Producto(
        id=r["id"],
        nombre=r["nombre"],
        precio=float(r["precio"]),
        disponible=bool(r["disponible"]),
        descripcion=r["descripcion"],
    )


# Actualizar producto por ID
@app.put("/productos/{producto_id}")
def actualizar_producto(producto_id: int, p: Producto):
    conn = get_conn()
    try:
        cur = conn.cursor()

        # Sentencia SQL de actualización
        sql = """
            UPDATE productos
               SET nombre = %s,
                   precio = %s,
                   disponible = %s,
                   descripcion = %s
             WHERE id = %s
        """
        cur.execute(sql, (p.nombre, p.precio, int(p.disponible), p.descripcion, producto_id))

        conn.commit()
        cantidad_modificados = cur.rowcount  # Número de filas actualizadas

        cur.close()
        conn.close()
        
        if cantidad_modificados == 0:  # Si no se actualiza ningún registro, se retorna error
            raise HTTPException(status_code=404, detail="Producto no encontrado")

        return {"mensaje": "Producto actualizado con éxito"}
    except mysql.connector.Error as e:
        conn.rollback()   # Se revierten cambios si ocurre error
        conn.close()
        raise HTTPException(status_code=400, detail=f"Error al actualizar producto: {str(e)}")

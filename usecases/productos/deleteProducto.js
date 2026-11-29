/**
 * Caso de uso: eliminar un producto.
 * Devuelve `true` si lo borró o `false` si no existía (el 404 lo decide el controlador).
 * Las alertas que el producto haya generado no se borran: son el registro de lo que pasó.
 */
async function deleteProducto(id, dao) {
  return dao.delete(id);
}

export default deleteProducto;

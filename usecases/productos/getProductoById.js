/**
 * Caso de uso: obtener un producto por su id.
 * Devuelve el producto o `null` si no existe (el 404 lo decide el controlador).
 */
async function getProductoById(id, dao) {
  return dao.getById(id);
}

export default getProductoById;

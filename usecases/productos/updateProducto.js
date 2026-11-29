import AppError from "../../errors/AppError.js";

/**
 * Caso de uso: actualizar un producto (actualización parcial: solo los campos enviados).
 * Regla: el código nuevo no puede ser el de OTRO producto (CODIGO_DUPLICADO, 409); repetir el propio es válido.
 * Devuelve el producto actualizado, o `null` si no existe (el 404 lo decide el controlador). Que exista es lo
 * primero que se mira: actualizar un producto inexistente es un 404 aunque el código pedido sea el de otro.
 */
async function updateProducto(id, cambios, dao) {
  const actual = await dao.getById(id);
  if (!actual) return null;

  if (cambios.codigo !== undefined) {
    const existente = await dao.getByCodigo(cambios.codigo);
    if (existente && existente.id !== actual.id) {
      throw new AppError("CODIGO_DUPLICADO", `Ya existe otro producto con el código ${cambios.codigo}`, 409);
    }
  }

  return dao.update(id, cambios);
}

export default updateProducto;

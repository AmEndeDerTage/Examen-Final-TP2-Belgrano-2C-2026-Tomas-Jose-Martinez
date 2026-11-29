import AppError from "../../errors/AppError.js";

/**
 * Caso de uso: dar de alta un producto.
 * Regla: el código es único (CODIGO_DUPLICADO, 409).
 * `data` ya viene validado y normalizado por el esquema. Devuelve el producto guardado.
 */
async function createProducto(data, dao) {
  const existente = await dao.getByCodigo(data.codigo);
  if (existente) {
    throw new AppError("CODIGO_DUPLICADO", `Ya existe un producto con el código ${data.codigo}`, 409);
  }

  return dao.save(data);
}

export default createProducto;

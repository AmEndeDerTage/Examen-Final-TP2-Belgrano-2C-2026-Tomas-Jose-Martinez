import AppError from "../../errors/AppError.js";
import { evaluarStock } from "./reglasProducto.js";

/**
 * Caso de uso: actualizar un producto (actualización parcial: solo los campos enviados).
 * Reglas:
 *  - el código nuevo no puede ser el de OTRO producto (CODIGO_DUPLICADO, 409); repetir el propio es válido
 *  - si el pedido cambia el stock y queda en el mínimo o por debajo, se registra una alerta
 * Devuelve el producto actualizado más el campo `alerta` (el mensaje, o null), o `null` si el producto no existe
 * (el 404 lo decide el controlador). Que exista es lo primero que se mira: actualizar un producto inexistente
 * es un 404 aunque el código pedido sea el de otro.
 */
async function updateProducto(id, cambios, dao, registrarAlerta, stockMinimo) {
  const actual = await dao.getById(id);
  if (!actual) return null;

  if (cambios.codigo !== undefined) {
    const existente = await dao.getByCodigo(cambios.codigo);
    if (existente && existente.id !== actual.id) {
      throw new AppError("CODIGO_DUPLICADO", `Ya existe otro producto con el código ${cambios.codigo}`, 409);
    }
  }

  const producto = await dao.update(id, cambios);

  // La alerta se evalúa solo si el pedido tocó el stock: renombrar un producto con poco stock no vuelve a avisar
  const alerta = cambios.stock !== undefined ? evaluarStock(producto, stockMinimo) : null;
  if (alerta) await registrarAlerta(alerta);

  return { ...producto, alerta: alerta ? alerta.mensaje : null };
}

export default updateProducto;

import AppError from "../../errors/AppError.js";
import { evaluarStock } from "./reglasProducto.js";

/**
 * Caso de uso: dar de alta un producto.
 * Reglas:
 *  - el código es único (CODIGO_DUPLICADO, 409)
 *  - si el producto nace con el stock en el mínimo o por debajo, se registra una alerta (se guarda y se avisa por mail)
 * `data` ya viene validado y normalizado por el esquema.
 * Devuelve el producto guardado más el campo `alerta`: el mensaje de la alerta generada, o null si no hubo.
 */
async function createProducto(data, dao, registrarAlerta, stockMinimo) {
  const existente = await dao.getByCodigo(data.codigo);
  if (existente) {
    throw new AppError("CODIGO_DUPLICADO", `Ya existe un producto con el código ${data.codigo}`, 409);
  }

  const producto = await dao.save(data);

  const alerta = evaluarStock(producto, stockMinimo);
  if (alerta) await registrarAlerta(alerta);

  return { ...producto, alerta: alerta ? alerta.mensaje : null };
}

export default createProducto;

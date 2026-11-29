import { z } from "zod";
import AppError from "../errors/AppError.js";

// Mensajes por defecto de Zod en castellano: un campo sin mensaje propio en su esquema igual responde en castellano
z.config(z.locales.es());

// Cómo se nombra, en el mensaje de error, cada parte del pedido que se puede validar
const PARTES = { body: "el cuerpo", query: "los parámetros de consulta", params: "la ruta" };

/**
 * Middleware genérico de validación: sirve para cualquier ruta y cualquier entidad.
 * Recibe un esquema de Zod y qué parte del pedido validar (body, query o params) y devuelve el middleware.
 * Corre ANTES del controlador: si los datos no cumplen el esquema, corta con un AppError 400 (lo responde el
 * errorHandler) cuyo mensaje dice todo lo que falló y cuyo detalle lo lista campo por campo; si cumplen, deja en
 * el pedido los datos ya parseados, es decir, normalizados, convertidos y sin los campos que el esquema no conoce.
 * @param {import("zod").ZodType} schema
 * @param {"body" | "query" | "params"} target
 */
function validate(schema, target = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "(root)",
        message: issue.message,
      }));
      const motivos = details.map(({ field, message }) => (field === "(root)" ? message : `${field}: ${message}`));
      return next(
        new AppError("VALIDATION_ERROR", `Datos inválidos en ${PARTES[target]}. ${motivos.join("; ")}`, 400, details)
      );
    }

    if (target === "query") {
      // En Express 5 `req.query` es un getter que se recalcula en cada acceso: asignarlo no persiste.
      // Se redefine como propiedad propia para que el controlador reciba los valores ya parseados.
      Object.defineProperty(req, "query", { value: result.data, writable: true, configurable: true });
    } else {
      req[target] = result.data;
    }
    next();
  };
}

export const validateQuery = (schema) => validate(schema, "query");
export const validateParams = (schema) => validate(schema, "params");
export default validate;

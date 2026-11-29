import AppError from "../errors/AppError.js";

// Errores del cliente que Express detecta antes de llegar a una ruta, por el status que trae el propio error
const ERRORES_DEL_CLIENTE = {
  400: { code: "BAD_REQUEST", message: "La petición no se pudo interpretar" },
  413: { code: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la petición supera el tamaño máximo permitido" },
  415: { code: "UNSUPPORTED_MEDIA_TYPE", message: "El formato o la codificación del cuerpo no están soportados" },
};

/**
 * Manejador centralizado de errores (middleware de 4 parámetros: Express lo reconoce por la firma).
 * Toda respuesta de error de la API sale de acá, con el status que corresponde y siempre con la misma forma.
 * En Express 5, un error lanzado dentro de un handler async llega acá solo, sin try/catch.
 */
function errorHandler(err, req, res, next) {
  const { status, code, message, details } = traducir(err);
  // Un 500 es un error nuestro: el detalle va a la consola del servidor, nunca a la respuesta
  if (status >= 500) console.error("Error no controlado:", err);
  res.status(status).json(cuerpoDeError(code, message, details));
}

/**
 * La forma de toda respuesta de error: { errorMsg, code, details? }.
 *  - errorMsg: el motivo de la falla, en una frase
 *  - code: identificador estable del error, para que el cliente decida sin leer el texto
 *  - details: solo en errores de validación, la lista de campos inválidos [{ field, message }]
 * Es el único lugar que define el formato: cambiarlo es cambiar esta función.
 */
function cuerpoDeError(code, message, details) {
  return { errorMsg: message, code, ...(details && { details }) };
}

// Traduce cualquier error al status, el código y el mensaje que se responden, de lo más específico a lo más general
function traducir(err) {
  // Lo lanzó nuestro código a propósito: trae su status, su código y su mensaje
  if (err instanceof AppError) {
    return { status: err.statusCode, code: err.code, message: err.message, details: err.details };
  }

  // JSON mal formado en el cuerpo: lo detecta express.json() antes de llegar a la validación. Es un 400, no un 500.
  if (err.type === "entity.parse.failed") {
    return { status: 400, code: "INVALID_JSON", message: "El cuerpo de la petición no es un JSON válido" };
  }

  // Otros errores que Express ya marca como del cliente (cuerpo demasiado grande, codificación no soportada,
  // URL mal codificada): se respeta ese status. Un 500 diría «falló el servidor» cuando lo que falló fue el pedido.
  const status = err.status ?? err.statusCode;
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return { status, ...(ERRORES_DEL_CLIENTE[status] ?? ERRORES_DEL_CLIENTE[400]) };
  }

  return { status: 500, code: "INTERNAL_ERROR", message: "Ocurrió un error inesperado en el servidor" };
}

export default errorHandler;

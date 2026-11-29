/**
 * Error de la aplicación.
 * Lo lanzan los casos de uso (y los middlewares) para cortar el flujo con un código propio y el status HTTP
 * que corresponde; el errorHandler lo traduce a la respuesta { errorMsg, code, details }.
 *  - code: identificador estable del error, en mayúsculas (p. ej. CODIGO_DUPLICADO)
 *  - message: el motivo, en una frase para quien consume la API
 *  - statusCode: 400 por defecto; 404 si no existe, 409 si choca con el estado actual
 *  - details: opcional, la lista de campos inválidos de una validación
 */
class AppError extends Error {
  constructor(code, message, statusCode = 400, details = undefined) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export default AppError;

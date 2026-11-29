/**
 * Reglas de negocio de Producto que comparten varios casos de uso.
 * Son funciones puras: reciben por parámetro todo lo que necesitan (también el umbral) y no leen la configuración
 * ni los datos guardados. Dada la misma entrada, dan siempre la misma respuesta.
 */

/**
 * ¿Corresponde una alerta por stock bajo?
 * Devuelve los datos de la alerta si el stock quedó en el mínimo o por debajo; si no, null.
 */
function evaluarStock(producto, stockMinimo) {
  if (producto.stock > stockMinimo) return null;

  return {
    tipo: "STOCK_BAJO",
    mensaje: `Stock bajo en ${producto.codigo} (${producto.nombre}): quedan ${producto.stock} y el mínimo es ${stockMinimo}`,
    productoId: producto.id,
  };
}

export { evaluarStock };

/**
 * Caso de uso: listar alertas, de la más reciente a la más antigua.
 * Filtro opcional por producto (ya validado por el esquema); sin filtro, todas.
 */
async function getAlertas(filtros = {}, dao) {
  const alertas = await dao.getAll({ productoId: filtros.productoId });
  // El id es autoincremental: el más alto es el de la alerta más nueva
  return alertas.sort((a, b) => b.id - a.id);
}

export default getAlertas;

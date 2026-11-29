/**
 * Caso de uso: listar productos.
 * Filtro opcional por categoría (ya validado por el esquema); sin filtro, todos. El filtro lo resuelve el DAO.
 */
async function getProductos(filtros = {}, dao) {
  return dao.getAll({ categoria: filtros.categoria });
}

export default getProductos;

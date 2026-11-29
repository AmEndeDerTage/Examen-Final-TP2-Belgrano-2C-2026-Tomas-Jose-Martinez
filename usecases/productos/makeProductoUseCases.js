import getProductos from "./getProductos.js";
import getProductoById from "./getProductoById.js";
import createProducto from "./createProducto.js";
import updateProducto from "./updateProducto.js";
import deleteProducto from "./deleteProducto.js";

/**
 * Factory de casos de uso de Productos.
 * Recibe sus dependencias por nombre en un objeto (por ahora, el DAO de la entidad) y devuelve los casos de uso
 * con ellas ya inyectadas: el controlador los llama solo con los datos del pedido, sin conocer ningún DAO.
 */
function makeProductoUseCases({ productosDao }) {
  return {
    getProductos: (filtros) => getProductos(filtros, productosDao),
    getProductoById: (id) => getProductoById(id, productosDao),
    createProducto: (data) => createProducto(data, productosDao),
    updateProducto: (id, cambios) => updateProducto(id, cambios, productosDao),
    deleteProducto: (id) => deleteProducto(id, productosDao),
  };
}

export default makeProductoUseCases;

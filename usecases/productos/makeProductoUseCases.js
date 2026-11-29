import getProductos from "./getProductos.js";
import getProductoById from "./getProductoById.js";
import createProducto from "./createProducto.js";
import updateProducto from "./updateProducto.js";
import deleteProducto from "./deleteProducto.js";

/**
 * Factory de casos de uso de Productos.
 * Recibe sus dependencias por nombre en un objeto:
 *  - productosDao: el DAO de la entidad
 *  - registrarAlerta: el caso de uso que guarda una alerta y avisa por mail (lo arma la factory de Alertas)
 *  - stockMinimo: el umbral de la alerta de stock
 * y devuelve los casos de uso con ellas ya inyectadas: el controlador los llama solo con los datos del pedido,
 * sin conocer ningún DAO ni ningún servicio.
 */
function makeProductoUseCases({ productosDao, registrarAlerta, stockMinimo }) {
  return {
    getProductos: (filtros) => getProductos(filtros, productosDao),
    getProductoById: (id) => getProductoById(id, productosDao),
    createProducto: (data) => createProducto(data, productosDao, registrarAlerta, stockMinimo),
    updateProducto: (id, cambios) => updateProducto(id, cambios, productosDao, registrarAlerta, stockMinimo),
    deleteProducto: (id) => deleteProducto(id, productosDao),
  };
}

export default makeProductoUseCases;

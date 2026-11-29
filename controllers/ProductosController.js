import AppError from "../errors/AppError.js";

/**
 * Controlador de Productos.
 * Traduce HTTP ↔ aplicación: saca los datos del pedido (ya validados por el middleware), llama al caso de uso
 * y arma la respuesta con su status. No contiene reglas de negocio ni conoce ningún DAO: recibe los casos de uso
 * ya armados desde el container.
 * Los métodos son funciones flecha para no perder `this` al pasarlos como handlers de Express.
 */
class ProductosController {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  // GET /productos?categoria= → 200 con la lista
  list = async (req, res) => {
    res.json(await this.#useCases.getProductos(req.query));
  };

  // GET /productos/:id → 200, o 404 si no existe
  get = async (req, res) => {
    const producto = await this.#useCases.getProductoById(req.params.id);
    if (!producto) throw new AppError("PRODUCTO_NO_ENCONTRADO", `No existe un producto con id ${req.params.id}`, 404);
    res.json(producto);
  };

  // POST /productos → 201 con el header Location: la URL del producto creado, donde un GET lo devuelve
  create = async (req, res) => {
    const producto = await this.#useCases.createProducto(req.body);
    res.status(201).location(`/productos/${producto.id}`).json(producto);
  };

  // PUT /productos/:id (parcial) → 200, o 404 si no existe
  update = async (req, res) => {
    const producto = await this.#useCases.updateProducto(req.params.id, req.body);
    if (!producto) throw new AppError("PRODUCTO_NO_ENCONTRADO", `No existe un producto con id ${req.params.id}`, 404);
    res.json(producto);
  };

  // DELETE /productos/:id → 204 sin cuerpo, o 404 si no existe
  remove = async (req, res) => {
    const borrado = await this.#useCases.deleteProducto(req.params.id);
    if (!borrado) throw new AppError("PRODUCTO_NO_ENCONTRADO", `No existe un producto con id ${req.params.id}`, 404);
    res.status(204).send();
  };
}

// Se exporta la clase, no una instancia: quien la instancia (con los casos de uso inyectados) es el container
export default ProductosController;

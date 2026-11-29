import { Router } from "express";
import { getProductosDao } from "../dao/daoFactory.js";
import makeProductoUseCases from "../usecases/productos/makeProductoUseCases.js";
import ProductosController from "../controllers/ProductosController.js";
import createProductosRouter from "../routes/productosRoutes.js";

/**
 * Container: el lugar donde se arma la aplicación (inyección de dependencias).
 * Es el único que conoce las implementaciones concretas: pide los DAOs a su factory, arma los casos de uso,
 * los controladores y los routers, y le devuelve el router principal a index.js.
 * Cada entidad sigue la misma cadena: DAO → casos de uso → controlador → router. Cada pieza recibe lo que necesita
 * desde afuera y ninguna crea sus propias dependencias: por eso se pueden cambiar sin tocar a quien las usa.
 */
function buildContainer() {
  // 1. Infraestructura: los DAOs (la factory elige la implementación)
  const productosDao = getProductosDao();

  // 2. Casos de uso con sus dependencias inyectadas
  const productoUseCases = makeProductoUseCases({ productosDao });

  // 3. Controladores con los casos de uso inyectados
  const productosController = new ProductosController(productoUseCases);

  // 4. Routers con los controladores inyectados, montados en el router principal
  const router = Router();
  router.use("/productos", createProductosRouter(productosController));

  return router;
}

export default buildContainer;

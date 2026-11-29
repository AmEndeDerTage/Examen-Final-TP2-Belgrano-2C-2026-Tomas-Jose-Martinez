import { Router } from "express";
import { STOCK_MINIMO } from "../config/config.js";
import { getProductosDao, getAlertasDao } from "../dao/daoFactory.js";
import { getNotifier } from "../notifications/notifierFactory.js";
import createClock from "../utils/clock.js";
import makeAlertaUseCases from "../usecases/alertas/makeAlertaUseCases.js";
import AlertasController from "../controllers/AlertasController.js";
import createAlertasRouter from "../routes/alertasRoutes.js";
import makeProductoUseCases from "../usecases/productos/makeProductoUseCases.js";
import ProductosController from "../controllers/ProductosController.js";
import createProductosRouter from "../routes/productosRoutes.js";

/**
 * Container: el lugar donde se arma la aplicación (inyección de dependencias).
 * Es el único que conoce las implementaciones concretas: pide los DAOs y el servicio de mails a sus factories,
 * arma los casos de uso, los controladores y los routers, y le devuelve el router principal a index.js.
 * Cada entidad sigue la misma cadena: DAO → casos de uso → controlador → router. Cada pieza recibe lo que necesita
 * desde afuera y ninguna crea sus propias dependencias: por eso se pueden cambiar sin tocar a quien las usa.
 */
function buildContainer() {
  // 1. Infraestructura: los DAOs y el servicio de mails (cada factory elige la implementación) y el reloj
  const productosDao = getProductosDao();
  const alertasDao = getAlertasDao();
  const notifier = getNotifier();
  const clock = createClock();

  // 2. Casos de uso con sus dependencias inyectadas.
  //    Alertas va primero: Productos recibe su caso de uso registrarAlerta, y así no conoce el DAO de alertas
  //    ni el servicio de mails. El umbral de la regla de stock también llega inyectado, desde la configuración.
  const alertaUseCases = makeAlertaUseCases({ alertasDao, notifier, clock });
  const productoUseCases = makeProductoUseCases({
    productosDao,
    registrarAlerta: alertaUseCases.registrarAlerta,
    stockMinimo: STOCK_MINIMO,
  });

  // 3. Controladores con los casos de uso inyectados
  const productosController = new ProductosController(productoUseCases);
  const alertasController = new AlertasController(alertaUseCases);

  // 4. Routers con los controladores inyectados, montados en el router principal
  const router = Router();
  router.use("/productos", createProductosRouter(productosController));
  router.use("/alertas", createAlertasRouter(alertasController));

  return router;
}

export default buildContainer;

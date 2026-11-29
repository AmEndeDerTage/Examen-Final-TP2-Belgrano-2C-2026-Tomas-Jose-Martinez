import { Router } from "express";
import { validateQuery } from "../middlewares/validate.js";
import { queryAlertasSchema } from "../schemas/alertaSchema.js";

/**
 * Router de Alertas.
 * Solo mapea verbo + ruta → validación → método del controlador. Es de solo lectura: las alertas las genera el sistema.
 * Las rutas van sin el prefijo /alertas: lo agrega el container al montarlo.
 */
function createAlertasRouter(controller) {
  const router = Router();

  router.get("/", validateQuery(queryAlertasSchema), controller.list);

  return router;
}

export default createAlertasRouter;

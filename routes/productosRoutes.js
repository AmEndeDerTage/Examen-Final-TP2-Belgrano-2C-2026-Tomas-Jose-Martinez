import { Router } from "express";
import validate, { validateQuery, validateParams } from "../middlewares/validate.js";
import {
  createProductoSchema,
  updateProductoSchema,
  queryProductosSchema,
  productoIdParamSchema,
} from "../schemas/productoSchema.js";

/**
 * Router de Productos.
 * Solo mapea verbo + ruta → validación → método del controlador; nada de lógica acá.
 * Recibe el controlador ya armado. Las rutas van sin el prefijo /productos: lo agrega el container al montarlo.
 */
function createProductosRouter(controller) {
  const router = Router();

  router.get("/", validateQuery(queryProductosSchema), controller.list);
  router.get("/:id", validateParams(productoIdParamSchema), controller.get);
  router.post("/", validate(createProductoSchema), controller.create);
  router.put("/:id", validateParams(productoIdParamSchema), validate(updateProductoSchema), controller.update);
  router.delete("/:id", validateParams(productoIdParamSchema), controller.remove);

  return router;
}

export default createProductosRouter;

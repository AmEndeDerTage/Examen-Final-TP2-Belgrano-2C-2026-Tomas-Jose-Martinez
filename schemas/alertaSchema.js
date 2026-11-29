import { z } from "zod";
import { enteroPositivoDeTexto } from "./comunes.js";

/**
 * Esquemas de validación de Alerta (Zod).
 * Las alertas no se crean por la API (las genera el sistema cuando una regla lo decide): solo se consultan.
 */

// GET /alertas: filtro opcional por producto (?productoId=2)
const queryAlertasSchema = z.object({
  productoId: enteroPositivoDeTexto("productoId").optional(),
});

export { queryAlertasSchema };

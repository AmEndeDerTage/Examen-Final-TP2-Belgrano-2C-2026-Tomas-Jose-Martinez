import { MAIL_DESTINATARIO } from "../config/config.js";
import createConsoleNotifier from "./consoleNotifier.js";

/**
 * Factory del servicio de envío de mails: el único lugar que sabe qué implementación se usa.
 * Hoy es la de consola. Sumar un envío real es escribir otro notificador con el mismo contrato
 * (`notify({ subject, body })`) y elegirlo acá.
 */
const getNotifier = () => createConsoleNotifier({ destinatario: MAIL_DESTINATARIO });

export { getNotifier };

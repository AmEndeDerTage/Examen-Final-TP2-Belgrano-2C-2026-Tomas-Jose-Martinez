/**
 * Servicio de envío de mails, versión por consola: en lugar de mandar el mail, lo imprime en la consola del servidor.
 * Contrato de todo notificador: `async notify({ subject, body })`. Quien lo usa depende solo de esa firma, igual
 * que un caso de uso depende de los métodos del DAO y no de su implementación: reemplazarlo por uno que mande
 * mails de verdad no toca ningún caso de uso.
 * El destinatario se fija al crearlo: quien avisa dice qué pasó, no a quién se le manda.
 */
function createConsoleNotifier({ destinatario }) {
  return {
    // Imprime el mail: destinatario y asunto en una línea y, debajo, el cuerpo
    async notify({ subject, body }) {
      console.log(`[MAIL] Para: ${destinatario} | Asunto: ${subject}\n       ${body}`);
    },
  };
}

export default createConsoleNotifier;

import getAlertas from "./getAlertas.js";
import registrarAlerta from "./registrarAlerta.js";

/**
 * Factory de casos de uso de Alertas.
 * Recibe sus dependencias por nombre en un objeto:
 *  - alertasDao: el DAO de la entidad
 *  - notifier: el servicio de envío de mails (contrato: notify({ subject, body }))
 *  - clock: el reloj, para fechar cada alerta
 * y devuelve los casos de uso con ellas ya inyectadas.
 */
function makeAlertaUseCases({ alertasDao, notifier, clock }) {
  return {
    getAlertas: (filtros) => getAlertas(filtros, alertasDao),
    registrarAlerta: (datos) => registrarAlerta(datos, alertasDao, notifier, clock),
  };
}

export default makeAlertaUseCases;

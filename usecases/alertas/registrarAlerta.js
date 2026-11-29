/**
 * Caso de uso: registrar una alerta. Hace las dos cosas que implica una alerta, en este orden:
 *  1. la guarda con la fecha y hora del momento (queda consultable en GET /alertas)
 *  2. avisa por mail
 * No tiene ruta propia: lo llaman los casos de uso de otras entidades cuando una regla detecta algo para avisar.
 * `datos` es { tipo, mensaje } más lo que identifique el origen (p. ej. productoId).
 * Si el aviso falla, la alerta queda guardada igual y el error se registra: un mail que no sale no deshace
 * la operación que la originó.
 */
async function registrarAlerta(datos, dao, notifier, clock) {
  const alerta = await dao.save({ ...datos, fecha: clock.now() });

  try {
    await notifier.notify({ subject: `Alerta ${alerta.tipo}`, body: alerta.mensaje });
  } catch (err) {
    console.error(`[alertas] No se pudo enviar el mail de la alerta ${alerta.id}:`, err.message);
  }

  return alerta;
}

export default registrarAlerta;

/**
 * Reloj de la aplicación.
 * Los casos de uso no llaman a new Date(): reciben este reloj inyectado. Así la hora es una dependencia más,
 * y una prueba puede reemplazarla por una fija.
 */
function createClock() {
  return {
    // Fecha y hora actual en formato ISO 8601 (UTC), p. ej. "2026-11-30T14:05:00.000Z"
    now: () => new Date().toISOString(),
  };
}

export default createClock;

import MemoryDao from "../MemoryDao.js";

/**
 * DAO en memoria de Alertas.
 * Hereda del DAO genérico getAll, getById, save, update y delete, con id numérico autoincremental.
 * Arranca vacío: las alertas las genera el sistema mientras funciona.
 */
class AlertasMemoryDao extends MemoryDao {
  constructor(semilla = []) {
    super({ semilla, campoId: "id", autoincremental: true });
  }
}

// Instancia única para la aplicación, y la clase para poder crear otras (p. ej. en una prueba)
export { AlertasMemoryDao };
export default new AlertasMemoryDao();

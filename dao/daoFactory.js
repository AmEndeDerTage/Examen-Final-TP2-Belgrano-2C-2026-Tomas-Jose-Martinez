import productosMemoryDao from "./productos/ProductosMemoryDao.js";
import alertasMemoryDao from "./alertas/AlertasMemoryDao.js";

/**
 * Factory de DAOs: el único lugar que sabe qué implementación de persistencia se usa.
 * Hoy todo vive en memoria. Sumar otra persistencia (un archivo, una base de datos) es escribir su DAO con los
 * mismos métodos y elegirlo acá: los casos de uso reciben «un DAO» y no se enteran del cambio.
 */
const getProductosDao = () => productosMemoryDao;
const getAlertasDao = () => alertasMemoryDao;

export { getProductosDao, getAlertasDao };

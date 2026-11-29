import MemoryDao from "../MemoryDao.js";

// Datos iniciales: con cada arranque el servidor vuelve a este estado
const SEMILLA_PRODUCTOS = [
  { id: 1, codigo: "ALM00001", nombre: "Yerba mate 1 kg", categoria: "ALMACEN", precio: 4500, stock: 20 },
  { id: 2, codigo: "BEB00001", nombre: "Agua mineral 2 L", categoria: "BEBIDAS", precio: 1200, stock: 8 },
  { id: 3, codigo: "LIM00001", nombre: "Detergente 750 ml", categoria: "LIMPIEZA", precio: 2300.5, stock: 12 },
];

/**
 * DAO en memoria de Productos.
 * Hereda del DAO genérico getAll, getById, save, update y delete; acá solo se declara cuál es la clave
 * (id numérico autoincremental) y se agregan las búsquedas propias de la entidad.
 */
class ProductosMemoryDao extends MemoryDao {
  constructor(semilla = SEMILLA_PRODUCTOS) {
    super({ semilla, campoId: "id", autoincremental: true });
  }

  // Búsqueda exacta por código: la usan los casos de uso para la regla del código único
  async getByCodigo(codigo) {
    return this.getOneBy("codigo", codigo);
  }
}

// Instancia única para la aplicación, y la clase para poder crear otras (p. ej. en una prueba, con otra semilla)
export { ProductosMemoryDao };
export default new ProductosMemoryDao();

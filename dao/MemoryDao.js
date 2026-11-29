/**
 * DAO genérico en memoria: guarda los registros de UNA entidad en un array del proceso (se pierden al reiniciar).
 * Lo extiende el DAO de cada entidad, que le dice cuál es su campo clave y le agrega sus búsquedas propias.
 *
 * Todos los métodos son async y devuelven copias. Async, porque es la interfaz que tendría un DAO contra una base
 * de datos: los casos de uso no cambian si cambia la persistencia. Copias, para que nadie de afuera pueda modificar
 * el estado interno por accidente: lo guardado solo cambia por save, update y delete.
 *
 * Dos formas de clave:
 *  - autoincremental (por defecto): save() asigna el próximo número e ignora la clave que venga en los datos
 *  - provista por quien guarda (autoincremental: false): save() usa la que viene en los datos (p. ej. un código)
 */
class MemoryDao {
  #registros;
  #campoId;
  #autoincremental;
  #proximoId;

  constructor({ semilla = [], campoId = "id", autoincremental = true } = {}) {
    this.#registros = semilla.map((registro) => structuredClone(registro));
    this.#campoId = campoId;
    this.#autoincremental = autoincremental;
    // El próximo id sigue al mayor de la semilla (solo se usa con clave autoincremental)
    this.#proximoId = this.#registros.reduce((max, r) => (r[campoId] > max ? r[campoId] : max), 0) + 1;
  }

  // Posición del registro con esa clave, o -1. Se compara como texto: la clave puede llegar como número o como string.
  #indiceDe(id) {
    return this.#registros.findIndex((registro) => String(registro[this.#campoId]) === String(id));
  }

  /**
   * Lista los registros que cumplen todos los filtros (igualdad exacta por campo), en orden de alta; sin filtros, todos.
   * Un filtro con valor undefined no se aplica: así se le puede pasar un filtro opcional tal cual llega.
   */
  async getAll(filtros = {}) {
    const aplicados = Object.entries(filtros).filter(([, valor]) => valor !== undefined);
    return this.#registros
      .filter((registro) => aplicados.every(([campo, valor]) => registro[campo] === valor))
      .map((registro) => structuredClone(registro));
  }

  // Un registro por su clave, o null si no existe
  async getById(id) {
    const indice = this.#indiceDe(id);
    return indice === -1 ? null : structuredClone(this.#registros[indice]);
  }

  // El primer registro cuyo campo vale exactamente eso, o null. Base de las búsquedas propias de cada entidad.
  async getOneBy(campo, valor) {
    const registro = this.#registros.find((r) => r[campo] === valor);
    return registro ? structuredClone(registro) : null;
  }

  // Guarda un registro nuevo y lo devuelve como quedó guardado (con su clave)
  async save(data) {
    const { [this.#campoId]: clave, ...resto } = structuredClone(data);
    let nuevo;

    if (this.#autoincremental) {
      nuevo = { [this.#campoId]: this.#proximoId++, ...resto };
    } else {
      // Lo que en una base de datos garantiza la clave primaria. El caso de uso lo verifica antes de guardar
      // (y responde un error claro): llegar hasta acá con una clave repetida es un error de programación.
      if (clave === undefined || this.#indiceDe(clave) !== -1) {
        throw new Error(`No se puede guardar: clave ausente o repetida (${this.#campoId} = ${clave})`);
      }
      nuevo = { [this.#campoId]: clave, ...resto };
    }

    this.#registros.push(nuevo);
    return structuredClone(nuevo);
  }

  // Pisa solo los campos que vienen en `cambios` (los undefined se ignoran); la clave nunca se modifica.
  // Devuelve el registro actualizado, o null si no existe.
  async update(id, cambios) {
    const indice = this.#indiceDe(id);
    if (indice === -1) return null;

    const { [this.#campoId]: _claveIgnorada, ...resto } = structuredClone(cambios);
    for (const [campo, valor] of Object.entries(resto)) {
      if (valor !== undefined) this.#registros[indice][campo] = valor;
    }
    return structuredClone(this.#registros[indice]);
  }

  // Devuelve true si borró, false si no existía
  async delete(id) {
    const indice = this.#indiceDe(id);
    if (indice === -1) return false;

    this.#registros.splice(indice, 1);
    return true;
  }
}

export default MemoryDao;

/**
 * Controlador de Alertas.
 * Traduce HTTP ↔ aplicación. Las alertas solo se consultan: las genera el sistema, no un pedido.
 * Recibe los casos de uso ya armados desde el container.
 */
class AlertasController {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  // GET /alertas?productoId= → 200 con la lista, de la más reciente a la más antigua
  list = async (req, res) => {
    res.json(await this.#useCases.getAlertas(req.query));
  };
}

// Se exporta la clase, no una instancia: quien la instancia (con los casos de uso inyectados) es el container
export default AlertasController;

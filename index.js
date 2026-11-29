import express from "express";
import logger from "./middlewares/logger.js";
import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";
import { PORT } from "./config/config.js";

// Punto de entrada: arma la app de Express y empieza a escuchar.
const app = express();

// Middlewares globales: registrar cada pedido y leer el cuerpo JSON
app.use(logger);
app.use(express.json());

// Cierre: rutas inexistentes y manejo centralizado de errores (siempre al final)
app.use(notFound);
app.use(errorHandler);

// En Express 5 este callback recibe también el error de arranque (p. ej. el puerto ya está en uso):
// sin mirarlo, se anunciaría «escuchando» y el proceso terminaría sin haber escuchado nunca.
app.listen(PORT, (error) => {
  if (error) {
    console.error(`No se pudo escuchar en el puerto ${PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`API escuchando en http://localhost:${PORT}`);
});

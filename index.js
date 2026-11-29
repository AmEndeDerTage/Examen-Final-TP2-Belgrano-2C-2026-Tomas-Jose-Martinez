import express from "express";
import logger from "./middlewares/logger.js";
import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";
import { PORT } from "./config/config.js";
import buildContainer from "./container/container.js";

// Punto de entrada: arma la app de Express, le monta el router que entrega el container y empieza a escuchar.
// No conoce ninguna entidad ni ninguna ruta: todo eso lo ensambla el container.
const app = express();

// Middlewares globales: registrar cada pedido y leer el cuerpo JSON
app.use(logger);
app.use(express.json());

// El container arma todas las dependencias y devuelve el router principal
app.use(buildContainer());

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

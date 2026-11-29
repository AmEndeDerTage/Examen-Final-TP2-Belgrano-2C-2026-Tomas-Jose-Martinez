import express from "express";
import { PORT } from "./config/config.js";

// Punto de entrada: arma la app de Express y empieza a escuchar.
const app = express();

// Middleware global: leer el cuerpo JSON de cada pedido
app.use(express.json());

// En Express 5 este callback recibe también el error de arranque (p. ej. el puerto ya está en uso):
// sin mirarlo, se anunciaría «escuchando» y el proceso terminaría sin haber escuchado nunca.
app.listen(PORT, (error) => {
  if (error) {
    console.error(`No se pudo escuchar en el puerto ${PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`API escuchando en http://localhost:${PORT}`);
});

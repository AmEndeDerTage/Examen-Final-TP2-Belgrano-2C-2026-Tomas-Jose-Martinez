/**
 * Configuración centralizada.
 * Es el único módulo de la aplicación que toca process.env: carga el archivo .env si existe y exporta
 * constantes con valores por defecto. Un valor mal escrito corta el arranque con un mensaje claro,
 * en lugar de caer en silencio a un valor por defecto.
 */

// Sin archivo .env no hay error: la aplicación arranca con los valores por defecto de abajo
try {
  process.loadEnvFile();
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}

// Puerto en el que escucha el servidor
const PORT = Number(process.env.PORT) || 8000;

// Regla de la alerta de stock: se avisa cuando el stock de un producto queda en este valor o por debajo
const STOCK_MINIMO = Number(process.env.STOCK_MINIMO || 5);
if (!Number.isInteger(STOCK_MINIMO) || STOCK_MINIMO < 0) {
  throw new Error(`STOCK_MINIMO inválido: "${process.env.STOCK_MINIMO}". Tiene que ser un entero mayor o igual a 0`);
}

// A quién se le «manda el mail» de cada alerta
const MAIL_DESTINATARIO = process.env.MAIL_DESTINATARIO || "alertas@example.com";

export { PORT, STOCK_MINIMO, MAIL_DESTINATARIO };

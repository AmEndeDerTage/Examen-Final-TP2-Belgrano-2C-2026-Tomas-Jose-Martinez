// Middleware de aplicación: registra cada pedido en la consola y pasa el control al siguiente handler
function logger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
}

export default logger;

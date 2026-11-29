# Examen Final — Taller de Programación 2

API REST hecha con **Node.js + Express**, separada en capas, con inyección de dependencias y persistencia en memoria.

ORT Argentina · sede Belgrano · 2.º cuatrimestre 2026 · **Tomás José Martínez**

> **Estado:** proyecto base. Trae un CRUD genérico de punta a punta (`productos`), un sistema de alertas con su
> endpoint de consulta y un servicio de envío de mails que sale por consola. Sobre esta base se implementa el dominio
> que pida la consigna del examen.

## Cómo levantarla

Requiere Node.js 20.12 o superior.

```bash
npm install
npm start        # o: npm run dev  (reinicia solo con cada cambio)
```

Queda escuchando en `http://localhost:8000`. No hace falta configurar nada: sin archivo `.env` arranca con los
valores por defecto. Para cambiar alguno, copiar `.env.example` como `.env`.

| Variable | Por defecto | Para qué |
|---|---|---|
| `PORT` | `8000` | Puerto del servidor |
| `STOCK_MINIMO` | `5` | Un producto con este stock o menos genera una alerta |
| `MAIL_DESTINATARIO` | `alertas@example.com` | A quién se le «manda» el mail de cada alerta |

Los datos viven en la memoria del servidor: cada arranque vuelve a los tres productos iniciales y a cero alertas.

## Endpoints

| Verbo y ruta | Qué hace | Respuestas |
|---|---|---|
| `GET /productos` | Lista los productos. Filtro opcional: `?categoria=BEBIDAS` | `200` · `400` |
| `GET /productos/:id` | Devuelve un producto | `200` · `400` · `404` |
| `POST /productos` | Crea un producto | `201` + header `Location` · `400` · `409` |
| `PUT /productos/:id` | Actualiza los campos enviados (parcial) | `200` · `400` · `404` · `409` |
| `DELETE /productos/:id` | Elimina un producto | `204` · `400` · `404` |
| `GET /alertas` | Lista las alertas, la más reciente primero. Filtro opcional: `?productoId=2` | `200` · `400` |

Un producto:

```json
{ "id": 1, "codigo": "ALM00001", "nombre": "Yerba mate 1 kg", "categoria": "ALMACEN", "precio": 4500, "stock": 20 }
```

`POST` y `PUT` responden el producto más el campo `alerta`: el mensaje de la alerta que generó el pedido, o `null`.

### Errores

Todo error responde con su código de estado y un objeto con la misma forma:

```json
{
  "errorMsg": "Datos inválidos en el cuerpo. precio: El precio debe ser mayor a 0",
  "code": "VALIDATION_ERROR",
  "details": [{ "field": "precio", "message": "El precio debe ser mayor a 0" }]
}
```

- `errorMsg`: el motivo de la falla.
- `code`: identificador estable del error.
- `details`: solo en los errores de validación, la lista de campos inválidos.

| Status | `code` | Cuándo |
|---|---|---|
| `400` | `VALIDATION_ERROR` | El cuerpo, la query o el id de la ruta no cumplen el esquema |
| `400` | `INVALID_JSON` | El cuerpo no es un JSON bien formado |
| `404` | `PRODUCTO_NO_ENCONTRADO` | No existe un producto con ese id |
| `404` | `ROUTE_NOT_FOUND` | La ruta no existe |
| `409` | `CODIGO_DUPLICADO` | Ya hay otro producto con ese código |
| `500` | `INTERNAL_ERROR` | Error inesperado (el detalle queda en la consola del servidor, no en la respuesta) |

## Validaciones y reglas de negocio

**Forma del dato** (la valida el middleware antes de llegar al controlador):

- `codigo`: exactamente 8 caracteres alfanuméricos; se guarda en mayúsculas.
- `nombre`: texto de 1 a 60 caracteres.
- `categoria`: `ALMACEN`, `BEBIDAS` o `LIMPIEZA`.
- `precio`: número mayor a 0.
- `stock`: entero mayor o igual a 0.
- Los campos que el esquema no conoce se descartan; el `id` lo asigna el sistema.

**Reglas de negocio** (viven en los casos de uso):

1. El código de un producto es único.
2. Cuando un alta o un cambio de stock deja el stock en `STOCK_MINIMO` o menos, se registra una alerta: se guarda
   (queda en `GET /alertas`) y se avisa por mail. El mail se simula: sale por la consola del servidor.

## Arquitectura

Un pedido recorre las capas de afuera hacia adentro, y cada capa conoce solo a la siguiente:

```
pedido → index.js → router → validate (esquema) → controlador → caso de uso → DAO
                                                                     └──────→ servicio de mails
```

| Carpeta | Capa | Responsabilidad |
|---|---|---|
| `index.js` | Arranque | Crea la app de Express, monta los middlewares globales y el router, y escucha |
| `container/` | Inyección de dependencias | El único lugar que arma las piezas y le pasa a cada una lo que necesita |
| `routes/` | Ruteo | Verbo + ruta → validación → método del controlador |
| `middlewares/` | HTTP | `validate` (genérico, con cualquier esquema) · `errorHandler` (toda respuesta de error) · `notFound` · `logger` |
| `controllers/` | HTTP | Traduce el pedido en una llamada al caso de uso, y su resultado en status + JSON |
| `schemas/` | Modelo | Qué campos tiene cada entidad y qué forma debe cumplir cada uno (Zod) |
| `usecases/` | Negocio | Una función por caso de uso, con las reglas; no conocen Express ni la persistencia concreta |
| `dao/` | Persistencia | Un DAO genérico en memoria, el DAO de cada entidad y la factory que los entrega |
| `notifications/` | Servicio de mails | El notificador por consola y la factory que lo entrega |
| `errors/` · `config/` · `utils/` | Transversal | `AppError` · variables de entorno · reloj |

**Sentido de las dependencias.** Los casos de uso son el centro: no importan Express, ni un DAO concreto, ni el
servicio de mails, ni la configuración. Reciben todo eso por parámetro. Quien se lo pasa son las **factories**
(`makeProductoUseCases`, `makeAlertaUseCases`), y quien llama a las factories es el **container**. Por eso se puede
cambiar la persistencia o el envío de mails tocando solo su factory (`dao/daoFactory.js`,
`notifications/notifierFactory.js`), sin modificar ningún caso de uso ni ningún controlador.

## Pruebas manuales

`requests.http` tiene 33 pedidos numerados para la extensión **REST Client** de VS Code: el camino feliz y cada
error de cada endpoint. Se corren en orden con el servidor recién arrancado; el título de cada uno dice el status
y el `code` que se esperan.

Para correrlos conviene levantar el servidor con `npm start`. `npm run dev` reinicia el servidor cada vez que
detecta un cambio en un archivo, y como los datos viven en memoria, cada reinicio los vuelve al estado inicial
y corta la secuencia.

## Limitaciones conocidas

- La persistencia es en memoria: los datos se pierden al reiniciar el servidor.
- El envío de mails es simulado: el mensaje se imprime en la consola del servidor.
- No hay autenticación: cualquier cliente puede leer y escribir.

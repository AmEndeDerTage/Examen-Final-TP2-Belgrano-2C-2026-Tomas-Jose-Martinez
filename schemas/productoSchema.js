import { z } from "zod";
import { tipoInvalido, enteroPositivoDeTexto } from "./comunes.js";

/**
 * Esquemas de validación de Producto (Zod): el modelo del dato, es decir, qué campos tiene y qué forma debe cumplir
 * cada uno. Los aplica el middleware validate antes de que el pedido llegue al controlador.
 * Lo que necesita consultar los datos guardados (que el código no esté repetido) es regla de negocio:
 * vive en el caso de uso.
 */

// Valores posibles de la categoría
const CATEGORIAS = ["ALMACEN", "BEBIDAS", "LIMPIEZA"];

// Cada campo se define una sola vez y se reutiliza en el alta, en la actualización y en los filtros
const campos = {
  // Se normaliza (sin espacios alrededor, en mayúsculas) ANTES de validar: "alm00001" y "ALM00001" son el mismo producto
  codigo: z
    .string(tipoInvalido("codigo", "debe ser un texto"))
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8}$/, "El código debe tener exactamente 8 caracteres alfanuméricos"),
  nombre: z
    .string(tipoInvalido("nombre", "debe ser un texto"))
    .trim()
    .min(1, "El nombre no puede estar vacío")
    .max(60, "El nombre no puede superar los 60 caracteres"),
  categoria: z.enum(CATEGORIAS, tipoInvalido("categoria", `debe ser uno de: ${CATEGORIAS.join(", ")}`)),
  precio: z
    .number(tipoInvalido("precio", "debe ser un número"))
    .positive("El precio debe ser mayor a 0"),
  stock: z
    .number(tipoInvalido("stock", "debe ser un número"))
    .int("El stock debe ser un número entero")
    .min(0, "El stock no puede ser negativo"),
};

// Mensaje cuando el cuerpo no es un objeto JSON (p. ej. un pedido sin cuerpo)
const CUERPO_INVALIDO = { error: "El cuerpo debe ser un objeto JSON con los datos del producto" };

// POST /productos: todos los campos son obligatorios. El id no se manda: lo asigna el sistema.
const createProductoSchema = z.object(
  {
    codigo: campos.codigo,
    nombre: campos.nombre,
    categoria: campos.categoria,
    precio: campos.precio,
    stock: campos.stock,
  },
  CUERPO_INVALIDO
);

// PUT /productos/:id (actualización parcial): todo opcional, pero hay que enviar al menos un campo
const updateProductoSchema = z
  .object(
    {
      codigo: campos.codigo.optional(),
      nombre: campos.nombre.optional(),
      categoria: campos.categoria.optional(),
      precio: campos.precio.optional(),
      stock: campos.stock.optional(),
    },
    CUERPO_INVALIDO
  )
  .refine((data) => Object.keys(data).length > 0, { error: "Hay que enviar al menos un campo para actualizar" });

// GET /productos: filtro opcional por categoría (?categoria=BEBIDAS)
const queryProductosSchema = z.object({
  categoria: campos.categoria.optional(),
});

// Parámetro de ruta :id (GET /productos/:id, PUT, DELETE)
const productoIdParamSchema = z.object({
  id: enteroPositivoDeTexto("El id"),
});

export { createProductoSchema, updateProductoSchema, queryProductosSchema, productoIdParamSchema, CATEGORIAS };

import { z } from "zod";

/**
 * Piezas de validación compartidas por los esquemas de todas las entidades.
 */

/**
 * Mensaje de error de tipo para un campo, distinguiendo los dos casos: el campo no vino, o vino con otro tipo de dato.
 * Uso: z.number(tipoInvalido("precio", "debe ser un número")) → "El campo precio es obligatorio" si falta,
 * "El campo precio debe ser un número" si vino otra cosa.
 */
const tipoInvalido = (campo, debeSer) => ({
  error: (issue) => (issue.input === undefined ? `El campo ${campo} es obligatorio` : `El campo ${campo} ${debeSer}`),
});

/**
 * Entero positivo que llega como texto, en la URL o en la query: solo dígitos, y mayor a 0.
 * Convertir con Number() a secas aceptaría también "1e2", "0x10" o " 10", que son otras formas de escribir
 * un número y no lo que un cliente de esta API manda. Devuelve el valor ya convertido a número.
 */
const enteroPositivoDeTexto = (nombre) =>
  z
    .string({ error: `${nombre} debe ser un número entero positivo` })
    .regex(/^\d{1,15}$/, `${nombre} debe ser un número entero positivo`)
    .transform(Number)
    .refine((n) => n > 0, `${nombre} debe ser mayor a 0`);

export { tipoInvalido, enteroPositivoDeTexto };

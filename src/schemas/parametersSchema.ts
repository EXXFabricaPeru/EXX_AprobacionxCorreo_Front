import { z } from "zod";

export const parametersSchema = z.object({
  objType: z
    .string()
    .min(1, "Tipo Objeto es requerido")
    .regex(/^[a-zA-Z0-9]+$/, "Tipo Objeto debe ser alfanumérico (solo letras y números)"),
  docEntry: z
    .string()
    .min(1, "Código Documento es requerido")
    .regex(/^\d+$/, "Código Documento debe ser un número entero (solo dígitos, sin espacios)")
    .refine((value) => {
      const num = parseInt(value.trim(), 10);
      return num > 0;
    }, "Código Documento debe ser mayor a cero"),
});

export type ParametersFormValues = z.infer<typeof parametersSchema>;

import { z } from "zod";

export const rejectionSchema = z.object({
  rejectDescription: z
    .string()
    .min(1, "El motivo de rechazo es obligatorio y debe contener al menos 1 caracter.")
    .max(100, "El motivo de rechazo no puede exceder los 100 caracteres."),
});

export type RejectionFormValues = z.infer<typeof rejectionSchema>;

import { z } from "zod";

// Email validation schema
export const emailSchema = z.string()
  .trim()
  .email({ message: "Email invalide" })
  .max(255, { message: "L'email doit contenir moins de 255 caractères" });

// Password validation schema
export const passwordSchema = z.string()
  .min(6, { message: "Le mot de passe doit contenir au moins 6 caractères" })
  .max(100, { message: "Le mot de passe doit contenir moins de 100 caractères" });

// Username validation schema
export const usernameSchema = z.string()
  .trim()
  .min(3, { message: "Le nom d'utilisateur doit contenir au moins 3 caractères" })
  .max(30, { message: "Le nom d'utilisateur doit contenir moins de 30 caractères" })
  .regex(/^[a-zA-Z0-9_]+$/, { message: "Le nom d'utilisateur ne peut contenir que des lettres, chiffres et underscores" });

// Bio validation schema
export const bioSchema = z.string()
  .trim()
  .max(500, { message: "La bio doit contenir moins de 500 caractères" })
  .optional();

// Product title validation schema
export const productTitleSchema = z.string()
  .trim()
  .min(3, { message: "Le titre doit contenir au moins 3 caractères" })
  .max(200, { message: "Le titre doit contenir moins de 200 caractères" });

// Product description validation schema
export const productDescriptionSchema = z.string()
  .trim()
  .max(1000, { message: "La description doit contenir moins de 1000 caractères" })
  .optional();

// URL validation schema
export const urlSchema = z.string()
  .trim()
  .url({ message: "URL invalide" })
  .max(2000, { message: "L'URL doit contenir moins de 2000 caractères" });

// Comment validation schema
export const commentSchema = z.string()
  .trim()
  .min(1, { message: "Le commentaire ne peut pas être vide" })
  .max(500, { message: "Le commentaire doit contenir moins de 500 caractères" });

// Sanitize HTML to prevent XSS
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/[<>]/g, "") // Remove < and >
    .trim();
};

// Validate and sanitize user input
export const validateAndSanitize = <T>(
  schema: z.ZodSchema<T>,
  input: unknown
): { success: true; data: T } | { success: false; error: string } => {
  try {
    const validated = schema.parse(input);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "Validation échouée" };
  }
};

// Helper to extract error message from validation result
export const getValidationError = (result: { success: boolean; error?: string }): string => {
  return result.success ? '' : (result.error || 'Validation échouée');
};

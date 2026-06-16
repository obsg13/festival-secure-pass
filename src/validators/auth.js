const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email('Format email invalide'),
  password: z
    .string()
    .min(8, 'Minimum 8 caractères')
    .refine(
      (val) => /[a-zA-Z]/.test(val) && /[0-9]/.test(val),
      'Le mot de passe doit contenir au moins une lettre et un chiffre'
    ),
  role: z
    .enum(['visiteur', 'exposant', 'organisateur', 'admin'])
    .optional()
    .default('visiteur'),
});

const loginSchema = z.object({
  email: z.string().email('Format email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

module.exports = { registerSchema, loginSchema };

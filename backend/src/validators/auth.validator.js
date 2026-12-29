const { z } = require('zod');

const registerSchema = z.object({
    email: z.string().trim().email('Debe ser un correo electrónico válido.'),
    password: z
        .string()
        .min(8, 'La contraseña debe tener al menos 8 caracteres.')
        .max(72, 'La contraseña no puede superar los 72 caracteres.'),
    fullName: z.string().trim().min(2, 'El nombre completo es obligatorio.').max(120),
    phone: z.string().trim().min(6, 'Teléfono inválido.').max(20),
    address: z.string().trim().min(3, 'La dirección es obligatoria.').max(200),
});

const loginSchema = z.object({
    email: z.string().trim().email('Debe ser un correo electrónico válido.'),
    password: z.string().min(1, 'La contraseña es obligatoria.'),
});

const refreshSchema = z.object({
    refreshToken: z.string().min(1, 'El refresh token es obligatorio.'),
});

module.exports = { registerSchema, loginSchema, refreshSchema };
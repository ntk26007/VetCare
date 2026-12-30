const { z } = require('zod');
const { paginationQuerySchema } = require('./common.validator');

const createVeterinarianSchema = z.object({
    fullName: z.string().trim().min(2, 'El nombre completo es obligatorio.').max(120),
    licenseNumber: z.string().trim().min(3, 'El número de colegiado es obligatorio.').max(40),
    specialty: z.string().trim().min(2, 'La especialidad es obligatoria.').max(80),
    phone: z.string().trim().min(6, 'El teléfono no es válido.').max(20),
    active: z.boolean().optional().default(true),
});

const updateVeterinarianSchema = createVeterinarianSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debes enviar al menos un campo para actualizar.',
    });

const listVeterinariansQuerySchema = paginationQuerySchema.extend({
    active: z.enum(['true', 'false']).optional(),
});

module.exports = {
    createVeterinarianSchema,
    updateVeterinarianSchema,
    listVeterinariansQuerySchema,
};
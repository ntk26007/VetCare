const { z } = require('zod');
const { paginationQuerySchema } = require('./common.validator');

const createTreatmentSchema = z.object({
    name: z.string().trim().min(2, 'El nombre del tratamiento es obligatorio.').max(100),
    description: z.string().trim().min(3, 'La descripción es obligatoria.').max(300),
    basePrice: z
        .number({ message: 'El precio base debe ser numérico.' })
        .finite()
        .positive('El precio base debe ser mayor que 0.')
        .max(999999.99, 'El precio base supera el máximo permitido.'),
    durationMin: z
        .number({ message: 'La duración debe ser numérica.' })
        .int('La duración debe indicarse en minutos enteros.')
        .min(5, 'La duración mínima es de 5 minutos.')
        .max(480, 'La duración máxima es de 480 minutos.'),
});

const updateTreatmentSchema = createTreatmentSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: 'Debes enviar al menos un campo para actualizar.',
    });

const listTreatmentsQuerySchema = paginationQuerySchema.extend({
    search: z.string().trim().max(100).optional(),
});

module.exports = {
    createTreatmentSchema,
    updateTreatmentSchema,
    listTreatmentsQuerySchema,
};
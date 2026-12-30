const { z } = require('zod');

const idParamSchema = z.object({
    id: z.coerce
        .number()
        .int('El ID debe ser un número entero.')
        .positive('El ID debe ser un número positivo.'),
});

const paginationQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = { idParamSchema, paginationQuerySchema };
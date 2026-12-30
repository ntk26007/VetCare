const AppError = require('../errors/AppError');
const treatmentRepository = require('../repositories/treatment.repository');

function formatTreatment(treatment) {
    return {
        ...treatment,
        basePrice: Number(treatment.basePrice),
    };
}

async function listTreatments({ page, limit, search }) {
    const skip = (page - 1) * limit;
    const [items, total] = await treatmentRepository.findAll({
        skip,
        take: limit,
        search,
    });

    return {
        data: items.map(formatTreatment),
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) || 1,
        },
    };
}

async function getTreatmentById(id) {
    const treatment = await treatmentRepository.findById(id);
    if (!treatment) {
        throw new AppError(
            404,
            'Not Found',
            'Tratamiento no encontrado.',
            'https://vetcare.demo/errors/not-found'
        );
    }
    return formatTreatment(treatment);
}

async function createTreatment(data) {
    const existing = await treatmentRepository.findByName(data.name);
    if (existing) {
        throw new AppError(
            409,
            'Conflict',
            'Ya existe un tratamiento con ese nombre.',
            'https://vetcare.demo/errors/treatment-exists'
        );
    }
    const created = await treatmentRepository.create(data);
    return formatTreatment(created);
}

async function updateTreatment(id, data) {
    const current = await getTreatmentById(id);

    if (data.name && data.name !== current.name) {
        const existing = await treatmentRepository.findByName(data.name);
        if (existing) {
            throw new AppError(
                409,
                'Conflict',
                'Ya existe otro tratamiento con ese nombre.',
                'https://vetcare.demo/errors/treatment-exists'
            );
        }
    }

    const updated = await treatmentRepository.update(id, data);
    return formatTreatment(updated);
}

async function deleteTreatment(id) {
    await getTreatmentById(id);
    await treatmentRepository.remove(id);
}

module.exports = {
    listTreatments,
    getTreatmentById,
    createTreatment,
    updateTreatment,
    deleteTreatment,
};
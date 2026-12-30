const AppError = require('../errors/AppError');
const veterinarianRepository = require('../repositories/veterinarian.repository');

async function listVeterinarians({ page, limit, active }) {
    const skip = (page - 1) * limit;
    const activeFilter = active === undefined ? undefined : active === 'true';

    const [items, total] = await veterinarianRepository.findAll({
        skip,
        take: limit,
        active: activeFilter,
    });

    return {
        data: items,
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) || 1,
        },
    };
}

async function getVeterinarianById(id) {
    const vet = await veterinarianRepository.findById(id);
    if (!vet) {
        throw new AppError(
            404,
            'Not Found',
            'Veterinario no encontrado.',
            'https://vetcare.demo/errors/not-found'
        );
    }
    return vet;
}

async function createVeterinarian(data) {
    const existing = await veterinarianRepository.findByLicenseNumber(data.licenseNumber);
    if (existing) {
        throw new AppError(
            409,
            'Conflict',
            'Ya existe un veterinario registrado con esa id.',
            'https://vetcare.demo/errors/license-exists'
        );
    }
    return veterinarianRepository.create(data);
}

async function updateVeterinarian(id, data) {
    const current = await getVeterinarianById(id);

    if (data.licenseNumber && data.licenseNumber !== current.licenseNumber) {
        const existing = await veterinarianRepository.findByLicenseNumber(data.licenseNumber);
        if (existing) {
            throw new AppError(
                409,
                'Conflict',
                'Ya existe otro veterinario con esa id.',
                'https://vetcare.demo/errors/license-exists'
            );
        }
    }

    return veterinarianRepository.update(id, data);
}

async function deleteVeterinarian(id) {
    await getVeterinarianById(id);
    await veterinarianRepository.remove(id);
}

module.exports = {
    listVeterinarians,
    getVeterinarianById,
    createVeterinarian,
    updateVeterinarian,
    deleteVeterinarian,
};
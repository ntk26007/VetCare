const veterinarianService = require('../services/veterinarian.service');

async function list(req, res, next) {
    try {
        const result = await veterinarianService.listVeterinarians(req.validatedQuery);
        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}

async function getById(req, res, next) {
    try {
        const vet = await veterinarianService.getVeterinarianById(req.validatedParams.id);
        res.status(200).json({ data: vet });
    } catch (err) {
        next(err);
    }
}

async function create(req, res, next) {
    try {
        const vet = await veterinarianService.createVeterinarian(req.body);
        res.status(201).json({ data: vet });
    } catch (err) {
        next(err);
    }
}

async function update(req, res, next) {
    try {
        const vet = await veterinarianService.updateVeterinarian(req.validatedParams.id, req.body);
        res.status(200).json({ data: vet });
    } catch (err) {
        next(err);
    }
}

async function remove(req, res, next) {
    try {
        await veterinarianService.deleteVeterinarian(req.validatedParams.id);
        res.status(204).send();
    } catch (err) {
        next(err);
    }
}

module.exports = { list, getById, create, update, remove };
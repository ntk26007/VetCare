const treatmentService = require('../services/treatment.service');

async function list(req, res, next) {
    try {
        const result = await treatmentService.listTreatments(req.validatedQuery);
        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}

async function getById(req, res, next) {
    try {
        const treatment = await treatmentService.getTreatmentById(req.validatedParams.id);
        res.status(200).json({ data: treatment });
    } catch (err) {
        next(err);
    }
}

async function create(req, res, next) {
    try {
        const treatment = await treatmentService.createTreatment(req.body);
        res.status(201).json({ data: treatment });
    } catch (err) {
        next(err);
    }
}

async function update(req, res, next) {
    try {
        const treatment = await treatmentService.updateTreatment(req.validatedParams.id, req.body);
        res.status(200).json({ data: treatment });
    } catch (err) {
        next(err);
    }
}

async function remove(req, res, next) {
    try {
        await treatmentService.deleteTreatment(req.validatedParams.id);
        res.status(204).send();
    } catch (err) {
        next(err);
    }
}

module.exports = { list, getById, create, update, remove };
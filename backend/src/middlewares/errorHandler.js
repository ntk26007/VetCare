const { nodeEnv } = require('../config/env');

function errorHandler(err, req, res, _next) {
    let status = err.status || 500;
    let title = err.title || 'Internal Server Error';
    let detail = err.detail || 'Ha ocurrido un error interno en el servidor.';
    let type = err.type || 'https://vetcare.demo/errors/internal';
    let errors = err.errors;

    if (err.code === 'P2002') {
        status = 409;
        title = 'Conflict';
        const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'campo único';
        detail = `Ya existe un registro con ese valor (${target}).`;
        type = 'https://vetcare.demo/errors/conflict';
    } else if (err.code === 'P2025') {
        status = 404;
        title = 'Not Found';
        detail = 'El recurso solicitado no existe.';
        type = 'https://vetcare.demo/errors/not-found';
    } else if (err.code === 'P2003') {
        status = 409;
        title = 'Conflict';
        detail = 'No se puede completar la operación por una referencia a otro registro.';
        type = 'https://vetcare.demo/errors/foreign-key';
    } else if (err.type === 'entity.parse.failed') {
        status = 400;
        title = 'Bad Request';
        detail = 'El cuerpo JSON de la petición no tiene un formato válido.';
        type = 'https://vetcare.demo/errors/invalid-json';
    }

    if (status >= 500 && nodeEnv !== 'production') {
        console.error('[ERROR 500]', err);
    } else if (status >= 500) {
        console.error('[ERROR 500]', err.message);
    }

    const problem = {
        type,
        title,
        status,
        detail,
        instance: req.originalUrl,
    };

    if (errors) {
        problem.errors = errors;
    }

    res.status(status).type('application/problem+json').json(problem);
}

module.exports = errorHandler;
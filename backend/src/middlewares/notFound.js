const AppError = require('../errors/AppError');

function notFound(req, _res, next) {
    next(
        new AppError(
            404,
            'Not Found',
            `La ruta ${req.method} ${req.originalUrl} no existe.`,
            'https://vetcare.demo/errors/not-found'
        )
    );
}

module.exports = notFound;
const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');
const { jwtAccessSecret } = require('../config/env');

function authenticate(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(
            new AppError(
                401,
                'Unauthorized',
                'Debes proporcionar un token de acceso válido (Bearer).',
                'https://vetcare.demo/errors/unauthorized'
            )
        );
    }

    const token = authHeader.slice(7);
    try {
        const payload = jwt.verify(token, jwtAccessSecret);
        req.user = {
            id: Number(payload.sub),
            email: payload.email,
            role: payload.role,
        };
        return next();
    } catch {
        return next(
            new AppError(
                401,
                'Unauthorized',
                'El token de acceso es inválido o ha expirado.',
                'https://vetcare.demo/errors/token-invalid'
            )
        );
    }
}

function authorize(...allowedRoles) {
    return (req, _res, next) => {
        if (!req.user) {
            return next(
                new AppError(
                    401,
                    'Unauthorized',
                    'Debes iniciar sesión para acceder a este recurso.',
                    'https://vetcare.demo/errors/unauthorized'
                )
            );
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(
                new AppError(
                    403,
                    'Forbidden',
                    'No tienes permisos suficientes para realizar esta acción.',
                    'https://vetcare.demo/errors/forbidden'
                )
            );
        }

        return next();
    };
}

module.exports = { authenticate, authorize };
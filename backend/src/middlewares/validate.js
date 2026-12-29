const AppError = require('../errors/AppError');

function validate(schema, source = 'body') {
    return (req, _res, next) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            const formattedErrors = result.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message,
            }));
            return next(
                new AppError(
                    422,
                    'Unprocessable Entity',
                    'Los datos enviados no superan la validación.',
                    'https://vetcare.demo/errors/validation',
                    formattedErrors
                )
            );
        }

        if (source === 'query') {
            req.validatedQuery = result.data;
        } else if (source === 'params') {
            req.validatedParams = result.data;
        } else {
            req.body = result.data;
        }

        return next();
    };
}

module.exports = validate;
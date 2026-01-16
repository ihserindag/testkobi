const { z } = require('zod');
const { error: errorResponse } = require('../utils/response');

const validate = (schema) => (req, res, next) => {
    try {
        // If the schema is a standard Zod object, we validate req.body by default
        // But if it's a "wrapped" schema with keys like 'body', 'params', 'query',
        // we can validate those specific parts.

        let dataToValidate = req.body;

        // Check if schema has specific parts
        if (schema instanceof z.ZodObject && (schema.shape.body || schema.shape.query || schema.shape.params)) {
            dataToValidate = {
                body: req.body,
                query: req.query,
                params: req.params
            };
        }

        schema.parse(dataToValidate);
        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            const firstError = error.errors[0];
            const message = firstError ? firstError.message : 'Validasyon Hatası';

            return res.status(400).json(errorResponse(
                message,
                400,
                error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message
                }))
            ));
        }
        next(error);
    }
};

module.exports = validate;

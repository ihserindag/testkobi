const { error } = require('./response');

const validate = (schema) => (req, res, next) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (err) {
        return res.status(400).json(error(
            'Geçersiz veri girişi',
            400,
            err.errors.map(e => ({ path: e.path, message: e.message }))
        ));
    }
};

module.exports = validate;

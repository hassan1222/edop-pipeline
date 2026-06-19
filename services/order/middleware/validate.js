const { createValidationError } = require('../errors');

function validate(validatorFn) {
  return (req, res, next) => {
    const result = validatorFn(req.body);
    if (!result.isValid) {
      const message = result.errors.map(e => e.message).join(' ');
      return next(createValidationError(message, result.errors));
    }
    next();
  };
}

module.exports = validate;

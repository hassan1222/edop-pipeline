function isInteger(value) {
  return typeof value === 'number' && Number.isInteger(value);
}

function validateCreateOrder(body) {
  const errors = [];

  if (!body) {
    errors.push({ field: 'body', message: 'Request body is required.' });
    return { isValid: false, errors };
  }

  const { productId, quantity, idempotencyToken } = body;

  // 1. Validate productId
  if (productId === undefined || productId === null) {
    errors.push({ field: 'productId', message: 'Product ID is required.' });
  } else if (!isInteger(productId) && isNaN(Number(productId))) {
    errors.push({ field: 'productId', message: 'Product ID must be an integer.' });
  } else {
    const num = Number(productId);
    if (!Number.isInteger(num) || num <= 0) {
      errors.push({ field: 'productId', message: 'Product ID must be a positive integer.' });
    }
  }

  // 2. Validate quantity
  if (quantity === undefined || quantity === null) {
    errors.push({ field: 'quantity', message: 'Quantity is required.' });
  } else if (!isInteger(quantity) && isNaN(Number(quantity))) {
    errors.push({ field: 'quantity', message: 'Quantity must be an integer.' });
  } else {
    const num = Number(quantity);
    if (!Number.isInteger(num) || num <= 0) {
      errors.push({ field: 'quantity', message: 'Quantity must be a positive integer.' });
    }
  }

  // 3. Validate idempotencyToken
  if (!idempotencyToken) {
    errors.push({ field: 'idempotencyToken', message: 'Idempotency token is required.' });
  } else if (typeof idempotencyToken !== 'string' || idempotencyToken.trim() === '') {
    errors.push({ field: 'idempotencyToken', message: 'Idempotency token must be a non-empty string.' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateUpdatePreferences(body) {
  const errors = [];

  if (!body) {
    errors.push({ field: 'body', message: 'Request body is required.' });
    return { isValid: false, errors };
  }

  const { emailEnabled, pushEnabled } = body;

  // 1. Validate emailEnabled
  if (emailEnabled === undefined || emailEnabled === null) {
    errors.push({ field: 'emailEnabled', message: 'Email enabled setting is required.' });
  } else if (typeof emailEnabled !== 'boolean') {
    errors.push({ field: 'emailEnabled', message: 'Email enabled must be a boolean.' });
  }

  // 2. Validate pushEnabled
  if (pushEnabled === undefined || pushEnabled === null) {
    errors.push({ field: 'pushEnabled', message: 'Push enabled setting is required.' });
  } else if (typeof pushEnabled !== 'boolean') {
    errors.push({ field: 'pushEnabled', message: 'Push enabled must be a boolean.' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateCreateOrder,
  validateUpdatePreferences,
};

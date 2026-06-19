const orderService = require('../services/order');

function parseUserData(req) {
  let username = 'guest';
  let role = 'user';
  const userDataHeader = req.headers['x-user-data'];
  if (userDataHeader) {
    try {
      const userData = JSON.parse(userDataHeader);
      if (userData.username) username = userData.username;
      if (userData.role) role = userData.role;
    } catch (e) {
      console.warn('Failed to parse user data header in Order Controller:', e.message);
    }
  }
  return { username, role };
}

async function createOrder(req, res, next) {
  const { productId, quantity, idempotencyToken } = req.body;
  const { username } = parseUserData(req);

  try {
    const result = await orderService.createOrder(
      productId, 
      quantity, 
      idempotencyToken, 
      username
    );
    res.status(result.isDuplicate ? 200 : 201).json(result.data);
  } catch (err) {
    next(err);
  }
}

async function getOrderById(req, res, next) {
  const { id } = req.params;
  try {
    const order = await orderService.getOrderById(id);
    res.json(order);
  } catch (err) {
    next(err);
  }
}

async function getPreferences(req, res, next) {
  const { username } = parseUserData(req);
  try {
    const preferences = await orderService.getPreferences(username);
    res.json(preferences);
  } catch (err) {
    next(err);
  }
}

async function updatePreferences(req, res, next) {
  const { username } = parseUserData(req);
  const { emailEnabled, pushEnabled } = req.body;

  try {
    const result = await orderService.updatePreferences(username, { emailEnabled, pushEnabled });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getSystemLogs(req, res, next) {
  try {
    const logs = await orderService.getSystemLogs();
    res.json(logs);
  } catch (err) {
    next(err);
  }
}

async function getNotifications(req, res, next) {
  const { username, role } = parseUserData(req);
  try {
    const notifications = await orderService.getNotifications(username, role);
    res.json(notifications);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  getOrderById,
  getPreferences,
  updatePreferences,
  getSystemLogs,
  getNotifications,
};

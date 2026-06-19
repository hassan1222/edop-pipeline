const express = require('express');
const http = require('http');
const authenticateJWT = require('../middleware/auth');
const config = require('../config');

const router = express.Router();

const ORDER_SERVICE = config.services.order;
const SEARCH_SERVICE = config.services.search;
const INVENTORY_SERVICE = config.services.inventory;

// Proxy Request Helper
async function proxyRequest(targetUrl, req, res) {
  const url = `${targetUrl}${req.originalUrl.replace('/api', '')}`;
  const method = req.method;
  
  // Clone incoming headers and strip troublesome ones
  const headers = { ...req.headers };
  delete headers.host;
  delete headers['content-length'];
  delete headers['content-type']; // Prevent duplicate Content-Type header appending
  delete headers['transfer-encoding'];
  delete headers['connection'];
  
  console.log(`[Gateway] Proxying ${method} ${req.originalUrl} to ${url}. Body:`, req.body);
  try {
    const response = await fetch(url, {
      method,
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        'x-user-data': JSON.stringify(req.user || {}),
      },
      body: method !== 'GET' && method !== 'DELETE' ? JSON.stringify(req.body) : undefined,
    });
    
    const data = await response.json().catch(() => null);
    console.log(`[Gateway] Downstream response from ${url} status: ${response.status}. Data:`, data);
    res.status(response.status).json(data || { message: 'Proxy success' });
  } catch (err) {
    console.error(`[PROXY ERROR]: ${url}`, err.message, '\nStack:', err.stack, '\nCause:', err.cause ? (err.cause.stack || err.cause.message || err.cause) : 'None');
    res.status(502).json({ error: 'Bad Gateway', message: `Service at ${targetUrl} is unreachable.` });
  }
}

// Admin restriction middleware
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Forbidden', message: 'Admin access required.' });
  }
}

// Route mappings
router.get('/products', (req, res) => proxyRequest(ORDER_SERVICE, req, res));
router.post('/orders', authenticateJWT, (req, res) => proxyRequest(ORDER_SERVICE, req, res));
router.get('/orders/:id', authenticateJWT, (req, res) => proxyRequest(ORDER_SERVICE, req, res));
router.get('/search', authenticateJWT, (req, res) => proxyRequest(SEARCH_SERVICE, req, res));
router.get('/inventory', authenticateJWT, (req, res) => proxyRequest(INVENTORY_SERVICE, req, res));

// Logs and Preferences
router.get('/logs', authenticateJWT, requireAdmin, (req, res) => proxyRequest(ORDER_SERVICE, req, res));
router.get('/preferences', authenticateJWT, (req, res) => proxyRequest(ORDER_SERVICE, req, res));
router.put('/preferences', authenticateJWT, (req, res) => proxyRequest(ORDER_SERVICE, req, res));
router.get('/notifications', authenticateJWT, (req, res) => proxyRequest(ORDER_SERVICE, req, res));

module.exports = router;

const express = require('express');
const jwt = require('jsonwebtoken');
const config = require('../config');

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Mock authentication - accept admin/admin or guest/guest
  if ((username === 'admin' && password === 'admin') || (username === 'guest' && password === 'guest')) {
    const role = username === 'admin' ? 'admin' : 'user';
    const token = jwt.sign({ username, role }, config.jwtSecret, { expiresIn: '2h' });
    return res.json({ token, role, username });
  }

  return res.status(400).json({ error: 'Invalid credentials. Use admin/admin or guest/guest.' });
});

module.exports = router;

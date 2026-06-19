const { redis } = require('shared');

async function rateLimiter(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
  const key = `rate:${ip}`;
  
  try {
    const current = await redis.client.incr(key);
    if (current === 1) {
      // Set TTL to 60 seconds on first request
      await redis.client.expire(key, 60);
    }
    
    // Limit to 60 requests per minute
    if (current > 60) {
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again after a minute.',
      });
    }
    
    // Set headers
    res.setHeader('X-RateLimit-Limit', 60);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, 60 - current));
    next();
  } catch (err) {
    console.error('[Gateway RateLimiter Error]:', err.message);
    // Fail-open to avoid locking out users if Redis goes down
    next();
  }
}

module.exports = rateLimiter;

const http = require('http');

async function makeRequest(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data ? JSON.parse(data) : null
          });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, rawBody: data });
        }
      });
    });

    req.on('error', (err) => reject(err));
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function run() {
  console.log('--- STARTING VERIFICATION TESTING ---');

  // 1. Log in
  console.log('1. Logging in as admin...');
  const loginRes = await makeRequest({
    host: 'localhost',
    port: 8000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'admin', password: 'admin' });

  if (loginRes.status !== 200) {
    console.error('Failed to log in:', loginRes.body);
    process.exit(1);
  }
  const token = loginRes.body.token;
  console.log('Login success. Token obtained.');

  // 2. Get initial preferences
  console.log('\n2. Fetching current user preferences...');
  const getPref1 = await makeRequest({
    host: 'localhost',
    port: 8000,
    path: '/api/preferences',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  console.log('Current Preferences:', getPref1.body);

  // 3. Update preferences
  console.log('\n3. Updating user preferences (Email: true, Push: true)...');
  const updatePref = await makeRequest({
    host: 'localhost',
    port: 8000,
    path: '/api/preferences',
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  }, { emailEnabled: true, pushEnabled: true });
  console.log('Update preferences response:', updatePref.body);

  // 4. Fetch preferences again to verify
  console.log('\n4. Re-fetching user preferences to check persistence...');
  const getPref2 = await makeRequest({
    host: 'localhost',
    port: 8000,
    path: '/api/preferences',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  console.log('Verified Preferences:', getPref2.body);

  // 5. Submit an order
  console.log('\n5. Submitting an order...');
  const orderRes = await makeRequest({
    host: 'localhost',
    port: 8000,
    path: '/api/orders',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  }, {
    productId: 1,
    quantity: 2,
    idempotencyToken: 'verify-test-token-' + Date.now()
  });
  console.log('Order creation response:', orderRes.body);

  // 6. Fetch notification logs
  console.log('\n6. Fetching system notification logs...');
  const notificationsRes = await makeRequest({
    host: 'localhost',
    port: 8000,
    path: '/api/notifications',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  console.log('Notification Logs (Sample size 3):', (notificationsRes.body || []).slice(0, 3));

  console.log('\n--- VERIFICATION COMPLETED ---');
}

run().catch(console.error);

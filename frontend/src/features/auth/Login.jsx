import React from 'react';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';

function Login({ loginUser, setLoginUser, loginPass, setLoginPass, errorMsg, onSubmit }) {
  return (
    <div style={{ maxWidth: '450px', margin: '4rem auto' }} className="glass-card pulse-animation">
      <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', fontWeight: 800 }}>Welcome to EDOP</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '2.5rem' }}>
        Please authenticate via the API Gateway to access the distributed ordering and analytics dashboard.
      </p>
      <form onSubmit={onSubmit}>
        <InputField 
          label="Username"
          type="text" 
          value={loginUser} 
          onChange={(e) => setLoginUser(e.target.value)} 
          required 
        />
        <InputField 
          label="Password"
          type="password" 
          value={loginPass} 
          onChange={(e) => setLoginPass(e.target.value)} 
          required 
        />
        {errorMsg && (
          <p style={{ color: 'var(--color-danger)', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
            {errorMsg}
          </p>
        )}
        <Button 
          type="submit" 
          variant="primary" 
          style={{ width: '100%', marginTop: '1rem' }}
        >
          Authenticate
        </Button>
      </form>
      <div style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Default accounts: <code>admin/admin</code> (Full access) or <code>guest/guest</code>
      </div>
    </div>
  );
}

export default Login;

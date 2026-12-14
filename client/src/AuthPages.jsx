
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '') + '/auth';

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '13px',
  border: '1px solid var(--border-color)',
  borderRadius: '5px',
  fontSize: '15px',
  backgroundColor: 'var(--white-color)',
  outline: 'none'
};

const passwordWrapperStyle = {
  position: 'relative',
  width: '100%'
};

const eyeButtonStyle = {
  position: 'absolute',
  right: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  fontSize: '19px',
  padding: '5px'
};

const buttonStyle = {
  width: '100%',
  padding: '14px',
  border: 'none',
  borderRadius: '5px',
  backgroundColor: 'var(--main-color)',
  color: 'white',
  fontWeight: 'bold',
  cursor: 'pointer',
  fontSize: '15px'
};

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder
}) {
  return (
    <label style={{ display: 'block', textAlign: 'left' }}>
      <span style={{ display: 'block', marginBottom: '7px' }}>
        {label}
      </span>

      <div style={passwordWrapperStyle}>
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
          style={{ ...inputStyle, paddingRight: '48px' }}
        />

        <button
          type="button"
          onClick={onToggle}
          style={eyeButtonStyle}
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? '🙈' : '👁️'}
        </button>
      </div>
    </label>
  );
}

// CUSTOMER REGISTRATION
export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleRegister(event) {
    event.preventDefault();

    setError('');

    if (password !== confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setSuccess(true);

      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');

    } catch (err) {
      console.error('Registration error:', err);

      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please make sure your backend is running.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      style={{
        maxWidth: '480px',
        margin: '55px auto',
        padding: '30px 22px',
        textAlign: 'center',
        minHeight: '450px'
      }}
    >
      <p className="cs-eyebrow">CHRIS-STORE</p>

      {success ? (
        <div style={{ marginTop: '35px' }}>
          <h1>ACCOUNT SUCCESSFULLY CREATED!</h1>

          <p style={{ color: 'green', margin: '20px 0' }}>
            Your account has been created successfully.
            You can now log in to your account.
          </p>

          <button
            type="button"
            onClick={() => navigate('/login')}
            style={buttonStyle}
          >
            LOGIN
          </button>
        </div>
      ) : (
        <>
          <h1>Create Your Account</h1>
          <p>Join CHRIS-STORE and discover elegant collections.</p>

          <form
            onSubmit={handleRegister}
            style={{
              display: 'grid',
              gap: '18px',
              marginTop: '30px'
            }}
          >
            <label style={{ display: 'block', textAlign: 'left' }}>
              <span style={{ display: 'block', marginBottom: '7px' }}>
                Full Name
              </span>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                required
                style={inputStyle}
              />
            </label>

            <label style={{ display: 'block', textAlign: 'left' }}>
              <span style={{ display: 'block', marginBottom: '7px' }}>
                Email Address
              </span>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                required
                style={inputStyle}
              />
            </label>

            <PasswordField
              label="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              visible={showPassword}
              onToggle={() => setShowPassword(!showPassword)}
              placeholder="Create a password"
            />

            <PasswordField
              label="Confirm Password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
              placeholder="Confirm your password"
            />

            {error && (
              <p style={{ color: 'red', textAlign: 'left' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                ...buttonStyle,
                opacity: loading ? 0.6 : 1
              }}
            >
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          <p style={{ marginTop: '22px' }}>
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </>
      )}
    </section>
  );
}

// CUSTOMER LOGIN
export function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();

    setError('');

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      if (!data.token || !data.user) {
        throw new Error('Login response was incomplete. Please try again.');
      }

      localStorage.setItem('chris-store-token', data.token);
      localStorage.setItem('chris-store-user', JSON.stringify(data.user));

      navigate('/');

    } catch (err) {
      console.error('Login error:', err);

      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please make sure your backend is running.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      style={{
        maxWidth: '450px',
        margin: '55px auto',
        padding: '30px 22px',
        textAlign: 'center',
        minHeight: '400px'
      }}
    >
      <p className="cs-eyebrow">CHRIS-STORE</p>
      <h1>Welcome Back</h1>
      <p>Log in to your CHRIS-STORE account.</p>

      <form
        onSubmit={handleLogin}
        style={{
          display: 'grid',
          gap: '20px',
          marginTop: '30px'
        }}
      >
        <label style={{ display: 'block', textAlign: 'left' }}>
          <span style={{ display: 'block', marginBottom: '7px' }}>
            Email Address
          </span>

          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            required
            style={inputStyle}
          />
        </label>

        <PasswordField
          label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          visible={showPassword}
          onToggle={() => setShowPassword(!showPassword)}
          placeholder="Enter your password"
        />

        {error && (
          <p style={{ color: 'red', textAlign: 'left' }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...buttonStyle,
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? 'LOGGING IN...' : 'LOGIN'}
        </button>
      </form>

      <p style={{ marginTop: '22px' }}>
        Don't have an account? <Link to="/register">Create one here</Link>
      </p>
    </section>
  );
}

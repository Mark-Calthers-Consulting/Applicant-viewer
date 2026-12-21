import { useEffect, useRef, useState } from 'react';
import logo from '../assets/logo.png';
import styles from './PasswordGate.module.css';

const SESSION_KEY = 'mcc-directory-access';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

function getSessionExpiry() {
  try {
    const expiresAt = Number(sessionStorage.getItem(SESSION_KEY));
    if (Number.isFinite(expiresAt) && expiresAt > Date.now()) return expiresAt;
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // A password can still unlock this page when storage is unavailable.
  }
  return null;
}

function PasswordGate({ children }) {
  const [expiresAt, setExpiresAt] = useState(getSessionExpiry);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const passwordInput = useRef(null);

  useEffect(() => {
    if (!expiresAt) return;

    let timeout;
    function checkExpiry() {
      clearTimeout(timeout);
      const remaining = expiresAt - Date.now();
      if (remaining > 0) {
        timeout = setTimeout(checkExpiry, remaining);
        return;
      }

      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch {
        // The in-memory session expires even if storage is unavailable.
      }
      setSessionExpired(true);
      setExpiresAt(null);
    }

    checkExpiry();
    window.addEventListener('focus', checkExpiry);
    document.addEventListener('visibilitychange', checkExpiry);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('focus', checkExpiry);
      document.removeEventListener('visibilitychange', checkExpiry);
    };
  }, [expiresAt]);

  function handleSubmit(event) {
    event.preventDefault();

    if (password !== 'markcalthers') {
      setError('Incorrect password. Please try again.');
      passwordInput.current?.focus();
      passwordInput.current?.select();
      return;
    }

    const nextExpiry = Date.now() + SESSION_DURATION_MS;
    try {
      sessionStorage.setItem(SESSION_KEY, String(nextExpiry));
    } catch {
      // Access still works for this page when browser storage is unavailable.
    }
    setPassword('');
    setSessionExpired(false);
    setExpiresAt(nextExpiry);
  }

  if (expiresAt) return children;

  return (
    <main className={styles.screen}>
      <section className={styles.panel} aria-labelledby="access-title">
        <img src={logo} className={styles.logo} alt="Mark Calthers Consulting Limited" />
        <div className={styles.introduction}>
          <p className={styles.eyebrow}>MCC Talent Directory</p>
          <h1 id="access-title">Welcome back</h1>
          <p role={sessionExpired ? 'status' : undefined}>
            {sessionExpired
              ? 'Your session has expired. Enter the password to continue.'
              : 'Enter the password to access the talent directory.'}
          </p>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <label htmlFor="directory-password">Password</label>
          <input
            ref={passwordInput}
            id="directory-password"
            name="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            value={password}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'password-error' : undefined}
            onChange={event => {
              setPassword(event.target.value);
              setError('');
            }}
          />
          {error && <p id="password-error" className={styles.error} role="alert">{error}</p>}
          <button type="submit">Open directory <span aria-hidden="true">→</span></button>
        </form>
      </section>
    </main>
  );
}

export default PasswordGate;

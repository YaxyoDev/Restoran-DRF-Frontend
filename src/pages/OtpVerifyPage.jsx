import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';

export default function OtpVerifyPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || '');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = useRef([]);

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits.');
      return;
    }

    setSubmitting(true);
    try {
      await authApi.verifyOtp({ email: email.trim(), code });
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-11 h-11 rounded-lg bg-terracotta text-on-terracotta flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              skillet
            </span>
          </div>
          <span className="font-headline text-headline-md text-on-background">Tava</span>
        </div>

        <main className="bg-surface text-on-surface border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
          <header className="flex flex-col items-center text-center gap-2">
            <div className="w-12 h-12 rounded-full bg-terracotta-soft text-on-terracotta-soft flex items-center justify-center mb-1">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                mark_email_read
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">Check your email</h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Enter the 6-digit verification code sent to{' '}
              <span className="font-label text-label-lg text-on-surface">
                {email || 'your email'}
              </span>
            </p>
          </header>

          {error && (
            <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-3.5 py-2.5 font-body text-body-md">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {!location.state?.email && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="amira@tava.kitchen"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>
            )}

            <fieldset className="flex flex-col gap-2">
              <legend className="font-label text-label-md text-on-surface text-center mb-2">
                Enter verification code
              </legend>
              <div className="grid grid-cols-6 gap-2 sm:gap-3">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`Digit ${idx + 1}`}
                    value={digit}
                    placeholder="•"
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="w-full h-12 sm:h-14 text-center rounded border border-outline-variant bg-surface font-mono text-mono-lg text-on-surface tabular-nums placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none transition-colors duration-state-change"
                  />
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">
                {submitting ? 'Verifying...' : 'Verify Email'}
              </span>
            </button>
          </form>

          <footer className="pt-4 border-t border-outline-variant flex items-center justify-between gap-2">
            <Link
              to="/register"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Register</span>
            </Link>
            <Link
              to="/login"
              className="font-label text-label-md text-primary hover:text-primary-hover"
            >
              Sign In
            </Link>
          </footer>
        </main>
      </div>
    </div>
  );
}

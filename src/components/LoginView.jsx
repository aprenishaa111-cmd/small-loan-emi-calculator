import { useState } from 'react';
import { ArrowRight, Sparkles, Lock, Mail, User, X, ShieldCheck } from 'lucide-react';
import DotGrid from './DotGrid';

const TITLE_WORDS = [
  { text: 'Plan', breakAfter: false },
  { text: 'Your', breakAfter: false },
  { text: 'Loans', breakAfter: false },
  { text: '&', breakAfter: false },
  { text: 'EMIs', breakAfter: true },
  { text: 'with', breakAfter: false },
  { text: 'Clarity', breakAfter: false },
];

function InteractiveTitle() {
  let letterCounter = 0;

  return (
    <h1 className="hero-title-big" aria-label="Plan Your Loans & EMIs with Clarity">
      {TITLE_WORDS.map((word, wIdx) => (
        <span key={wIdx} className="word-group">
          <span className="word-span">
            {Array.from(word.text).map((char, cIdx) => {
              const idx = letterCounter;
              letterCounter += 1;
              return (
                <span
                  key={cIdx}
                  className="letter-char"
                  style={{ '--letter-delay': `${idx * 28}ms` }}
                >
                  {char}
                </span>
              );
            })}
          </span>
          {word.breakAfter && <br className="title-break" />}
        </span>
      ))}
    </h1>
  );
}

export default function LoginView({ onLogin }) {
  const [authMode, setAuthMode] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openAuth = (mode) => {
    setError('');
    setAuthMode(mode);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (authMode === 'signup' && !name.trim()) {
      setError('Please enter your full name to create an account.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    const displayName =
      name.trim() || email.split('@')[0].replace(/[._-]+/g, ' ');
    setError('');
    setIsSubmitting(true);
    setTimeout(() => {
      onLogin({
        name: displayName,
        email: email.trim(),
        isGuest: false,
      });
    }, 300);
  };

  const handleGuestDemo = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      onLogin({
        name: 'Reviewer (Demo)',
        email: 'demo@creditsamadhaan.com',
        isGuest: true,
      });
    }, 250);
  };

  return (
    <div className="hero-landing">
      <div className="dotgrid-layer">
        <DotGrid
          dotSize={2.2}
          gap={26}
          baseColor="rgba(125, 211, 252, 0.22)"
          activeColor="#7dd3fc"
          proximity={125}
          shockRadius={180}
          shockStrength={10}
        />
      </div>
      <div className="hero-overlay" />

      {!authMode ? (
        <div className="hero-content anim-fade-up">
          <InteractiveTitle />

          <p className="hero-desc-big sentence-reveal">
            Interactive EMI breakdown, interest vs. principal insights, and instant repayment schedules in one place.
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-hero-login"
              onClick={() => openAuth('login')}
            >
              <span>Login</span>
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              className="btn-hero-signup"
              onClick={() => openAuth('signup')}
            >
              <span>Sign Up</span>
            </button>
          </div>
        </div>
      ) : (
        <div className={`login-card anim-fade-up ${isSubmitting ? 'fade-out' : ''}`}>
          <div className="auth-card-top">
            <div className="brand-pill">
              <ShieldCheck size={16} />
              <span>{authMode === 'login' ? 'Member Login' : 'Create Account'}</span>
            </div>
            <button
              type="button"
              className="btn-close-auth"
              aria-label="Close"
              onClick={() => setAuthMode(null)}
            >
              <X size={18} />
            </button>
          </div>

          <h1>{authMode === 'login' ? 'Welcome Back' : 'Get Started'}</h1>
          <p className="subtitle">
            {authMode === 'login'
              ? 'Sign in to access your interactive EMI calculator and repayment schedule.'
              : 'Sign up to personalize your loan scenarios and EMI breakdown.'}
          </p>

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {authMode === 'signup' && (
              <div className="field-group">
                <label htmlFor="user-name">Full Name</label>
                <div className="input-icon-wrap">
                  <User size={18} className="field-icon" />
                  <input
                    id="user-name"
                    type="text"
                    placeholder="e.g., Prenishaa A"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                  />
                </div>
              </div>
            )}

            <div className="field-group">
              <label htmlFor="user-email">Email Address</label>
              <div className="input-icon-wrap">
                <Mail size={18} className="field-icon" />
                <input
                  id="user-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                />
              </div>
            </div>

            {error && <div className="error-banner shake">{error}</div>}

            <button type="submit" className="btn-primary">
              <span>{authMode === 'login' ? 'Login & Continue' : 'Sign Up & Continue'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="switch-auth-text">
            {authMode === 'login' ? (
              <>
                New here?{' '}
                <button type="button" className="link-btn" onClick={() => openAuth('signup')}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button type="button" className="link-btn" onClick={() => openAuth('login')}>
                  Login
                </button>
              </>
            )}
          </div>

          <div className="divider">
            <span>or</span>
          </div>

          <button type="button" onClick={handleGuestDemo} className="btn-secondary">
            <Sparkles size={16} />
            <span>Continue as Guest (1-Click Demo)</span>
          </button>

          <p className="security-note">
            <Lock size={13} /> Client-side session only • Instant calculations
          </p>
        </div>
      )}
    </div>
  );
}
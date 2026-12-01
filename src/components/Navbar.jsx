import { Calculator, RotateCcw, LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout, onReset }) {
  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase();

  return (
    <header className="top-navbar">
      <div className="nav-container">
        <div className="brand-block">
          <div className="brand-badge">
            <Calculator size={19} />
          </div>
          <div>
            <span className="brand-title">EMI Studio</span>
            <span className="brand-subtitle">Loan Repayment Planner</span>
          </div>
        </div>

        <div className="nav-right">
          <button type="button" onClick={onReset} className="btn-reset">
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>

          <div className="user-chip" title={user?.email}>
            <span className="user-avatar">{initial}</span>
            <span className="user-name">{user?.name}</span>
          </div>

          <button type="button" onClick={onLogout} className="btn-logout">
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
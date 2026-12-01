import { useState } from 'react';
import Navbar from './components/Navbar';
import LoginView from './components/LoginView';
import EmiCalculator from './components/EmiCalculator';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <div className="app-root">
      {!user ? (
        <LoginView onLogin={(userData) => setUser(userData)} />
      ) : (
        <div className="app-shell">
          <Navbar
            user={user}
            onLogout={() => setUser(null)}
            onReset={() => setResetSignal((prev) => prev + 1)}
          />
          <main className="main-container">
            <EmiCalculator key={resetSignal} />
          </main>
        </div>
      )}
    </div>
  );
}
import { useState } from 'react';
import Cashier from './Cashier.jsx';
import Cook from './Cook.jsx';

export default function App() {
  const [role, setRole] = useState(() => localStorage.getItem('role') || null);

  function chooseRole(next) {
    localStorage.setItem('role', next);
    setRole(next);
  }

  function leave() {
    localStorage.removeItem('role');
    setRole(null);
  }

  if (role === 'cashier') {
    return <Cashier onLeave={leave} />;
  }

  if (role === 'cook') {
    return <Cook onLeave={leave} />;
  }

  return (
    <div className="app-shell">
      <div className="role-screen">
        <div>
          <p className="brand brand-lg">Sandwich<br />Commande</p>
          <p className="muted">Choisis ton rôle pour commencer. Simple, rapide, en français.</p>
        </div>
        <div className="role-grid">
          <button className="role-card" type="button" onClick={() => chooseRole('cashier')}>
            <strong>Caissier</strong>
            <span>Entrer les commandes clients</span>
          </button>
          <button className="role-card" type="button" onClick={() => chooseRole('cook')}>
            <strong>Cuisinier</strong>
            <span>Préparer et confirmer les commandes</span>
          </button>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router';
import Logo from '../components/Logo.jsx';
import { api } from '../lib/api.js';
import { AdminContext } from './context.js';
import Dashboard from './Dashboard.jsx';
import GameForm from './GameForm.jsx';
import Games from './Games.jsx';
import Login from './Login.jsx';
import Orders from './Orders.jsx';
import ServicesAdmin from './ServicesAdmin.jsx';
import Settings from './Settings.jsx';
import './admin.css';

export default function Admin() {
  const [username, setUsername] = useState(undefined);
  const [newOrders, setNewOrders] = useState(0);
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState(null);

  const checkSession = useCallback(async () => {
    setError(null);
    try {
      setUsername((await api.get('/auth/me')).username);
    } catch (e) {
      setError(e.message);
    }
  }, []);
  const refreshCount = useCallback(async () => {
    setNewOrders((await api.get('/admin/orders/new-count')).count);
  }, []);

  // Session expirée : retour à l'écran de connexion.
  const explain = useCallback((e) => {
    if (e.status === 401) setUsername(null);
    return e;
  }, []);

  useEffect(() => { checkSession(); }, [checkSession]);
  useEffect(() => {
    if (!username) return;
    refreshCount().catch(() => {});
    api.get('/settings').then(setSettings, (e) => setError(e.message));
  }, [username, refreshCount]);

  const context = useMemo(() => ({
    settings,
    setSettings,
    newOrders,
    refreshCount,
    explain,
  }), [settings, newOrders, refreshCount, explain]);

  if (error) return <div className="b rien"><p className="err" role="alert">{error}</p><button className="btn" onClick={() => location.reload()}>Réessayer</button></div>;
  if (username === undefined) return <p className="b">Chargement…</p>;
  if (username === null) return <Login onSuccess={checkSession} />;
  if (!settings) return <p className="b">Chargement…</p>;

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    setUsername(null);
    checkSession();
  };

  return (
    <AdminContext value={context}>
      <div className="admin">
        <header>
          <Link className="logo" to="/admin"><Logo /></Link>
          <nav aria-label="Backoffice">
            <NavLink to="/admin" end>Tableau de bord</NavLink>
            <NavLink to="/admin/commandes">Commandes {newOrders > 0 && <span className="pastille">{newOrders}</span>}</NavLink>
            <NavLink to="/admin/jeux">Jeux</NavLink>
            <NavLink to="/admin/services">Services</NavLink>
            <NavLink to="/admin/reglages">Réglages</NavLink>
          </nav>
          <div className="compte">
            <Link to="/">Voir le site</Link>
            <button onClick={logout}>Déconnexion</button>
          </div>
        </header>
        <main>
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="commandes" element={<Orders />} />
            <Route path="jeux" element={<Games />} />
            <Route path="jeux/nouveau" element={<GameForm key="nouveau" />} />
            <Route path="jeux/:id" element={<GameForm />} />
            <Route path="services" element={<ServicesAdmin />} />
            <Route path="reglages" element={<Settings />} />
            <Route path="*" element={<p>Cette page n'existe pas.</p>} />
          </Routes>
        </main>
      </div>
    </AdminContext>
  );
}

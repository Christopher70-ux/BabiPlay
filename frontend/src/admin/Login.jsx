import { useState } from 'react';
import { Link } from 'react-router';
import Field from '../components/Field.jsx';
import Title from '../components/Title.jsx';
import { api } from '../lib/api.js';

export default function Login({ onSuccess }) {
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await api.post('/auth/login', new URLSearchParams(new FormData(e.currentTarget)));
      await onSuccess();
    } catch (failure) {
      setError(failure.status === 401 ? 'Identifiant ou mot de passe incorrect.' : failure.message);
      setSending(false);
    }
  };

  return (
    <main className="connexion">
      <form onSubmit={submit}>
        <Title tab="Connexion">Backoffice</Title>
        <Field label="Identifiant"><input name="username" autoComplete="username" required /></Field>
        <Field label="Mot de passe"><input name="password" type="password" autoComplete="current-password" required /></Field>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={sending}>{sending ? 'Connexion…' : 'Se connecter'}</button>
        <Link to="/">Retour au site</Link>
      </form>
    </main>
  );
}

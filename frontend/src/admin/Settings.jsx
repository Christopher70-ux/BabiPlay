import { useState } from 'react';
import Field from '../components/Field.jsx';
import Title from '../components/Title.jsx';
import { api } from '../lib/api.js';
import { useAdmin } from './context.js';

export default function Settings() {
  const { settings, setSettings, explain } = useAdmin();
  const [form, setForm] = useState(settings);
  const [failure, setFailure] = useState(null);
  const [saved, setSaved] = useState(false);
  const errors = failure?.errors ?? {};

  const set = (name, value) => {
    setSaved(false);
    setForm({ ...form, [name]: value });
  };
  const text = (name) => ({ value: form[name] ?? '', onChange: (e) => set(name, e.target.value) });
  const save = async (e) => {
    e.preventDefault();
    setFailure(null);
    try {
      const updated = await api.put('/admin/settings', form);
      setSettings(updated);
      setForm(updated);
      setSaved(true);
    } catch (error) {
      setFailure(explain(error));
    }
  };

  return (
    <>
      <Title>Réglages</Title>
      <form className="bloc reglages" onSubmit={save} noValidate>
        <Field label="Numéro WhatsApp" error={errors.whatsapp} hint="Avec l'indicatif du pays, chiffres seulement, sans + ni espaces.">
          <input inputMode="numeric" {...text('whatsapp')} />
        </Field>
        <Field label="E-mail" error={errors.email}><input type="email" {...text('email')} /></Field>
        <div className="deux">
          <Field label="Pays" error={errors.country}><input maxLength={60} {...text('country')} /></Field>
          <Field label="Devise" error={errors.currency} hint="Affichée après chaque prix."><input maxLength={10} {...text('currency')} /></Field>
        </div>
        <label className="case">
          <input type="checkbox" checked={form.demoMode} onChange={(e) => set('demoMode', e.target.checked)} />
          Afficher le bandeau « Version de démonstration »
        </label>
        {failure && <p className="err" role="alert">{failure.message}</p>}
        <div className="actes"><button className="btn">Enregistrer</button><span role="status">{saved && 'Enregistré.'}</span></div>
      </form>
    </>
  );
}

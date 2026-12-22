import { useState } from 'react';
import Field from '../components/Field.jsx';
import Title from '../components/Title.jsx';
import { api } from '../lib/api.js';
import { useAdmin, useApi } from './context.js';

export default function ServicesAdmin() {
  const { data: services, error, reload } = useApi('/admin/services');
  const [adding, setAdding] = useState(false);
  if (error) return <p className="err" role="alert">{error}</p>;
  if (!services) return <p>Chargement…</p>;
  const next = Math.min(999, Math.max(0, ...services.map((s) => s.sortOrder)) + 1);

  return (
    <>
      <div className="tete"><Title>Services</Title>{!adding && <button className="btn" onClick={() => setAdding(true)}>Ajouter un service</button>}</div>
      {adding && (
        <ServiceEditor initial={{ title: '', description: '', sortOrder: next, published: true }}
          onDone={() => { setAdding(false); reload(); }} onCancel={() => setAdding(false)} />
      )}
      {services.map((s) => <ServiceEditor key={s.id} initial={s} onDone={reload} />)}
      {services.length === 0 && !adding && <p>Aucun service pour le moment.</p>}
    </>
  );
}

function ServiceEditor({ initial, onDone, onCancel }) {
  const { explain } = useAdmin();
  const [service, setService] = useState(initial);
  const [failure, setFailure] = useState(null);
  const [saved, setSaved] = useState(false);
  const errors = failure?.errors ?? {};

  const set = (name, value) => {
    setSaved(false);
    setService({ ...service, [name]: value });
  };
  const run = async (action) => {
    setFailure(null);
    try {
      await action();
      setSaved(true);
      onDone();
    } catch (e) {
      setFailure(explain(e));
    }
  };
  const save = (e) => {
    e.preventDefault();
    const body = { ...service, sortOrder: service.sortOrder === '' ? null : service.sortOrder };
    run(() => (service.id ? api.put(`/admin/services/${service.id}`, body) : api.post('/admin/services', body)));
  };
  const remove = () => {
    if (window.confirm(`Supprimer le service « ${initial.title} » ?`)) run(() => api.delete(`/admin/services/${service.id}`));
  };

  return (
    <form className="bloc" onSubmit={save} noValidate>
      <div className="nom-ordre">
        <Field label="Nom du service" error={errors.title}><input maxLength={100} value={service.title} onChange={(e) => set('title', e.target.value)} /></Field>
        <Field label="Ordre" error={errors.sortOrder}><input type="number" min="0" value={service.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} /></Field>
      </div>
      <Field label="Description" error={errors.description}><textarea rows={3} maxLength={1000} value={service.description} onChange={(e) => set('description', e.target.value)} /></Field>
      <label className="case"><input type="checkbox" checked={service.published} onChange={(e) => set('published', e.target.checked)} />Visible sur le site</label>
      {failure && <p className="err" role="alert">{failure.message}</p>}
      <div className="actes">
        <button className="btn">Enregistrer</button>
        {service.id
          ? <button type="button" className="lien danger" onClick={remove}>Supprimer</button>
          : <button type="button" className="lien" onClick={onCancel}>Annuler</button>}
        <span role="status">{saved && 'Enregistré.'}</span>
      </div>
    </form>
  );
}

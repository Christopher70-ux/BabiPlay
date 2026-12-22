import { useState } from 'react';
import { useSearchParams } from 'react-router';
import Title from '../components/Title.jsx';
import { api } from '../lib/api.js';
import { formatPrice } from '../lib/catalog.js';
import { useAdmin, useApi } from './context.js';

const STATUS = {
  NEW: { label: 'Nouvelle', filter: 'Nouvelles', color: 'orange', actions: [['CONFIRMED', 'Confirmer'], ['CANCELLED', 'Annuler']] },
  CONFIRMED: { label: 'Confirmée', filter: 'Confirmées', color: 'bleu', actions: [['DELIVERED', 'Marquer remise'], ['CANCELLED', 'Annuler']] },
  DELIVERED: { label: 'Remise', filter: 'Remises', color: 'vert', actions: [] },
  CANCELLED: { label: 'Annulée', filter: 'Annulées', color: '', actions: [] },
};
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

export default function Orders() {
  const { settings, explain, refreshCount } = useAdmin();
  const [params, setParams] = useSearchParams();
  const status = STATUS[params.get('statut')] ? params.get('statut') : '';
  const page = Math.max(0, Number(params.get('page')) || 0);
  const { data, error, reload } = useApi(`/admin/orders?page=${page}${status && `&status=${status}`}`);
  const [failure, setFailure] = useState(null);
  const [busy, setBusy] = useState(false);

  const goTo = (nextStatus, nextPage) => {
    setFailure(null);
    setParams({ ...(nextStatus && { statut: nextStatus }), ...(nextPage && { page: nextPage }) });
  };
  const change = async (order, next) => {
    if (next === 'CANCELLED' && !window.confirm(`Annuler la commande ${order.reference} ?`)) return;
    setBusy(true);
    setFailure(null);
    try {
      await api.put(`/admin/orders/${order.id}/status`, { status: next });
      await refreshCount();
    } catch (e) {
      setFailure({ id: order.id, message: explain(e).message });
    }
    reload();
    setBusy(false);
  };

  return (
    <>
      <Title>Commandes</Title>
      <p className="petit">Confirmer une commande retire les jeux du stock. L'annuler ensuite les y remet.</p>
      <div className="puces filtre-statut">
        {[['', { filter: 'Toutes' }], ...Object.entries(STATUS)].map(([value, s]) => (
          <button key={value} aria-pressed={value === status} onClick={() => goTo(value, 0)}>{s.filter}</button>
        ))}
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      {!data && !error && <p>Chargement…</p>}
      {data?.items.length === 0 && <p>Aucune commande ici pour le moment.</p>}
      {data?.items.map((o) => (
        <article className="bloc commande" key={o.id}>
          <div className="tete">
            <h2>{o.reference} <span className={`etat ${STATUS[o.status].color}`}>{STATUS[o.status].label}</span></h2>
            <span className="petit">{dateFormat.format(new Date(o.createdAt))}</span>
          </div>
          <div className="deux">
            <div>
              <b>{o.customerName}</b><br />
              <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a><br />
              {o.city}
              {o.note && <p className="note">« {o.note} »</p>}
            </div>
            <div>
              <ul>
                {o.lines.map((l, i) => (
                  <li key={i}><span>{l.quantity} × {l.title} ({l.platform})</span><span>{formatPrice(l.unitPrice * l.quantity, settings.currency)}</span></li>
                ))}
                <li className="somme"><span>Total</span><span>{formatPrice(o.total, settings.currency)}</span></li>
              </ul>
            </div>
          </div>
          {failure?.id === o.id && <p className="err" role="alert">{failure.message}</p>}
          {STATUS[o.status].actions.length > 0 && (
            <div className="actes">
              {STATUS[o.status].actions.map(([next, label]) => (
                <button key={next} className={next === 'CANCELLED' ? 'lien danger' : 'btn'} disabled={busy} onClick={() => change(o, next)}
                  aria-label={`${label} la commande ${o.reference}`}>{label}</button>
              ))}
            </div>
          )}
        </article>
      ))}
      {data?.totalPages > 1 && (
        <div className="pages">
          <button className="btn vide" disabled={page === 0} onClick={() => goTo(status, page - 1)}>Plus récentes</button>
          <span>Page {page + 1} sur {data.totalPages}</span>
          <button className="btn vide" disabled={page + 1 >= data.totalPages} onClick={() => goTo(status, page + 1)}>Plus anciennes</button>
        </div>
      )}
    </>
  );
}

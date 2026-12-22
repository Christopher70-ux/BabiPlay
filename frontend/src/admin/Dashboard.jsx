import { Link } from 'react-router';
import Title from '../components/Title.jsx';
import { useAdmin, useApi } from './context.js';

const LOW_STOCK = 2;

export default function Dashboard() {
  const { settings, newOrders } = useAdmin();
  const { data: games, error } = useApi('/admin/games');
  if (error) return <p className="err" role="alert">{error}</p>;
  if (!games) return <p>Chargement…</p>;

  const low = games
    .filter((g) => g.published)
    .flatMap((game) => game.offers.filter((o) => o.stock <= LOW_STOCK).map((offer) => ({ game, offer })))
    .sort((a, b) => a.offer.stock - b.offer.stock);
  const todo = [
    !settings.whatsapp && !settings.email && 'Ajoutez un numéro WhatsApp ou un e-mail pour que les clients puissent vous écrire.',
    !settings.country && 'Indiquez votre pays et vérifiez la devise.',
    settings.demoMode && 'Remplacez les jeux et les services d\'exemple, puis retirez le bandeau de démonstration.',
  ].filter(Boolean);

  return (
    <>
      <Title>Tableau de bord</Title>
      <div className="chiffres">
        <Link to="/admin/commandes?statut=NEW"><b>{newOrders}</b>{newOrders > 1 ? 'nouvelles commandes' : 'nouvelle commande'}</Link>
        <Link to="/admin/jeux"><b>{games.filter((g) => g.published).length}</b>jeux en vente</Link>
        <Link to="/admin/jeux"><b>{low.filter((l) => l.offer.stock === 0).length}</b>en rupture de stock</Link>
      </div>
      {todo.length > 0 && (
        <section className="bloc a-faire">
          <h2>Avant l'ouverture</h2>
          <ul>{todo.map((t) => <li key={t}>{t}</li>)}</ul>
          <Link className="btn" to="/admin/reglages">Ouvrir les réglages</Link>
        </section>
      )}
      <section className="bloc">
        <h2>Stock à surveiller</h2>
        {low.length === 0 ? <p>Tous les jeux en vente ont plus de {LOW_STOCK} exemplaires.</p> : (
          <table>
            <thead><tr><th>Jeu</th><th>Plateforme</th><th className="nb">Stock</th></tr></thead>
            <tbody>
              {low.map(({ game, offer }) => (
                <tr key={offer.id}>
                  <td><Link to={`/admin/jeux/${game.id}`}>{game.title}</Link></td>
                  <td>{offer.platform}</td>
                  <td className="nb">{offer.stock === 0 ? <span className="etat rouge">Rupture</span> : offer.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

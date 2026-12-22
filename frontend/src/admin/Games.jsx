import { useState } from 'react';
import { Link } from 'react-router';
import Cover from '../components/Cover.jsx';
import Field from '../components/Field.jsx';
import Title from '../components/Title.jsx';
import { formatPrice, searchGames } from '../lib/catalog.js';
import { useAdmin, useApi } from './context.js';

export default function Games() {
  const { settings } = useAdmin();
  const { data: games, error } = useApi('/admin/games');
  const [query, setQuery] = useState('');
  if (error) return <p className="err" role="alert">{error}</p>;
  if (!games) return <p>Chargement…</p>;
  const results = searchGames(games, { query, sort: 'nom' });

  return (
    <>
      <div className="tete"><Title>Jeux</Title><Link className="btn" to="/admin/jeux/nouveau">Ajouter un jeu</Link></div>
      <Field label="Rechercher"><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></Field>
      <p className="petit nombre" role="status">{results.length} sur {games.length}</p>
      <ul className="liste-jeux">
        {results.map(({ game }) => (
          <li key={game.id}>
            <Cover game={game} platform={game.offers[0].platform} />
            <div>
              <h2 className="mini"><Link to={`/admin/jeux/${game.id}`}>{game.title}</Link></h2>
              <span className="petit">{game.genre}</span>{' '}
              {!game.published && <span className="etat">Masqué</span>} {game.featured && <span className="etat bleu">À la une</span>}
            </div>
            <ul className="offres">
              {game.offers.map((o) => (
                <li key={o.id}>
                  <b>{o.platform}</b> {formatPrice(o.price, settings.currency)}{' '}
                  {o.stock === 0 ? <span className="etat rouge">Rupture</span> : <span className="petit">stock {o.stock}</span>}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

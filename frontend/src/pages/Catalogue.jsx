import { Link, useSearchParams } from 'react-router';
import Field from '../components/Field.jsx';
import GameCard from '../components/GameCard.jsx';
import Title from '../components/Title.jsx';
import { PLATFORMS, searchGames } from '../lib/catalog.js';
import { useShop } from '../lib/shop.jsx';

const SORTS = { une: 'À la une', bas: 'Prix croissant', haut: 'Prix décroissant', recent: 'Plus récents', nom: 'Nom' };

/** Le catalogue complet, ou le rayon d'une plateforme. Les filtres vivent dans l'adresse de la page. */
export default function Catalogue({ platform }) {
  const { games } = useShop();
  const [params, setParams] = useSearchParams();
  const filters = {
    platform,
    query: params.get('q') ?? '',
    genre: params.get('genre') ?? '',
    sort: params.get('tri') ?? 'une',
    inStock: params.has('stock'),
  };
  const results = searchGames(games, filters);
  const genres = [...new Set(games.map((g) => g.genre))].sort((a, b) => a.localeCompare(b, 'fr'));
  const search = params.size ? `?${params}` : '';

  const change = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <section className="b">
      <Title>{platform ? `Jeux ${platform}` : 'Catalogue'}</Title>
      {!platform && <p className="intro">Tous les jeux PS3, PS4 et PC réunis sur une seule page.</p>}
      <div className="filtres">
        <Field label="Rechercher">
          <input type="search" placeholder="Titre, studio ou genre" value={filters.query} onChange={(e) => change('q', e.target.value)} />
        </Field>
        <Field label="Genre">
          <select value={filters.genre} onChange={(e) => change('genre', e.target.value)}>
            <option value="">Tous</option>
            {genres.map((g) => <option key={g}>{g}</option>)}
          </select>
        </Field>
        <Field label="Trier par">
          <select value={filters.sort} onChange={(e) => change('tri', e.target.value)}>
            {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
      </div>
      <div className="puces">
        <Link to={`/catalogue${search}`} aria-current={platform ? undefined : 'page'}>Tout</Link>
        {PLATFORMS.map((p) => (
          <Link key={p} to={`/${p.toLowerCase()}${search}`} aria-current={p === platform ? 'page' : undefined}>{p}</Link>
        ))}
        <label className="case">
          <input type="checkbox" checked={filters.inStock} onChange={(e) => change('stock', e.target.checked && '1')} />
          En stock seulement
        </label>
      </div>
      <p className="petit nombre" role="status">{results.length} {results.length > 1 ? 'jeux' : 'jeu'}</p>
      {results.length > 0 ? (
        <ul className="grille">{results.map((r) => <GameCard key={r.game.id} {...r} />)}</ul>
      ) : (
        <div className="rien">
          <h2>Aucun jeu ne correspond</h2>
          <p>Essayez un autre mot ou retirez les filtres.</p>
          <button className="btn" onClick={() => setParams({}, { replace: true })}>Retirer les filtres</button>
        </div>
      )}
    </section>
  );
}

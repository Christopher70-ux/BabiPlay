import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Cover from '../components/Cover.jsx';
import Field from '../components/Field.jsx';
import { MOTIFS } from '../components/motifs.jsx';
import Title from '../components/Title.jsx';
import { api } from '../lib/api.js';
import { CONDITIONS, PLATFORMS } from '../lib/catalog.js';
import { useAdmin, useApi } from './context.js';

const EMPTY = {
  title: '', studio: '', releaseYear: '', genre: '', description: '', featured: false, published: true, imageUrl: null,
  coverTitle: '', coverMotif: 'eclair', coverColor: '#ff5a1f', coverAccent: '#ffd23f', coverDark: '#0a2a3f', offers: [],
};
const MOTIF_NAMES = {
  ballon: 'Ballon', voiture: 'Voiture', epee: 'Épée', ville: 'Ville', eclair: 'Éclair', viseur: 'Viseur', voile: 'Voilier',
  anneau: 'Anneaux', toile: 'Toile', soleil: 'Soleil', tour: 'Château', cubes: 'Cubes',
};

export default function GameForm() {
  const { id } = useParams();
  const { data: games, error } = useApi('/admin/games');
  if (error) return <p className="err" role="alert">{error}</p>;
  if (!games) return <p>Chargement…</p>;
  const game = id && games.find((g) => String(g.id) === id);
  if (id && !game) return <p>Ce jeu n'existe plus. <Link to="/admin/jeux">Retour aux jeux</Link></p>;
  return <Editor initial={game || EMPTY} genres={[...new Set(games.map((g) => g.genre))]} />;
}

function Editor({ initial, genres }) {
  const { explain, settings } = useAdmin();
  const navigate = useNavigate();
  const [game, setGame] = useState(initial);
  const [failure, setFailure] = useState(null);
  const [busy, setBusy] = useState(false);
  const errors = failure?.errors ?? {};

  const set = (name, value) => setGame((g) => ({ ...g, [name]: value }));
  const text = (name) => ({ value: game[name] ?? '', onChange: (e) => set(name, e.target.value) });
  const check = (name) => ({ type: 'checkbox', checked: game[name], onChange: (e) => set(name, e.target.checked) });

  const toggleOffer = (platform, on) => {
    // Une offre décochée puis recochée reprend ses valeurs d'origine.
    const offer = initial.offers.find((o) => o.platform === platform) ?? { platform, price: '', stock: 1, condition: null };
    const rest = game.offers.filter((o) => o.platform !== platform);
    set('offers', PLATFORMS.flatMap((p) => (p === platform && on ? [offer] : rest.filter((o) => o.platform === p))));
  };
  const setOffer = (platform, name, value) =>
    set('offers', game.offers.map((o) => (o.platform === platform ? { ...o, [name]: value } : o)));

  const run = async (action) => {
    setBusy(true);
    setFailure(null);
    try {
      await action();
    } catch (e) {
      setFailure(explain(e));
    }
    setBusy(false);
  };

  // Va au premier champ à corriger, une fois les messages affichés.
  useEffect(() => {
    if (failure) document.querySelector('.editeur [aria-invalid]')?.focus();
  }, [failure]);

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      const emptyToNull = (v) => (v === '' ? null : v);
      const body = {
        ...game,
        releaseYear: emptyToNull(game.releaseYear),
        offers: game.offers.map((o) => ({ ...o, price: emptyToNull(o.price), stock: emptyToNull(o.stock) })),
      };
      await (game.id ? api.put(`/admin/games/${game.id}`, body) : api.post('/admin/games', body));
      navigate('/admin/jeux');
    });
  };
  const remove = () => {
    if (!window.confirm(`Supprimer définitivement « ${initial.title} » ? Les commandes déjà reçues sont conservées.`)) return;
    run(async () => {
      await api.delete(`/admin/games/${game.id}`);
      navigate('/admin/jeux');
    });
  };
  const upload = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    run(async () => {
      const body = new FormData();
      body.append('file', file);
      set('imageUrl', (await api.post('/admin/images', body)).url);
    });
  };

  return (
    <form className="editeur" onSubmit={save} noValidate>
      <Title>{game.id ? `Modifier ${initial.title}` : 'Ajouter un jeu'}</Title>
      <div className="colonnes">
        <div>
          <section className="bloc">
            <h2>Le jeu</h2>
            <Field label="Titre" error={errors.title}><input maxLength={140} {...text('title')} /></Field>
            <div className="deux">
              <Field label="Genre" error={errors.genre}><input list="genres" maxLength={60} {...text('genre')} /></Field>
              <Field label="Année de sortie (facultatif)" error={errors.releaseYear}><input type="number" {...text('releaseYear')} /></Field>
            </div>
            <datalist id="genres">{genres.map((g) => <option key={g} value={g} />)}</datalist>
            <Field label="Studio (facultatif)" error={errors.studio}><input maxLength={100} {...text('studio')} /></Field>
            <Field label="Description" error={errors.description}><textarea rows={5} maxLength={2000} {...text('description')} /></Field>
            <label className="case"><input {...check('published')} />Visible sur le site</label>
            <label className="case"><input {...check('featured')} />À la une sur l'accueil</label>
          </section>

          <section className="bloc">
            <h2>Plateformes, prix et stock</h2>
            {errors.offers && <p className="err">{errors.offers}</p>}
            {PLATFORMS.map((platform) => {
              const index = game.offers.findIndex((o) => o.platform === platform);
              const offer = game.offers[index];
              return (
                <fieldset key={platform}>
                  <legend>
                    <label className="case">
                      <input type="checkbox" checked={!!offer} onChange={(e) => toggleOffer(platform, e.target.checked)} />{platform}
                    </label>
                  </legend>
                  {offer && (
                    <div className="trois">
                      <Field label={`Prix (${settings.currency})`} error={errors[`offers[${index}].price`]}>
                        <input type="number" min="0" step="any" value={offer.price ?? ''} onChange={(e) => setOffer(platform, 'price', e.target.value)} />
                      </Field>
                      <Field label="Stock" error={errors[`offers[${index}].stock`]}>
                        <input type="number" min="0" value={offer.stock ?? ''} onChange={(e) => setOffer(platform, 'stock', e.target.value)} />
                      </Field>
                      <Field label="État">
                        <select value={offer.condition ?? ''} onChange={(e) => setOffer(platform, 'condition', e.target.value || null)}>
                          <option value="">Non précisé</option>
                          {Object.entries(CONDITIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                      </Field>
                    </div>
                  )}
                </fieldset>
              );
            })}
          </section>
        </div>

        <section className="bloc jaquette">
          <h2>Jaquette</h2>
          <Cover game={{ ...game, title: game.title || 'Titre' }} platform={game.offers[0]?.platform ?? 'PS4'} />
          <Field label="Photo du jeu" hint="JPG, PNG ou WebP, 5 Mo au plus. Sans photo, la jaquette est dessinée.">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
          </Field>
          {game.imageUrl ? (
            <button type="button" className="lien" onClick={() => set('imageUrl', null)}>Retirer la photo</button>
          ) : (
            <>
              <Field label="Titre court (facultatif)" error={errors.coverTitle}><input maxLength={40} {...text('coverTitle')} /></Field>
              <Field label="Dessin">
                <select {...text('coverMotif')}>{Object.keys(MOTIFS).map((m) => <option key={m} value={m}>{MOTIF_NAMES[m]}</option>)}</select>
              </Field>
              <div className="trois">
                <Field label="Fond"><input type="color" {...text('coverColor')} /></Field>
                <Field label="Vive"><input type="color" {...text('coverAccent')} /></Field>
                <Field label="Sombre"><input type="color" {...text('coverDark')} /></Field>
              </div>
            </>
          )}
        </section>
      </div>

      <div className="barre">
        {failure && <p className="err" role="alert">{failure.message}</p>}
        <button className="btn" disabled={busy}>Enregistrer</button>
        <Link className="btn vide" to="/admin/jeux">Annuler</Link>
        {game.id && <button type="button" className="lien danger" disabled={busy} onClick={remove}>Supprimer ce jeu</button>}
      </div>
    </form>
  );
}

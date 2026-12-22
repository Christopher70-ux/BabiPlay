import { Link, useParams, useSearchParams } from 'react-router';
import Cover from '../components/Cover.jsx';
import GameCard from '../components/GameCard.jsx';
import Title from '../components/Title.jsx';
import { CONDITIONS, mainOffer, offerFor, stockLabel } from '../lib/catalog.js';
import { useShop } from '../lib/shop.jsx';
import NotFound from './NotFound.jsx';

export default function GamePage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const { games, addToCart, price } = useShop();
  const game = games.find((g) => g.slug === slug);
  if (!game) return <NotFound title="Ce jeu n'est plus en vente" />;

  const offer = offerFor(game, params.get('sur')) ?? mainOffer(game);
  const { platform } = offer;
  const others = games
    .filter((g) => g !== game && offerFor(g, platform))
    .sort((a, b) => (b.genre === game.genre) - (a.genre === game.genre))
    .slice(0, 4);

  return (
    <>
      <section className="b fiche">
        <Cover game={game} platform={platform} />
        <div>
          <Title>{game.title}</Title>
          <p className="description">{game.description}</p>
          <div>
            <h2 className="mini" id="plateforme">Plateforme</h2>
            <div className="puces" role="group" aria-labelledby="plateforme">
              {game.offers.map((o) => (
                <button key={o.id} aria-pressed={o === offer} onClick={() => setParams({ sur: o.platform }, { replace: true })}>
                  {o.platform}<small>{price(o.price)}</small>
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="prix">{price(offer.price)}</div>
            <span className="petit">{stockLabel(offer.stock)} sur {platform}. Vérifiez que c'est bien votre plateforme.</span>
          </div>
          <div className="actes">
            <button className="btn" disabled={offer.stock === 0} onClick={() => addToCart(game, offer)}>
              {offer.stock > 0 ? 'Ajouter au panier' : 'Indisponible'}
            </button>
            <Link className="btn vide" to="/panier">Voir le panier</Link>
          </div>
          <dl>
            {offer.condition && <><dt>État</dt><dd>{CONDITIONS[offer.condition]}</dd></>}
            {game.studio && <><dt>Studio</dt><dd>{game.studio}</dd></>}
            <dt>Genre</dt><dd>{game.genre}</dd>
            {game.releaseYear && <><dt>Première sortie</dt><dd>{game.releaseYear}</dd></>}
          </dl>
        </div>
      </section>
      {others.length > 0 && (
        <section className="b suite">
          <div className="tete"><h2>Aussi sur {platform}</h2><Link to={`/${platform.toLowerCase()}`}>Tous les jeux {platform}</Link></div>
          <ul className="grille quatre">{others.map((g) => <GameCard key={g.id} game={g} offer={offerFor(g, platform)} />)}</ul>
        </section>
      )}
    </>
  );
}

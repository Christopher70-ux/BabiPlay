import { Link } from 'react-router';
import { stockLabel } from '../lib/catalog.js';
import { useShop } from '../lib/shop.jsx';
import Cover from './Cover.jsx';

export default function GameCard({ game, offer }) {
  const { addToCart, price } = useShop();
  const available = offer.stock > 0;
  return (
    <li className="jeu">
      <Link to={`/jeu/${game.slug}?sur=${offer.platform}`}>
        <Cover game={game} platform={offer.platform} />
        <h3>{game.title}</h3>
      </Link>
      <span className="petit">{game.genre} · {game.offers.map((o) => o.platform).join(', ')}</span>
      <div className="bas">
        <span className="prix">{price(offer.price)}</span>
        <span className="petit">{stockLabel(offer.stock)} sur {offer.platform}</span>
        <button className="btn" disabled={!available} onClick={() => addToCart(game, offer)}
          aria-label={available ? `Ajouter ${game.title} sur ${offer.platform} au panier` : `${game.title} est indisponible sur ${offer.platform}`}>
          {available ? 'Ajouter' : 'Indisponible'}
        </button>
      </div>
    </li>
  );
}

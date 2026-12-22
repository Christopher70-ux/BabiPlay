import { Link } from 'react-router';
import GameCard from '../components/GameCard.jsx';
import HeroScene from '../components/HeroScene.jsx';
import Title from '../components/Title.jsx';
import { mainOffer, offerFor, PLATFORM_COLORS, PLATFORMS } from '../lib/catalog.js';
import { useShop } from '../lib/shop.jsx';

export default function Home() {
  const { games } = useShop();
  const featured = games.filter((g) => g.featured).slice(0, 8);

  return (
    <>
      <section className="b hero">
        <div className="mots">
          <Title tab="">Vos prochains jeux PS3, PS4 et PC sont ici</Title>
          <div>
            <p>Remplissez votre panier et envoyez votre commande. Vous ne payez rien en ligne.</p>
            <div className="actes">
              <Link className="btn nuit" to="/catalogue">Voir le catalogue</Link>
              <a className="btn vide" href="#commander">Comment commander</a>
            </div>
          </div>
        </div>
        <HeroScene games={games} />
      </section>

      <section className="plats" aria-label="Plateformes">
        {PLATFORMS.map((p) => {
          const count = games.filter((g) => offerFor(g, p)).length;
          return (
            <Link key={p} to={`/${p.toLowerCase()}`} style={{ background: PLATFORM_COLORS[p] }}>
              <b>{p}</b><span>{count} {count > 1 ? 'jeux' : 'jeu'}</span>
            </Link>
          );
        })}
      </section>

      {featured.length > 0 && (
        <section className="b">
          <div className="tete"><h2>À la une</h2><Link to="/catalogue">Tous les jeux</Link></div>
          <ul className="grille quatre">{featured.map((g) => <GameCard key={g.id} game={g} offer={mainOffer(g)} />)}</ul>
        </section>
      )}

      <section className="b lagon" id="commander">
        <h2>Commander sans payer en ligne</h2>
        <ol className="etapes">
          <li><h3>Choisissez vos jeux</h3><p>Vérifiez bien la plateforme : un jeu PS4 ne fonctionne pas sur PS3.</p></li>
          <li><h3>Envoyez votre commande</h3><p>Votre nom, votre téléphone et votre ville suffisent. Aucune carte n'est demandée.</p></li>
          <li><h3>La boutique vous répond</h3><p>Elle confirme la disponibilité et convient avec vous du règlement et de la remise des jeux.</p></li>
        </ol>
      </section>
    </>
  );
}

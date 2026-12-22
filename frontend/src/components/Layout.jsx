import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useShop } from '../lib/shop.jsx';
import Logo from './Logo.jsx';

export default function Layout() {
  const { games, settings, error, reload, count, notice, dismissNotice } = useShop();
  const { pathname } = useLocation();

  return (
    <>
      <a className="saut" href="#contenu">Aller au contenu</a>
      <header className="b entete">
        <Link className="logo" to="/"><Logo /></Link>
        <nav aria-label="Pages">
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/ps3">PS3</NavLink>
          <NavLink to="/ps4">PS4</NavLink>
          <NavLink to="/pc">PC</NavLink>
          <NavLink to="/catalogue">Catalogue</NavLink>
          <NavLink to="/services">Services</NavLink>
        </nav>
        <Link className="panier" to="/panier">Panier <span>{count}</span></Link>
      </header>
      {settings?.demoMode && (
        <div className="b exemple"><p>Version de démonstration : jeux, prix, stocks et services sont des exemples.</p></div>
      )}

      <main id="contenu" tabIndex={-1}>
        {games ? <Outlet key={pathname} /> : (
          <section className="b rien" role="status">
            {error ? <><h1>Le catalogue ne s'affiche pas</h1><p>{error}</p><button className="btn" onClick={reload}>Réessayer</button></> : <p>Chargement du catalogue…</p>}
          </section>
        )}
      </main>

      <footer className="b">
        <div>
          <h2>BabiPlay</h2>
          <p>Jeux PS3, PS4 et PC. Boutique indépendante, sans lien avec Sony ni avec les éditeurs. Les marques et les titres appartiennent à leurs propriétaires.</p>
        </div>
        <div>
          <h2>Rayons</h2>
          <Link to="/ps3">Jeux PS3</Link>
          <Link to="/ps4">Jeux PS4</Link>
          <Link to="/pc">Jeux PC</Link>
          <Link to="/services">Services</Link>
        </div>
        <div>
          <h2>Contact</h2>
          {settings?.whatsapp && <a href={`https://wa.me/${settings.whatsapp}`}>WhatsApp : +{settings.whatsapp}</a>}
          {settings?.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
          {settings?.country && <p>{settings.country}</p>}
          {settings && !settings.whatsapp && !settings.email && <p>Coordonnées bientôt disponibles.</p>}
        </div>
      </footer>
      <div id="info" role="status">
        {notice && <>{notice} <Link to="/panier" onClick={dismissNotice}>Voir le panier</Link></>}
      </div>
    </>
  );
}

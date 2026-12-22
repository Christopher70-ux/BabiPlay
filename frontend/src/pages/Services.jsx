import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Title from '../components/Title.jsx';
import { api } from '../lib/api.js';
import { useShop } from '../lib/shop.jsx';

export default function Services() {
  const { settings } = useShop();
  const [services, setServices] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    api.get('/services').then(setServices, (e) => setError(e.message));
  }, []);

  return (
    <>
      <section className="b lagon services-tete">
        <Title>Services</Title>
        <p>Ce que la boutique fait pour vous, avant et après la commande.</p>
      </section>
      <section className="b">
        {error && <p className="err" role="alert">{error}</p>}
        {services?.length === 0 && <p>Les services seront présentés ici bientôt.</p>}
        <ul className="services">
          {services?.map((s) => <li key={s.id}><h2>{s.title}</h2><p>{s.description}</p></li>)}
        </ul>
        <div className="appel">
          <h2>Une question sur un jeu ou un service ?</h2>
          <div className="actes">
            {settings.whatsapp && <a className="btn" href={`https://wa.me/${settings.whatsapp}`}>Écrire sur WhatsApp</a>}
            {settings.email && <a className="btn" href={`mailto:${settings.email}`}>Envoyer un e-mail</a>}
            {!settings.whatsapp && !settings.email && <p>Ajoutez-la dans la remarque de votre commande, la boutique y répondra.</p>}
            <Link className="btn vide" to="/catalogue">Voir le catalogue</Link>
          </div>
        </div>
      </section>
    </>
  );
}

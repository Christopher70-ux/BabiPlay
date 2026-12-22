import { Link } from 'react-router';
import Title from '../components/Title.jsx';

export default function NotFound({ title = 'Cette page n\'existe pas' }) {
  return (
    <section className="b rien">
      <Title>{title}</Title>
      <p>Le catalogue réunit tous les jeux disponibles.</p>
      <Link className="btn" to="/catalogue">Voir le catalogue</Link>
    </section>
  );
}

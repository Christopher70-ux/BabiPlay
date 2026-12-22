import { PLATFORM_COLORS } from '../lib/catalog.js';
import { MOTIFS } from './motifs.jsx';

/** Coupe un titre en lignes d'environ dix lettres, quatre au plus. */
function wrapTitle(title) {
  const lines = [];
  for (const word of title.split(/\s+/)) {
    const last = lines.at(-1);
    if (last && last.length + word.length < 9) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines.length > 4 ? [...lines.slice(0, 3), `${lines[3]}…`] : lines;
}

/** La boîte du jeu : sa photo si elle existe, sinon une jaquette dessinée. */
export default function Cover({ game, platform, ...svgProps }) {
  const lines = wrapTitle(game.coverTitle || game.title);
  const size = Math.min(38, 176 / (Math.max(...lines.map((l) => l.length)) * 0.8));
  const top = 238 - (lines.length - 1) * size * 0.95;
  const motif = MOTIFS[game.coverMotif] ?? MOTIFS.eclair;

  return (
    <svg className="cover" viewBox="0 0 200 250" role="img" aria-label={`${game.title}, ${platform}`} {...svgProps}>
      <rect width="200" height="250" fill={game.coverColor} />
      {game.imageUrl ? (
        <image href={game.imageUrl} y="25" width="200" height="225" preserveAspectRatio="xMidYMid slice" />
      ) : (
        <>
          {motif(game.coverAccent, game.coverDark)}
          <path d={`M0 ${top - size * 1.15}H200V250H0z`} fill={game.coverDark} />
          <g fill="#fff" fontWeight="900" fontSize={size}>
            {lines.map((line, i) => <text key={i} x="12" y={top + i * size * 0.95}>{line.toUpperCase()}</text>)}
          </g>
        </>
      )}
      <rect width="200" height="25" fill={PLATFORM_COLORS[platform]} />
      <text x="12" y="18.5" fill="#fff" fontWeight="800" fontSize="16">{platform}</text>
      <path d="M0 0h4v250H0z" fill="#fff" opacity=".28" />
    </svg>
  );
}

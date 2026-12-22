import Cover from './Cover.jsx';

// Position et largeur des boîtes, de la plus en vue à la plus discrète.
const SLOTS = [[514, 216], [318, 186], [740, 172], [1062, 160], [40, 150], [922, 130], [196, 116]];
const CABLES = Array.from({ length: 9 }, (_, i) => `M640 60 ${190 + i * 50} 262M640 60 ${1090 - i * 50} 262`).join('');

/** Le décor de l'accueil : une ville de boîtes de jeux au bord de la lagune. */
export default function HeroScene({ games }) {
  const boxes = [...games]
    .sort((a, b) => b.featured - a.featured)
    .slice(0, SLOTS.length)
    .map((game, i) => ({ game, platform: game.offers[i % game.offers.length].platform, x: SLOTS[i][0], width: SLOTS[i][1] }))
    .sort((a, b) => a.x - b.x);

  return (
    <svg className="scene" viewBox="0 0 1260 370" aria-hidden="true">
      <circle cx="905" cy="130" r="112" fill="#ffd23f" />
      <path fill="#e84408" d="M-300 262V170h90v-50h70v80h60V96h80v90h150v-60h70v80h280v-70h60v40h190v-90h70v100h130v-60h90v90h60v-70h400v220z" />
      <path d={CABLES} stroke="#0a2a3f" strokeWidth="2" opacity=".55" />
      <path d="M632 44h16v230h-16zM-300 260h1900v9H-300z" fill="#0a2a3f" />
      <path d="M-300 292h1900v90H-300z" fill="#0a3f5e" />
      {boxes.map(({ game, platform, x, width }) => {
        const height = width * 1.25;
        const y = 306 - height;
        const edge = width * 0.1;
        return (
          <g key={game.id}>
            <path d={`M${x} ${y}l${-edge} ${edge * 0.7}v${height - edge * 0.7}h${edge}z`} fill="#06283d" />
            <g transform={`translate(${x} ${y})`}><Cover game={game} platform={platform} width={width} height={height} /></g>
            <path d={`M${x} 306h${width}l-14 26H${x + 10}z`} fill={game.coverColor} opacity=".35" />
          </g>
        );
      })}
      <path d="M-300 304h1900v5H-300z" fill="#06283d" />
      <path d="M60 344h120v4H60zM420 350h170v4H420zM830 342h130v4H830zM1110 352h110v4h-110z" fill="#8fd0e8" opacity=".6" />
    </svg>
  );
}

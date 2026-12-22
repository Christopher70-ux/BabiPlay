/** Dessins des jaquettes : a = couleur vive, b = couleur sombre. */
export const MOTIFS = {
  ballon: (a, b) => (
    <>
      <path d="M-10 190 210 130v130H-10z" fill={b} />
      <circle cx="118" cy="98" r="54" fill={a} />
      <g fill={b}>
        <path d="m118 78 19 14-7 22h-24l-7-22z" />
        <path d="m97 48 21 9 21-9-21-6zM66 84l15 13-7 21-10-14zM170 84l-15 13 7 21 10-14zM92 134l11-9 4 23-12-4zM144 134l-11-9-4 23 12-4z" />
      </g>
    </>
  ),
  voiture: (a, b) => (
    <>
      <path d="M-10 170h220v90H-10z" fill={b} />
      <path d="M0 178h60v5H0zM90 178h60v5H90z" fill="#fff" opacity=".6" />
      <path d="M12 146c4-20 22-26 46-28 16-20 34-28 62-28 26 0 40 12 52 28 14 2 20 10 20 28l-6 14H20z" fill={a} />
      <path d="M72 117c12-13 24-18 40-18v18zM119 99c18 0 28 7 36 18h-36z" fill={b} />
      <g fill={b}>
        <circle cx="56" cy="158" r="19" />
        <circle cx="152" cy="158" r="19" />
      </g>
      <g fill="#fff">
        <circle cx="56" cy="158" r="8" />
        <circle cx="152" cy="158" r="8" />
      </g>
    </>
  ),
  epee: (a, b) => (
    <>
      <path d="M-10 200 50 90l30 50 50-90 90 150v60H-10z" fill={b} opacity=".55" />
      <g transform="rotate(38 110 100)">
        <path d="m110 6 12 20v98H98V26z" fill="#fff" />
        <path d="M110 6 98 26v98h12z" fill="#cfd8dd" />
        <path d="M74 122h72v13H74z" fill={a} />
        <path d="M104 135h12v34h-12z" fill={b} />
        <circle cx="110" cy="176" r="10" fill={a} />
      </g>
    </>
  ),
  ville: (a, b) => (
    <>
      <circle cx="136" cy="86" r="42" fill={a} />
      <path d="M-5 250V120h34V84h30v52h20V62h34v60h22v-24h32v36h43v116z" fill={b} />
      <path
        d="M38 96h6v8h-6zM38 114h6v8h-6zM88 76h6v8h-6zM100 94h6v8h-6zM88 112h6v8h-6zM144 110h6v8h-6zM10 132h6v8h-6z"
        fill={a}
      />
    </>
  ),
  eclair: (a, b) => (
    <>
      <path
        d="M100 105 0 30v40zM100 105 60 20h50zM100 105l110-70v50zM100 105 0 150v40zM100 105l110 40v50z"
        fill={b}
        opacity=".45"
      />
      <path d="M122 30 62 116h34l-20 62 66-88h-36z" fill={a} />
    </>
  ),
  viseur: (a, b) => (
    <>
      <path d="M-10 210 210 150v110H-10z" fill={b} />
      <circle cx="104" cy="98" r="50" fill="none" stroke={a} strokeWidth="11" />
      <path d="M99 30h10v44H99zM99 122h10v44H99zM36 93h44v10H36zM128 93h44v10h-44z" fill={a} />
      <circle cx="104" cy="98" r="6" fill="#fff" />
    </>
  ),
  voile: (a, b) => (
    <>
      <path d="M97 34h6v120h-6z" fill={b} />
      <path d="M106 40c38 14 46 60 34 92h-34zM94 56c-32 14-40 48-34 76h34z" fill={a} />
      <path d="M103 34h34l-8 9 8 9h-34z" fill={b} />
      <path d="M40 146h122c-6 20-18 30-32 30H68c-14 0-24-12-28-30z" fill={b} />
      <path d="M-10 172q18-12 36 0t36 0 36 0 36 0 36 0 40 0v90H-10z" fill={b} />
    </>
  ),
  anneau: (a, b) => (
    <>
      <path d="M-10 190q110-50 220 0v70H-10z" fill={b} />
      <circle cx="100" cy="92" r="46" fill="none" stroke={a} strokeWidth="9" />
      <circle cx="100" cy="66" r="24" fill="none" stroke={a} strokeWidth="5" />
      <circle cx="78" cy="106" r="24" fill="none" stroke={a} strokeWidth="5" />
      <circle cx="122" cy="106" r="24" fill="none" stroke={a} strokeWidth="5" />
      <path d="M97 32h6v150h-6z" fill={a} />
    </>
  ),
  toile: (a, b) => (
    <>
      <path d="M-5 250V150h30v-34h34v50h24v-30h36v40h26V96h32v50h30v104z" fill={b} />
      <g fill="none" stroke={a} strokeWidth="3">
        <path d="M200 26 0 90M200 26 40 190M200 26 110 200M200 26 0 26" />
        <path d="M150 26q0 12 3 16 5 4 9 21 8 1 17 8M104 26q0 18 6 29 10 8 16 41 16 0 32 18M56 26q0 26 9 44 16 14 27 62 24 2 44 24" />
      </g>
    </>
  ),
  soleil: (a, b) => (
    <>
      <circle cx="112" cy="102" r="46" fill={a} />
      <path d="M-10 160q50-40 100-14t120-20v130H-10z" fill={b} opacity=".5" />
      <path d="M-10 186q60-34 120-10t100-14v100H-10z" fill={b} />
      <circle cx="70" cy="128" r="8" fill={b} />
      <path d="M60 138h20l6 44H54z" fill={b} />
    </>
  ),
  tour: (a, b) => (
    <>
      <circle cx="150" cy="70" r="22" fill={a} />
      <path d="M58 80h14v12h12V80h14v12h12V80h14v130H58z" fill="#fff" />
      <path d="M96 92h14V80h14v130H96z" fill="#c8d4ea" />
      <path d="M84 122h12v24H84z" fill={b} />
      <path d="M90 80V40h5v40z" fill={b} />
      <path d="M95 40h30l-8 9 8 9H95z" fill={a} />
      <path d="M-10 166h26v12h16v-12h26v12h66v-12h26v12h16v-12h44v90H-10z" fill={b} />
    </>
  ),
  cubes: (a) =>
    [
      [100, 52],
      [62, 74],
      [138, 74],
      [100, 96],
      [62, 118],
      [138, 118],
    ].map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <path d={`m${x} ${y} 38 22-38 22-38-22z`} fill="#6bbf3a" />
        <path d={`m${x - 38} ${y + 22} 38 22v44l-38-22z`} fill={a} />
        <path d={`m${x + 38} ${y + 22}-38 22v44l38-22z`} fill="#5e3a1e" />
      </g>
    )),
};

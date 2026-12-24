// Line drawings printed on the glass and repeated on the opened card.
const series = (count, draw) => Array.from({ length: count }, (_, i) => draw(i));

export default function PlateArt({ kind }) {
  let drawing;
  switch (kind) {
    case 'retrieval':
      drawing = [-1, 1].map(side => (
        <g key={side} transform={`translate(${side * 29} 0)`}>
          {series(13, i => <circle key={i} r={16 + 3.2 * i} />)}
        </g>
      ));
      break;
    case 'dialect':
      drawing = series(24, i =>
        <path key={i} d={`M -88 ${i - 12} C -42 ${-135 + i * 5}, -30 ${132 + i}, 0 0 S 42 ${135 - i * 5}, 88 ${12 - i}`} />
      );
      break;
    case 'attention':
      drawing = series(13, y => (
        <g key={y} transform={`translate(0 ${(y - 6) * 10})`}>
          {series(y + 1, x => (
            <circle key={x} cx={(x - 6) * 10} fill="currentColor" stroke="none"
              r={1.4 + 2.9 * Math.cos((x - y) * .42) ** 2} />
          ))}
        </g>
      ));
      break;
    case 'loop':
      drawing = series(32, i =>
        <ellipse key={i} cx="26" rx="46" ry="27" transform={`rotate(${i * 11.25})`} />
      );
      break;
    case 'pipeline':
      drawing = series(4, i => (
        <g key={i} transform={`translate(0 ${i * 21 - 32})`}>
          <path d="M-69 0 0 -32 69 0 0 32Z" />
          <path d="M-69 0v6L0 38 69 6V0M0 32v6" />
        </g>
      ));
      break;
    case 'pages':
      drawing = [-1, 1].map(side => (
        <g key={side} transform={`scale(${side} 1)`}>
          {series(15, i => (
            <path key={i} d={`M0 ${i * 5 - 14} Q28 ${i * 4 - 72} 77 ${i * 6 - 48}`} />
          ))}
          <path d="M0 -14V56M77 -48V36" />
        </g>
      ));
      break;
    case 'trade':
      drawing = (
        <g transform="rotate(23)">
          <circle r="61" />
          {series(5, i => <ellipse key={i} rx={12 * i + 10} ry="61" />)}
          {series(9, i => {
            const y = (i - 4) * 13;
            const x = Math.sqrt(61 ** 2 - y ** 2);
            return <path key={i} d={`M${-x} ${y}H${x}`} />;
          })}
          <ellipse rx="88" ry="20" transform="rotate(-51)" strokeWidth="3" />
          <circle cx="88" r="5" transform="rotate(-51)" fill="currentColor" />
        </g>
      );
      break;
    case 'rota':
      drawing = (
        <g strokeLinecap="round">
          {series(60, i => <path key={i} d={i % 5 ? 'M0 -72v4' : 'M0 -72v11'}
            transform={`rotate(${i * 6})`} strokeWidth={i % 5 ? 1.6 : 3} />)}
          {series(8, i => <circle key={i} r={16 + i * 5.5} strokeDasharray="42 13 24 21"
            pathLength="100" transform={`rotate(${i * 14})`} strokeWidth="3.2" />)}
          <circle r="5" fill="currentColor" />
        </g>
      );
      break;
  }

  return (
    <svg className="plate-art" viewBox="-92 -80 184 160" fill="none" stroke="currentColor"
      strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      {drawing}
    </svg>
  );
}

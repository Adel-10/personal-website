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
  }

  return (
    <svg className="plate-art" viewBox="-92 -80 184 160" fill="none" stroke="currentColor"
      strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      {drawing}
    </svg>
  );
}

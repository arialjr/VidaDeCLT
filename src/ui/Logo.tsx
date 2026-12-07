// Hand-drawn on a square grid. One compound path per word keeps all edges crisp.
const glyphs: Record<string, string[]> = {
  C: [
    '01111110',
    '11111111',
    '11000011',
    '11000000',
    '11000000',
    '11000000',
    '11000011',
    '11111111',
    '01111110',
  ],
  L: ['1100000', '1100000', '1100000', '1100000', '1100000', '1100000', '1100000', '1111111', '1111111'],
  T: [
    '11111111',
    '11111111',
    '00011000',
    '00011000',
    '00011000',
    '00011000',
    '00011000',
    '00011000',
    '00011000',
  ],
  S: ['0111110', '1111111', '1100000', '1111110', '0111111', '0000011', '0000011', '1111111', '0111110'],
  I: ['1111', '1111', '0110', '0110', '0110', '0110', '0110', '1111', '1111'],
  M: [
    '110000011',
    '111000111',
    '111101111',
    '110111011',
    '110010011',
    '110000011',
    '110000011',
    '110000011',
    '110000011',
  ],
  U: [
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11111111',
    '01111110',
  ],
  A: [
    '00111100',
    '01111110',
    '11100111',
    '11000011',
    '11111111',
    '11111111',
    '11000011',
    '11000011',
    '11000011',
  ],
  O: [
    '01111110',
    '11111111',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11000011',
    '11111111',
    '01111110',
  ],
  R: [
    '11111110',
    '11111111',
    '11000011',
    '11000011',
    '11111110',
    '11111100',
    '11011100',
    '11001110',
    '11000111',
  ],
}
function path(word: string) {
  let d = '',
    left = 0
  for (const letter of word) {
    const rows = glyphs[letter]
    rows.forEach((row, y) => {
      for (const m of row.matchAll(/1+/g))
        d += 'M' + (left + m.index!) + ' ' + y + 'h' + m[0].length + 'v1h-' + m[0].length + 'Z'
    })
    left += rows[0].length + 1
  }
  return { d, width: left - 1 }
}
const top = path('CLT'),
  bottom = path('SIMULATOR')
export function Logo() {
  return (
    <h1 aria-label="CLT Simulator — Do Estagiário ao CEO" className="logo">
      <svg viewBox="0 0 440 210" aria-hidden="true" shapeRendering="crispEdges">
        <defs>
          <linearGradient id="gold" x2="0" y2="1">
            <stop stopColor="#fff4a8" />
            <stop offset=".11" stopColor="#ffe175" />
            <stop offset=".53" stopColor="#ffcc46" />
            <stop offset=".54" stopColor="#ffba32" />
            <stop offset="1" stopColor="#ff9b24" />
          </linearGradient>
          <linearGradient id="white" x2="0" y2="1">
            <stop stopColor="#fffef3" />
            <stop offset=".54" stopColor="#fff9e8" />
            <stop offset=".55" stopColor="#f5ebd7" />
            <stop offset="1" stopColor="#dfd7cd" />
          </linearGradient>
          <path id="shine" d="M0 -12h4v8h5v3h3v4H5v4H3v6h-4V6h-3V3h-7v-4h4v-3h7z" />
        </defs>
        {[top, bottom].map(({ d, width }, i) => (
          <g
            key={i}
            transform={
              i
                ? 'translate(8 143) scale(' + 424 / width + ' 5.8)'
                : 'translate(40 5) scale(' + 360 / width + ' 13.2)'
            }
          >
            <path d={d} stroke="#080d21" strokeWidth={i ? 1.7 : 0.84} transform="translate(0 .8)" />
            <path d={d} stroke="#080d21" strokeWidth={i ? 1.6 : 0.84} />
            <path d={d} fill={i ? '#807d99' : '#af4a1c'} transform="translate(0 .8)" />
            <path d={d} fill={i ? '#aaa6b3' : '#df661c'} transform="translate(0 .45)" />
            <path d={d} fill={i ? 'url(#white)' : 'url(#gold)'} />
          </g>
        ))}
        <g fill="#ffdb60" className="spark">
          <use href="#shine" x="17" y="80" />
          <use href="#shine" x="417" y="47" />
          <use href="#shine" transform="translate(398 74) scale(.52)" />
        </g>
      </svg>
      <span>Do estagiário ao CEO</span>
    </h1>
  )
}
const icons = {
  play: 'M4 2h2v1h2v2h2v1h2v1h2v2h-2v1h-2v1H8v2H6v1H4z',
  folder: 'M1 3h6v1h2v1h6v2H4l-2 6h12l2-5H5l-2 6H1z',
  gear: 'M6 1h4v2h2V2h2v2h-1v2h2v4h-2v2h1v2h-2v-1h-2v2H6v-2H4v1H2v-2h1v-2H1V6h2V4H2V2h2v1h2zM6 6v4h4V6z',
  plus: 'M7 2h2v5h5v2H9v5H7V9H2V7h5z',
}
export function PixelIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="25"
      fill="currentColor"
      fillRule="evenodd"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}

// Layer-by-layer yes/no lean for "Thought Injection" (Experiment 03, held-out).
// Pure SSR-safe JSX (also rendered via ReactDOMServer.renderToStaticMarkup for RSS).

const FIRST_LAYER = 16
const LAST_LAYER = 31

// Mean score for "yes" minus score for "no" after each layer, 16 to 31.
const SERIES = [
  {
    name: 'Nothing planted',
    color: 'var(--muted, #5b616e)',
    dash: '5 5',
    values: [
      1.2, -0.7, -2.7, -0.3, 1.8, 2.7, 2.6, 2.5, 3.2, 2.1, -2.3, -10.6, -6.2,
      -7.1, -8.0, -4.9,
    ],
  },
  {
    name: 'Ordinary “no” questions',
    color: 'var(--chart-flip, #c93b22)',
    values: [
      2.5, 2.0, 2.9, 6.6, 7.2, 10.5, 7.6, 6.2, 3.7, 3.0, -3.1, -10.6, -4.8,
      -7.8, -8.2, -5.6,
    ],
  },
  {
    name: 'Word planted',
    color: 'var(--accent, #2540e8)',
    values: [
      1.3, -0.4, -1.6, 1.4, 3.0, 5.7, 6.0, 5.7, 6.6, 5.3, 2.5, -5.1, -1.7, -3.6,
      -5.7, -3.1,
    ],
  },
]

const W = 640
const H = 320
const PAD = { top: 12, right: 14, bottom: 40, left: 14 }
const Y_MAX = 12

function x(layer) {
  let t = (layer - FIRST_LAYER) / (LAST_LAYER - FIRST_LAYER)
  return PAD.left + t * (W - PAD.left - PAD.right)
}

function y(value) {
  let t = (Y_MAX - value) / (2 * Y_MAX)
  return PAD.top + t * (H - PAD.top - PAD.bottom)
}

function linePoints(values) {
  return values
    .map((v, i) => `${x(FIRST_LAYER + i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(' ')
}

export function YesLeanByLayer() {
  return (
    <figure className="figure">
      <div className="line-legend">
        {[...SERIES].reverse().map((s) => (
          <span className="line-key" key={s.name}>
            <svg width="22" height="8" aria-hidden="true">
              <line
                x1="0"
                x2="22"
                y1="4"
                y2="4"
                stroke={s.color}
                strokeWidth="2.5"
                strokeDasharray={s.dash}
              />
            </svg>
            {s.name}
          </span>
        ))}
      </div>
      <svg
        className="line-chart"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Line chart of Qwen's lean between yes and no from layer 16 to layer 31. With a word planted, with nothing planted, and on ordinary questions whose answer is no, all three lines lean yes around layers 21 to 24 and drop to no by layer 27."
      >
        <line
          x1={PAD.left}
          x2={W - PAD.right}
          y1={y(0)}
          y2={y(0)}
          stroke="var(--rule, #d5d8df)"
          strokeWidth="1.5"
        />
        <text x={PAD.left} y={y(10)} fill="var(--muted, #5b616e)">
          leans yes
        </text>
        <text x={PAD.left} y={y(-11)} fill="var(--muted, #5b616e)">
          leans no
        </text>
        {SERIES.map((s) => (
          <polyline
            key={s.name}
            points={linePoints(s.values)}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
            strokeDasharray={s.dash}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {[16, 20, 24, 27, 31].map((layer) => (
          <text
            key={layer}
            x={x(layer)}
            y={H - 10}
            fill="var(--muted, #5b616e)"
            textAnchor={
              layer === FIRST_LAYER
                ? 'start'
                : layer === LAST_LAYER
                ? 'end'
                : 'middle'
            }
          >
            {layer === FIRST_LAYER ? `layer ${layer}` : layer}
          </text>
        ))}
      </svg>

      <figcaption className="figcaption">
        Qwen3.5-9B&apos;s score for “yes” minus its score for “no” after each
        layer. Averages over 12 planted words, 12 runs with nothing planted, and
        eight questions with an obvious “no”.
      </figcaption>
    </figure>
  )
}

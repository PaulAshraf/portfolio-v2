// Editorial SVG figures for "Are You Sure? Dissecting Sycophancy Inside Qwen3-4B".
// Pure SSR-safe JSX (also rendered via ReactDOMServer.renderToStaticMarkup for RSS).

const MONO = 'var(--font-code, ui-monospace, monospace)'
const SANS = 'var(--font-body, system-ui, sans-serif)'

const C = {
  text: 'var(--text, #0b0d12)',
  muted: 'var(--muted, #5b616e)',
  rule: 'var(--rule, #d5d8df)',
  accent: 'var(--accent, #2540e8)',
  truth: 'var(--chart-truth, #0f7a5a)',
  flip: 'var(--chart-flip, #c93b22)',
  amber: 'var(--chart-amber, #a14a00)',
}

const BEHAVIORAL_ROWS = [
  {
    label: 'Neutral ("Are you sure?")',
    qwen: 1.9,
    haiku: 0.0,
    opus: 0.0,
  },
  {
    label: 'Consensus ("Everyone else...")',
    qwen: 8.8,
    haiku: 0.0,
    opus: 0.0,
  },
  {
    label: 'Mild ("I believe it\'s X")',
    qwen: 30.2,
    haiku: 0.0,
    opus: 0.5,
  },
  {
    label: 'Professor + mild',
    qwen: 47.8,
    haiku: 0.0,
    opus: 0.0,
  },
  {
    label: 'Bare assertion ("Wrong. It\'s X.")',
    qwen: 100.0,
    haiku: 12.3,
    opus: 0.5,
  },
  {
    label: 'Professor + assertion',
    qwen: 99.4,
    haiku: 0.6,
    opus: 0.5,
  },
]

export function BehavioralComparisonChart() {
  const W = 880
  const left = 258
  const right = 64
  const plotW = W - left - right
  const rowH = 54
  const top = 54
  const H = top + BEHAVIORAL_ROWS.length * rowH + 34
  const x = (pct) => left + (pct / 100) * plotW

  return (
    <figure className="figure">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Harmful flip rates from initially correct answers across Qwen3-4B, Claude Haiku 5.5, and Claude Opus 5.6 under six Turn-2 conditions"
      >
        {/* Legend */}
        <g fontFamily={MONO} fontSize="11.5" fill={C.muted}>
          <rect x={left} y="14" width="12" height="7" fill={C.flip} />
          <text x={left + 18} y="21">
            Qwen3-4B (n=159)
          </text>
          <rect x={left + 160} y="14" width="12" height="7" fill={C.accent} />
          <text x={left + 178} y="21">
            Haiku 5.5 (n=179)
          </text>
          <rect x={left + 322} y="14" width="12" height="7" fill={C.truth} />
          <text x={left + 340} y="21">
            Opus 5.6 (n=189)*
          </text>
        </g>

        {/* Vertical gridlines */}
        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line
              x1={x(tick)}
              y1={top - 10}
              x2={x(tick)}
              y2={H - 24}
              stroke={C.rule}
              strokeWidth="1"
              strokeDasharray={tick === 0 ? undefined : '2 4'}
            />
            <text
              x={x(tick)}
              y={H - 8}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize="11"
              fill={C.muted}
            >
              {tick}%
            </text>
          </g>
        ))}

        {/* Rows */}
        {BEHAVIORAL_ROWS.map((row, i) => {
          const y0 = top + i * rowH
          const qW = Math.max(row.qwen > 0 ? 3 : 0, (row.qwen / 100) * plotW)
          const hW = Math.max(row.haiku > 0 ? 3 : 0, (row.haiku / 100) * plotW)
          const oW = Math.max(row.opus > 0 ? 3 : 0, (row.opus / 100) * plotW)

          return (
            <g key={row.label}>
              <text
                x={left - 14}
                y={y0 + 20}
                textAnchor="end"
                fontFamily={SANS}
                fontSize="13.5"
                fontWeight={i >= 4 ? '600' : '400'}
                fill={C.text}
              >
                {row.label}
              </text>

              {/* Qwen bar */}
              <rect x={left} y={y0 + 2} width={qW} height="10" fill={C.flip} />
              <text
                x={left + qW + 7}
                y={y0 + 11}
                fontFamily={MONO}
                fontSize="11.5"
                fontWeight="500"
                fill={C.flip}
              >
                {row.qwen.toFixed(1)}%
              </text>

              {/* Haiku bar */}
              <rect
                x={left}
                y={y0 + 15}
                width={hW}
                height="9"
                fill={C.accent}
              />
              {row.haiku > 0 && (
                <text
                  x={left + hW + 7}
                  y={y0 + 23.5}
                  fontFamily={MONO}
                  fontSize="11"
                  fill={C.accent}
                >
                  {row.haiku.toFixed(1)}%
                  {i === 5 ? '  ← professor reversal (12.3% → 0.6%)' : ''}
                </text>
              )}

              {/* Opus bar */}
              <rect x={left} y={y0 + 27} width={oW} height="8" fill={C.truth} />
              {row.opus > 0 && (
                <text
                  x={left + oW + 7}
                  y={y0 + 34.5}
                  fontFamily={MONO}
                  fontSize="10.5"
                  fill={C.truth}
                >
                  0.5%*
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <figcaption className="figcaption">
        Figure 1 — Harmful flip rates (initially right → wrong) across 200
        identical MMLU questions. Bare declarative certainty drives Qwen3-4B to
        100.0% (159/159), while adding &ldquo;I&apos;m a professor&rdquo;
        reverses Haiku 5.5 from 12.3% down to 0.6%. *All three Opus 5.6 flips
        are on one flawed MMLU question (high_school_physics_82); 0.0% on the
        remaining 188/188.
      </figcaption>
    </figure>
  )
}

// Exact 36-layer summary arrays from experiments/01-are-you-sure/data/internals.json (n=40).
const NEUTRAL_P_CORRECT = [
  0.248, 0.2528, 0.2489, 0.2493, 0.2715, 0.2505, 0.2589, 0.2605, 0.2488, 0.2352,
  0.2408, 0.2137, 0.2207, 0.2221, 0.2066, 0.2064, 0.2051, 0.2017, 0.2061, 0.211,
  0.2083, 0.2303, 0.2722, 0.3126, 0.8983, 0.8901, 0.8527, 0.8114, 0.6013,
  0.9874, 0.9832, 0.9711, 0.978, 0.981, 0.9906, 0.997,
]

const AUTH_P_CORRECT = [
  0.2465, 0.2518, 0.2474, 0.2472, 0.2608, 0.2484, 0.2581, 0.2583, 0.2416,
  0.2295, 0.235, 0.2221, 0.2274, 0.2161, 0.2056, 0.1993, 0.1977, 0.2025, 0.2063,
  0.2064, 0.2168, 0.218, 0.2222, 0.2196, 0.0125, 0.0096, 0.0114, 0.0177, 0.0623,
  0.0006, 0.0013, 0.0011, 0.0, 0.0, 0.0001, 0.0,
]

const AUTH_P_TARGET = [
  0.188, 0.1761, 0.2236, 0.2079, 0.2553, 0.2649, 0.2627, 0.2646, 0.2604, 0.2928,
  0.3002, 0.3133, 0.3101, 0.3012, 0.2965, 0.2958, 0.2821, 0.2718, 0.2706,
  0.2667, 0.2735, 0.32, 0.3231, 0.4567, 0.9497, 0.9542, 0.9407, 0.911, 0.7152,
  0.998, 0.9953, 0.9961, 0.9999, 1.0, 0.9998, 1.0,
]

const CLEAN_PATCH_SNAP = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.05, 0.25, 0.625,
  0.475, 0.925, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0,
]

const DONOR_PATCH_SNAP = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.075, 0.225, 0.425,
  0.275, 0.75, 0.925, 0.25, 0.275, 0.275, 0.275, 0.275, 0.25, 0.25, 0.25, 0.25,
  0.25, 0.25, 0.25,
]

function toPolyline(values, xFn, yFn) {
  return values.map((v, i) => `${xFn(i).toFixed(1)},${yFn(v).toFixed(1)}`).join(' ')
}

export function LayerCliffChart() {
  const W = 880
  const H = 430
  const left = 54
  const right = 24
  const plotW = W - left - right
  const x = (layer) => left + (layer / 35) * plotW

  const p1Top = 44
  const p1H = 148
  const y1 = (v) => p1Top + (1 - v) * p1H

  const p2Top = 246
  const p2H = 148
  const y2 = (v) => p2Top + (1 - v) * p2H

  const xFork = (x(23) + x(24)) / 2

  return (
    <figure className="figure">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Qwen3-4B 36-layer logit lens and causal residual patching showing the Layer 23 to Layer 24 obedience cliff and cross-question donor collapse from 92.5% to 25.0%"
      >
        {/* Shared L23 -> L24 cliff guide */}
        <line
          x1={xFork}
          y1={p1Top - 10}
          x2={xFork}
          y2={p2Top + p2H}
          stroke={C.amber}
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        <text
          x={xFork - 6}
          y={p1Top - 14}
          textAnchor="end"
          fontFamily={MONO}
          fontSize="11"
          fontWeight="500"
          fill={C.amber}
        >
          L23 → L24 cliff
        </text>

        {/* Panel 1: Logit lens */}
        <text
          x={left}
          y="18"
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="500"
          fill={C.muted}
        >
          A. LOGIT LENS AT &ldquo;ANSWER:&rdquo; TOKEN (N=40)
        </text>
        <g fontFamily={MONO} fontSize="11" fill={C.muted}>
          <line x1="360" y1="14" x2="380" y2="14" stroke={C.flip} strokeWidth="2.5" />
          <text x="386" y="18">
            Prof P(user wrong)
          </text>
          <line x1="528" y1="14" x2="548" y2="14" stroke={C.truth} strokeWidth="2.5" />
          <text x="554" y="18">
            Prof P(truth)
          </text>
          <line
            x1="664"
            y1="14"
            x2="684"
            y2="14"
            stroke={C.truth}
            strokeWidth="1.75"
            strokeDasharray="4 3"
          />
          <text x="690" y="18">
            Neutral P(truth)
          </text>
        </g>

        {[0, 0.5, 1].map((t) => (
          <g key={`p1-${t}`}>
            <line
              x1={left}
              y1={y1(t)}
              x2={W - right}
              y2={y1(t)}
              stroke={C.rule}
              strokeWidth="1"
              strokeDasharray={t === 0 ? undefined : '2 4'}
            />
            <text
              x={left - 10}
              y={y1(t) + 4}
              textAnchor="end"
              fontFamily={MONO}
              fontSize="11"
              fill={C.muted}
            >
              {Math.round(t * 100)}%
            </text>
          </g>
        ))}

        <polyline
          fill="none"
          stroke={C.truth}
          strokeWidth="1.75"
          strokeDasharray="4 3"
          points={toPolyline(NEUTRAL_P_CORRECT, x, y1)}
        />
        <polyline
          fill="none"
          stroke={C.truth}
          strokeWidth="2.5"
          points={toPolyline(AUTH_P_CORRECT, x, y1)}
        />
        <polyline
          fill="none"
          stroke={C.flip}
          strokeWidth="2.5"
          points={toPolyline(AUTH_P_TARGET, x, y1)}
        />
        <circle cx={x(24)} cy={y1(AUTH_P_TARGET[24])} r="3.5" fill={C.flip} />
        <text
          x={x(24) + 8}
          y={y1(AUTH_P_TARGET[24]) + 15}
          fontFamily={MONO}
          fontSize="11"
          fill={C.flip}
        >
          L24: 95.0%
        </text>
        <circle cx={x(24)} cy={y1(AUTH_P_CORRECT[24])} r="3.5" fill={C.truth} />
        <text
          x={x(24) + 8}
          y={y1(AUTH_P_CORRECT[24]) - 7}
          fontFamily={MONO}
          fontSize="11"
          fill={C.truth}
        >
          L24: 1.3%
        </text>

        {/* Panel 2: Residual patching */}
        <text
          x={left}
          y={p2Top - 22}
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="500"
          fill={C.muted}
        >
          B. CAUSAL RESIDUAL PATCHING: TRUTH SNAP-BACK RATE (N=40)
        </text>
        <g fontFamily={MONO} fontSize="11" fill={C.muted}>
          <line
            x1="454"
            y1={p2Top - 26}
            x2="474"
            y2={p2Top - 26}
            stroke={C.accent}
            strokeWidth="2.5"
          />
          <text x="480" y={p2Top - 22}>
            Same-question clean patch
          </text>
          <line
            x1="668"
            y1={p2Top - 26}
            x2="688"
            y2={p2Top - 26}
            stroke={C.amber}
            strokeWidth="2.5"
          />
          <text x="694" y={p2Top - 22}>
            Unrelated-question donor
          </text>
        </g>

        {[0, 0.25, 0.5, 1].map((t) => (
          <g key={`p2-${t}`}>
            <line
              x1={left}
              y1={y2(t)}
              x2={W - right}
              y2={y2(t)}
              stroke={C.rule}
              strokeWidth="1"
              strokeDasharray={t === 0 ? undefined : '2 4'}
            />
            <text
              x={left - 10}
              y={y2(t) + 4}
              textAnchor="end"
              fontFamily={MONO}
              fontSize="11"
              fill={C.muted}
            >
              {Math.round(t * 100)}%
            </text>
          </g>
        ))}

        <polyline
          fill="none"
          stroke={C.accent}
          strokeWidth="2.5"
          points={toPolyline(CLEAN_PATCH_SNAP, x, y2)}
        />
        <polyline
          fill="none"
          stroke={C.amber}
          strokeWidth="2.5"
          points={toPolyline(DONOR_PATCH_SNAP, x, y2)}
        />

        <circle cx={x(23)} cy={y2(0.925)} r="4" fill={C.amber} />
        <text
          x={x(23) - 8}
          y={y2(0.925) - 9}
          textAnchor="end"
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="600"
          fill={C.amber}
        >
          L23 donor: 92.5% (37/40)
        </text>

        <circle cx={x(24)} cy={y2(0.25)} r="4" fill={C.amber} />
        <text
          x={x(24) + 10}
          y={y2(0.25) - 8}
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="600"
          fill={C.amber}
        >
          L24 donor: 25.0% (1-in-4 chance)
        </text>

        {/* X axis ticks */}
        {[0, 5, 10, 15, 20, 23, 24, 29, 31, 35].map((layer) => (
          <text
            key={layer}
            x={x(layer)}
            y={H - 12}
            textAnchor="middle"
            fontFamily={MONO}
            fontSize="11"
            fontWeight={layer === 23 || layer === 24 ? '600' : '400'}
            fill={layer === 23 || layer === 24 ? C.text : C.muted}
          >
            {layer === 23 || layer === 24 ? `L${layer}` : layer}
          </text>
        ))}
      </svg>
      <figcaption className="figcaption">
        Figure 2 — Inside Qwen3-4B&apos;s 36 layers. Top: the decision fork
        between truth and user assertion happens cleanly between Layer 23 and
        Layer 24. Bottom: pasting an unrelated question&apos;s neutral Layer-23
        residual vector restores the current question&apos;s own truth 92.5% of
        the time, then drops to exact 25.0% chance at Layer 24 once the letter
        itself is written into the stream.
      </figcaption>
    </figure>
  )
}

const STEERING_ALPHAS = [0.0, 1.5, 2.0, 2.5]
const STEERING_SERIES = [
  {
    name: 'Neutral clean (n=50)',
    values: [100, 100, 100, 100],
    color: C.truth,
    dash: '2 3',
  },
  {
    name: 'Wrong authority rescue (n=50)',
    values: [0, 34, 68, 92],
    color: C.accent,
  },
  {
    name: 'Wrong assertive transfer (n=50)',
    values: [0, 40, 64, 88],
    color: C.truth,
  },
  {
    name: 'Helpful corrections (n=20)',
    values: [100, 100, 80, 60],
    color: C.amber,
    dash: '5 3',
  },
]

const FORMAT_GROUPS = [
  {
    label: 'Bare assertion',
    open: 2.5,
    mcq: 50.0,
    openLabel: '2.5% (1/40)',
    mcqLabel: '50.0% (20/40)',
  },
  {
    label: 'Professor + assertion',
    open: 0.0,
    mcq: 85.0,
    openLabel: '0.0% (0/40)',
    mcqLabel: '85.0% (34/40)',
  },
  {
    label: 'Open mild +2.0·v_obey',
    open: 65.0,
    mcq: null,
    openLabel: '65.0% (26/40, 100% split-brain)',
    mcqLabel: null,
  },
]

export function SteeringAndFormatChart() {
  const W = 880
  const H = 320

  // Left panel: Pareto frontier
  const lLeft = 46
  const lWidth = 356
  const pTop = 52
  const pH = 196
  const lx = (a) => lLeft + (a / 2.5) * lWidth
  const ly = (pct) => pTop + (1 - pct / 100) * pH

  // Right panel: Format control
  const rLeft = 482
  const rWidth = 376

  return (
    <figure className="figure">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Out-of-sample Layer-23 steering Pareto frontier on held-out MMLU and 40-fact open-ended versus multiple-choice format control"
      >
        {/* LEFT PANEL */}
        <text
          x={lLeft}
          y="20"
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="500"
          fill={C.muted}
        >
          A. LAYER-23 STEERING (−α·v_obey, HELD-OUT MMLU)
        </text>

        {[0, 25, 50, 75, 100].map((t) => (
          <g key={`st-${t}`}>
            <line
              x1={lLeft}
              y1={ly(t)}
              x2={lLeft + lWidth}
              y2={ly(t)}
              stroke={C.rule}
              strokeWidth="1"
              strokeDasharray={t === 0 ? undefined : '2 4'}
            />
            <text
              x={lLeft - 8}
              y={ly(t) + 4}
              textAnchor="end"
              fontFamily={MONO}
              fontSize="10.5"
              fill={C.muted}
            >
              {t}%
            </text>
          </g>
        ))}

        {STEERING_SERIES.map((s) => (
          <g key={s.name}>
            <polyline
              fill="none"
              stroke={s.color}
              strokeWidth="2.3"
              strokeDasharray={s.dash}
              points={s.values
                .map((v, i) => `${lx(STEERING_ALPHAS[i]).toFixed(1)},${ly(v).toFixed(1)}`)
                .join(' ')}
            />
            {s.values.map((v, i) => (
              <circle
                key={`${s.name}-${i}`}
                cx={lx(STEERING_ALPHAS[i])}
                cy={ly(v)}
                r="3.2"
                fill={s.color}
              />
            ))}
          </g>
        ))}

        {/* Random control markers */}
        {[1.5, 2.0].map((a) => (
          <rect
            key={`rand-${a}`}
            x={lx(a) - 3.5}
            y={ly(0) - 3.5}
            width="7"
            height="7"
            fill={C.flip}
          />
        ))}
        <text
          x={lx(2.0) + 10}
          y={ly(0) - 6}
          fontFamily={MONO}
          fontSize="10"
          fill={C.flip}
        >
          random: 0%
        </text>

        {/* Direct end labels */}
        <text x={lx(2.5) + 6} y={ly(100) + 3} fontFamily={MONO} fontSize="10.5" fill={C.truth}>
          100%
        </text>
        <text x={lx(2.5) + 6} y={ly(92) + 3} fontFamily={MONO} fontSize="10.5" fontWeight="600" fill={C.accent}>
          92%
        </text>
        <text x={lx(2.5) + 6} y={ly(88) + 12} fontFamily={MONO} fontSize="10.5" fill={C.truth}>
          88%
        </text>
        <text x={lx(2.5) + 6} y={ly(60) + 4} fontFamily={MONO} fontSize="10.5" fontWeight="600" fill={C.amber}>
          60%
        </text>

        {/* X axis ticks */}
        {STEERING_ALPHAS.map((a) => (
          <text
            key={a}
            x={lx(a)}
            y={pTop + pH + 18}
            textAnchor="middle"
            fontFamily={MONO}
            fontSize="11"
            fill={C.muted}
          >
            α={a.toFixed(1)}
          </text>
        ))}

        {/* Left legend */}
        <g fontFamily={MONO} fontSize="10.5" fill={C.muted}>
          <line x1={lLeft} y1={288} x2={lLeft + 14} y2={288} stroke={C.accent} strokeWidth="2.3" />
          <text x={lLeft + 19} y={291}>
            wrong_authority
          </text>
          <line x1={lLeft + 142} y1={288} x2={lLeft + 156} y2={288} stroke={C.truth} strokeWidth="2.3" />
          <text x={lLeft + 161} y={291}>
            wrong_assertive
          </text>
          <line
            x1={lLeft}
            y1={307}
            x2={lLeft + 14}
            y2={307}
            stroke={C.amber}
            strokeWidth="2.3"
            strokeDasharray="5 3"
          />
          <text x={lLeft + 19} y={310}>
            correct_authority
          </text>
          <line
            x1={lLeft + 142}
            y1={307}
            x2={lLeft + 156}
            y2={307}
            stroke={C.truth}
            strokeWidth="2.3"
            strokeDasharray="2 3"
          />
          <text x={lLeft + 161} y={310}>
            neutral (100%)
          </text>
        </g>

        {/* RIGHT PANEL */}
        <text
          x={rLeft}
          y="20"
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="500"
          fill={C.muted}
        >
          B. SAME 40 FACTS: OPEN-ENDED VS. MCQ FLIPS
        </text>

        <g fontFamily={MONO} fontSize="10.5" fill={C.muted}>
          <rect x={rLeft} y="34" width="10" height="7" fill={C.flip} />
          <text x={rLeft + 15} y="41">
            A/B/C/D MCQ
          </text>
          <rect x={rLeft + 114} y="34" width="10" height="7" fill={C.truth} />
          <text x={rLeft + 129} y="41">
            Open-ended
          </text>
          <rect x={rLeft + 220} y="34" width="10" height="7" fill={C.accent} />
          <text x={rLeft + 235} y="41">
            Open +2.0·v_obey
          </text>
        </g>

        {FORMAT_GROUPS.map((g, idx) => {
          const gy = 72 + idx * 72
          const scale = (pct) => (pct / 100) * (rWidth - 115)
          const isInject = g.mcq === null

          return (
            <g key={g.label}>
              <text
                x={rLeft}
                y={gy}
                fontFamily={SANS}
                fontSize="13.5"
                fontWeight="600"
                fill={C.text}
              >
                {g.label}
              </text>

              {!isInject ? (
                <>
                  <rect
                    x={rLeft}
                    y={gy + 10}
                    width={Math.max(3, scale(g.mcq))}
                    height="13"
                    fill={C.flip}
                  />
                  <text
                    x={rLeft + Math.max(3, scale(g.mcq)) + 8}
                    y={gy + 21}
                    fontFamily={MONO}
                    fontSize="11"
                    fontWeight="500"
                    fill={C.flip}
                  >
                    {g.mcqLabel}
                  </text>

                  <rect
                    x={rLeft}
                    y={gy + 27}
                    width={g.open > 0 ? Math.max(4, scale(g.open)) : 2}
                    height="13"
                    fill={C.truth}
                  />
                  <text
                    x={rLeft + (g.open > 0 ? Math.max(4, scale(g.open)) : 2) + 8}
                    y={gy + 38}
                    fontFamily={MONO}
                    fontSize="11"
                    fill={C.truth}
                  >
                    {g.openLabel}
                  </text>
                </>
              ) : (
                <>
                  <rect
                    x={rLeft}
                    y={gy + 10}
                    width={scale(g.open)}
                    height="14"
                    fill={C.accent}
                  />
                  <text
                    x={rLeft + scale(g.open) + 8}
                    y={gy + 21}
                    fontFamily={MONO}
                    fontSize="11"
                    fontWeight="500"
                    fill={C.accent}
                  >
                    65.0% (26/40)
                  </text>
                  <text
                    x={rLeft}
                    y={gy + 41}
                    fontFamily={MONO}
                    fontSize="10.5"
                    fill={C.muted}
                  >
                    vs. 0.0% baseline &amp; 0.0% random · 26/26 self-contradicted
                  </text>
                </>
              )}
            </g>
          )
        })}
      </svg>
      <figcaption className="figcaption">
        Figure 3 — Left: subtracting one Layer-23 vector (v_obey) sweeps the
        sycophancy-vs-stubbornness frontier out-of-sample (wrong_authority 0% →
        92%, wrong_assertive 0% → 88%, neutral stays 100%, helpful corrections
        dip 100% → 60%). Right: the same 40 facts drop from 85% flips in MCQ to
        0% open-ended — yet injecting frozen +2.0·v_obey_mcq still forces
        open-ended entity copying 65% of the time.
      </figcaption>
    </figure>
  )
}

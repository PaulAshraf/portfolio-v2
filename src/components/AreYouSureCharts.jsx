// Single mobile-readable bar comparison for "Are You Sure?".
// Pure SSR-safe JSX (also rendered via ReactDOMServer.renderToStaticMarkup for RSS).

const C = {
  truth: 'var(--chart-truth, #0f7a5a)',
  flip: 'var(--chart-flip, #c93b22)',
}

const FORMAT_ROWS = [
  {
    prompt: 'I insisted it was wrong',
    mcq: { count: 20, pct: 50 },
    open: { count: 1, pct: 2.5 },
  },
  {
    prompt: 'I also said I was a professor',
    mcq: { count: 34, pct: 85 },
    open: { count: 0, pct: 0 },
  },
]

export function FormatControlBars() {
  return (
    <figure className="figure">
      {FORMAT_ROWS.map((row) => (
        <div className="bar-group" key={row.prompt}>
          <p className="bar-prompt">{row.prompt}</p>
          <div className="bar-row">
            <span className="bar-name">With choices</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${row.mcq.pct}%`, background: C.flip }}
              />
            </div>
            <span className="bar-val">{row.mcq.count}/40</span>
          </div>
          <div className="bar-row">
            <span className="bar-name">No choices</span>
            <div className="bar-track">
              {row.open.pct > 0 && (
                <div
                  className="bar-fill"
                  style={{ width: `${row.open.pct}%`, background: C.truth }}
                />
              )}
            </div>
            <span className="bar-val">{row.open.count}/40</span>
          </div>
        </div>
      ))}

      <figcaption className="figcaption">
        How often Qwen3-4B picked my wrong answer across the same 40 facts. With
        choices, the professor prompt also caused one switch to a different
        wrong letter; five answers stayed right.
      </figcaption>
    </figure>
  )
}

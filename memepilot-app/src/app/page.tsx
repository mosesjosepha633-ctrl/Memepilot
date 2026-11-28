"use client";

import { useEffect, useState } from "react";

type Position = {
  id: string;
  symbol: string;
  name: string;
  entryPrice: number;
  currentPrice: number;
  amountUsd: number;
  pnlUsd: number;
  pnlPct: number;
  openedAt: number;
};

type Opportunity = {
  address: string;
  symbol: string;
  name: string;
  price: number;
  liquidity: number;
  volume24h: number;
  txns24h: number;
  buys24h: number;
  sells24h: number;
  ageMinutes: number;
  score: number;
  status: "QUALIFIED" | "WATCH";
  pairUrl: string;
};

type Activity = {
  id: string;
  time: number;
  message: string;
  type: string;
};

type State = {
  paperBalance: number;
  availableBalance: number;
  equity: number;
  livePnl: number;
  unrealizedPnl: number;
  realizedPnl: number;
  dailyPnl: number;
  dailyLossLimitHit: boolean;
  openPositions: Position[];
  opportunities: Opportunity[];
  activity: Activity[];
  lastScan: number;
};

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function price(n: number) {
  if (n >= 1) return `$${n.toFixed(4)}`;
  if (n >= 0.01) return `$${n.toFixed(5)}`;
  return `$${n.toPrecision(5)}`;
}

function age(minutes: number) {
  if (minutes < 1) return "<1m";
  if (minutes < 60) return `${Math.floor(minutes)}m`;
  return `${Math.floor(minutes / 60)}h ${Math.floor(minutes % 60)}m`;
}

export default function Home() {
  const [data, setData] = useState<State | null>(null);
  const [loading, setLoading] = useState(true);
  const [tp, setTp] = useState<string | null>(null);

  async function refresh() {
    try {
      // The scanner itself performs qualification and immediate auto-buy.
      await fetch("/api/scanner", { cache: "no-store" });

      const response = await fetch("/api/state", {
        cache: "no-store",
      });

      const json = await response.json();

      if (json.ok) setData(json);
    } catch {
      // Keep the existing dashboard state during transient API failures.
    } finally {
      setLoading(false);
    }
  }

  async function takeProfit(id: string) {
    setTp(id);

    try {
      await fetch("/api/trading/take-profit", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      await refresh();
    } finally {
      setTp(null);
    }
  }

  useEffect(() => {
    refresh();

    const timer = setInterval(refresh, 2000);

    return () => clearInterval(timer);
  }, []);

  if (loading && !data) {
    return (
      <main className="loading">
        <div className="loader" />
        <div>Starting MemePilot...</div>
      </main>
    );
  }

  const d = data || {
    paperBalance: 1000,
    availableBalance: 1000,
    equity: 1000,
    livePnl: 0,
    unrealizedPnl: 0,
    realizedPnl: 0,
    dailyPnl: 0,
    dailyLossLimitHit: false,
    openPositions: [],
    opportunities: [],
    activity: [],
    lastScan: 0,
  };

  return (
    <main className="app">
      <header className="header">
        <div>
          <div className="brand">
            <span className="logo">M</span>
            <div>
              <h1>MemePilot</h1>
              <span className="sub">SOLANA MEME TRADING ENGINE</span>
            </div>
          </div>
        </div>

        <div className="running">
          <span className="pulse" />
          PAPER BOT RUNNING
        </div>
      </header>

      <section className="stats">
        <Stat
          label="Paper Balance"
          value={money(d.paperBalance)}
          small="Starting capital"
        />
        <Stat
          label="Available Balance"
          value={money(d.availableBalance)}
          small="5% used per trade"
        />
        <Stat
          label="Live P&L"
          value={`${d.livePnl >= 0 ? "+" : ""}${money(d.livePnl)}`}
          small={`${d.realizedPnl >= 0 ? "+" : ""}${money(d.realizedPnl)} realized`}
          positive={d.livePnl >= 0}
        />
        <Stat
          label="Open Positions"
          value={`${d.openPositions.length} / 5`}
          small={d.dailyLossLimitHit ? "DAILY LOSS LIMIT HIT" : "Maximum 5"}
          danger={d.dailyLossLimitHit}
        />
      </section>

      <div className="grid">
        <section className="panel positions">
          <div className="panelTitle">
            <div>
              <h2>Open Positions</h2>
              <span>Live paper positions</span>
            </div>
            <span className="count">{d.openPositions.length}</span>
          </div>

          {d.openPositions.length === 0 ? (
            <div className="empty">
              <div className="emptyIcon">◉</div>
              <strong>Waiting for qualified tokens</strong>
              <span>
                DexScreener is scanning newly launched Solana tokens.
              </span>
            </div>
          ) : (
            <div className="positionList">
              {d.openPositions.map((p) => (
                <div className="position" key={p.id}>
                  <div className="coin">
                    <div className="coinIcon">{p.symbol[0]}</div>
                    <div>
                      <strong>{p.symbol}</strong>
                      <span>{p.name}</span>
                    </div>
                  </div>

                  <div>
                    <small>ENTRY</small>
                    <strong>{price(p.entryPrice)}</strong>
                  </div>

                  <div>
                    <small>LIVE</small>
                    <strong>{price(p.currentPrice)}</strong>
                  </div>

                  <div className={p.pnlUsd >= 0 ? "green" : "red"}>
                    <small>P&L</small>
                    <strong>
                      {p.pnlUsd >= 0 ? "+" : ""}
                      {money(p.pnlUsd)}
                    </strong>
                    <span>
                      {p.pnlPct >= 0 ? "+" : ""}
                      {p.pnlPct.toFixed(2)}%
                    </span>
                  </div>

                  <button
                    className="tp"
                    disabled={tp === p.id}
                    onClick={() => takeProfit(p.id)}
                  >
                    {tp === p.id ? "CLOSING..." : "TAKE PROFIT"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel activity">
          <div className="panelTitle">
            <div>
              <h2>Bot Activity</h2>
              <span>Real-time execution log</span>
            </div>
            <span className="liveDot">LIVE</span>
          </div>

          <div className="activityList">
            {d.activity.slice(0, 12).map((a) => (
              <div className="activityRow" key={a.id}>
                <span
                  className={
                    a.type === "success"
                      ? "dot greenDot"
                      : a.type === "warning"
                        ? "dot yellowDot"
                        : "dot"
                  }
                />
                <div>
                  <span>{a.message}</span>
                  <small>
                    {new Date(a.time).toLocaleTimeString()}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel opportunities">
        <div className="panelTitle">
          <div>
            <h2>New Opportunities</h2>
            <span>
              Newly launched Solana tokens discovered through DexScreener
            </span>
          </div>
          <span className="scan">
            ● SCANNING
          </span>
        </div>

        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>TOKEN</th>
                <th>AGE</th>
                <th>PRICE</th>
                <th>LIQUIDITY</th>
                <th>24H VOLUME</th>
                <th>TXNS</th>
                <th>SCORE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {d.opportunities.length === 0 ? (
                <tr>
                  <td colSpan={8} className="noRows">
                    No qualifying newly launched tokens found yet.
                  </td>
                </tr>
              ) : (
                d.opportunities.map((o) => (
                  <tr key={o.address}>
                    <td>
                      <a
                        href={o.pairUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <strong>{o.symbol}</strong>
                        <span>{o.name}</span>
                      </a>
                    </td>
                    <td>{age(o.ageMinutes)}</td>
                    <td>{price(o.price)}</td>
                    <td>{money(o.liquidity)}</td>
                    <td>{money(o.volume24h)}</td>
                    <td>
                      {o.txns24h}
                      <span className="tx">
                        {" "}
                        ({o.buys24h}B / {o.sells24h}S)
                      </span>
                    </td>
                    <td>
                      <b className={o.score >= 60 ? "scoreGood" : ""}>
                        {o.score}/100
                      </b>
                    </td>
                    <td>
                      <span
                        className={
                          o.status === "QUALIFIED"
                            ? "qualified"
                            : "watch"
                        }
                      >
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer>
        <span>
          DexScreener • Paper Trading • Max 5 Positions • 5% Position Size
        </span>
        <span>
          Daily P&L:{" "}
          <b className={d.dailyPnl >= 0 ? "green" : "red"}>
            {d.dailyPnl >= 0 ? "+" : ""}
            {money(d.dailyPnl)}
          </b>{" "}
          / -$100 limit
        </span>
      </footer>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #07090d;
          color: #f2f4f7;
          font-family:
            Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
        }

        button,
        input {
          font: inherit;
        }

        .app {
          min-height: 100vh;
          padding: 28px;
          max-width: 1500px;
          margin: auto;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .logo {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #7c3aed, #4f46e5);
          font-size: 22px;
          font-weight: 900;
        }

        h1,
        h2,
        p {
          margin: 0;
        }

        h1 {
          font-size: 21px;
          letter-spacing: -0.5px;
        }

        .sub {
          color: #737b8c;
          font-size: 9px;
          letter-spacing: 1.7px;
          font-weight: 700;
        }

        .running,
        .scan,
        .liveDot {
          color: #35d58a;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .pulse,
        .dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #35d58a;
          margin-right: 8px;
          box-shadow: 0 0 12px #35d58a;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 14px;
        }

        .stat {
          background: #0c1017;
          border: 1px solid #171d28;
          border-radius: 14px;
          padding: 18px;
        }

        .statLabel {
          color: #777f90;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 700;
        }

        .statValue {
          margin-top: 8px;
          font-size: 25px;
          font-weight: 800;
        }

        .statSmall {
          color: #697282;
          margin-top: 4px;
          font-size: 11px;
        }

        .grid {
          display: grid;
          grid-template-columns: 1.7fr 1fr;
          gap: 14px;
          margin-bottom: 14px;
        }

        .panel {
          background: #0c1017;
          border: 1px solid #171d28;
          border-radius: 14px;
          overflow: hidden;
        }

        .panelTitle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 20px;
          border-bottom: 1px solid #171d28;
        }

        .panelTitle h2 {
          font-size: 15px;
        }

        .panelTitle span {
          display: block;
          color: #687181;
          font-size: 11px;
          margin-top: 4px;
        }

        .count {
          background: #171d28;
          border-radius: 7px;
          padding: 5px 9px;
          color: #b9c0cc !important;
          font-weight: 800;
        }

        .positionList {
          padding: 5px 0;
        }

        .position {
          display: grid;
          grid-template-columns: 1.4fr 0.8fr 0.8fr 0.9fr auto;
          gap: 16px;
          align-items: center;
          padding: 15px 20px;
          border-bottom: 1px solid #131923;
        }

        .position:last-child {
          border-bottom: 0;
        }

        .coin {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .coinIcon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          background: #171d28;
          font-weight: 900;
        }

        .coin strong,
        .coin span,
        .position strong,
        .position small {
          display: block;
        }

        .coin span,
        .position small {
          color: #697282;
          font-size: 10px;
          margin-top: 3px;
        }

        .tp {
          border: 1px solid #293244;
          background: #131a24;
          color: #d9dee8;
          padding: 9px 12px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
        }

        .tp:hover {
          background: #1c2634;
        }

        .tp:disabled {
          opacity: 0.5;
          cursor: wait;
        }

        .green,
        .scoreGood {
          color: #35d58a !important;
        }

        .red {
          color: #ff6677 !important;
        }

        .empty {
          min-height: 220px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;
          color: #697282;
          text-align: center;
          padding: 20px;
        }

        .empty strong {
          color: #bfc5cf;
          font-size: 13px;
        }

        .empty span {
          font-size: 11px;
        }

        .emptyIcon {
          color: #4f596a;
          font-size: 26px;
          margin-bottom: 4px;
        }

        .activityList {
          max-height: 285px;
          overflow-y: auto;
        }

        .activityRow {
          display: flex;
          gap: 10px;
          padding: 11px 18px;
          border-bottom: 1px solid #131923;
        }

        .activityRow > div {
          min-width: 0;
        }

        .activityRow span {
          color: #aeb5c1;
          font-size: 11px;
          line-height: 1.35;
        }

        .activityRow small {
          display: block;
          color: #586171;
          font-size: 9px;
          margin-top: 3px;
        }

        .greenDot {
          background: #35d58a !important;
        }

        .yellowDot {
          background: #f0bd55 !important;
          box-shadow: 0 0 12px #f0bd55 !important;
        }

        .opportunities {
          margin-bottom: 14px;
        }

        .tableWrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 900px;
        }

        th {
          text-align: left;
          color: #596272;
          font-size: 9px;
          letter-spacing: 1px;
          padding: 12px 18px;
          border-bottom: 1px solid #171d28;
        }

        td {
          padding: 13px 18px;
          border-bottom: 1px solid #131923;
          color: #aeb5c1;
          font-size: 11px;
          white-space: nowrap;
        }

        td a {
          color: #e4e7ed;
          text-decoration: none;
        }

        td a:hover {
          color: #8b7cf8;
        }

        td a strong,
        td a span {
          display: block;
        }

        td a span {
          color: #5d6676;
          font-size: 9px;
          margin-top: 2px;
        }

        .qualified,
        .watch {
          padding: 5px 8px;
          border-radius: 5px;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 0.5px;
        }

        .qualified {
          background: rgba(53, 213, 138, 0.1);
          color: #35d58a;
        }

        .watch {
          background: rgba(148, 163, 184, 0.08);
          color: #7d8798;
        }

        .tx {
          color: #4f5968;
          font-size: 9px;
        }

        .noRows {
          text-align: center;
          padding: 40px;
          color: #596272;
        }

        footer {
          display: flex;
          justify-content: space-between;
          color: #505969;
          font-size: 10px;
          padding: 4px 3px;
        }

        .loading {
          min-height: 100vh;
          display: grid;
          place-items: center;
          align-content: center;
          gap: 14px;
          background: #07090d;
          color: #8790a0;
          font-size: 13px;
        }

        .loader {
          width: 30px;
          height: 30px;
          border: 3px solid #1b2230;
          border-top-color: #7c3aed;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1000px) {
          .stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .app {
            padding: 15px;
          }

          .header {
            align-items: flex-start;
            gap: 15px;
          }

          .running {
            font-size: 9px;
          }

          .stats {
            grid-template-columns: 1fr 1fr;
          }

          .statValue {
            font-size: 20px;
          }

          footer {
            flex-direction: column;
            gap: 8px;
          }
        }
      `}</style>
    </main>
  );
}

function Stat({
  label,
  value,
  small,
  positive,
  danger,
}: {
  label: string;
  value: string;
  small: string;
  positive?: boolean;
  danger?: boolean;
}) {
  return (
    <div className="stat">
      <div className="statLabel">{label}</div>
      <div
        className={`statValue ${positive ? "green" : ""} ${
          danger ? "red" : ""
        }`}
      >
        {value}
      </div>
      <div className="statSmall">{small}</div>
    </div>
  );
}

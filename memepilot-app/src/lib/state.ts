export type Opportunity = {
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
  updatedAt: number;
};

export type Position = {
  id: string;
  address: string;
  symbol: string;
  name: string;
  entryPrice: number;
  currentPrice: number;
  amountUsd: number;
  quantity: number;
  openedAt: number;
  pnlUsd: number;
  pnlPct: number;
  takeProfit50Done: boolean;
};

export type Activity = {
  id: string;
  time: number;
  message: string;
  type: "info" | "success" | "warning";
};

type State = {
  cash: number;
  startingBalance: number;
  dayStartEquity: number;
  realizedPnl: number;
  positions: Position[];
  soldTokens: string[];
  opportunities: Opportunity[];
  activity: Activity[];
  lastScan: number;
  scannerRunning: boolean;
};

const g = globalThis as typeof globalThis & {
  __MEMEPILOT_STATE__?: State;
  __MEMEPILOT_LOOP__?: ReturnType<typeof setInterval>;
};

if (!g.__MEMEPILOT_STATE__) {
  const starting = Number(process.env.PAPER_START_BALANCE || 1000);

  g.__MEMEPILOT_STATE__ = {
    cash: starting,
    startingBalance: starting,
    dayStartEquity: starting,
    realizedPnl: 0,
    positions: [],
    soldTokens: [],
    opportunities: [],
    activity: [
      {
        id: crypto.randomUUID(),
        time: Date.now(),
        message: "MemePilot paper trader initialized.",
        type: "info",
      },
    ],
    lastScan: 0,
    scannerRunning: false,
  };
}

export const state = g.__MEMEPILOT_STATE__;

export function addActivity(
  message: string,
  type: Activity["type"] = "info"
) {
  state.activity.unshift({
    id: crypto.randomUUID(),
    time: Date.now(),
    message,
    type,
  });

  state.activity = state.activity.slice(0, 50);
}

export function getEquity() {
  return (
    state.cash +
    state.positions.reduce((sum, p) => sum + p.amountUsd + p.pnlUsd, 0)
  );
}

export function getUnrealizedPnl() {
  return state.positions.reduce((sum, p) => sum + p.pnlUsd, 0);
}

export function getDailyPnl() {
  return getEquity() - state.dayStartEquity;
}

export function dailyLossLimitHit() {
  return getDailyPnl() <= -100;
}

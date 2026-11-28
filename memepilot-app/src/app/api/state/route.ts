export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from "next/server";
import {
  state,
  getEquity,
  getUnrealizedPnl,
  getDailyPnl,
  dailyLossLimitHit,
} from "@/lib/state";

export async function GET() {
  return NextResponse.json({
    ok: true,
    paperBalance: state.startingBalance,
    availableBalance: state.cash,
    equity: getEquity(),
    livePnl: getUnrealizedPnl() + state.realizedPnl,
    unrealizedPnl: getUnrealizedPnl(),
    realizedPnl: state.realizedPnl,
    dailyPnl: getDailyPnl(),
    dailyLossLimit: 100,
    dailyLossLimitHit: dailyLossLimitHit(),
    openPositions: state.positions,
    soldTokensCount: state.soldTokens.length,
    opportunities: state.opportunities,
    activity: state.activity,
    lastScan: state.lastScan,
    scannerRunning: state.scannerRunning,
  });
}

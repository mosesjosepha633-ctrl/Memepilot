import { NextResponse } from "next/server";
import { state, getEquity, getUnrealizedPnl, getDailyPnl } from "@/lib/state";

export async function GET() {
  return NextResponse.json({
    ok: true,
    positions: state.positions,
    availableBalance: state.cash,
    equity: getEquity(),
    livePnl: getUnrealizedPnl() + state.realizedPnl,
    dailyPnl: getDailyPnl(),
  });
}

import { NextResponse } from "next/server";
import { state, addActivity, getEquity, getDailyPnl } from "@/lib/state";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || "");

    const index = state.positions.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json(
        { ok: false, error: "Position not found." },
        { status: 404 }
      );
    }

    const position = state.positions[index];

    const proceeds = position.amountUsd + position.pnlUsd;

    state.cash += proceeds;
    state.realizedPnl += position.pnlUsd;

    // Once manually sold, this token can never be bought again.
    if (!state.soldTokens.includes(position.address)) {
      state.soldTokens.push(position.address);
    }

    state.positions.splice(index, 1);

    addActivity(
      `MANUAL TAKE PROFIT: ${position.symbol} closed at $${position.pnlUsd.toFixed(2)} P&L.`,
      "success"
    );

    return NextResponse.json({
      ok: true,
      closed: position,
      availableBalance: state.cash,
      equity: getEquity(),
      dailyPnl: getDailyPnl(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to take profit." },
      { status: 400 }
    );
  }
}

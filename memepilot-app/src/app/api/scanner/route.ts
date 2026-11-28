void scan().catch((error) => console.error("[Scanner] startup error:", error));

import type { Opportunity } from "@/lib/state";
export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from "next/server";
import {
  state,
  addActivity,
  dailyLossLimitHit,
  getDailyPnl,
} from "@/lib/state";

const DEX = "https://api.dexscreener.com";

const EXCLUDED = new Set([
  "SOL",
  "WSOL",
  "USDC",
  "USDT",
  "USDS",
  "USDE",
]);

async function fetchJson(url: string) {
  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      accept: "application/json",
      "user-agent": "MemePilot/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`DexScreener HTTP ${response.status}`);
  }

  return response.json();
}

function num(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function scoreToken(pair: any, ageMinutes: number) {
  const liquidity = num(pair?.liquidity?.usd);
  const volume = num(pair?.volume?.h24);

  const buys = num(pair?.txns?.h24?.buys);
  const sells = num(pair?.txns?.h24?.sells);
  const txns = buys + sells;

  const liquidityScore = Math.min(30, (liquidity / 50000) * 30);
  const volumeScore = Math.min(25, (volume / 100000) * 25);
  const txnScore = Math.min(20, (txns / 1000) * 20);

  const pressure =
    txns > 0 ? Math.min(15, Math.max(0, buys / txns) * 15) : 0;

  const freshnessScore =
    ageMinutes <= 15
      ? 10
      : ageMinutes <= 30
        ? 8
        : ageMinutes <= 60
          ? 6
          : ageMinutes <= 180
            ? 3
            : 0;

  return Math.round(
    liquidityScore +
      volumeScore +
      txnScore +
      pressure +
      freshnessScore
  );
}

async function discoverTokens() {
  const profiles = await fetchJson(`${DEX}/token-profiles/latest/v1`);

  if (!Array.isArray(profiles)) return [];

  const solanaProfiles = profiles.filter(
    (x: any) =>
      x?.chainId === "solana" &&
      x?.tokenAddress &&
      !EXCLUDED.has(String(x?.symbol || "").toUpperCase())
  );

  const unique = new Map<string, any>();

  for (const token of solanaProfiles) {
    unique.set(token.tokenAddress, token);
  }

  return [...unique.values()].slice(0, 40);
}



async function processProfitLadder() {
  for (let i = state.positions.length - 1; i >= 0; i--) {
    const position = state.positions[i];

    const pnlPct = position.pnlPct;

    // FIRST TARGET:
    // At +50%, sell 50% of the remaining position.
    if (pnlPct >= 50 && !position.takeProfit50Done) {
      const sellQuantity = position.quantity * 0.5;
      const sellValue = sellQuantity * position.currentPrice;
      const costBasis = position.amountUsd * 0.5;
      const realized = sellValue - costBasis;

      state.cash += sellValue;
      state.realizedPnl += realized;

      position.quantity -= sellQuantity;
      position.amountUsd -= costBasis;
      position.takeProfit50Done = true;

      // Recalculate the remaining position P&L.
      const remainingValue =
        position.quantity * position.currentPrice;

      position.pnlUsd =
        remainingValue - position.amountUsd;

      position.pnlPct =
        position.amountUsd > 0
          ? (position.pnlUsd / position.amountUsd) * 100
          : 0;

      addActivity(
        `AUTO TAKE PROFIT: ${position.symbol} reached +50%. Sold 50% and locked $${realized.toFixed(2)} profit.`,
        "success"
      );
    }

    // SECOND TARGET:
    // At +100%, close the remaining position.
    if (pnlPct >= 100) {
      const sellValue =
        position.quantity * position.currentPrice;

      const realized =
        sellValue - position.amountUsd;

      state.cash += sellValue;
      state.realizedPnl += realized;

      addActivity(
        `AUTO TAKE PROFIT: ${position.symbol} reached +100%. Closed remaining position for $${realized.toFixed(2)} profit.`,
        "success"
      );

      state.positions.splice(i, 1);
    }
  }
}

async function updateOpenPositions() {
  for (const position of state.positions) {
    try {
      const data = await fetchJson(
        `${DEX}/tokens/v1/solana/${position.address}`
      );

      const pairs = Array.isArray(data) ? data : [];

      const pair = pairs
        .filter(
          (p: any) =>
            p?.chainId === "solana" &&
            p?.baseToken?.address === position.address &&
            num(p?.priceUsd) > 0
        )
        .sort(
          (a: any, b: any) =>
            num(b?.liquidity?.usd) - num(a?.liquidity?.usd)
        )[0];

      if (!pair) continue;

      const currentPrice = num(pair.priceUsd);

      if (currentPrice <= 0) continue;

      position.currentPrice = currentPrice;

      const currentValue = position.quantity * currentPrice;

      position.pnlUsd = currentValue - position.amountUsd;

      position.pnlPct =
        position.amountUsd > 0
          ? (position.pnlUsd / position.amountUsd) * 100
          : 0;
    } catch {
      // Keep the previous live price if DexScreener temporarily fails.
    }
  }
}

async function scan() {
  const profiles = await discoverTokens();
  const now = Date.now();
  const results = [];

  for (const profile of profiles) {
    try {
      const address = profile.tokenAddress;

      const data = await fetchJson(
        `${DEX}/tokens/v1/solana/${address}`
      );

      const pairs = Array.isArray(data) ? data : [];

      const solanaPairs = pairs
        .filter(
          (p: any) =>
            p?.chainId === "solana" &&
            p?.baseToken?.address === address &&
            num(p?.priceUsd) > 0
        )
        .sort(
          (a: any, b: any) =>
            num(b?.liquidity?.usd) - num(a?.liquidity?.usd)
        );

      const pair = solanaPairs[0];

      if (!pair) continue;

      const pairCreatedAt = num(pair.pairCreatedAt);

      if (!pairCreatedAt) continue;

      const ageMinutes = (now - pairCreatedAt) / 60000;

      // EARLY-MOMENTUM WINDOW:
      // We target tokens from launch through their first 3 hours.
      // Older tokens are rejected.
      if (ageMinutes < 0 || ageMinutes > 30) continue;

      const symbol =
        pair?.baseToken?.symbol ||
        profile?.symbol ||
        "UNKNOWN";

      const name =
        pair?.baseToken?.name ||
        profile?.name ||
        symbol;

      if (EXCLUDED.has(symbol.toUpperCase())) continue;

      const liquidity = num(pair?.liquidity?.usd);
      const volume24h = num(pair?.volume?.h24);
      const buys24h = num(pair?.txns?.h24?.buys);
      const sells24h = num(pair?.txns?.h24?.sells);
      const txns24h = buys24h + sells24h;
      const price = num(pair?.priceUsd);

      // Hard safety filters before scoring.
      if (liquidity < 5000) continue;
      if (txns24h < 5) continue;

      const score = scoreToken(pair, ageMinutes);

      // AGE-ADJUSTED EARLY-MOMENTUM QUALIFICATION
      //
      // 0-15 min   -> 80+
      // 15-30 min  -> 75+
      // 30-60 min  -> 70+
      // 1-3 hours  -> 65+
      let requiredScore = 65;

      if (ageMinutes <= 15) {
        requiredScore = 80;
      } else if (ageMinutes <= 30) {
        requiredScore = 75;
      } else if (ageMinutes <= 60) {
        requiredScore = 70;
      }

      const qualified =
        score >= requiredScore &&
        liquidity >= 10000 &&
        volume24h >= 10000 &&
        buys24h > 0;

      results.push({
        address,
        symbol,
        name,
        price,
        liquidity,
        volume24h,
        txns24h,
        buys24h,
        sells24h,
        ageMinutes,
        score,
        status: qualified ? "QUALIFIED" : "WATCH",
        pairUrl:
          pair?.url ||
          `https://dexscreener.com/solana/${address}`,
        updatedAt: now,
      });
    } catch {
      // One bad token must never stop the whole scanner.
    }
  }

  results.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "QUALIFIED" ? -1 : 1;
    }

    return b.score - a.score;
  });

  state.opportunities = results.slice(0, 30) as any;
  state.lastScan = now;

  // Refresh every existing position from DexScreener
  // before processing new entries.
  await updateOpenPositions();

  // Automatically secure profits:
  // +50% = sell half
  // +100% = close the remaining half.
  await processProfitLadder();

  const qualified = state.opportunities.filter(
    (x) => x.status === "QUALIFIED"
  );

  for (const opportunity of qualified) {
    const alreadyOpen = state.positions.some(
      (p) => p.address === opportunity.address
    );

    if (alreadyOpen) continue;

    if (state.positions.length >= 5) break;

    if (dailyLossLimitHit()) {
      addActivity(
        "Daily loss limit reached. New buys are paused.",
        "warning"
      );
      break;
    }

    // IMPORTANT:
    // Every trade uses exactly 5% of the CURRENT available cash.
    const tradeUsd = state.cash * 0.05;

    if (tradeUsd <= 0) break;

    const quantity = tradeUsd / opportunity.price;

    state.cash -= tradeUsd;

    state.positions.push({
      id: crypto.randomUUID(),
      address: opportunity.address,
      symbol: opportunity.symbol,
      name: opportunity.name,
      entryPrice: opportunity.price,
      currentPrice: opportunity.price,
      amountUsd: tradeUsd,
      quantity,
      openedAt: now,
      pnlUsd: 0,
      pnlPct: 0,
      takeProfit50Done: false,
    });

    addActivity(
      `AUTO-BUY: ${opportunity.symbol} qualified at ${opportunity.score}/100. Bought $${tradeUsd.toFixed(2)} (5% of available balance).`,
      "success"
    );
  }

  return state.opportunities;
}

export async function GET() {
  // MEMEPILOT_SCAN_ERROR_GUARD
  try {

  try {
    await scan();

    return NextResponse.json({
      ok: true,
      opportunities: state.opportunities,
      positions: state.positions,
      lastScan: state.lastScan,
      scannerRunning: state.scannerRunning,
      dailyPnl: getDailyPnl(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Scanner error",
        opportunities: state.opportunities,
        positions: state.positions,
      },
      { status: 200 }
    );
  }

  } catch (error) {
    console.error("[MemePilot scanner] scan error:", error);
    return NextResponse.json(
      {
        ok: false,
        scannerRunning: true,
        error: "Scanner cycle recovered from an external/API error",
        recovered: true
      },
      { status: 200 }
    );
  }
}

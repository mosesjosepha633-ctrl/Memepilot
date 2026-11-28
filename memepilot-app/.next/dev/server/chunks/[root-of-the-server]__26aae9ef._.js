module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/src/lib/state.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "addActivity",
    ()=>addActivity,
    "dailyLossLimitHit",
    ()=>dailyLossLimitHit,
    "getDailyPnl",
    ()=>getDailyPnl,
    "getEquity",
    ()=>getEquity,
    "getUnrealizedPnl",
    ()=>getUnrealizedPnl,
    "state",
    ()=>state
]);
const g = globalThis;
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
                type: "info"
            }
        ],
        lastScan: 0,
        scannerRunning: false
    };
}
const state = g.__MEMEPILOT_STATE__;
function addActivity(message, type = "info") {
    state.activity.unshift({
        id: crypto.randomUUID(),
        time: Date.now(),
        message,
        type
    });
    state.activity = state.activity.slice(0, 50);
}
function getEquity() {
    return state.cash + state.positions.reduce((sum, p)=>sum + p.amountUsd + p.pnlUsd, 0);
}
function getUnrealizedPnl() {
    return state.positions.reduce((sum, p)=>sum + p.pnlUsd, 0);
}
function getDailyPnl() {
    return getEquity() - state.dayStartEquity;
}
function dailyLossLimitHit() {
    return getDailyPnl() <= -100;
}
}),
"[project]/src/app/api/scanner/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic,
    "revalidate",
    ()=>revalidate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/state.ts [app-route] (ecmascript)");
const dynamic = 'force-dynamic';
const revalidate = 0;
;
;
const DEX = "https://api.dexscreener.com";
const EXCLUDED = new Set([
    "SOL",
    "WSOL",
    "USDC",
    "USDT",
    "USDS",
    "USDE"
]);
async function fetchJson(url) {
    const response = await fetch(url, {
        cache: "no-store",
        headers: {
            accept: "application/json",
            "user-agent": "MemePilot/1.0"
        }
    });
    if (!response.ok) {
        throw new Error(`DexScreener HTTP ${response.status}`);
    }
    return response.json();
}
function num(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
}
function scoreToken(pair, ageMinutes) {
    const liquidity = num(pair?.liquidity?.usd);
    const volume = num(pair?.volume?.h24);
    const buys = num(pair?.txns?.h24?.buys);
    const sells = num(pair?.txns?.h24?.sells);
    const txns = buys + sells;
    const liquidityScore = Math.min(30, liquidity / 50000 * 30);
    const volumeScore = Math.min(25, volume / 100000 * 25);
    const txnScore = Math.min(20, txns / 1000 * 20);
    const pressure = txns > 0 ? Math.min(15, Math.max(0, buys / txns) * 15) : 0;
    const freshnessScore = ageMinutes <= 15 ? 10 : ageMinutes <= 30 ? 8 : ageMinutes <= 60 ? 6 : ageMinutes <= 180 ? 3 : 0;
    return Math.round(liquidityScore + volumeScore + txnScore + pressure + freshnessScore);
}
async function discoverTokens() {
    const profiles = await fetchJson(`${DEX}/token-profiles/latest/v1`);
    if (!Array.isArray(profiles)) return [];
    const solanaProfiles = profiles.filter((x)=>x?.chainId === "solana" && x?.tokenAddress && !EXCLUDED.has(String(x?.symbol || "").toUpperCase()));
    const unique = new Map();
    for (const token of solanaProfiles){
        unique.set(token.tokenAddress, token);
    }
    return [
        ...unique.values()
    ].slice(0, 40);
}
async function processProfitLadder() {
    for(let i = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions.length - 1; i >= 0; i--){
        const position = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions[i];
        const pnlPct = position.pnlPct;
        // FIRST TARGET:
        // At +50%, sell 50% of the remaining position.
        if (pnlPct >= 50 && !position.takeProfit50Done) {
            const sellQuantity = position.quantity * 0.5;
            const sellValue = sellQuantity * position.currentPrice;
            const costBasis = position.amountUsd * 0.5;
            const realized = sellValue - costBasis;
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].cash += sellValue;
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].realizedPnl += realized;
            position.quantity -= sellQuantity;
            position.amountUsd -= costBasis;
            position.takeProfit50Done = true;
            // Recalculate the remaining position P&L.
            const remainingValue = position.quantity * position.currentPrice;
            position.pnlUsd = remainingValue - position.amountUsd;
            position.pnlPct = position.amountUsd > 0 ? position.pnlUsd / position.amountUsd * 100 : 0;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addActivity"])(`AUTO TAKE PROFIT: ${position.symbol} reached +50%. Sold 50% and locked $${realized.toFixed(2)} profit.`, "success");
        }
        // SECOND TARGET:
        // At +100%, close the remaining position.
        if (pnlPct >= 100) {
            const sellValue = position.quantity * position.currentPrice;
            const realized = sellValue - position.amountUsd;
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].cash += sellValue;
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].realizedPnl += realized;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addActivity"])(`AUTO TAKE PROFIT: ${position.symbol} reached +100%. Closed remaining position for $${realized.toFixed(2)} profit.`, "success");
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions.splice(i, 1);
        }
    }
}
async function updateOpenPositions() {
    for (const position of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions){
        try {
            const data = await fetchJson(`${DEX}/tokens/v1/solana/${position.address}`);
            const pairs = Array.isArray(data) ? data : [];
            const pair = pairs.filter((p)=>p?.chainId === "solana" && p?.baseToken?.address === position.address && num(p?.priceUsd) > 0).sort((a, b)=>num(b?.liquidity?.usd) - num(a?.liquidity?.usd))[0];
            if (!pair) continue;
            const currentPrice = num(pair.priceUsd);
            if (currentPrice <= 0) continue;
            position.currentPrice = currentPrice;
            const currentValue = position.quantity * currentPrice;
            position.pnlUsd = currentValue - position.amountUsd;
            position.pnlPct = position.amountUsd > 0 ? position.pnlUsd / position.amountUsd * 100 : 0;
        } catch  {
        // Keep the previous live price if DexScreener temporarily fails.
        }
    }
}
async function scan() {
    const profiles = await discoverTokens();
    const now = Date.now();
    const results = [];
    for (const profile of profiles){
        try {
            const address = profile.tokenAddress;
            const data = await fetchJson(`${DEX}/tokens/v1/solana/${address}`);
            const pairs = Array.isArray(data) ? data : [];
            const solanaPairs = pairs.filter((p)=>p?.chainId === "solana" && p?.baseToken?.address === address && num(p?.priceUsd) > 0).sort((a, b)=>num(b?.liquidity?.usd) - num(a?.liquidity?.usd));
            const pair = solanaPairs[0];
            if (!pair) continue;
            const pairCreatedAt = num(pair.pairCreatedAt);
            if (!pairCreatedAt) continue;
            const ageMinutes = (now - pairCreatedAt) / 60000;
            // EARLY-MOMENTUM WINDOW:
            // We target tokens from launch through their first 3 hours.
            // Older tokens are rejected.
            if (ageMinutes < 0 || ageMinutes > 30) continue;
            const symbol = pair?.baseToken?.symbol || profile?.symbol || "UNKNOWN";
            const name = pair?.baseToken?.name || profile?.name || symbol;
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
            const qualified = score >= requiredScore && liquidity >= 10000 && volume24h >= 10000 && buys24h > 0;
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
                pairUrl: pair?.url || `https://dexscreener.com/solana/${address}`,
                updatedAt: now
            });
        } catch  {
        // One bad token must never stop the whole scanner.
        }
    }
    results.sort((a, b)=>{
        if (a.status !== b.status) {
            return a.status === "QUALIFIED" ? -1 : 1;
        }
        return b.score - a.score;
    });
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].opportunities = results.slice(0, 30);
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].lastScan = now;
    // Refresh every existing position from DexScreener
    // before processing new entries.
    await updateOpenPositions();
    // Automatically secure profits:
    // +50% = sell half
    // +100% = close the remaining half.
    await processProfitLadder();
    const qualified = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].opportunities.filter((x)=>x.status === "QUALIFIED");
    for (const opportunity of qualified){
        const alreadyOpen = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions.some((p)=>p.address === opportunity.address);
        if (alreadyOpen) continue;
        if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions.length >= 5) break;
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dailyLossLimitHit"])()) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addActivity"])("Daily loss limit reached. New buys are paused.", "warning");
            break;
        }
        // IMPORTANT:
        // Every trade uses exactly 5% of the CURRENT available cash.
        const tradeUsd = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].cash * 0.05;
        if (tradeUsd <= 0) break;
        const quantity = tradeUsd / opportunity.price;
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].cash -= tradeUsd;
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions.push({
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
            takeProfit50Done: false
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addActivity"])(`AUTO-BUY: ${opportunity.symbol} qualified at ${opportunity.score}/100. Bought $${tradeUsd.toFixed(2)} (5% of available balance).`, "success");
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].opportunities;
}
async function GET() {
    // MEMEPILOT_SCAN_ERROR_GUARD
    try {
        try {
            await scan();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: true,
                opportunities: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].opportunities,
                positions: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions,
                lastScan: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].lastScan,
                scannerRunning: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].scannerRunning,
                dailyPnl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDailyPnl"])()
            });
        } catch (error) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                error: error?.message || "Scanner error",
                opportunities: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].opportunities,
                positions: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions
            }, {
                status: 200
            });
        }
    } catch (error) {
        console.error("[MemePilot scanner] scan error:", error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: false,
            scannerRunning: true,
            error: "Scanner cycle recovered from an external/API error",
            recovered: true
        }, {
            status: 200
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__26aae9ef._.js.map
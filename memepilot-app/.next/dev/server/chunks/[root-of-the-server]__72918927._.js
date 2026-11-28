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
"[project]/src/app/api/state/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
async function GET() {
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        ok: true,
        paperBalance: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].startingBalance,
        availableBalance: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].cash,
        equity: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEquity"])(),
        livePnl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getUnrealizedPnl"])() + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].realizedPnl,
        unrealizedPnl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getUnrealizedPnl"])(),
        realizedPnl: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].realizedPnl,
        dailyPnl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDailyPnl"])(),
        dailyLossLimit: 100,
        dailyLossLimitHit: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dailyLossLimitHit"])(),
        openPositions: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions,
        soldTokensCount: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].soldTokens.length,
        opportunities: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].opportunities,
        activity: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].activity,
        lastScan: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].lastScan,
        scannerRunning: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].scannerRunning
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__72918927._.js.map
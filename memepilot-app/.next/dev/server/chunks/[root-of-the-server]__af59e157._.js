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
"[project]/src/app/api/trading/take-profit/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/state.ts [app-route] (ecmascript)");
;
;
async function POST(request) {
    try {
        const body = await request.json();
        const id = String(body?.id || "");
        const index = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions.findIndex((p)=>p.id === id);
        if (index === -1) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                error: "Position not found."
            }, {
                status: 404
            });
        }
        const position = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions[index];
        const proceeds = position.amountUsd + position.pnlUsd;
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].cash += proceeds;
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].realizedPnl += position.pnlUsd;
        // Once manually sold, this token can never be bought again.
        if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].soldTokens.includes(position.address)) {
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].soldTokens.push(position.address);
        }
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].positions.splice(index, 1);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addActivity"])(`MANUAL TAKE PROFIT: ${position.symbol} closed at $${position.pnlUsd.toFixed(2)} P&L.`, "success");
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: true,
            closed: position,
            availableBalance: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["state"].cash,
            equity: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEquity"])(),
            dailyPnl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDailyPnl"])()
        });
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: false,
            error: "Unable to take profit."
        }, {
            status: 400
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__af59e157._.js.map
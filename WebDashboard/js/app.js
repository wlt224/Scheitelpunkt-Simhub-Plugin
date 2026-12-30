import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-database.js";
import {
    Chart,
    CategoryScale,
    Filler,
    LineController,
    LineElement,
    LinearScale,
    PointElement,
    Tooltip
} from "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/+esm";

Chart.register(
    CategoryScale,
    Filler,
    LineController,
    LineElement,
    LinearScale,
    PointElement,
    Tooltip
);

// DOM Elements
const overlay = document.getElementById("setup-overlay");
const inputDbUrl = document.getElementById("db-url");
const inputApiKey = document.getElementById("api-key");
const inputSheetUrl = document.getElementById("sheet-url");
const inputRoomId = document.getElementById("input-room-id");
const btnConnect = document.getElementById("btn-connect");
const uiSetupMessage = document.getElementById("setup-message");

const uiConnectionStatus = document.getElementById("connection-status");
const uiStatusDot = document.querySelector(".status-dot");
const uiStatusText = document.querySelector(".status-text");
const uiLastUpdate = document.getElementById("ui-last-update");
const uiPageTitle = document.getElementById("page-title");
const btnSidebar = document.getElementById("btn-sidebar");
const uiDriverPluginWarning = document.getElementById("ui-driver-plugin-warning");

// Data UI Elements
const uiDriverName = document.getElementById("ui-driver-name");
const uiCarId = document.getElementById("ui-car-id");
const uiFuelLiters = document.getElementById("ui-fuel-liters");
const uiFuelBar = document.getElementById("ui-fuel-bar");
const uiFuelLevel = document.getElementById("ui-fuel-level");
const uiFuelLevelText = document.getElementById("ui-fuel-level-text");
const uiFuelPerLap = document.getElementById("ui-fuel-per-lap");
const uiFuelLapsRemain = document.getElementById("ui-fuel-laps-remain");
const uiFuelPitLap = document.getElementById("ui-fuel-pit-lap");
const uiFuelStintTimeRemain = document.getElementById("ui-fuel-stint-time-remain");
const uiFuelChartCanvas = document.getElementById("ui-fuel-chart-canvas");
const uiFuelChartEmpty = document.getElementById("ui-fuel-chart-empty");
const uiFuelNoData = document.getElementById("ui-fuel-no-data");
const uiCurrentLapTime = document.getElementById("ui-current-lap-time");
const uiBestLapTime = document.getElementById("ui-best-lap-time");
const uiCompletedLaps = document.getElementById("ui-completed-laps");
const uiSessionTime = document.getElementById("ui-session-time");
const uiDriverPosition = document.getElementById("ui-driver-position");
const uiDriverGap = document.getElementById("ui-driver-gap");
const uiDriverStintLaps = document.getElementById("ui-driver-stint-laps");
const uiAheadName = document.getElementById("ui-ahead-name");
const uiAheadInterval = document.getElementById("ui-ahead-interval");
const uiAheadGap = document.getElementById("ui-ahead-gap");
const uiAheadPace = document.getElementById("ui-ahead-pace");
const uiBehindName = document.getElementById("ui-behind-name");
const uiBehindInterval = document.getElementById("ui-behind-interval");
const uiBehindGap = document.getElementById("ui-behind-gap");
const uiBehindPace = document.getElementById("ui-behind-pace");
const uiSessionElapsed = document.getElementById("ui-session-elapsed");
const uiSessionTotal = document.getElementById("ui-session-total");

// Stint Planner Elements
const cardStintPlanner = document.getElementById("card-stint-planner");
const bbProgressRow = document.getElementById("bb-progress-row");
const uiTimelineProgress = document.getElementById("ui-timeline-progress");
const uiTimelineCar = document.getElementById("ui-timeline-car");
const uiPitMarkers = document.getElementById("ui-pit-markers");
const uiStintCurrent = document.getElementById("ui-stint-current-lap");
const uiStintTotal = document.getElementById("ui-stint-total-laps");
const uiLapsRemaining = document.getElementById("ui-laps-remaining");
const uiSplashBadge = document.getElementById("ui-splash-badge");
const cardStintChart = document.getElementById("card-stint-chart");
const uiStintChartDriver = document.getElementById("ui-stint-chart-driver");
const uiStintChartCanvas = document.getElementById("ui-stint-chart-canvas");
const uiStintChartEmpty = document.getElementById("ui-stint-chart-empty");
const uiStintAverage = document.getElementById("ui-stint-average");
const uiStintBest = document.getElementById("ui-stint-best");
const uiStintLast5 = document.getElementById("ui-stint-last-5");
const uiStintLapCount = document.getElementById("ui-stint-lap-count");

// Strategy Grid Elements
const cardStrategyGrid = document.getElementById("card-strategy-grid");
const uiStrategyTbody = document.getElementById("ui-strategy-tbody");
const uiStrategyStatus = document.getElementById("ui-strategy-status");
let googleSheetStints = [];
let strategyEmptyText = "";
let currentTelemetryLap = null;   // completed laps; null while unknown

// Tab & Timing Elements
const tabBtnStrategy = document.getElementById("tab-btn-strategy");
const tabBtnPlan = document.getElementById("tab-btn-plan");
const tabBtnTiming = document.getElementById("tab-btn-timing");
const viewStrategy = document.getElementById("view-strategy");
const viewPlan = document.getElementById("view-plan");
const viewTiming = document.getElementById("view-timing");
const uiTimingTbody = document.getElementById("ui-timing-tbody");
const uiTimingGapHeader = document.getElementById("ui-timing-gap-header");
const uiTimingIntHeader = document.getElementById("ui-timing-int-header");
const uiTimingUpdateLabel = document.querySelector(".timing-update-label");
const TIMING_UPDATE_TEXT = uiTimingUpdateLabel?.textContent ?? "";
const uiClassFilterWrap = document.getElementById("ui-class-filter-wrap");
const uiClassOnlyToggle = document.getElementById("ui-class-only-toggle");

// New feature DOM refs
const cardDriverAverages = document.getElementById("card-driver-averages");
const uiDriverAveragesBody = document.getElementById("ui-driver-averages-body");
const cardTireStrategy = document.getElementById("card-tire-strategy");
const uiTireStrategySubtitle = document.getElementById("ui-tire-strategy-subtitle");
const uiTireBadges = document.getElementById("ui-tire-badges");
const uiTireFasterLabel = document.getElementById("ui-tire-faster-label");
const uiTireBarFill = document.getElementById("ui-tire-bar-fill");
const uiTireBarDry = document.getElementById("ui-tire-bar-dry");
const uiTireBarWet = document.getElementById("ui-tire-bar-wet");
const uiTireDryDelta = document.getElementById("ui-tire-dry-delta");
const uiTireWetDelta = document.getElementById("ui-tire-wet-delta");
const uiTireCrossover = document.getElementById("ui-tire-crossover");
const uiTireDryCount = document.getElementById("ui-tire-dry-count");
const uiTireWetCount = document.getElementById("ui-tire-wet-count");
const uiTireAvgDry = document.getElementById("ui-tire-avg-dry");
const uiTireAvgWet = document.getElementById("ui-tire-avg-wet");

// Gap trend tracking: driver name → array of {ts, gapRaw} (gap in seconds as a number)
const gapHistory = new Map();
const GAP_HISTORY_WINDOW_S = 120;
const GAP_TREND_THRESHOLD_S = 0.5; // change smaller than this = neutral

// All colours stand in the first block of css/style.css. Canvas drawing cannot use the names, so it asks here.
const themeStyles = getComputedStyle(document.documentElement);
function themeColor(name) {
    return themeStyles.getPropertyValue(name).trim();
}

// App State
let app = null;
let db = null;
let roomRef = null;
let previousBestTime = null;
let stintChart = null;
let fuelChart = null;
let fuelHistory = [];          // per-lap consumption data points
let fuelChartSamples = [];     // parallel to chart data array (null for stint separators)
let stintCounter = 1;          // incremented on refuel
let lastFuelSampleKey = "";
let lastLapBoundaryState = null; // { liters, completedLaps } at last lap crossing
let stintStartLap = 0;          // absolute lap number at which current stint started
let lastFuelPayloadTimestampMs = 0; // wall-clock ms of the most recent payload.fuel received
let lastFuelUpdateReceivedAt = 0; // browser receipt time of the latest /fuel update
let hasReceivedFuelSnapshot = false;
let lastKnownAvgLapSeconds = 0;   // best available avg lap time for stint-time calculation
const FUEL_NO_DATA_TIMEOUT_MS = 60_000; // 1 min before showing "no fuel data" notice
const DRIVER_FUEL_UPDATE_TIMEOUT_MS = 60_000;
// Freshness per room node, measured with this browser's clock when an update arrives.
// The sender timestamp is only used for the first value after connecting (Firebase
// replays the last stored value, which can be hours old).
const NODE_FRESH_WINDOW_MS = { fuel: 30_000, timing: 30_000, leaderboard: 75_000, playerStint: 600_000 };
const nodeReceivedAt = { fuel: 0, timing: 0, leaderboard: 0, playerStint: 0 };
const nodeSeenOnce = { fuel: false, timing: false, leaderboard: false, playerStint: false };
// Spectators PATCH only session fields into /timing, so the car fields of a driver
// who got out stay there under a fresh timestamp. Track when they last moved.
const CAR_TIMING_FIELDS = ["driverName", "position", "completedLaps", "lapsRemaining", "trackPositionPercent",
    "lastLapTime", "currentLapTime", "bestLapTime", "pitRepairLeft", "pitOptRepairLeft"];
let lastDriverSentUtc = null;     // in-car publish stamp; absent from older plugins
let lastCarSignature = null;
let carFieldsChangedAt = 0;       // browser receipt time of the latest in-car change
const FUEL_AGING_MS = 7_000;
const FUEL_MAX_AGE_MS = 15_000;
const LAP_TIME_PLACEHOLDER = "--:--.--";
const UNKNOWN_DRIVER = "Unknown driver";   // a stint nobody was seen driving
let lastLeaderboardRows = null;   // cached for toggle re-render
let lastIsDeltaMode = false;
let lastOwnTeamName = "";
let connectedRoom = "";
let finishedSessionKey = "";      // session in which this page saw the race clock run out
// Stint history for pace heatmap
const stintHistory = [];
let prevStintStartLap = -1;
let prevStintData = null;
// Driver rotation log
const driverRotationLog = [];
let lastKnownStintDriver = "";
let lastStintLapCountForLog = 0;
let lastStintAvgSecsForLog = 0;
let lastStintBestSecsForLog = 0;
// Finished stints written by the plugin (rooms/{room}/stints); survives reloads
let dbStints = [];
// Live check: "Live" has to end by itself when nothing arrives any more
const RECENT_DATA_MS = 30_000;          // data older than this is not recent (see isRecentData)
const LIVE_CHECK_INTERVAL_MS = 5_000;
let liveCheckTimer = null;
// Repair countdown timer
let _repairEndTime = 0;
let _repairTimerInterval = null;

// Default Firebase Configuration
const DEFAULT_DB_URL = "https://scheitelpunkt-telemetry-default-rtdb.europe-west1.firebasedatabase.app/";
const DEFAULT_API_KEY = "AIzaSyDcSBc62j_tRGhAS1oygmoUpS1NZmRt_sg";

// Initialize from URL Params
const urlParams = new URLSearchParams(window.location.search);
const pDbUrl = urlParams.get('dbUrl') || DEFAULT_DB_URL;
const pApiKey = urlParams.get('apiKey') || DEFAULT_API_KEY;
const pRoom = urlParams.get('room');
const pSheet = urlParams.get('sheet');
const SHEET_REFRESH_MS = 120000;
const SHEET_TIMEOUT_MS = 30000; // below the refresh, so an old answer never comes after a newer one

function init() {
    if (pDbUrl) inputDbUrl.value = pDbUrl;
    if (pApiKey) inputApiKey.value = pApiKey;
    if (pSheet) inputSheetUrl.value = pSheet;
    if (pRoom) inputRoomId.value = pRoom;

    // Load CSV if provided
    if (pSheet) {
        fetchStrategyCSV(pSheet);
        setInterval(() => fetchStrategyCSV(pSheet), SHEET_REFRESH_MS);
    }

    if (pDbUrl && pApiKey && pRoom) {
        connectToFirebase(pDbUrl, pApiKey, pRoom);
    } else {
        // Show overlay if credentials are missing
        showSetup();
    }

    // Poll every 5 s to detect stale / absent fuel data
    setInterval(checkFuelDataFreshness, 5000);
}

/** The form lies over the page, so nothing below it can be reached with the keyboard. */
function showSetup(message = "") {
    overlay.classList.remove("hidden");
    [...overlay.parentElement.children, document.querySelector(".sidebar")].forEach(part => { part.inert = part !== overlay; });
    showSetupMessage(message);
    inputRoomId.focus();
}

function showSetupMessage(message) {
    uiSetupMessage.textContent = message;
    inputRoomId.setAttribute("aria-invalid", String(message !== "" && !inputRoomId.value.trim()));
}

// Connect Button Event
btnConnect.addEventListener("click", () => {
    const db = inputDbUrl.value.trim().replace(/\/+$/, "") || DEFAULT_DB_URL;
    const key = inputApiKey.value.trim() || DEFAULT_API_KEY;
    const room = inputRoomId.value.trim();
    const sheet = inputSheetUrl.value.trim();

    if (!room) {
        showSetupMessage("Please enter the room ID.");
        inputRoomId.focus();
        return;
    }

    // Build URL to reload with parameters so it can be bookmarked
    let newUrl = `${window.location.pathname}?room=${encodeURIComponent(room)}`;

    if (db !== DEFAULT_DB_URL) {
        newUrl += `&dbUrl=${encodeURIComponent(db)}`;
    }
    if (key !== DEFAULT_API_KEY) {
        newUrl += `&apiKey=${encodeURIComponent(key)}`;
    }

    if (sheet) {
        newUrl += `&sheet=${encodeURIComponent(sheet)}`;
    }
    window.location.href = newUrl;
});

// Tab Switching Logic
function switchTab(active) {
    tabBtnStrategy.classList.toggle("active", active === "strategy");
    tabBtnPlan.classList.toggle("active", active === "plan");
    tabBtnTiming.classList.toggle("active", active === "timing");
    [[tabBtnStrategy, "strategy"], [tabBtnPlan, "plan"], [tabBtnTiming, "timing"]].forEach(([button, name]) => {
        if (name === active) {
            button.setAttribute("aria-current", "page");
            uiPageTitle.textContent = button.title;
        } else {
            button.removeAttribute("aria-current");
        }
    });
    viewStrategy.style.display = active === "strategy" ? "block" : "none";
    viewPlan.style.display     = active === "plan"     ? "block" : "none";
    viewTiming.style.display   = active === "timing"   ? "block" : "none";
}

tabBtnStrategy.addEventListener("click", () => switchTab("strategy"));
tabBtnPlan.addEventListener("click",     () => switchTab("plan"));
tabBtnTiming.addEventListener("click",   () => switchTab("timing"));

// Sidebar with names or with icons only. Private windows may refuse the storage; then the choice counts until the page closes.
function showSidebarNames(names) {
    document.body.classList.toggle("sidebar-collapsed", !names);
    btnSidebar.setAttribute("aria-expanded", String(names));
}
try { showSidebarNames(localStorage.getItem("sidebarCollapsed") !== "1"); } catch { /* names stay */ }
btnSidebar.addEventListener("click", () => {
    const names = document.body.classList.contains("sidebar-collapsed");
    showSidebarNames(names);
    try { localStorage.setItem("sidebarCollapsed", names ? "0" : "1"); } catch { /* not kept */ }
});

// Re-render timing table when toggle changes
if (uiClassOnlyToggle) {
    uiClassOnlyToggle.addEventListener("change", () => {
        if (lastLeaderboardRows) {
            renderLeaderboard(lastLeaderboardRows, { isDeltaMode: lastIsDeltaMode, ownTeamName: lastOwnTeamName });
        }
    });
}

/** Asks every few seconds whether data still arrives. There is never more than one timer. */
function startLiveCheck(check) {
    stopLiveCheck();
    liveCheckTimer = setInterval(check, LIVE_CHECK_INTERVAL_MS);
}

function stopLiveCheck() {
    if (liveCheckTimer !== null) clearInterval(liveCheckTimer);
    liveCheckTimer = null;
}

/** Old values stay readable, but lose their colours; the table says when the last ones came. */
function markDataOld(isOld) {
    document.body.classList.toggle("data-old", isOld);
    if (uiTimingUpdateLabel) {
        uiTimingUpdateLabel.textContent = isOld ? uiLastUpdate.textContent : TIMING_UPDATE_TEXT;
    }
}

function connectToFirebase(dbUrl, apiKey, room) {
    stopLiveCheck();
    markDataOld(false);
    uiStatusText.textContent = "Connecting...";
    connectedRoom = room;
    if (uiConnectionStatus) {
        uiConnectionStatus.title = room;
    }

    // Normalize DB URL explicitly for Firebase RTDB
    // Some regions require databaseURL to be exact, so we pass it in the config
    const firebaseConfig = {
        apiKey: apiKey,
        databaseURL: dbUrl.endsWith('/') ? dbUrl.slice(0, -1) : dbUrl
    };

    let lastSuccessfulDataTime = null;  // Track last time we received meaningful data
    const DATA_TIMEOUT_MS = 10000;       // Show "Waiting" if no data for 10 seconds
    let hasShownData = false;            // Only shown values can become old

    // No longer live: say why, and leave the last values on the page, marked as old.
    const endLive = (text, dotClass) => {
        stopLiveCheck();
        uiStatusText.textContent = text;
        uiStatusDot.className = dotClass;
        markDataOld(hasShownData);
    };

    const checkStillLive = () => {
        if (Date.now() - lastSuccessfulDataTime < RECENT_DATA_MS) return;
        endLive("Waiting for data...", "status-dot disconnected");
    };

    try {
        app = initializeApp(firebaseConfig);
        db = getDatabase(app);
        roomRef = ref(db, `rooms/${room}`);
        const fuelRef = ref(db, `rooms/${room}/fuel`);

        // Fuel is the active driver's authoritative heartbeat. Track when this browser
        // actually receives a /fuel update instead of trusting the payload timestamp,
        // which can be stale or affected by the driver's system clock.
        onValue(fuelRef, (snapshot) => {
            hasReceivedFuelSnapshot = true;
            if (hasFuelData(snapshot.val())) {
                lastFuelUpdateReceivedAt = Date.now();
            }
        });

        ["fuel", "timing", "leaderboard", "playerStint"].forEach((node) => {
            onValue(ref(db, `rooms/${room}/${node}`), (snapshot) => {
                const value = snapshot.val();
                if (!value || (node === "fuel" && !hasFuelData(value))) return;
                if (node === "timing") trackCarFields(value);
                const isFirst = !nodeSeenOnce[node];
                nodeSeenOnce[node] = true;
                // First value after connecting: trust it only if the sender stamped it recently.
                if (!isFirst || isRecentData(value.timestamp)) {
                    nodeReceivedAt[node] = Date.now();
                }
            });
        });

        onValue(ref(db, `rooms/${room}/stints`), (snapshot) => {
            const value = snapshot.val();
            dbStints = value && typeof value === "object"
                ? Object.values(value)
                    .filter(s => s && Number.isFinite(Number(s.stintStartLap)))
                    .sort((a, b) => Number(a.stintStartLap) - Number(b.stintStartLap))
                : [];
            renderStintHeatmap();
            renderDriverRotationLog();
        });

        // Listen for Realtime Updates
        onValue(roomRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                try {
                    // Check if we have recent fuel data (the most important metric)
                    const hasFuel = hasFuelData(data.fuel) && isNodeFresh("fuel", data.fuel);
                    const hasRecentData = hasFuel ||
                                         (data.timing && isNodeFresh("timing", data.timing)) ||
                                         (data.leaderboard && isNodeFresh("leaderboard", data.leaderboard)) ||
                                         (data.playerStint && isNodeFresh("playerStint", data.playerStint));
                    
                    if (hasRecentData) {
                        hasShownData = true;
                        updateDashboard(data);
                        lastSuccessfulDataTime = Date.now();
                        markDataOld(false);
                        if (liveCheckTimer === null) startLiveCheck(checkStillLive);

                        // Visual connection status
                        uiStatusDot.className = "status-dot connected";
                        
                        // Show more detailed status
                        let statusSuffix = "";
                        if (hasFuel && !data.timing) {
                            statusSuffix = " (fuel only)";
                        } else if (hasFuel && !data.leaderboard) {
                            statusSuffix = " (partial)";
                        }
                        
                        uiStatusText.textContent = `Live: ${formatRoomLabel(room)}${statusSuffix}`;
                        uiLastUpdate.textContent = `Last sync: ${new Date().toLocaleTimeString()}`;
                    } else if (lastSuccessfulDataTime && Date.now() - lastSuccessfulDataTime < DATA_TIMEOUT_MS) {
                        // Data exists but is stale - keep showing as connected for a grace period
                        uiStatusDot.className = "status-dot connected stale";
                        uiStatusText.textContent = `Live: ${formatRoomLabel(room)} (updating...)`;
                    } else {
                        // No recent data
                        endLive("Waiting for data...", "status-dot disconnected");
                    }
                } catch (err) {
                    console.error("Dashboard Update Error:", err);
                    endLive("Data error (check console)", "status-dot disconnected failed");
                }
            } else {
                // No data at all
                endLive("Waiting for data...", "status-dot disconnected");
                lastSuccessfulDataTime = null;
            }
        }, (error) => {
            console.error("Firebase Read Error:", error);
            endLive("Connection error", "status-dot disconnected failed");
        });
    } catch (e) {
        console.error("Firebase Init Error:", e);
        endLive("Connection error", "status-dot disconnected failed");
        showSetup("These connection details do not work. Please check the database URL and the API key.");
    }
}

/**
 * Check if a sender timestamp is recent (within 30 seconds). The sender's clock
 * may run ahead of this browser's, so a moderately negative age is accepted.
 * Handles ISO strings and various date formats.
 */
function isRecentData(timestamp) {
    if (!timestamp) return false;
    try {
        const timestampMs = Date.parse(timestamp);
        if (!Number.isFinite(timestampMs)) return false;
        
        const ageMs = Date.now() - timestampMs;
        const CLOCK_SKEW_TOLERANCE_MS = 300000;

        return ageMs > -CLOCK_SKEW_TOLERANCE_MS && ageMs < RECENT_DATA_MS;
    } catch {
        return false;
    }
}

/**
 * True when this browser received the node recently. Falls back to the sender
 * timestamp only until the per-node listener has delivered its first value.
 */
function isNodeFresh(node, value) {
    const windowMs = NODE_FRESH_WINDOW_MS[node] ?? 30_000;
    if (nodeReceivedAt[node] > 0) return Date.now() - nodeReceivedAt[node] < windowMs;
    if (nodeSeenOnce[node]) return false;
    return isRecentData(value?.timestamp);
}

function trackCarFields(timing) {
    const stamp = timing.driverSentUtc || null;
    const signature = JSON.stringify([timing.driverName, timing.completedLaps, timing.trackPositionPercent,
        timing.currentLapTime, timing.lastLapTime]);
    const changed = stamp
        ? (lastDriverSentUtc === null && lastCarSignature === null
            ? isRecentData(stamp)          // first value may be a replay of old data
            : stamp !== lastDriverSentUtc)
        : lastCarSignature !== null && signature !== lastCarSignature;
    if (changed) carFieldsChangedAt = Date.now();
    lastDriverSentUtc = stamp;
    lastCarSignature = signature;
}

/** Older plugins send no stamp; the driver's fuel heartbeat then also proves presence. */
function areCarFieldsLive(payload) {
    if (carFieldsChangedAt > 0 && Date.now() - carFieldsChangedAt < NODE_FRESH_WINDOW_MS.timing) return true;
    return !payload.timing.driverSentUtc && hasFuelData(payload.fuel) && isNodeFresh("fuel", payload.fuel);
}

/** Finite number or null (never turns a missing value into 0). */
function toFiniteNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

/** A fuel node without tank capacity carries no measurement. */
function hasFuelData(fuel) {
    if (!fuel) return false;
    const maxLiters = toFiniteNumber(fuel.maxLiters);
    return maxLiters === null || maxLiters > 0;
}

function isInPit(row) {
    return row?.pit === true || row?.pit === 1;
}

/**
 * Completed laps from the driver's publisher, else from its stint data when that
 * agrees with the leaderboard. Null when unknown.
 */
function resolveCompletedLaps(timing, playerStint, ownRow) {
    const reported = toFiniteNumber(timing?.completedLaps);
    // After the flag, 0 is what is left of a car that is no longer on track, not its lap count.
    if (reported === 0 && (parseInt(timing?.sessionFlagsBits || 0) & IRFLAG_CHECKERED)) return null;
    if (reported !== null && reported >= 0) return reported;

    const stintStart = toFiniteNumber(playerStint?.stintStartLap);
    const stintLaps = toFiniteNumber(playerStint?.currentStintLaps);
    if (stintStart === null || stintStart < 0 || stintLaps === null || stintLaps < 0) return null;
    const ownStintLaps = toFiniteNumber(ownRow?.st);
    // The leaderboard is published only every 30 s, so it may be a lap apart.
    return ownStintLaps === null || Math.abs(ownStintLaps - stintLaps) <= 1 ? stintStart + stintLaps : null;
}

/**
 * Race seconds remaining. After the clock runs out iRacing counts down again
 * (post-race), which must read as zero.
 */
function raceTimeLeftSeconds(timing) {
    const timeLeft = parseDurationSeconds(timing?.sessionTime);
    const flags = parseInt(timing?.sessionFlagsBits || 0);
    if (!(flags & (IRFLAG_WHITE | IRFLAG_CHECKERED))) {
        // Before the green flag iRacing counts down to the start, which is not the race time.
        const total = parseDurationSeconds(timing?.sessionTimeTotal);
        const beforeStart = toFiniteNumber(timing?.completedLaps) === 0 && total >= 600 && timeLeft < 60;
        return beforeStart ? null : timeLeft;
    }
    if (flags & IRFLAG_CHECKERED) return 0;

    // White alone also covers the last lap before zero, so remember that zero was reached.
    const storageKey = `scheitelpunkt:finished:${connectedRoom}`;
    const sessionKey = `${timing.sessionTypeName}|${timing.sessionTimeTotal}`;
    if (timeLeft !== null && timeLeft <= 0) {
        finishedSessionKey = sessionKey;
        try { localStorage.setItem(storageKey, sessionKey); } catch { /* storage blocked */ }
        return 0;
    }
    let storedKey = null;
    try { storedKey = localStorage.getItem(storageKey); } catch { /* storage blocked */ }
    return finishedSessionKey === sessionKey || storedKey === sessionKey ? 0 : timeLeft;
}

/** Usable tank in liters: max liters × optional fuel cap (maxFuelPercent, 0–1). */
function usableTankLiters(fuel) {
    const maxLiters = toPositiveNumber(fuel?.maxLiters);
    if (!maxLiters) return 0;
    const pct = toFiniteNumber(fuel?.maxFuelPercent);
    return pct !== null && pct > 0 && pct <= 1 ? maxLiters * pct : maxLiters;
}

function updateFuelSourceChip() {
    const chip = document.getElementById("ui-fuel-source-chip");
    if (!chip) return;
    if (!nodeReceivedAt.fuel) { chip.style.display = "none"; return; }
    const ageMs = Date.now() - nodeReceivedAt.fuel;
    const ageS = Math.max(0, Math.round(ageMs / 1000));
    chip.className = "fuel-source-chip" + (ageMs <= FUEL_AGING_MS ? " fresh" : ageMs <= FUEL_MAX_AGE_MS ? " aging" : "");
    chip.textContent = ageMs <= FUEL_MAX_AGE_MS ? `Team Cloud · ${ageS} s` : "Team Cloud · no live data";
    chip.title = "Fuel shared by the driver's plugin; age is the time since this page received it.";
    chip.style.display = "inline-block";
}

function updateDrivingNowBadge() {
    const badge = document.getElementById("ui-driving-now");
    if (!badge) return;
    const live = nodeReceivedAt.fuel > 0 && Date.now() - nodeReceivedAt.fuel <= FUEL_MAX_AGE_MS;
    badge.style.display = live ? "inline-block" : "none";
}

function parseTimestampMs(timestamp) {
    if (!timestamp) return null;
    const timestampMs = Date.parse(timestamp);
    return Number.isFinite(timestampMs) ? timestampMs : null;
}

function resolveTimingLapsRemaining(timing, fallbackCurrentLap = null) {
    const pluginLapsRemaining = Number.parseFloat(timing?.lapsRemaining);
    if (Number.isFinite(pluginLapsRemaining) && pluginLapsRemaining >= 0) {
        return pluginLapsRemaining;
    }

    const totalLaps = Number.parseFloat(timing?.totalLaps);
    if (Number.isFinite(totalLaps) && totalLaps > 0 && Number.isFinite(fallbackCurrentLap) && fallbackCurrentLap >= 0) {
        return Math.max(0, totalLaps - fallbackCurrentLap);
    }

    return null;
}

/** Where the car was, in laps since the start (117.41 = 41 % into lap 118), or null when that is unknown. */
function carPositionLaps(fuel, timing) {
    // The fuel node first: its position was measured together with the liters.
    for (const node of [fuel, timing]) {
        const completed = toFiniteNumber(node?.completedLaps);
        const part = toFiniteNumber(node?.trackPositionPercent);
        if (completed !== null && completed >= 0 && part !== null && part >= 0 && part <= 1) return completed + part;
    }
    return null;
}

/**
 * The lap that ends the race, or null when that is unknown. totalLaps can have a fraction in a timed
 * race, and the lap in which the time runs out has to be finished. lapsRemaining is already rounded up
 * and counts from the last crossing of the line, so it is only added to whole laps.
 */
function resolveFinishLap(timing, position) {
    const total = toPositiveNumber(timing?.totalLaps);
    if (total) return Math.ceil(total);
    const lapsRemaining = toFiniteNumber(timing?.lapsRemaining);
    const completed = toFiniteNumber(timing?.completedLaps) ?? position;
    return lapsRemaining !== null && lapsRemaining >= 0 && completed !== null
        ? Math.floor(completed) + Math.ceil(lapsRemaining) : null;
}

/**
 * The fuel stops up to the finish, for every place that shows them, with the rules of the plugin's
 * pit window: fuel for all laps to the finish and a reserve of 0.3 L, or a stop is needed.
 * pitLap is the last lap the car can finish on its fuel, so it has to come in at the end of that lap.
 * Unknown values are null; stops 0 means that the fuel lasts. Without the position of the car there is
 * no pit lap, but the laps left still say how many stops are needed.
 */
function resolveNextStop(fuel, timing) {
    const RESERVE_LITERS = 0.3;
    const TOLERANCE = 0.0001;
    const perLap = toPositiveNumber(fuel?.fuelPerLap);
    const liters = toFiniteNumber(fuel?.currentLiters);
    const tank = usableTankLiters(fuel);
    const position = carPositionLaps(fuel, timing);
    const finishLap = resolveFinishLap(timing, position);
    const fuelLaps = perLap && liters !== null ? Math.max(0, liters / perLap) : null;
    const emptyAt = fuelLaps !== null && position !== null ? position + fuelLaps : null;
    const lapsRemaining = toFiniteNumber(timing?.lapsRemaining);
    const lapsLeft = position !== null ? (finishLap !== null ? finishLap - position : null)
        : (lapsRemaining !== null && lapsRemaining >= 0 ? lapsRemaining : null);
    const none = { fuelLaps, lapsLeft, emptyAt, stops: null, pitLap: null, lapsToPit: null, stopLaps: [] };
    if (fuelLaps === null) return none;

    let stops = null;
    if (lapsLeft !== null) {
        const deficit = lapsLeft * perLap + RESERVE_LITERS - liters;
        if (lapsLeft <= 0 || deficit <= TOLERANCE) return { ...none, stops: 0 };
        if (tank) stops = Math.ceil(deficit / tank);
    }
    if (emptyAt === null) return { ...none, stops };
    const currentLap = Math.floor(position) + 1;
    // A stop at the end of the last lap comes too late; it matters when only the reserve is missing.
    const lastStopLap = finishLap === null ? Infinity : Math.max(currentLap, finishLap - 1);
    const pitLap = Math.min(lastStopLap, Math.max(currentLap, Math.floor(emptyAt + TOLERANCE)));
    const stopLaps = [pitLap];
    const lapsPerTank = Math.max(1, Math.floor(tank / perLap + TOLERANCE));
    while (stopLaps.length < Math.min(stops ?? 1, 100) && stopLaps.at(-1) < lastStopLap) {
        stopLaps.push(Math.min(lastStopLap, stopLaps.at(-1) + lapsPerTank));
    }
    // Counted from the completed laps, the lap number that the page shows: that lap + lapsToPit = pitLap.
    return { fuelLaps, lapsLeft, emptyAt, stops, pitLap, lapsToPit: pitLap - Math.floor(position), stopLaps };
}

/** Laps behind the leader of the class, or null when unknown. The plugin sends "12.3" (seconds) or, from a full lap on, "1.4L". */
function gapToClassLeaderLaps(row) {
    const text = String(row?.g ?? "").trim().replace(",", ".");
    if (text === "-") return 0;
    if (text.endsWith("L")) return toFiniteNumber(text.slice(0, -1));
    const seconds = parseGapSeconds(text);
    if (seconds === null || seconds === 0) return seconds;
    const lap = [row.a5, row.l, row.b].map(parseLapToSeconds).find(value => value > 0);
    return lap ? Math.min(seconds / lap, 0.99) : null;
}

/**
 * How often another car still crosses the line until its finish, or null when the race length is unknown.
 * The flag ends the race for all cars: one that is n full laps behind the leader finishes n laps fewer.
 * Without both gaps it has as many laps left as our car.
 */
function lapsToFinishOfOther(row, ownRow, fuel, timing) {
    const position = carPositionLaps(fuel, timing);
    if (position === null) {
        const lapsRemaining = toFiniteNumber(timing?.lapsRemaining);
        return lapsRemaining !== null && lapsRemaining >= 0 ? Math.ceil(lapsRemaining) : null;
    }
    const finishLap = resolveFinishLap(timing, position);
    if (finishLap === null) return null;
    if (position >= finishLap) return 0;
    const sameClass = ownRow?.cl && row.cl === ownRow.cl;
    const ownGap = sameClass ? gapToClassLeaderLaps(ownRow) : null;
    const gap = sameClass ? gapToClassLeaderLaps(row) : null;
    if (ownGap === null || gap === null) return finishLap - Math.floor(position);
    const finishOfOther = finishLap + Math.floor(ownGap) - Math.floor(gap);
    return Math.max(0, finishOfOther - Math.floor(position + ownGap - gap));
}

/** The next stop of another car by the rule for our own: a full tank at its last stop and our fuel per lap. */
function resolveOtherStop(row, ownRow, fuel, timing) {
    const perLap = toPositiveNumber(fuel?.fuelPerLap);
    const tank = usableTankLiters(fuel);
    const liters = Math.max(0, tank - (parseInt(row.st) || 0) * perLap);
    // Counted from its last crossing of the line, like its stint laps.
    return resolveNextStop({ fuelPerLap: perLap, maxLiters: tank, currentLiters: liters, completedLaps: 0, trackPositionPercent: 0 },
        { completedLaps: 0, lapsRemaining: lapsToFinishOfOther(row, ownRow, fuel, timing) });
}

function formatPitLap(stop) {
    return stop.stops === 0 ? "No stop" : stop.pitLap !== null ? `L${stop.pitLap}` : "--";
}

function updateDashboard(payload) {
    const carId = payload.fuel?.carId || payload.timing?.carId;
    if (payload.fuel && !hasFuelData(payload.fuel)) {
        payload = { ...payload, fuel: null };
        blankFuelKpis();
    }
    updateDriverPluginWarning(payload);
    if (payload.timing && !areCarFieldsLive(payload)) {
        const sessionTiming = { ...payload.timing };
        CAR_TIMING_FIELDS.forEach(field => { delete sessionTiming[field]; });
        payload = { ...payload, timing: sessionTiming };
        // Drop what was shown while the driver was live; replaced below where possible.
        uiDriverName.textContent = "--";
        uiDriverPosition.textContent = "P--";
    }
    const playerLeaderboardEntry = getPlayerLeaderboardEntry(payload);
    const isDeltaMode = shouldUseDeltaToBestMode(payload?.timing?.sessionTypeName);

    // Top Level
    const resolvedDriverName = payload.timing?.driverName || payload.playerStint?.driverName;
    if (resolvedDriverName) {
        uiDriverName.textContent = resolvedDriverName;
    } else if (payload.playerStint?.driverName === "") {
        uiDriverName.textContent = UNKNOWN_DRIVER;
    }

    if (carId) {
        uiCarId.textContent = carId;
    }

    {
        // Prefer class position from leaderboard (PositionInClass); fall back to overall position
        const posToShow = playerLeaderboardEntry?.p ?? payload.timing?.position;
        if (Number(posToShow) > 0) {
            uiDriverPosition.textContent = `P${posToShow}`;
        }
    }

    // Driver race KPIs — gap, interval ahead/behind with pace comparison, stint laps
    if (playerLeaderboardEntry) {
        const rows = getLeaderboardRows(payload?.leaderboard);
        const myPos = parseInt(playerLeaderboardEntry.p) || 0;
        const isLeader = myPos === 1;
        const myPace = parseLapTimeSeconds(playerLeaderboardEntry.a5);

        // Gap to leader
        uiDriverGap.textContent = isLeader ? "Leader" : (playerLeaderboardEntry.g || "--");

        // Find car immediately ahead and behind in same class (by position)
        const myClass = playerLeaderboardEntry.cl || null;
        const classRows = myClass ? rows.filter(r => r.cl === myClass) : rows;
        const ahead = classRows.find(r => (parseInt(r.p) || 0) === myPos - 1);
        const behind = classRows.find(r => (parseInt(r.p) || 0) === myPos + 1);

        function renderRival(nameEl, intervalEl, gapEl, paceEl, rival, intervalValue, isBehind) {
            if (!rival) {
                nameEl.textContent = "--";
                nameEl.title = "";
                intervalEl.textContent = "--";
                if (gapEl) gapEl.textContent = "--";
                paceEl.innerHTML = "";
                return;
            }
            nameEl.textContent = rival.n || `#${rival.c}` || "--";
            nameEl.title = nameEl.textContent;
            intervalEl.textContent = intervalValue || "--";
            if (gapEl) gapEl.textContent = rival.g || "--";

            const rivalPace = parseLapTimeSeconds(rival.a5);
            if (myPace && rivalPace) {
                const delta = rivalPace - myPace; // positive = rival is slower = we are faster
                const faster = delta > 0;
                const sign = delta >= 0 ? "+" : "-";
                const absDelta = Math.abs(delta);
                const badgeClass = faster ? "pace-faster" : "pace-slower";
                const desc = isBehind
                    ? (faster ? "they are slower" : "they are faster")
                    : (faster ? "we are faster" : "we are slower");
                paceEl.innerHTML =
                    `<span class="pace-badge ${badgeClass}">${sign}${absDelta.toFixed(2)} s</span>` +
                    `<span class="pace-badge-5l-label" title="Based on 5-lap average pace">${desc} · 5-lap average</span>`;
            } else {
                paceEl.innerHTML = "";
            }
        }

        // Car ahead: interval is playerLeaderboardEntry.i (gap to car directly ahead)
        renderRival(uiAheadName, uiAheadInterval, uiAheadGap, uiAheadPace, ahead,
            isLeader ? "--" : (playerLeaderboardEntry.i || "--"), false);

        // Car behind: find their interval field (their i = gap to us)
        renderRival(uiBehindName, uiBehindInterval, uiBehindGap, uiBehindPace, behind,
            behind?.i || "--", true);

        const playerTireStint = Number(playerLeaderboardEntry.ts);
        const playerTireStintBadge = Number.isFinite(playerTireStint) && playerTireStint > 1
            ? `<sup class="tire-stint-badge" title="Stint ${playerTireStint} on these tires">${playerTireStint}</sup>`
            : "";
        uiDriverStintLaps.innerHTML = `${escapeHtml(playerLeaderboardEntry.st ?? playerLeaderboardEntry.tsl ?? payload.playerStint?.currentStintLaps ?? "--")}${playerTireStintBadge}`;
    }

    if (payload.timing && payload.timing.sessionTime !== undefined && payload.timing.sessionTime !== null) {
        const timeLeft = raceTimeLeftSeconds(payload.timing);
        uiSessionTime.textContent = formatSessionTime(timeLeft);

        if (payload.timing.sessionTimeTotal !== undefined) {
            const tTotal = parseDurationSeconds(payload.timing.sessionTimeTotal) || 0;
            uiSessionElapsed.textContent = formatSessionTime(timeLeft === null ? null : Math.max(0, tTotal - timeLeft));
            uiSessionTotal.textContent = formatSessionTime(tTotal);
        } else {
            uiSessionElapsed.textContent = "--:--:--";
            uiSessionTotal.textContent = "--:--:--";
        }
    }

    // Hoisted so the stint-time write below can also be gated by it.
    let fuelIsStale = false;

    const nextStop = resolveNextStop(payload.fuel,
        payload.timing && isNodeFresh("timing", payload.timing) ? payload.timing : null);

    // Fuel Box
    if (payload.fuel) {
        // Use the timestamp the C# plugin embedded at write time, not Date.now().
        // Firebase delivers the last-written value on every connect, so using Date.now()
        // would reset the staleness clock even when the payload is hours old.
        // Receive time in this browser (see nodeReceivedAt); never the sender's clock.
        lastFuelPayloadTimestampMs = nodeReceivedAt.fuel;
        const connectedLive = roomRef && uiStatusDot.classList.contains("connected");
        fuelIsStale = connectedLive && (Date.now() - lastFuelPayloadTimestampMs > FUEL_NO_DATA_TIMEOUT_MS);
        checkFuelDataFreshness(); // show/hide the notice and blank KPIs if stale

        // Only write KPI values when data is actually fresh — checkFuelDataFreshness()
        // just blanked them to "--"; overwriting with stale values causes visible flicker.
        if (!fuelIsStale) {
            const liters = toFiniteNumber(payload.fuel.currentLiters);
            const usable = usableTankLiters(payload.fuel);
            const sentPct = toFiniteNumber(payload.fuel.currentPercentage);
            const pct = liters !== null && usable > 0 ? (liters / usable) * 100
                : (sentPct !== null ? sentPct : 0);
            const fuelPerLap = toPositiveNumber(payload.fuel.fuelPerLap);
            const lapsRemain = toFiniteNumber(payload.fuel.lapsRemaining);

            uiFuelLiters.textContent = liters !== null ? liters.toFixed(1) : "--";
            uiFuelBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;

            uiFuelPerLap.textContent = fuelPerLap ? fuelPerLap.toFixed(2) : "--";
            uiFuelLapsRemain.textContent = lapsRemain !== null && lapsRemain >= 0 ? lapsRemain.toFixed(1) : "--";
            if (uiFuelPitLap) uiFuelPitLap.textContent = formatPitLap(nextStop);

            showFuelLevel(liters === null && sentPct === null ? "unknown" : pct < 10 ? "critical" : pct < 25 ? "low" : "ok");
        }

        updateFuelHistory(payload);
        renderFuelChart(nextStop);
    }

    // Timing
    if (payload.timing) {
        uiCurrentLapTime.textContent = formatLapDisplay(
            payload.timing.lastLapTime ?? playerLeaderboardEntry?.l
        );
        const completedLapsNow = resolveCompletedLaps(payload.timing,
            payload.playerStint && isNodeFresh("playerStint", payload.playerStint) ? payload.playerStint : null,
            playerLeaderboardEntry);
        uiCompletedLaps.textContent = completedLapsNow ?? "--";
        currentTelemetryLap = completedLapsNow;
        renderStrategyGrid();

        const bestTime = formatLapDisplay(payload.timing.bestLapTime ?? playerLeaderboardEntry?.b);
        uiBestLapTime.textContent = bestTime;

        // Flash animation when a new personal best is delivered
        if (previousBestTime && bestTime !== previousBestTime && bestTime !== LAP_TIME_PLACEHOLDER) {
            const card = uiBestLapTime.closest('.kpi-box');
            card.classList.remove("update-flash-best");
            void card.offsetWidth; // trigger reflow
            card.classList.add("update-flash-best");
        }
        previousBestTime = bestTime;

        // Stint Planner timeline rendering
        // Only show when we have real position data — completedLaps=0 and trackPct=0
        // means the driver plugin is not installed; hide the card rather than showing "Lap 0".
        const timingIsFresh = isNodeFresh("timing", payload.timing);
        const _completed = parseFloat(payload.timing.completedLaps);
        const _trackPct  = parseFloat(payload.timing.trackPositionPercent);
        const _totalLaps = parseFloat(payload.timing.totalLaps);
        const _hasPosition = timingIsFresh
            && Number.isFinite(_completed)
            && Number.isFinite(_trackPct)
            && (_completed > 0 || _trackPct > 0);
        if (Number.isFinite(_totalLaps) && _totalLaps > 0 && _hasPosition) {
            if (bbProgressRow) bbProgressRow.style.display = "flex";
            if (cardStintPlanner) cardStintPlanner.style.display = "none";

            const completed = _completed;
            const trackPct = _trackPct;
            const totalLaps = _totalLaps;

            const exactCurrentLap = Math.min(totalLaps, completed + Math.min(1, Math.max(0, trackPct)));
            const progressPct = (exactCurrentLap / totalLaps) * 100;
            const lapsRemaining = resolveTimingLapsRemaining(payload.timing, exactCurrentLap);

            uiTimelineProgress.style.width = `${progressPct}%`;
            uiTimelineCar.style.left = `${Math.min(100, progressPct)}%`;

            uiStintCurrent.textContent = Math.floor(exactCurrentLap);
            uiStintTotal.textContent = Math.ceil(totalLaps);
            if (uiLapsRemaining) {
                if (lapsRemaining !== null) {
                    const wholeLaps = Math.max(0, Math.ceil(lapsRemaining));
                    uiLapsRemaining.textContent = `${wholeLaps} ${wholeLaps === 1 ? "lap" : "laps"} left`;
                    uiLapsRemaining.style.display = "inline-flex";
                } else {
                    uiLapsRemaining.style.display = "none";
                }
            }

            // Calculate predicted pit stops
            uiPitMarkers.innerHTML = "";
            if (uiSplashBadge) {
                uiSplashBadge.style.display = "none";
            }

            const hasFreshFuelStrategy = payload.fuel && !fuelIsStale && isNodeFresh("fuel", payload.fuel);
            if (hasFreshFuelStrategy && nextStop.fuelLaps !== null) {
                const usableLiters = usableTankLiters(payload.fuel);
                const pitStops = nextStop.stopLaps;

                // Compute Splash & Dash laps: laps remaining in race at the last pit stop
                if (uiSplashBadge) {
                    const splashLaps = pitStops.length > 0 ? Math.max(0, Math.ceil(totalLaps) - pitStops[pitStops.length - 1]) : 0;
                    if (splashLaps > 0) {
                        const splashFuel = usableLiters > 0
                            ? Math.min(
                                usableLiters,
                                Math.max(0, splashLaps * (toPositiveNumber(payload.fuel.fuelPerLap) || 0))
                              )
                            : 0;
                        const fuelStr = splashFuel > 0 ? ` · ${splashFuel.toFixed(1)} L` : "";
                        uiSplashBadge.textContent = `S&D: ${splashLaps} lap${splashLaps !== 1 ? "s" : ""}${fuelStr}`;
                        uiSplashBadge.style.display = "inline-flex";
                    } else {
                        uiSplashBadge.style.display = "none";
                    }
                }

                // Render markers — the last one is highlighted as the Splash & Dash stop
                pitStops.forEach((lap, idx) => {
                    const pct = Math.min(100, (lap / totalLaps) * 100);
                    const isSplash = idx === pitStops.length - 1;
                    const cls = isSplash ? "pit-marker pit-marker-splash" : "pit-marker";
                    uiPitMarkers.innerHTML += `<div class="${cls}" style="left: ${pct}%"></div>`;
                });
            }
        } else {
            if (bbProgressRow) bbProgressRow.style.display = "none";
            if (cardStintPlanner) cardStintPlanner.style.display = "none";
        }
    }

    renderPlayerStintChart(payload.playerStint, payload.timing?.driverName || uiDriverName.textContent);

    // Update best-available avg lap seconds for stint-time calculation.
    // Strategy timing should come from plugin-computed values, not dashboard-side estimates.
    const stintL5     = toPositiveNumber(payload.playerStint?.last5LapAverageSeconds);
    const stintAvg    = toPositiveNumber(payload.playerStint?.averageLapSeconds);
    const lastLapS    = parseLapTimeSeconds(payload.timing?.lastLapTime);
    const avgCandidate = stintL5 || stintAvg || lastLapS || 0;
    if (avgCandidate > 0) lastKnownAvgLapSeconds = avgCandidate;

    // Stint time remaining = laps remaining × avg lap time.
    // Guard with fuelIsStale to prevent overwriting the "--" that checkFuelDataFreshness() set.
    if (!fuelIsStale && uiFuelStintTimeRemain) {
        const lapsRem = toPositiveNumber(payload.fuel?.lapsRemaining);
        if (lapsRem && lastKnownAvgLapSeconds > 0) {
            uiFuelStintTimeRemain.textContent = formatStintDuration(lapsRem * lastKnownAvgLapSeconds);
        } else if (payload.fuel) {
            uiFuelStintTimeRemain.textContent = "--";
        }
    }

    // Leaderboard
    updateTimingHeaders(isDeltaMode);
    const leaderboardRows = payload.leaderboard ? (payload.leaderboard.leaderboard || payload.leaderboard) : null;
    if (leaderboardRows) {
        lastLeaderboardRows = leaderboardRows;
        lastIsDeltaMode = isDeltaMode;
        updateGapHistory(leaderboardRows);
        lastOwnTeamName = playerLeaderboardEntry?.teamName || playerLeaderboardEntry?.n || payload.timing?.teamName || "";
        renderLeaderboard(leaderboardRows, { isDeltaMode, ownTeamName: lastOwnTeamName });
        renderDriverAverages(leaderboardRows);
    }

    renderTireStrategy(payload.tireStrategy);

    // Persistent broadcast bar
    updateBroadcastBar(payload);

    // Strategy tab: pit window + stops remaining
    const lbRowsArr = leaderboardRows ? getLeaderboardRows(leaderboardRows) : null;
    renderPitWindowMap(lbRowsArr, payload.fuel, payload.timing);
    renderStopsRemaining(payload.fuel, payload.timing);

    // Live timing: stint heatmap + driver rotation log
    if (payload.playerStint) {
        updateStintHistory(payload.playerStint);
        updateDriverRotationLog(payload.playerStint);
    }
    renderStintHeatmap();
    renderDriverRotationLog();
}

function updateDriverPluginWarning(payload) {
    if (!uiDriverPluginWarning) return;

    const hasFreshSharedData = (payload?.timing && isNodeFresh("timing", payload.timing))
        || (payload?.leaderboard && isNodeFresh("leaderboard", payload.leaderboard))
        || (payload?.playerStint && isNodeFresh("playerStint", payload.playerStint));
    const hasRecentActiveDriverFuel = hasReceivedFuelSnapshot
        && lastFuelUpdateReceivedAt > 0
        && Date.now() - lastFuelUpdateReceivedAt < DRIVER_FUEL_UPDATE_TIMEOUT_MS;

    uiDriverPluginWarning.style.display = hasFreshSharedData && hasReceivedFuelSnapshot && !hasRecentActiveDriverFuel
        ? "flex"
        : "none";
}

// Strategy Grid Logic
function showStrategyState(state, text, emptyText) {
    uiStrategyStatus.dataset.state = state;
    uiStrategyStatus.textContent = text;
    strategyEmptyText = emptyText;
    renderStrategyGrid();
}

/** The rows of a CSV text as lists of cells. A quoted cell can hold commas, line breaks and doubled quotes. */
function parseCsv(text) {
    const rows = [];
    for (const [, separator, quoted, plain] of ("\n" + text).matchAll(/(,|\r?\n)(?:"((?:[^"]|"")*)"[^,\r\n]*|([^,\r\n]*))/g)) {
        if (separator !== ",") rows.push([]);
        rows.at(-1).push((quoted !== undefined ? quoted.replaceAll('""', '"') : plain).trim());
    }
    return rows;
}

/** A load that fails leaves the rows of the last good one. */
async function fetchStrategyCSV(url) {
    try {
        if (googleSheetStints.length === 0) showStrategyState("loading", "Loading...", "Loading the plan from the spreadsheet");
        cardStrategyGrid.style.display = "flex";

        const limit = new AbortController(); // AbortSignal.timeout is missing in older browsers
        setTimeout(() => limit.abort(), SHEET_TIMEOUT_MS);
        const response = await fetch(url, { cache: "no-store", signal: limit.signal });
        if (!response.ok) throw new Error("Failed to fetch CSV");

        const csvText = await response.text();
        const rows = parseCsv(csvText);
        // An error or login page also comes with status 200. A stint needs 6 columns, the notes are optional.
        if (csvText.trimStart().startsWith("<") || !rows.some(cols => cols.length >= 6)) throw new Error("The answer is not the plan");

        // Skip header row
        googleSheetStints = [];
        for (let i = 1; i < rows.length; i++) {
            const cols = rows[i];
            if (cols.length >= 6 && cols[0] !== "") {
                googleSheetStints.push({
                    stintId: cols[0],
                    driver: cols[1],
                    targetLaps: parseInt(cols[2]) || 0,
                    pace: cols[3],
                    tires: cols[4],
                    fuelAdd: cols[5],
                    notes: cols[6] || ""
                });
            }
        }

        showStrategyState("linked", "Linked", "No valid stints found in the spreadsheet.");
    } catch (e) {
        console.error("CSV Fetch Error:", e);
        showStrategyState("failed", "Sync error", "The spreadsheet could not be loaded. Please check its address and that it is shared.");
    }
}

function renderStrategyGrid() {
    if (googleSheetStints.length === 0) {
        uiStrategyTbody.innerHTML = `<tr class="table-empty"><td colspan="7">${escapeHtml(strategyEmptyText)}</td></tr>`;
        return;
    }

    // Determine active stint based on telemetry laps
    let accumulatedLaps = 0;
    let activeStintIndex = -1;

    for (let i = 0; currentTelemetryLap !== null && i < googleSheetStints.length; i++) {
        accumulatedLaps += googleSheetStints[i].targetLaps;
        if (currentTelemetryLap < accumulatedLaps && activeStintIndex === -1) {
            activeStintIndex = i;
        }
    }

    // If race finished or laps exceed plan
    if (activeStintIndex === -1 && currentTelemetryLap !== null) activeStintIndex = googleSheetStints.length - 1;

    let html = "";
    googleSheetStints.forEach((s, idx) => {
        // Done, running and coming stints: a mark whose shape says it, and a word
        const [rowClass, stateMark, stateText] = idx < activeStintIndex ? ["stint-completed", "mark-good", "Done"]
            : idx === activeStintIndex ? ["stint-active", "mark-now", "Now"]
            : ["", "", "Planned"];
        const newTires = s.tires.toLowerCase() === "new";

        html += `<tr class="${rowClass}">
            <td class="cell-stint">Stint ${escapeHtml(s.stintId)}<span class="stint-state"><span class="mark ${stateMark}"></span>${stateText}</span></td>
            <td class="cell-name">${escapeHtml(s.driver)}</td>
            <td class="number" data-label="Target laps">${s.targetLaps}</td>
            <td class="number" data-label="Pace">${escapeHtml(s.pace)}</td>
            <td data-label="Tires"><span class="tire-set${newTires ? " tire-set-new" : ""}">${escapeHtml(s.tires)}</span></td>
            <td data-label="Fuel add">${escapeHtml(s.fuelAdd)}</td>
            <td class="cell-notes" data-label="Notes">${escapeHtml(s.notes)}</td>
        </tr>`;
    });

    uiStrategyTbody.innerHTML = html;
}

/**
 * Shows/hides the "no fuel data" notice based on how long ago fuel was last received.
 * Only shows after FUEL_NO_DATA_TIMEOUT_MS ms *and* only once we have ever connected
 * (i.e., the room is live but the driver simply isn't sharing fuel).
 */
function checkFuelDataFreshness() {
    updateFuelSourceChip();
    updateDrivingNowBadge();
    if (!uiFuelNoData) return;
    const connectedLive = roomRef && uiStatusDot.classList.contains("connected");
    const noRecentFuel = connectedLive && (Date.now() - nodeReceivedAt.fuel > FUEL_NO_DATA_TIMEOUT_MS);
    uiFuelNoData.style.display = noRecentFuel ? "flex" : "none";

    // Blank out stale fuel KPIs so observers don't mistake old values for live data
    if (noRecentFuel) blankFuelKpis();
}

function blankFuelKpis() {
    uiFuelLiters.textContent = "--";
    uiFuelBar.style.width = "0%";
    showFuelLevel("unknown");
    uiFuelPerLap.textContent = "--";
    uiFuelLapsRemain.textContent = "--";
    if (uiFuelPitLap) uiFuelPitLap.textContent = "--";
    if (uiFuelStintTimeRemain) uiFuelStintTimeRemain.textContent = "--";
}

/** Colour of the fuel bar and the words for it; without a value neither says anything. */
function showFuelLevel(level) {
    uiFuelBar.dataset.level = level;
    uiFuelLevel.hidden = level !== "low" && level !== "critical";
    uiFuelLevelText.textContent = level === "critical" ? "Fuel below 10 %" : level === "low" ? "Fuel below 25 %" : "";
}

function updateFuelHistory(payload) {
    const fuelPayload = payload?.fuel;
    if (!fuelPayload) return;

    const liters = Number(fuelPayload.currentLiters);
    if (!Number.isFinite(liters)) return;

    const completedLaps = toFiniteNumber(payload?.timing?.completedLaps ?? fuelPayload.completedLaps);
    if (completedLaps === null) return;
    const timestamp = fuelPayload.timestamp || payload?.timing?.timestamp || new Date().toISOString();
    const sampleKey = `${timestamp}|${completedLaps}|${liters.toFixed(3)}`;

    if (sampleKey === lastFuelSampleKey) return;
    lastFuelSampleKey = sampleKey;

    // Detect refuel (liters jumped up) or lap counter reset — start a new stint
    const isRefuel = lastLapBoundaryState !== null && liters > lastLapBoundaryState.liters + 1.25;
    const isLapReset = lastLapBoundaryState !== null && completedLaps < lastLapBoundaryState.completedLaps;

    if (isRefuel || isLapReset) {
        stintCounter++;
        stintStartLap = completedLaps;
        lastLapBoundaryState = { liters, completedLaps };
        return; // need two boundary samples before we can compute consumption
    }

    // Bootstrap state on first sample ever
    if (lastLapBoundaryState === null) {
        lastLapBoundaryState = { liters, completedLaps };
        stintStartLap = completedLaps;
        return;
    }

    // When a new completed lap is seen, record per-lap consumption
    const newLap = Math.floor(completedLaps);
    const prevLap = Math.floor(lastLapBoundaryState.completedLaps);

    if (newLap > prevLap) {
        const lapsDelta = newLap - prevLap;
        const consumed = lastLapBoundaryState.liters - liters;
        if (consumed > 0 && lapsDelta > 0) {
            const consumedPerLap = consumed / lapsDelta;
            for (let l = prevLap + 1; l <= newLap; l++) {
                const lapWithinStint = l - stintStartLap;
                fuelHistory.push({
                    stintIndex: stintCounter,
                    absoluteLap: l,
                    lapWithinStint,
                    consumed: consumedPerLap,
                    liters: lastLapBoundaryState.liters - consumedPerLap * (l - prevLap),
                    label: `S${stintCounter}-L${lapWithinStint}`
                });
            }
        }
        lastLapBoundaryState = { liters, completedLaps };
    }

    // Cap history to avoid memory bloat (~500 laps is more than enough)
    if (fuelHistory.length > 500) {
        fuelHistory = fuelHistory.slice(-500);
    }
}

function renderFuelChart(nextStop) {
    if (!uiFuelChartCanvas || !uiFuelChartEmpty) return;

    // Only show current stint, and only samples that carry a fuel level
    const currentStint = fuelHistory.filter(s => s.stintIndex === stintCounter && s.liters != null);

    if (currentStint.length < 1) {
        uiFuelChartEmpty.style.display = "flex";
        if (fuelChart) {
            fuelChart.data.datasets.forEach(ds => { ds.data = []; });
            fuelChart.update("none");
        }
        return;
    }

    uiFuelChartEmpty.style.display = "none";
    ensureFuelChart();
    if (!fuelChart) return;

    // Dataset 0: actual fuel level per completed lap  {x: lap, y: liters}
    const actualData = currentStint.map(s => ({ x: s.absoluteLap, y: s.liters }));

    // Forecast from the latest sample to the lap in which the fuel runs out
    const latest = currentStint[currentStint.length - 1];
    const emptyAt = nextStop.emptyAt !== null && nextStop.emptyAt > latest.absoluteLap ? nextStop.emptyAt : null;
    const forecastData = emptyAt !== null
        ? [{ x: latest.absoluteLap, y: latest.liters }, { x: emptyAt, y: 0 }]
        : [];
    const pitMarkerData = emptyAt !== null && nextStop.stops !== 0 ? [{ x: emptyAt, y: 0 }] : [];

    // Axis bounds
    const lapMin  = currentStint[0].absoluteLap;
    const lapMax  = emptyAt !== null
        ? Math.ceil(emptyAt) + 1
        : currentStint[currentStint.length - 1].absoluteLap + 3;
    const litersTop = currentStint.reduce((max, s) => Math.max(max, s.liters), 0);

    fuelChart.data.datasets[0].data = actualData;
    fuelChart.data.datasets[1].data = forecastData;
    fuelChart.data.datasets[2].data = pitMarkerData;

    fuelChart.options.scales.x.min = Math.max(0, lapMin - 0.5);
    fuelChart.options.scales.x.max = lapMax;
    fuelChart.options.scales.y.max = Math.ceil(litersTop * 1.12);

    // Footer in tooltip: how long the fuel lasts, and the pit lap shown above the chart
    const emptyAtForFooter = nextStop.stops === 0 ? null : emptyAt;
    fuelChart.options.plugins.tooltip.callbacks.footer = emptyAtForFooter !== null
        ? (items) => {
            const x = items[0]?.parsed?.x;
            if (x == null) return "";
            const lapsLeft = Math.max(0, emptyAtForFooter - x).toFixed(1);
            return `\u25CF  Fuel for ~${lapsLeft} ${lapsLeft === "1.0" ? "lap" : "laps"}, pit lap ${formatPitLap(nextStop)}`;
          }
        : undefined;

    fuelChart.update();

    // Show the inline legend once real data is present
    const legendEl = document.getElementById("ui-fuel-chart-legend");
    if (legendEl) legendEl.style.display = "flex";
}

function renderPlayerStintChart(stintPayload, fallbackDriverName = "") {
    const hasContext = Boolean(stintPayload || fallbackDriverName);
    if (!hasContext) {
        cardStintChart.style.display = "none";
        return;
    }

    cardStintChart.style.display = "flex";
    uiStintChartDriver.textContent = stintPayload?.driverName === "" ? UNKNOWN_DRIVER
        : stintPayload?.driverName || fallbackDriverName || "Player car";

    const lapTimes = Array.isArray(stintPayload?.lapTimes)
        ? stintPayload.lapTimes
            .map(point => ({
                lap: Number(point?.lap),
                seconds: Number(point?.seconds),
                excluded: point?.excluded === true
            }))
            .filter(point => Number.isFinite(point.lap) && point.lap >= 0 && Number.isFinite(point.seconds) && point.seconds > 0)
        : [];

    // With no timed lap in this stint, any average still sent belongs to the previous one.
    const paceSeconds = paceLapSeconds(lapTimes);
    const hasTimedLaps = paceSeconds.length > 0 && stintPayload?.timedLapCount !== 0;
    const averageLapSeconds = (hasTimedLaps && toPositiveNumber(stintPayload?.averageLapSeconds)) || 0;
    const last5LapAverageSeconds = hasTimedLaps ? toPositiveNumber(stintPayload?.last5LapAverageSeconds) : 0;
    const bestLapSeconds = paceSeconds.length > 0 ? Math.min(...paceSeconds) : 0;
    const currentStintLaps = Number.isFinite(Number(stintPayload?.currentStintLaps))
        ? Number(stintPayload.currentStintLaps)
        : lapTimes.length;

    uiStintAverage.textContent = formatLapTime(averageLapSeconds);
    uiStintBest.textContent = formatLapTime(bestLapSeconds);
    uiStintLast5.textContent = formatLapTime(last5LapAverageSeconds);
    uiStintLapCount.textContent = String(Math.max(currentStintLaps, lapTimes.length, 0));

    if (paceSeconds.length === 0) {
        uiStintChartEmpty.style.display = "flex";
        if (stintChart) {
            stintChart.data.labels = [];
            stintChart.data.datasets[0].data = [];
            stintChart.data.datasets[1].data = [];
            stintChart.update("none");
        }
        return;
    }

    uiStintChartEmpty.style.display = "none";
    ensureStintChart();
    if (!stintChart) {
        return;
    }

    const labels = lapTimes.map(point => `L${point.lap}`);
    // Pit in/out and race lap 1 keep their label but leave a gap, so they cannot set the scale.
    const values = lapTimes.map(point => point.excluded ? null : point.seconds);
    const scaleValues = averageLapSeconds > 0 ? [...paceSeconds, averageLapSeconds] : paceSeconds;
    const minValue = Math.min(...scaleValues);
    const maxValue = Math.max(...scaleValues);
    const span = Math.max(0.35, maxValue - minValue);

    stintChart.data.labels = labels;
    stintChart.data.datasets[0].data = values;
    stintChart.data.datasets[0].spanGaps = true;
    stintChart.data.datasets[1].data = values.map(() => averageLapSeconds || null);
    stintChart.options.scales.y.suggestedMin = Math.max(0, minValue - span * 0.2);
    stintChart.options.scales.y.suggestedMax = maxValue + span * 0.2;
    stintChart.update();
}

function ensureStintChart() {
    if (stintChart || !uiStintChartCanvas) {
        return;
    }

    stintChart = new Chart(uiStintChartCanvas, {
        type: "line",
        data: {
            labels: [],
            datasets: [
                createPrimaryLineDataset("Lap time"),
                {
                    label: "Average",
                    data: [],
                    borderColor: themeColor("--chart-3"),
                    borderWidth: 1.5,
                    borderDash: [7, 6],
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    fill: false,
                    tension: 0
                }
            ]
        },
        options: buildAppleLineOptions({
            maxXAxisTicks: 6,
            yTickFormatter: (value) => formatLapTime(Number(value)),
            tooltipTitle: (items) => items[0]?.label || "",
            tooltipLabel: (context) => context.datasetIndex === 0
                ? `Lap time ${formatLapTime(context.parsed.y)}`
                : `Stint avg ${formatLapTime(context.parsed.y)}`
        })
    });
}

function ensureFuelChart() {
    if (fuelChart || !uiFuelChartCanvas) return;

    fuelChart = new Chart(uiFuelChartCanvas, {
        type: "line",
        data: {
            datasets: [
                // 0 — Actual fuel level for the current stint
                {
                    label: "Fuel Level",
                    data: [],
                    fill: true,
                    tension: 0.3,
                    borderWidth: 2,
                    borderColor: themeColor("--chart-1"),
                    backgroundColor: themeColor("--chart-1-fill"),
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    pointHitRadius: 16,
                    pointBorderColor: themeColor("--chart-1"),
                    pointBackgroundColor: themeColor("--chart-1"),
                    pointHoverBorderWidth: 2,
                    pointHoverBorderColor: themeColor("--text-primary"),
                    pointHoverBackgroundColor: themeColor("--chart-1")
                },
                // 1 — Linear regression forecast (dashed, no fill)
                {
                    label: "Forecast",
                    data: [],
                    fill: false,
                    tension: 0,
                    borderWidth: 2,
                    borderColor: themeColor("--chart-2"),
                    borderDash: [8, 5],
                    backgroundColor: "transparent",
                    pointRadius: 0,
                    pointHoverRadius: 0
                },
                // 2 — Predicted pit stop marker (ring at y=0)
                {
                    label: "Pit Stop",
                    data: [],
                    fill: false,
                    tension: 0,
                    borderWidth: 2,
                    backgroundColor: themeColor("--chart-back"),
                    borderColor: themeColor("--chart-2"),
                    pointStyle: "circle",
                    pointRadius: 7,
                    pointHoverRadius: 9,
                    pointBorderWidth: 2,
                    pointBorderColor: themeColor("--chart-2"),
                    pointBackgroundColor: themeColor("--chart-back")
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 300, easing: "easeOutQuart" },
            interaction: { mode: "nearest", intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: themeColor("--chart-tip"),
                    borderColor: themeColor("--chart-tip-line"),
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    titleColor: themeColor("--text-primary"),
                    bodyColor: themeColor("--text-secondary"),
                    footerColor: themeColor("--chart-2"),
                    footerFont: { family: themeColor("--font-family"), size: 12, style: "normal" },
                    footerMarginTop: 8,
                    titleFont: { family: themeColor("--font-family"), weight: "600", size: 12 },
                    bodyFont:  { family: themeColor("--font-family"), size: 12 },
                    filter: (item) => item.datasetIndex !== 2 && item.parsed.y !== null,
                    callbacks: {
                        title: (items) => {
                            const x = items[0]?.parsed?.x;
                            return x != null ? `Lap ${Math.round(x)}` : "";
                        },
                        label: (context) => {
                            const y = context.parsed.y;
                            if (y === null || y === undefined) return "";
                            if (context.datasetIndex === 0) return `Fuel: ${y.toFixed(1)} L`;
                            if (context.datasetIndex === 1) return `Forecast: ${Math.max(0, y).toFixed(1)} L`;
                            return "";
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: "linear",
                    border: { display: false },
                    grid: { color: themeColor("--chart-grid"), drawBorder: false },
                    ticks: {
                        color: themeColor("--chart-axis"),
                        maxTicksLimit: 8,
                        padding: 8,
                        font: { family: themeColor("--font-family"), size: 12 },
                        callback: (value) => `L${Math.round(value)}`
                    }
                },
                y: {
                    min: 0,
                    border: { display: false },
                    grid: { color: themeColor("--chart-grid"), drawBorder: false },
                    ticks: {
                        color: themeColor("--chart-axis"),
                        maxTicksLimit: 5,
                        padding: 10,
                        font: { family: themeColor("--font-family"), size: 12 },
                        callback: (value) => `${Number(value).toFixed(0)}L`
                    }
                }
            }
        }
    });
}

function createPrimaryLineDataset(label) {
    return {
        label,
        data: [],
        fill: true,
        tension: 0.38,
        borderWidth: 2,
        borderColor: themeColor("--chart-1"),
        backgroundColor: themeColor("--chart-1-fill"),
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHitRadius: 16,
        pointHoverBorderWidth: 2,
        pointHoverBorderColor: themeColor("--text-primary"),
        pointHoverBackgroundColor: themeColor("--chart-1")
    };
}

function buildAppleLineOptions({ maxXAxisTicks, yTickFormatter, tooltipTitle, tooltipLabel }) {
    const theme = getChartTheme();

    return {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 280,
            easing: "easeOutQuart"
        },
        interaction: {
            mode: "index",
            intersect: false
        },
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: themeColor("--chart-tip"),
                borderColor: themeColor("--chart-tip-line"),
                borderWidth: 1,
                padding: 12,
                displayColors: false,
                titleColor: themeColor("--text-primary"),
                bodyColor: themeColor("--text-secondary"),
                titleFont: {
                    family: theme.fontFamily,
                    weight: "600",
                    size: 12
                },
                bodyFont: {
                    family: theme.fontFamily,
                    size: 12
                },
                callbacks: {
                    title: tooltipTitle,
                    label: tooltipLabel
                }
            }
        },
        scales: {
            x: {
                border: {
                    display: false
                },
                grid: {
                    display: false,
                    drawBorder: false
                },
                ticks: {
                    color: theme.axisColor,
                    autoSkip: true,
                    maxTicksLimit: maxXAxisTicks,
                    maxRotation: 0,
                    padding: 8,
                    font: {
                        family: theme.fontFamily,
                        size: 12
                    }
                }
            },
            y: {
                border: {
                    display: false
                },
                grid: {
                    color: theme.gridColor,
                    drawBorder: false
                },
                ticks: {
                    color: theme.axisColor,
                    maxTicksLimit: 5,
                    padding: 10,
                    font: {
                        family: theme.fontFamily,
                        size: 12
                    },
                    callback: (value) => yTickFormatter(value)
                }
            }
        }
    };
}

function getChartTheme() {
    return {
        fontFamily: themeColor("--font-family"),
        axisColor: themeColor("--chart-axis"),
        gridColor: themeColor("--chart-grid")
    };
}

function formatRoomLabel(room) {
    const match = String(room || "").match(/(?:^|_)(team|user)_(\d+)$/i);
    if (match) {
        const label = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
        return `${label} ${match[2]}`;
    }

    const roomText = String(room || "").trim();
    if (!roomText) {
        return "Room";
    }

    const segments = roomText.split("_");
    return `Room ${segments[segments.length - 1] || roomText}`;
}

function formatSessionTime(rawValue) {
    const seconds = parseDurationSeconds(rawValue);
    if (seconds === null) {
        return rawValue ? String(rawValue) : "--";
    }

    const totalMinutes = Math.max(0, Math.floor(seconds / 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

function getLeaderboardRows(leaderboardPayload) {
    const leaderboard = leaderboardPayload?.leaderboard || leaderboardPayload;
    if (!leaderboard) {
        return [];
    }

    const rows = Array.isArray(leaderboard) ? leaderboard : Object.values(leaderboard);
    return rows.map(row => withoutUnknownGaps(row, rows));
}

/**
 * When the cars around it have left, the plugin sends 0.0 as gap and interval. Without the leader of
 * the class there is no gap to it, and without the car ahead there is no interval.
 */
function withoutUnknownGaps(row, rows) {
    const position = Number(row?.p);
    if (!(position > 1)) return row;
    const has = p => rows.some(other => other?.cl === row.cl && Number(other?.p) === p);
    const isZero = value => Number.parseFloat(String(value ?? "").replace(",", ".")) === 0;
    const gap = !has(1) && isZero(row.g) ? "" : row.g;
    const interval = !has(position - 1) && isZero(row.i) ? "" : row.i;
    return gap === row.g && interval === row.i ? row : { ...row, g: gap, i: interval };
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Class colors arrive in room data written by any room participant. Only a
// plain hex color may reach a style attribute.
function safeCssColor(value) {
    const text = String(value ?? "").trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(text) ? text : "transparent";
}

function getPlayerLeaderboardEntry(payload) {
    const rows = getLeaderboardRows(payload?.leaderboard);
    if (rows.length === 0) {
        return null;
    }

    const ownTeamRow = rows.find(row => row?.me === true || row?.me === 1);
    if (ownTeamRow) {
        return ownTeamRow;
    }

    const teamName = String(payload?.timing?.teamName || "").trim().toLowerCase();
    if (teamName) {
        const ownNamedTeamRow = rows.find(row => String(row?.teamName || row?.n || "").trim().toLowerCase() === teamName);
        if (ownNamedTeamRow) {
            return ownNamedTeamRow;
        }
    }

    const driverName = String(payload?.timing?.driverName || payload?.playerStint?.driverName || "")
        .trim()
        .toLowerCase();

    if (!driverName) {
        return null;
    }

    return rows.find(row => String(row?.n || "").trim().toLowerCase() === driverName) || null;
}

function parseDurationSeconds(value) {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }

    const text = String(value).trim();
    if (!text) {
        return null;
    }

    const numericValue = Number(text);
    if (Number.isFinite(numericValue)) {
        return numericValue;
    }

    let days = 0;
    let timeText = text;
    const dayMatch = text.match(/^(\d+)\.(.+)$/);
    if (dayMatch && dayMatch[2].includes(":")) {
        days = Number(dayMatch[1]) * 24 * 60 * 60;
        timeText = dayMatch[2];
    }

    const parts = timeText.split(":");
    if (parts.length === 2) {
        const minutes = Number(parts[0]);
        const seconds = Number(parts[1]);
        return Number.isFinite(minutes) && Number.isFinite(seconds)
            ? days + minutes * 60 + seconds
            : null;
    }

    if (parts.length === 3) {
        const hours = Number(parts[0]);
        const minutes = Number(parts[1]);
        const seconds = Number(parts[2]);
        return Number.isFinite(hours) && Number.isFinite(minutes) && Number.isFinite(seconds)
            ? days + hours * 60 * 60 + minutes * 60 + seconds
            : null;
    }

    return null;
}

function parseLapTimeSeconds(value) {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    if (typeof value === "number") {
        return Number.isFinite(value) && value > 0 ? value : null;
    }

    const text = String(value).trim();
    if (!text) {
        return null;
    }

    const parsed = parseDurationSeconds(text);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatLapDisplay(value) {
    const seconds = parseLapTimeSeconds(value);
    return seconds === null ? LAP_TIME_PLACEHOLDER : formatLapTime(seconds);
}

/**
 * Formats a sector time sent as total seconds (e.g. "73.15") into
 * a human-readable string: "42.15" if under 60 s, or "1:13.15" if over.
 */
function formatSectorTime(value) {
    if (!value && value !== 0) return '';
    const total = parseFloat(value);
    if (!Number.isFinite(total) || total <= 0) return '';
    if (total < 60) {
        return total.toFixed(2);
    }
    const mins = Math.floor(total / 60);
    const secs = (total % 60).toFixed(2).padStart(5, '0');
    return `${mins}:${secs}`;
}

function formatDeltaToBestDisplay(value) {
    if (value === undefined || value === null || value === "") {
        return "-";
    }

    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
        return "-";
    }

    if (numericValue <= 0) {
        return "0.000";
    }

    return `+${numericValue.toFixed(3)}`;
}

function formatLapTime(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) {
        return LAP_TIME_PLACEHOLDER;
    }

    const totalCentiseconds = Math.round(seconds * 100);
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const minutes = Math.floor(totalSeconds / 60);
    const secondsPart = totalSeconds % 60;
    const centiseconds = totalCentiseconds % 100;
    return `${String(minutes).padStart(2, "0")}:${String(secondsPart).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

function formatSampleTime(value) {
    const timestamp = new Date(value);
    if (Number.isNaN(timestamp.getTime())) {
        return String(value || "--");
    }

    return timestamp.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });
}

/** Lap times that count for pace: the plugin marks pit and start laps as excluded. */
function paceLapSeconds(lapTimes) {
    return Array.isArray(lapTimes)
        ? lapTimes.filter(p => p?.excluded !== true).map(p => Number(p?.seconds)).filter(s => s > 0)
        : [];
}

function calculateAverageSeconds(lapTimes) {
    if (!Array.isArray(lapTimes) || lapTimes.length === 0) {
        return 0;
    }

    const total = lapTimes.reduce((sum, point) => sum + point.seconds, 0);
    return total / lapTimes.length;
}

/**
 * Computes an outlier-filtered mean from the last `windowSize` lap times.
 * Any lap slower than (windowMin * (1 + maxOutlierRatio)) is discarded.
 * Returns 0 if fewer than 2 clean laps remain.
 *
 * @param {number[]} allLapSeconds  - array of lap times in seconds, chronological
 * @param {number}   windowSize     - how many of the most-recent laps to consider (default 5)
 * @param {number}   maxOutlierRatio - fraction above window-best to tolerate (e.g. 0.07 = 7 %)
 */
function filteredLapAverage(allLapSeconds, windowSize = 5, maxOutlierRatio = 0.07) {
    if (!Array.isArray(allLapSeconds) || allLapSeconds.length < 2) return 0;
    const window = allLapSeconds.slice(-windowSize);
    const windowBest = Math.min(...window);
    const threshold  = windowBest * (1 + maxOutlierRatio);
    const clean = window.filter(s => s <= threshold);
    if (clean.length < 1) return 0;
    return clean.reduce((sum, s) => sum + s, 0) / clean.length;
}

/**
 * Formats a duration in seconds to a compact H:MM:SS or MM:SS string.
 */
function formatStintDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "--";
    const totalS = Math.round(seconds);
    const h = Math.floor(totalS / 3600);
    const m = Math.floor((totalS % 3600) / 60);
    const s = totalS % 60;
    if (h > 0) {
        return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function toPositiveNumber(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function shouldUseDeltaToBestMode(sessionTypeName) {
    const sessionText = String(sessionTypeName || "").trim().toLowerCase();
    if (!sessionText) {
        return false;
    }

    return sessionText.includes("practice") || sessionText.includes("qual");
}

function updateTimingHeaders(isDeltaMode) {
    if (uiTimingGapHeader) {
        uiTimingGapHeader.textContent = isDeltaMode ? "Delta" : "Gap";
    }

    if (uiTimingIntHeader) {
        uiTimingIntHeader.textContent = isDeltaMode ? "" : "Int";
    }
}

/**
 * Records the latest gap value for each driver and prunes stale entries.
 * @param {Array} rows - leaderboard row array
 */
function updateGapHistory(rows) {
    const now = Date.now();
    const arr = Array.isArray(rows) ? rows : Object.values(rows);
    arr.forEach(s => {
        const key = s.n || s.c || String(s.p);
        if (!key) return;
        const gapRaw = parseGapSeconds(s.g);
        if (gapRaw === null) return;
        if (!gapHistory.has(key)) gapHistory.set(key, []);
        const hist = gapHistory.get(key);
        hist.push({ ts: now, gap: gapRaw, pos: s.p });
        // prune old entries
        const cutoff = now - GAP_HISTORY_WINDOW_S * 1000;
        while (hist.length > 1 && hist[0].ts < cutoff) hist.shift();
    });
}

/**
 * Parses a gap string like "+5.123" or "1L" or "-" into seconds.
 * Returns null when the gap cannot be parsed (leader, lapped, etc.).
 */
function parseGapSeconds(gapStr) {
    if (!gapStr || gapStr === "-" || gapStr === "" || String(gapStr).includes("L")) return null;
    const n = parseFloat(String(gapStr).replace("+", ""));
    return isNaN(n) ? null : n;
}

/**
 * Returns a trend object for the named driver: { dir: 'up'|'down'|'neutral', delta }
 * 'up' = gap decreasing (gaining on leader), 'down' = gap growing (falling back).
 */
function getGapTrend(driverKey) {
    const hist = gapHistory.get(driverKey);
    if (!hist || hist.length < 2) return { dir: 'neutral', delta: 0 };
    const oldest = hist[0];
    const newest = hist[hist.length - 1];
    const delta = newest.gap - oldest.gap; // positive = gap grew = losing
    if (Math.abs(delta) < GAP_TREND_THRESHOLD_S) return { dir: 'neutral', delta };
    return { dir: delta < 0 ? 'up' : 'down', delta };
}

/**
 * Ranks drivers by 5-lap average pace (fastest = rank 1).
 * Returns a Map<driverKey, rank> for the given rows array.
 */
function computePaceRankings(rows) {
    // A rank needs the field: a class whose leader has left is no longer complete.
    const hasLeader = s => !(Number(s.p) > 1) || rows.some(r => r.cl === s.cl && Number(r.p) === 1);
    const withPace = rows
        .filter(hasLeader)
        .map(s => ({ key: s.n || s.c || String(s.p), secs: parseLapToSeconds(s.a5) }))
        .filter(d => d.secs && d.secs > 0);
    withPace.sort((a, b) => a.secs - b.secs);
    const map = new Map();
    withPace.forEach((d, i) => map.set(d.key, i + 1));
    return map;
}

/**
 * Cars within 1.5 s of the car directly ahead in their own class. Positions count per class,
 * so P3 of one class says nothing about P2 of another. behind = the rows that chase, both = and the cars they chase.
 */
function findBattles(rows) {
    const behind = new Set();
    const both = new Set();
    rows.forEach(s => {
        const interval = parseGapSeconds(s.i);
        if (interval === null || interval <= 0 || interval > 1.5) return;
        const ahead = rows.find(r => r.cl === s.cl && Number(r.p) > 0 && Number(r.p) === Number(s.p) - 1);
        if (!ahead) return;
        behind.add(s);
        both.add(s).add(ahead);
    });
    return { behind, both };
}

function renderLeaderboard(leaderboardArr, options = {}) {
    const isDeltaMode = options.isDeltaMode === true;
    const ownTeamName = String(options.ownTeamName || "").trim().toLowerCase();

    // Firebase may return arrays as objects with string keys if indices are non-sequential
    const arrayData = getLeaderboardRows(leaderboardArr);

    if (!arrayData || arrayData.length === 0) {
        uiTimingTbody.innerHTML = `<tr class="table-empty"><td colspan="11">No live timing data available.</td></tr>`;
        return;
    }

    // --- Multiclass detection ------------------------------------------
    const uniqueClasses = new Set(arrayData.filter(s => s.cl).map(s => s.cl));
    const isMulticlass = uniqueClasses.size > 1;
    if (uiClassFilterWrap) uiClassFilterWrap.style.display = isMulticlass ? "flex" : "none";

    // Determine whether to filter to player class
    const classOnlyChecked = uiClassOnlyToggle ? uiClassOnlyToggle.checked : true;
    let rows = arrayData;
    if (isMulticlass && classOnlyChecked) {
        const playerRow = arrayData.find(s => isOwnTeamRow(s, ownTeamName));
        const playerClass = playerRow?.cl;
        if (playerClass) rows = arrayData.filter(s => s.cl === playerClass);
    }
    // -------------------------------------------------------------------

    // Compute pace rankings for the Pace Rank column
    const paceRankings = computePaceRankings(rows);

    const battles = findBattles(rows);

    let html = "";
    let prevClassColor = null;

    rows.forEach(s => {
        // Class group separator row (only in all-classes multiclass view)
        if (isMulticlass && !classOnlyChecked && s.cl !== prevClassColor) {
            const label = s.cn || "";
            html += `<tr class="class-group-separator">
                <td colspan="11">
                    <span class="class-group-dot" style="background:${safeCssColor(s.cl)};"></span>
                    <span class="class-group-name">${escapeHtml(label)}</span>
                </td></tr>`;
            prevClassColor = s.cl;
        }

        // Pit badge
        const rowClasses = [];
        if (isInPit(s)) rowClasses.push("row-in-pit");
        if (isOwnTeamRow(s, ownTeamName)) rowClasses.push("row-own-team");
        if (battles.both.has(s)) rowClasses.push("row-battle");

        const tireName = String(s.t || "").trim();
        const tireStint = Number(s.ts);
        const tireStintBadge = Number.isFinite(tireStint) && tireStint > 1
            ? `<sup class="tire-stint-badge" title="Stint ${tireStint} on these tires">${tireStint}</sup>`
            : "";
        const compound = /^d/i.test(tireName) ? "dry" : /^w/i.test(tireName) ? "wet" : "";
        const tireMark = compound ? `<span class="tire-mark ${compound}"></span>` : "";
        const tireText = tireName ? `${tireMark}<span>${escapeHtml(tireName)}</span>${tireStintBadge}&nbsp;` : "";
        const tireLaps = s.tsl ?? s.st ?? "0";
        const pitText = isInPit(s) ? `<span class="mark mark-pit"></span>Pit` : `${tireText}<span>${escapeHtml(tireLaps)}</span>`;
        const gapDisplay = isDeltaMode ? formatDeltaToBestDisplay(s.d) : (s.g || "-");
        const intervalDisplay = isDeltaMode ? "" : (battles.behind.has(s)
            ? `${escapeHtml(s.i)}&thinsp;<span class="battle-pill">Battle</span>`
            : escapeHtml(s.i || "-"));

        const classColorBar = s.cl ? `<span class="class-bar" style="background:${safeCssColor(s.cl)};"></span>` : "";

        // Gap sparkline (gap trend column) and pace rank (Pace rank column)
        const driverKey = s.n || s.c || String(s.p);
        const isLeader = s.p === 1 || s.p === "1";
        const trendHtml = buildGapSparkline(driverKey, isLeader);
        const paceRank = paceRankings.get(driverKey);

        html += `<tr class="${rowClasses.join(" ")}">
            <td class="cell-pos">${classColorBar}${escapeHtml(s.p || '-')}</td>
            <td class="cell-car">${escapeHtml(s.c || '-')}</td>
            <td class="cell-name" title="${escapeHtml(s.n || '')}">${escapeHtml(s.n || 'Unknown')}</td>
            <td class="cell-gap number" data-label="${isDeltaMode ? "Delta" : "Gap"}">${escapeHtml(gapDisplay)}</td>
            <td class="cell-int number" data-label="${isDeltaMode ? "" : "Int"}">${intervalDisplay}</td>
            <td class="cell-proj number" data-label="Pace" title="Rank by 5-lap average pace">${paceRank ? `P${paceRank}` : "--"}</td>
            <td class="cell-trend" data-label="Gap trend">${trendHtml}</td>
            <td class="cell-last number" data-label="Last">${formatLapDisplay(s.l)}</td>
            <td class="cell-avg number" data-label="5L avg">${formatLapDisplay(s.a5)}</td>
            <td class="cell-best number" data-label="Best">${formatLapDisplay(s.b)}</td>
            <td class="cell-tires">${pitText}</td>
        </tr>`;
    });

    uiTimingTbody.innerHTML = html;
}

function isOwnTeamRow(row, ownTeamName = "") {
    if (row?.me === true || row?.me === 1) return true;
    if (!ownTeamName) return false;
    return String(row?.teamName || row?.n || "").trim().toLowerCase() === ownTeamName;
}

/**
 * Renders the Driver Pace Comparison card.
 * Shows each driver's 5-lap avg deviation from the class median as a bar.
 * Outliers stay listed but do not set the bar scale.
 */
function renderDriverAverages(leaderboardPayload) {
    const rows = getLeaderboardRows(leaderboardPayload);
    if (!rows || rows.length < 2) {
        if (cardDriverAverages) cardDriverAverages.style.display = 'none';
        return;
    }

    // Filter to player's class in multiclass races
    const playerRow = rows.find(s => s.me === true || s.me === 1);
    const playerClass = playerRow?.cl || null;
    const classRows = playerClass ? rows.filter(s => s.cl === playerClass) : rows;
    const classLabel = playerRow?.cn || 'all drivers';
    const sourceRows = classRows.length >= 2 ? classRows : rows;

    // Parse 5-lap averages as seconds
    const parsed = sourceRows.map(s => {
        const rawA5 = s.a5;
        const secs = parseLapToSeconds(rawA5);
        const parsedClassPosition = Number(s.p);
        return {
            name: s.n || `#${s.c}`,
            secs,
            classPosition: Number.isInteger(parsedClassPosition) && parsedClassPosition > 0 ? parsedClassPosition : null,
            isPlayer: s.me === true || s.me === 1
        };
    }).filter(d => d.secs !== null && d.secs > 0);

    if (parsed.length < 2) {
        if (cardDriverAverages) cardDriverAverages.style.display = 'none';
        return;
    }

    const sorted = parsed.map(d => d.secs).sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
    const isFar = d => Math.abs(d.secs - median) > median * 0.05;
    const hasTypicalCar = parsed.some(d => !isFar(d));   // else there is nothing to be an outlier from
    const isOutlier = d => hasTypicalCar && isFar(d);
    const maxDeviation = Math.max(...parsed.filter(d => !isOutlier(d)).map(d => Math.abs(d.secs - median)), 0.001);
    const barMaxPct = 100; // max bar fills its entire half at max deviation

    let html = `<div class="driver-avg-section-header">5-lap average, ${escapeHtml(classLabel)}. Class median ${formatSecondsToLap(median)}</div>
        <div class="driver-avg-scale"><span>Driver</span><span><span>Faster</span><span>Slower</span></span><span>Seconds</span></div>`;
    parsed.forEach(d => {
        const dev = d.secs - median; // positive = slower, negative = faster
        const pct = Math.min(barMaxPct, (Math.abs(dev) / maxDeviation) * barMaxPct);
        const isFaster = dev < 0;
        const devSign = dev > 0 ? '+' : '';
        const devStr = `${devSign}${dev.toFixed(3)}`;
        const nameClass = d.isPlayer ? 'driver-avg-name is-player' : 'driver-avg-name';
        const positionLabel = d.classPosition !== null ? `P${d.classPosition}` : '--';
        const leftFill  = isFaster ? `<div class="driver-avg-fill" style="width: ${pct}%"></div>` : '';
        const rightFill = !isFaster ? `<div class="driver-avg-fill" style="width: ${pct}%"></div>` : '';
        html += `
        <div class="driver-avg-row${d.isPlayer ? " is-player" : ""}${isOutlier(d) ? ' outlier" title="Outlier: not used for the bar scale' : ""}">
            <div class="${nameClass}" title="${escapeHtml(d.name)}"><span class="driver-avg-position">${positionLabel}</span>${escapeHtml(d.name)}</div>
            <div class="driver-avg-track">
                <div class="driver-avg-half left-half">${leftFill}</div>
                <div class="driver-avg-center-line"></div>
                <div class="driver-avg-half right-half">${rightFill}</div>
            </div>
            <div class="driver-avg-value">${devStr}</div>
        </div>`;
    });

    if (uiDriverAveragesBody) uiDriverAveragesBody.innerHTML = html;
    if (cardDriverAverages) cardDriverAverages.style.display = 'flex';
}

/**
 * Parses a lap time string "M:SS.mmm" or seconds number into seconds.
 * Returns null on failure.
 */
function parseLapToSeconds(value) {
    if (!value || value === '--:--.--' || value === '') return null;
    if (typeof value === 'number') return value > 0 ? value : null;
    const s = String(value).trim();
    const colonIdx = s.indexOf(':');
    if (colonIdx !== -1) {
        const mins = parseFloat(s.substring(0, colonIdx));
        const secs = parseFloat(s.substring(colonIdx + 1));
        if (isNaN(mins) || isNaN(secs)) return null;
        return mins * 60 + secs;
    }
    const n = parseFloat(s);
    return isNaN(n) || n <= 0 ? null : n;
}

/** Formats a seconds value to "M:SS.mmm" */
function formatSecondsToLap(secs) {
    if (!secs || secs <= 0) return '--:--.--';
    const m = Math.floor(secs / 60);
    const s = secs - m * 60;
    return `${m}:${s.toFixed(3).padStart(6, '0')}`;
}

/**
 * Renders the Mixed Conditions Tire Strategy card.
 * @param {object|null} payload - tireStrategy node from Firebase
 */
function renderTireStrategy(payload) {
    if (!payload || (payload.dryCount === 0 && payload.wetCount === 0)) {
        if (cardTireStrategy) cardTireStrategy.style.display = 'none';
        return;
    }

    const dryDelta = parseFloat(payload.dryDelta ?? -1);
    const wetDelta = parseFloat(payload.wetDelta ?? -1);
    const dryCount = payload.dryCount || 0;
    const wetCount = payload.wetCount || 0;
    const avgDry = parseFloat(payload.avgDryDelta ?? -1);
    const avgWet = parseFloat(payload.avgWetDelta ?? -1);
    const crossover = payload.crossoverTime || '--';

    // Determine which compound is faster
    // dryDelta = time lost vs fastest if on dry (0 when dry IS fastest)
    // wetDelta = time lost vs fastest if on wet (0 when wet IS fastest)
    // -1 means the plugin has no data for that compound.
    const hasBoth = dryDelta >= 0 && wetDelta >= 0;
    const comparable = hasBoth && dryDelta !== wetDelta;
    const dryIsFaster = comparable && dryDelta < wetDelta;
    const advantageSecs = Math.abs(dryDelta - wetDelta);
    const totalDrivers = dryCount + wetCount;

    // Badge row
    if (uiTireBadges) {
        const fasterLabel = dryIsFaster ? 'Dry faster' : 'Wet faster';
        uiTireBadges.innerHTML =
            (comparable ? `<span class="tire-compound-badge faster">${fasterLabel}</span>` : "") +
            `<span class="tire-compound-badge"><span class="tire-mark dry"></span>${escapeHtml(dryCount)} on dry</span>` +
            `<span class="tire-compound-badge"><span class="tire-mark wet"></span>${escapeHtml(wetCount)} on wet</span>`;
    }

    // Advantage bar: fill is centered, extends left for dry advantage, right for wet
    // We use left% + width%: center = 50%, bar extends toward faster side
    const maxBarPct = 48;
    const fillPct = comparable && totalDrivers > 0 ? Math.min(maxBarPct, (advantageSecs / Math.max(advantageSecs, 3)) * maxBarPct) : 0;
    [uiTireBarDry, uiTireBarFill].forEach(part => {
        if (part?.parentElement) part.parentElement.style.display = comparable ? "" : "none";
    });
    if (uiTireBarFill) {
        if (dryIsFaster) {
            // bar extends from center toward left (dry side)
            uiTireBarFill.style.left = `${50 - fillPct}%`;
            uiTireBarFill.style.width = `${fillPct}%`;
            uiTireBarFill.style.backgroundColor = "var(--tire-dry)";
        } else {
            // bar extends from center toward right (wet side)
            uiTireBarFill.style.left = '50%';
            uiTireBarFill.style.width = `${fillPct}%`;
            uiTireBarFill.style.backgroundColor = "var(--tire-wet)";
        }
    }

    // Delta labels
    const fmtDelta = v => v < 0 ? 'N/A' : `${v > 0 ? '+' : ''}${v.toFixed(3)} s`;
    if (uiTireDryDelta) uiTireDryDelta.textContent = comparable && dryDelta > 0 ? `+${dryDelta.toFixed(3)} s` : '';
    if (uiTireWetDelta) uiTireWetDelta.textContent = comparable && wetDelta > 0 ? `+${wetDelta.toFixed(3)} s` : '';
    if (uiTireFasterLabel) {
        uiTireFasterLabel.textContent = !comparable
            ? (hasBoth ? "No pace difference" : "Not enough data to compare dry and wet")
            : `${dryIsFaster ? "Dry" : "Wet"} tires ${advantageSecs.toFixed(3)} s faster per lap`;
    }

    // Stats
    if (uiTireCrossover) uiTireCrossover.textContent = crossover;
    if (uiTireDryCount) uiTireDryCount.textContent = dryCount;
    if (uiTireWetCount) uiTireWetCount.textContent = wetCount;
    if (uiTireAvgDry) uiTireAvgDry.textContent = fmtDelta(avgDry);
    if (uiTireAvgWet) uiTireAvgWet.textContent = fmtDelta(avgWet);

    if (cardTireStrategy) cardTireStrategy.style.display = 'flex';
}

// ================================================================
// BROADCAST BAR
// ================================================================
const IRFLAG_CHECKERED   = 0x0001;
const IRFLAG_WHITE       = 0x0002;
const IRFLAG_RED         = 0x0010;
const IRFLAG_CAUTION     = 0x4000;
const IRFLAG_CAUTION_WAV = 0x8000;
const IRFLAG_BLACK       = 0x010000;
const IRFLAG_SERVICEABLE = 0x040000; // meatball
const IRFLAG_REPAIR      = 0x100000; // mandatory repair

function updateBroadcastBar(payload) {
    const bar = document.getElementById("broadcast-bar");
    if (!bar) return;
    const playerEntry = getPlayerLeaderboardEntry(payload);
    const timing = payload?.timing;
    const timingTimestampMs = parseTimestampMs(timing?.timestamp);
    const timingIsFresh = timing ? isNodeFresh("timing", timing) : false;
    bar.style.display = (timing || playerEntry) ? "flex" : "none";

    const bbPos = document.getElementById("bb-position");
    if (bbPos && Number(playerEntry?.p) > 0) {
        bbPos.textContent = `P${playerEntry.p}`;
        bbPos.className = "bb-value" + (String(playerEntry.p) === "1" ? " bb-pos-leader" : "");
    }
    const bbTime      = document.getElementById("bb-session-time");
    const bbTimeLabel = bbTime ? bbTime.closest(".bb-badge")?.querySelector(".bb-label") : null;
    if (bbTime && timing) {
        const totalLaps    = parseFloat(timing.totalLaps || 0);
        const lapsLeft = resolveTimingLapsRemaining(timing, toFiniteNumber(timing.completedLaps));
        const timeLeft     = raceTimeLeftSeconds(timing);
        const lapsLeftLabel = Math.ceil(lapsLeft) === 1 ? "Lap left" : "Laps left";
        const isLapBased   = totalLaps > 0 && lapsLeft !== null;
        const isTimeBased  = timeLeft !== null && timeLeft > 0;

        if (!timingIsFresh) {
            bbTime.textContent = "--";
            if (bbTimeLabel) bbTimeLabel.textContent = "Remaining";
        } else if (isLapBased && !isTimeBased) {
            // Pure lap race
            bbTime.textContent = `${Math.max(0, Math.ceil(lapsLeft))}`;
            if (bbTimeLabel) bbTimeLabel.textContent = lapsLeftLabel;
        } else if (isLapBased && isTimeBased) {
            // Time + lap race — show whichever ends first (fewer laps remaining vs less time)
            const avgLap = lastKnownAvgLapSeconds > 0 ? lastKnownAvgLapSeconds : null;
            const timeEquivLaps = avgLap ? timeLeft / avgLap : null;
            if (timeEquivLaps !== null && timeEquivLaps < lapsLeft) {
                bbTime.textContent = formatBroadcastTime(timeLeft);
                if (bbTimeLabel) bbTimeLabel.textContent = "Time left";
            } else {
                bbTime.textContent = `${Math.max(0, Math.ceil(lapsLeft))}`;
                if (bbTimeLabel) bbTimeLabel.textContent = lapsLeftLabel;
            }
        } else if (timeLeft !== null) {
            // Pure time race
            bbTime.textContent = formatBroadcastTime(timeLeft);
            if (bbTimeLabel) bbTimeLabel.textContent = "Remaining";
        }
    }

    const bbSessionType = document.getElementById("bb-session-type");
    if (bbSessionType && timing?.sessionTypeName) {
        const raw = String(timing.sessionTypeName).trim();
        const names = { 'race': 'Race', 'practice': 'Practice', 'qualify': 'Qualifying',
                        'qualifying': 'Qualifying', 'lone qualify': 'Lone qualify',
                        'open practice': 'Practice', 'warmup': 'Warmup' };
        bbSessionType.textContent = names[raw.toLowerCase()] || raw;
    }

    const bbTrack = document.getElementById("bb-track-temp");
    const bbAir   = document.getElementById("bb-air-temp");
    if (bbTrack) bbTrack.textContent = (timing?.trackTempC > 0) ? `${Math.round(timing.trackTempC)}°` : "--°";
    if (bbAir)   bbAir.textContent   = (timing?.airTempC   > 0) ? `${Math.round(timing.airTempC)}°`   : "--°";

    const flagBadge    = document.getElementById("bb-flag-badge");
    const repairBadge  = document.getElementById("bb-repair-badge");
    const repairCountEl = document.getElementById("bb-repair-countdown");
    const flagBits = parseInt(timing?.sessionFlagsBits || 0);

    if (flagBadge) {
        flagBadge.style.display = "none";
        flagBadge.className = "bb-flag-badge";
        flagBadge.textContent = "";
    }
    if (flagBits && flagBadge) {
        let flagText = null, flagClass = null;
        if      (flagBits & IRFLAG_RED)         { flagText = "Red flag";          flagClass = "bb-flag-red"; }
        else if (flagBits & IRFLAG_CAUTION_WAV) { flagText = "FCY";               flagClass = "bb-flag-yellow"; }
        else if (flagBits & IRFLAG_CAUTION)     { flagText = "Full course yellow"; flagClass = "bb-flag-yellow"; }
        else if (flagBits & IRFLAG_WHITE)        { flagText = "Last lap";          flagClass = "bb-flag-white"; }
        else if (flagBits & IRFLAG_CHECKERED)    { flagText = "Finish";            flagClass = "bb-flag-checkered"; }
        else if (flagBits & IRFLAG_BLACK)        { flagText = "Black flag";         flagClass = "bb-flag-black"; }
        if (flagText) {
            flagBadge.textContent = flagText;
            flagBadge.classList.add(flagClass);
            flagBadge.style.display = "inline-flex";
        }
    }
    const pitRepairLeft    = parseFloat(timing?.pitRepairLeft    || 0);
    const pitOptRepairLeft = parseFloat(timing?.pitOptRepairLeft || 0);
    if (repairBadge) {
        if (!timingIsFresh) {
            repairBadge.style.display = "none";
            clearRepairCountdown();
        } else if (pitRepairLeft > 0) {
            repairBadge.style.display = "inline-flex";
            repairBadge.classList.remove("bb-repair-optional");
            startRepairCountdown(pitRepairLeft, repairCountEl, timingTimestampMs);
        } else if (pitOptRepairLeft > 0) {
            repairBadge.style.display = "inline-flex";
            repairBadge.classList.add("bb-repair-optional");
            startRepairCountdown(pitOptRepairLeft, repairCountEl, timingTimestampMs);
        } else {
            repairBadge.style.display = "none";
            clearRepairCountdown();
        }
    }
}

function startRepairCountdown(secondsLeft, el, sourceTimestampMs = null) {
    const baseTimestampMs = Number.isFinite(sourceTimestampMs) && sourceTimestampMs > 0
        ? sourceTimestampMs
        : Date.now();
    const newEnd = baseTimestampMs + secondsLeft * 1000;
    if (!Number.isFinite(newEnd) || newEnd <= Date.now()) {
        clearRepairCountdown();
        if (el) {
            el.textContent = formatRepairTime(0);
        }
        return;
    }

    if (Math.abs(newEnd - _repairEndTime) < 1500 && _repairTimerInterval) return;
    clearRepairCountdown();
    _repairEndTime = newEnd;
    if (!el) return;
    el.textContent = formatRepairTime(secondsLeft);
    _repairTimerInterval = setInterval(() => {
        const rem = Math.max(0, (_repairEndTime - Date.now()) / 1000);
        el.textContent = formatRepairTime(rem);
        if (rem <= 0) clearRepairCountdown();
    }, 250);
}

function clearRepairCountdown() {
    if (_repairTimerInterval) clearInterval(_repairTimerInterval);
    _repairTimerInterval = null;
    _repairEndTime = 0;
}

function formatBroadcastTime(rawValue) {
    const s = parseDurationSeconds(rawValue);
    if (s === null) return "--:--";
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = Math.floor(s % 60);
    if (h > 0) return `${h}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
    return `${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}

function formatRepairTime(seconds) {
    const s = Math.ceil(Math.max(0, seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ================================================================
// GAP SPARKLINE
// ================================================================
function buildGapSparkline(driverKey, isLeader) {
    if (isLeader) return `<span class="trend-neutral">P1</span>`;
    const hist = gapHistory.get(driverKey);
    if (!hist || hist.length < 3) {
        const trend = getGapTrend(driverKey);
        if (trend.dir === "up")   return `<span class="trend-up" title="Gap closing">&#8593;</span>`;
        if (trend.dir === "down") return `<span class="trend-down" title="Gap growing">&#8595;</span>`;
        return `<span class="trend-neutral">&mdash;</span>`;
    }
    const pts = hist.slice(-8);
    const values = pts.map(p => p.gap);
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const range = Math.max(0.5, maxV - minV);
    const W = 52, H = 16;
    const pointStr = values.map((v, i) => {
        const x = ((values.length > 1 ? i / (values.length - 1) : 0) * (W - 4) + 2).toFixed(1);
        const y = (H - 2 - ((v - minV) / range) * (H - 4)).toFixed(1);
        return `${x},${y}`;
    }).join(" ");
    const delta = values[values.length - 1] - values[0];
    const color = Math.abs(delta) < 0.5 ? "var(--text-secondary)" : delta < 0 ? "var(--better)" : "var(--worse)";
    return `<span class="gap-sparkline-wrap" title="Gap ${delta >= 0 ? "+" : ""}${delta.toFixed(1)} s over ${pts.length} updates"><svg width="${W}" height="${H}"><polyline points="${pointStr}" fill="none" style="stroke:${color}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg></span>`;
}

// ================================================================
// PIT WINDOW MAP
// ================================================================
function renderPitWindowMap(rows, fuel, timing) {
    const card = document.getElementById("card-pit-window");
    const body = document.getElementById("ui-pit-window-body");
    if (!card || !body) return;
    if (!timing || !fuel || !isNodeFresh("timing", timing) || !isNodeFresh("fuel", fuel)) { card.style.display = "none"; return; }
    const fpl       = toPositiveNumber(fuel?.fuelPerLap) || 0;
    const maxLiters = usableTankLiters(fuel);
    if (!rows || rows.length === 0 || fpl <= 0 || maxLiters <= 0) { card.style.display = "none"; return; }

    const stintLen  = maxLiters / fpl;
    const horizon   = Math.max(20, Math.ceil(stintLen * 1.15));
    const playerRow = rows.find(r => r.me === true || r.me === 1);
    const playerCls = playerRow?.cl;
    const classRows = playerCls ? rows.filter(r => r.cl === playerCls) : rows.slice(0, 12);
    if (classRows.length === 0) { card.style.display = "none"; return; }

    card.style.display = "flex";
    const nextStop = resolveNextStop(fuel, timing);
    let html = `<div class="pit-window-axis"><span><span>Now</span><span>+${horizon} laps</span></span></div>`;
    classRows.forEach(s => {
        const stintLaps = parseInt(s.st) || 0;
        const isPlayer  = s.me === true || s.me === 1;
        // 0 laps with a tire stint is a car that has just stopped; without one nothing is known about its stop.
        const unknown   = !isPlayer && stintLaps <= 0 && !(Number(s.ts) > 0);
        // Our car: the same stop as "Next pit lap". The others: the same rule with an estimated fuel level.
        const stop      = isPlayer ? nextStop : resolveOtherStop(s, playerRow, fuel, timing);
        const lapsUntil = stop.lapsToPit;
        const pct       = Math.min(97, (lapsUntil / horizon) * 100);
        const inPit     = isInPit(s);
        const urgency   = lapsUntil < 3 ? "pit-urgent" : lapsUntil < 8 ? "pit-soon" : "pit-normal";
        const name      = String(s.n || `#${s.c}`);
        const flip      = pct > 80 ? " flip" : ""; // no room for the number on the right
        html += `<div class="pit-window-row${isPlayer ? " pit-window-player" : ""}">`+
            `<div class="pit-window-name" title="${escapeHtml(s.n || s.c)}">${escapeHtml(name)}</div>`+
            `<div class="pit-window-track">${inPit
                ? `<div class="pit-window-pit-label"><span class="mark mark-pit"></span>In pit</div>`
                : unknown ? `<div class="pit-window-pit-label">Not available</div>`
                : lapsUntil === null ? `<div class="pit-window-pit-label">${formatPitLap(stop)}</div>`
                : `<div class="pit-window-marker ${urgency}${flip}" style="left:${pct.toFixed(1)}%">+${lapsUntil}</div>`
            }</div></div>`;
    });
    body.innerHTML = html;
}

// ================================================================
// STOPS REMAINING
// ================================================================
function renderStopsRemaining(fuel, timing) {
    const card = document.getElementById("card-stops-remaining");
    const body = document.getElementById("ui-stops-remaining-body");
    if (!card || !body) return;
    const fpl       = toPositiveNumber(fuel?.fuelPerLap) || 0;
    const maxLiters = usableTankLiters(fuel);
    const curLiters = toFiniteNumber(fuel?.currentLiters);
    const nextStop  = resolveNextStop(fuel, timing);
    if (fpl <= 0 || maxLiters <= 0 || curLiters === null || !timing || !fuel
        || !isNodeFresh("timing", timing) || !isNodeFresh("fuel", fuel) || nextStop.lapsLeft === null) { card.style.display = "none"; return; }
    card.style.display = "flex";
    const stintLen    = maxLiters / fpl;
    const fuelLapsNow = nextStop.fuelLaps;
    const figure = (label, value) => `<div><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div></div>`;
    body.innerHTML = `<div class="figures figures-glance">${
        figure(nextStop.stops === 1 ? "Stop remaining" : "Stops remaining", nextStop.stops ?? "--")}${
        figure("Next pit lap", formatPitLap(nextStop))}${
        figure("Fuel laps left", fuelLapsNow.toFixed(1))}${
        figure("Laps per stint", stintLen.toFixed(1))}</div>`;
}

// ================================================================
// STINT PACE HEATMAP
// ================================================================
function updateStintHistory(playerStint) {
    if (!playerStint) return;
    const startLap = Number(playerStint.stintStartLap ?? -1);
    if (prevStintStartLap < 0) { prevStintStartLap = startLap; prevStintData = playerStint; return; }
    if (startLap !== prevStintStartLap && startLap > prevStintStartLap) {
        const allLaps = Array.isArray(prevStintData?.lapTimes)
            ? prevStintData.lapTimes.filter(p => Number(p?.seconds) > 0)
            : [];
        if (allLaps.length >= 2) {
            const lapTimes = paceLapSeconds(allLaps);
            const avgSecs  = lapTimes.length > 0 ? lapTimes.reduce((a, b) => a + b, 0) / lapTimes.length : 0;
            const bestSecs = lapTimes.length > 0 ? Math.min(...lapTimes) : 0;
            stintHistory.push({ stintIdx: stintHistory.length + 1, driverName: prevStintData.driverName || UNKNOWN_DRIVER, lapCount: allLaps.length, avgSecs, bestSecs });
        }
        prevStintStartLap = startLap;
    }
    prevStintData = playerStint;
}

/** Finished stints: plugin-written history when present, otherwise what this page saw. */
function getStintRows() {
    if (dbStints.length > 0) {
        return dbStints
            .map((s, idx) => ({
                stintIdx: idx + 1,
                driverName: s.driverName || UNKNOWN_DRIVER,
                lapCount: Number(s.laps) || Number(s.timedLapCount) || 0,
                avgSecs: toPositiveNumber(s.averageLapSeconds) || 0,
                bestSecs: toPositiveNumber(s.bestLapSeconds) || 0,
                outAt: parseTimestampMs(s.timestamp)
            }));
    }
    return stintHistory;
}

function renderStintHeatmap() {
    const card = document.getElementById("card-stint-heatmap");
    const body = document.getElementById("ui-stint-heatmap-body");
    if (!card || !body) return;
    const stintRows = getStintRows();
    if (stintRows.length === 0) { card.style.display = "none"; return; }
    card.style.display = "flex";
    const allAvg = stintRows.map(s => s.avgSecs).filter(s => s > 0);
    const minAvg = allAvg.length > 0 ? Math.min(...allAvg) : 0;
    const maxAvg = Math.max(...allAvg, minAvg + 0.001);
    let html = `<table class="data-table stint-table"><thead><tr><th>Stint</th><th>Driver</th><th class="number">Laps</th><th class="number">Average lap</th><th class="number">Best lap</th><th>Pace</th></tr></thead><tbody>`;
    const lapCell = secs => secs > 0 ? formatLapTime(secs) : "--";
    stintRows.forEach(s => {
        if (!(s.avgSecs > 0)) {
            html += `<tr><td>S${s.stintIdx}</td><td class="cell-name">${escapeHtml(s.driverName)}</td><td class="number" data-label="Laps">${s.lapCount}</td><td class="number" data-label="Average lap">--</td><td class="number best-lap" data-label="Best lap">${lapCell(s.bestSecs)}</td><td class="cell-last-part"></td></tr>`;
            return;
        }
        const pct  = (s.avgSecs - minAvg) / (maxAvg - minAvg);
        const bars = Math.round((1 - pct) * 80 + 20);
        html += `<tr class="heatmap-row" style="--pace:${(pct * 100).toFixed(1)}%;"><td>S${s.stintIdx}</td><td class="cell-name">${escapeHtml(s.driverName)}</td><td class="number" data-label="Laps">${s.lapCount}</td><td class="number" data-label="Average lap">${formatLapTime(s.avgSecs)}</td><td class="number best-lap" data-label="Best lap">${lapCell(s.bestSecs)}</td><td class="cell-last-part" data-label="Pace"><div class="heatmap-pace-bar" style="width:${bars}%;"></div></td></tr>`;
    });
    body.innerHTML = html + `</tbody></table>`;
}

// ================================================================
// DRIVER ROTATION LOG
// ================================================================
function updateDriverRotationLog(playerStint) {
    if (!playerStint) return;
    if (typeof playerStint.driverName !== "string") return;
    const currentDriver = playerStint.driverName || UNKNOWN_DRIVER;
    if (!lastKnownStintDriver) {
        lastKnownStintDriver = currentDriver;
    } else if (currentDriver !== lastKnownStintDriver) {
        driverRotationLog.push({
            no: driverRotationLog.length + 1,
            driver: lastKnownStintDriver,
            lapCount: lastStintLapCountForLog,
            avgSecs:  lastStintAvgSecsForLog,
            bestSecs: lastStintBestSecsForLog,
            outAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        });
        lastKnownStintDriver = currentDriver;
    }
    const lapTimes = paceLapSeconds(playerStint.lapTimes);
    lastStintLapCountForLog = Array.isArray(playerStint.lapTimes)
        ? playerStint.lapTimes.filter(p => Number(p?.seconds) > 0).length
        : 0;
    lastStintAvgSecsForLog  = lapTimes.length > 0 ? lapTimes.reduce((a, b) => a + b, 0) / lapTimes.length : 0;
    lastStintBestSecsForLog = lapTimes.length > 0 ? Math.min(...lapTimes) : 0;
}

function renderDriverRotationLog() {
    const card = document.getElementById("card-rotation-log");
    const body = document.getElementById("ui-rotation-log-body");
    if (!card || !body) return;
    const entries = dbStints.length > 0
        ? getStintRows().map(s => ({
            no: s.stintIdx,
            driver: s.driverName,
            lapCount: s.lapCount,
            avgSecs: s.avgSecs,
            bestSecs: s.bestSecs,
            outAt: s.outAt ? new Date(s.outAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--"
        }))
        : driverRotationLog;
    if (entries.length === 0) { card.style.display = "none"; return; }
    card.style.display = "flex";
    let html = `<table class="data-table stint-table"><thead><tr><th>Stint</th><th>Driver</th><th class="number">Laps</th><th class="number">Average lap</th><th class="number">Best lap</th><th>Out</th></tr></thead><tbody>`;
    [...entries].reverse().forEach(e => {
        html += `<tr><td>S${e.no}</td><td class="cell-name">${escapeHtml(e.driver)}</td><td class="number" data-label="Laps">${e.lapCount}</td><td class="number" data-label="Average lap">${e.avgSecs > 0 ? formatLapTime(e.avgSecs) : "--"}</td><td class="number best-lap" data-label="Best lap">${e.bestSecs > 0 ? formatLapTime(e.bestSecs) : "--"}</td><td class="cell-last-part" data-label="Out">${escapeHtml(e.outAt)}</td></tr>`;
    });
    body.innerHTML = html + `</tbody></table>`;
}

// Startup
document.addEventListener("DOMContentLoaded", init);

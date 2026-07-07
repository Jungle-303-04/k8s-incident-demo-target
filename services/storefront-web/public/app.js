const state = {
  config: null,
  busy: false,
  presenterMode: new URLSearchParams(window.location.search).get("demo") === "true",
  toastTimer: null,
  collections: [
    {
      id: "desk",
      title: "NORD Adaptive Desk",
      category: "Adaptive work",
      price: 89000,
      badge: "Best seller",
      scenario: "normal",
      image: "future-office",
      description: "A height-ready desk system for homes that switch from focus to evening mode.",
      actionLabel: "Add to bag",
    },
    {
      id: "shelf",
      title: "BIRCH Modular Shelf",
      category: "Smart storage",
      price: 29900,
      badge: "Pickup ready",
      scenario: "normal",
      image: "future-living",
      description: "A flexible storage wall for devices, books, and visual calm.",
      actionLabel: "Add",
    },
    {
      id: "chair",
      title: "ERGO Mesh Chair",
      category: "Adaptive work",
      price: 129000,
      badge: "Popular",
      scenario: "checkout",
      image: "future-office",
      description: "A breathable swivel chair for long work sessions and quick room resets.",
      actionLabel: "Buy now",
    },
    {
      id: "sofa-cover",
      title: "Calm Weave Cover",
      category: "Living room",
      price: 54900,
      badge: "New colors",
      scenario: "slow",
      image: "future-living",
      description: "Soft woven texture that updates the room without changing the sofa.",
      actionLabel: "View details",
    },
    {
      id: "lamp",
      title: "LUMA Adaptive Lamp",
      category: "Ambient light",
      price: 34900,
      badge: "New",
      scenario: "error",
      image: "future-products",
      description: "A desk light tuned for late work, reading, and low-energy evenings.",
      actionLabel: "View details",
    },
    {
      id: "storage-box",
      title: "STACK Storage Cube 6P",
      category: "Smart storage",
      price: 42900,
      badge: "Stock check",
      scenario: "timeout",
      image: "future-pantry",
      description: "Stackable cubes for pantry restock, cables, and seasonal supplies.",
      actionLabel: "Add to bag",
    },
    {
      id: "rug",
      title: "SOFT Sensor Rug",
      category: "Textiles",
      price: 39900,
      badge: "Recommended",
      scenario: "normal",
      image: "future-products",
      description: "A runner rug that visually anchors a flexible work corner.",
      actionLabel: "Add to bag",
    },
    {
      id: "room-kit",
      title: "Orbit Room Kit",
      category: "Room kits",
      price: 219000,
      badge: "Curated",
      scenario: "memory",
      image: "future-hero",
      description: "A compact room kit combining desk, storage, light, and textile layers.",
      actionLabel: "Request quote",
    },
  ],
  demoActions: [
    {
      id: "catalog-latency",
      label: "Product detail latency",
      description: "Calm Weave Cover detail lookup becomes slow",
      scenario: "slow",
    },
    {
      id: "catalog-500",
      label: "Product detail 500",
      description: "LUMA Adaptive Lamp detail API returns HTTP 500",
      scenario: "error",
    },
    {
      id: "inventory-timeout",
      label: "Inventory timeout",
      description: "STACK Storage Cube add-to-bag flow times out on inventory",
      scenario: "timeout",
    },
    {
      id: "memory-pressure",
      label: "Bulk quote memory pressure",
      description: "Orbit Room Kit quote processing increases memory usage",
      scenario: "memory",
    },
  ],
  selectedScenarioId: "traffic-ramp",
  scenarios: [
    {
      id: "traffic-ramp",
      label: "Traffic incident ramp",
      eyebrow: "Main story",
      description: "Normal traffic gradually shifts into latency and intermittent 500s.",
      operatorView: "Watch p95 latency, 5xx, request logs, and failure injection counters.",
      phases: [
        {
          name: "1-baseline",
          label: "Baseline traffic",
          requestType: "traffic",
          requests: 5,
          delayMs: 450,
          slowPercent: 0,
          errorPercent: 0,
        },
        {
          name: "2-latency-creep",
          label: "Latency creep",
          requestType: "traffic",
          requests: 7,
          delayMs: 360,
          slowPercent: 20,
          errorPercent: 0,
        },
        {
          name: "3-intermittent-errors",
          label: "Intermittent 500s",
          requestType: "traffic",
          requests: 9,
          delayMs: 280,
          slowPercent: 25,
          errorPercent: 10,
        },
        {
          name: "4-degraded-service",
          label: "Degraded service",
          requestType: "traffic",
          requests: 11,
          delayMs: 220,
          slowPercent: 30,
          errorPercent: 25,
        },
        {
          name: "5-incident-window",
          label: "Incident window",
          requestType: "traffic",
          requests: 13,
          delayMs: 160,
          slowPercent: 35,
          errorPercent: 40,
        },
      ],
    },
    {
      id: "dependency-brownout",
      label: "Dependency brownout",
      eyebrow: "Checkout path",
      description: "Inventory and payment checks move from normal to slow, timeout, and upstream error.",
      operatorView: "Watch dependency logs, 503/504 responses, and checkout request latency.",
      phases: [
        {
          name: "1-checkout-baseline",
          label: "Checkout baseline",
          requestType: "dependency",
          dependencyMode: "normal",
          requests: 4,
          delayMs: 360,
        },
        {
          name: "2-dependency-slow",
          label: "Dependency slow",
          requestType: "dependency",
          dependencyMode: "slow",
          requests: 3,
          delayMs: 280,
        },
        {
          name: "3-dependency-timeout",
          label: "Dependency timeout",
          requestType: "dependency",
          dependencyMode: "timeout",
          requests: 3,
          delayMs: 220,
        },
        {
          name: "4-upstream-error",
          label: "Upstream error",
          requestType: "dependency",
          dependencyMode: "error",
          requests: 3,
          delayMs: 220,
        },
      ],
    },
    {
      id: "checkout-timeout-spike",
      label: "Checkout timeout spike",
      eyebrow: "Payment edge",
      description: "Checkout starts normally, then dependency timeouts dominate the path.",
      operatorView: "Watch 504s on checkout, dependency_timeout logs, and rising request duration.",
      phases: [
        {
          name: "1-checkout-warmup",
          label: "Checkout warmup",
          requestType: "dependency",
          dependencyMode: "normal",
          requests: 3,
          delayMs: 320,
        },
        {
          name: "2-payment-lag",
          label: "Payment lag",
          requestType: "dependency",
          dependencyMode: "slow",
          requests: 1,
          delayMs: 260,
        },
        {
          name: "3-timeout-spike",
          label: "Timeout spike",
          requestType: "dependency",
          dependencyMode: "timeout",
          requests: 2,
          delayMs: 220,
        },
      ],
    },
    {
      id: "catalog-latency",
      label: "Catalog latency wave",
      eyebrow: "Browse path",
      description: "Product browsing stays available but detail lookups become visibly slow.",
      operatorView: "Watch slow endpoint logs and latency histogram buckets without many hard failures.",
      phases: [
        {
          name: "1-browse-baseline",
          label: "Browse baseline",
          requestType: "read",
          requests: 4,
          delayMs: 240,
        },
        {
          name: "2-detail-slowdown",
          label: "Detail slowdown",
          requestType: "slow",
          requests: 2,
          delayMs: 220,
        },
        {
          name: "3-browse-retry",
          label: "Browse retry",
          requestType: "read",
          requests: 3,
          delayMs: 220,
        },
      ],
    },
    {
      id: "catalog-5xx-spike",
      label: "Catalog 5xx spike",
      eyebrow: "Error budget",
      description: "A product detail path starts returning concentrated HTTP 500 responses.",
      operatorView: "Watch 5xx counters, intentional_error_endpoint logs, and error budget burn.",
      phases: [
        {
          name: "1-catalog-baseline",
          label: "Catalog baseline",
          requestType: "read",
          requests: 3,
          delayMs: 220,
        },
        {
          name: "2-error-spike",
          label: "Error spike",
          requestType: "error",
          requests: 4,
          delayMs: 180,
        },
        {
          name: "3-post-spike-read",
          label: "Post-spike read",
          requestType: "read",
          requests: 2,
          delayMs: 220,
        },
      ],
    },
    {
      id: "write-path-degradation",
      label: "Write path degradation",
      eyebrow: "Order creation",
      description: "Order writes succeed first, then mixed slow and failed traffic appears.",
      operatorView: "Watch order_created logs alongside slow and 500 request samples.",
      phases: [
        {
          name: "1-write-baseline",
          label: "Write baseline",
          requestType: "write",
          requests: 4,
          delayMs: 220,
        },
        {
          name: "2-mixed-degradation",
          label: "Mixed degradation",
          requestType: "traffic",
          requests: 8,
          delayMs: 190,
          slowPercent: 35,
          errorPercent: 20,
        },
        {
          name: "3-write-recheck",
          label: "Write recheck",
          requestType: "write",
          requests: 2,
          delayMs: 240,
        },
      ],
    },
    {
      id: "resource-pressure",
      label: "Resource pressure burst",
      eyebrow: "Capacity signal",
      description: "A normal read path is followed by bounded memory pressure bursts.",
      operatorView: "Watch memory-pressure logs and request duration without forcing an uncontrolled crash.",
      phases: [
        {
          name: "1-resource-baseline",
          label: "Resource baseline",
          requestType: "read",
          requests: 4,
          delayMs: 300,
        },
        {
          name: "2-memory-64",
          label: "Memory pressure 64MiB",
          requestType: "memory",
          megabytes: 64,
          holdSeconds: 1.5,
          requests: 2,
          delayMs: 320,
        },
        {
          name: "3-memory-96",
          label: "Memory pressure 96MiB",
          requestType: "memory",
          megabytes: 96,
          holdSeconds: 2,
          requests: 2,
          delayMs: 320,
        },
      ],
    },
    {
      id: "recovery-verification",
      label: "Recovery verification",
      eyebrow: "After fix",
      description: "Run clean reads, writes, and checkout probes after mitigation.",
      operatorView: "Watch normal 2xx traffic return after the incident story or a cluster rollback.",
      phases: [
        {
          name: "1-read-check",
          label: "Read check",
          requestType: "read",
          requests: 4,
          delayMs: 220,
        },
        {
          name: "2-write-check",
          label: "Write check",
          requestType: "write",
          requests: 3,
          delayMs: 220,
        },
        {
          name: "3-checkout-check",
          label: "Checkout check",
          requestType: "dependency",
          dependencyMode: "normal",
          requests: 3,
          delayMs: 260,
        },
      ],
    },
  ],
  ramp: {
    running: false,
    stopRequested: false,
    completedRequests: 0,
    totalRequests: 0,
    recent: [],
  },
};

const els = {
  storefrontShell: document.querySelector("#storefront-shell"),
  demoConsole: document.querySelector("#demo-console"),
  appVersion: document.querySelector("#app-version"),
  apiStatus: document.querySelector("#api-status"),
  apiDetail: document.querySelector("#api-detail"),
  lastResult: document.querySelector("#last-result"),
  lastResultDetail: document.querySelector("#last-result-detail"),
  orderCount: document.querySelector("#order-count"),
  orders: document.querySelector("#orders"),
  collectionGrid: document.querySelector("#collections"),
  demoControls: document.querySelector("#demo-controls"),
  demoActions: document.querySelector("#demo-actions"),
  scenarioPicker: document.querySelector("#scenario-picker"),
  scenarioSteps: document.querySelector("#scenario-steps"),
  searchButton: document.querySelector("#refresh-orders"),
  createOrder: document.querySelector("#create-order"),
  startRamp: document.querySelector("#start-ramp"),
  stopRamp: document.querySelector("#stop-ramp"),
  rampStatus: document.querySelector("#ramp-status"),
  rampDetail: document.querySelector("#ramp-detail"),
  rampProgress: document.querySelector("#ramp-progress"),
  rampLog: document.querySelector("#ramp-log"),
  toast: document.querySelector("#bag-toast"),
};

function applyRouteMode() {
  if (!state.presenterMode) {
    els.demoConsole.hidden = true;
    els.storefrontShell.hidden = false;
    document.body.classList.remove("presenter-route");
    return;
  }

  document.title = "GreenCart Scenario Console";
  els.storefrontShell.hidden = true;
  els.demoConsole.hidden = false;
  document.body.classList.add("presenter-route");
}

function setBusy(isBusy) {
  state.busy = isBusy;
  document.querySelectorAll("button").forEach((button) => {
    button.disabled = isBusy;
  });
  updateRampControls();
}

function showToast(message, kind = "ok") {
  window.clearTimeout(state.toastTimer);
  els.toast.className = `bag-toast ${kind}`;
  els.toast.textContent = message;
  els.toast.hidden = false;
  state.toastTimer = window.setTimeout(() => {
    els.toast.hidden = true;
  }, 3600);
}

function recordPresenterSignal(kind, title, detail) {
  if (!state.presenterMode) {
    return;
  }

  els.lastResult.className = kind;
  els.lastResult.textContent = title;
  els.lastResultDetail.textContent = detail;
}

function updateRampControls() {
  if (!els.startRamp || !els.stopRamp || !els.rampProgress) {
    return;
  }

  els.startRamp.disabled = state.busy || state.ramp.running;
  els.stopRamp.disabled = !state.ramp.running;
  const progress = state.ramp.totalRequests
    ? Math.round((state.ramp.completedRequests / state.ramp.totalRequests) * 100)
    : 0;
  els.rampProgress.style.width = `${Math.min(progress, 100)}%`;
}

function setRampStatus(title, detail) {
  if (!state.presenterMode) {
    return;
  }

  els.rampStatus.textContent = title;
  els.rampDetail.textContent = detail;
  updateRampControls();
}

function selectedScenario() {
  return state.scenarios.find((scenario) => scenario.id === state.selectedScenarioId) || state.scenarios[0];
}

function selectScenario(id) {
  if (state.ramp.running) {
    showToast("Stop the running scenario before switching.");
    return;
  }

  state.selectedScenarioId = id;
  state.ramp.completedRequests = 0;
  state.ramp.totalRequests = 0;
  state.ramp.recent = [];
  renderScenarioPicker();
  renderScenarioSteps();
  renderRampLog();
  const scenario = selectedScenario();
  setRampStatus(scenario.label, scenario.description);
}

async function readJson(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { raw: text };
  }
}

async function request(path, options = {}) {
  const started = performance.now();
  const response = await fetch(path, {
    headers: { "content-type": "application/json" },
    ...options,
  });
  const payload = await readJson(response);
  const durationMs = Math.round(performance.now() - started);

  return { response, payload, durationMs };
}

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function renderOrders(payload) {
  if (!state.presenterMode) {
    return;
  }

  const orders = payload.orders || [];
  els.orderCount.textContent = `${orders.length}`;
  if (orders.length === 0) {
    els.orders.replaceChildren(emptyState("No captured orders yet."));
    return;
  }

  els.orders.replaceChildren(
    ...orders.map((order) => {
      const row = document.createElement("div");
      row.className = "order-row";
      row.innerHTML = `
        <span class="muted">#${order.id}</span>
        <strong>${escapeHtml(order.item)}</strong>
        <span>${order.quantity} item${order.quantity === 1 ? "" : "s"}</span>
        <span>${escapeHtml(order.status)}</span>
      `;
      return row;
    })
  );
}

function renderCollections() {
  els.collectionGrid.replaceChildren(
    ...state.collections.map((item, index) => {
      const card = document.createElement("article");
      card.className = `collection-card ${item.image} ${index % 5 === 0 ? "feature" : ""}`;
      card.innerHTML = `
        <button class="image-button" type="button" data-product-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.actionLabel)} ${escapeHtml(item.title)}">
          <span class="collection-image" aria-hidden="true"></span>
        </button>
        <div class="collection-meta">
          <div>
            <p>${escapeHtml(item.category)}</p>
            <h2>${escapeHtml(item.title)}</h2>
          </div>
          <span>${escapeHtml(item.badge)}</span>
        </div>
        <p class="collection-copy">${escapeHtml(item.description)}</p>
        <div class="collection-footer">
          <strong>${formatPrice(item.price)}</strong>
          <button type="button" data-product-id="${escapeHtml(item.id)}">${escapeHtml(item.actionLabel)}</button>
        </div>
      `;
      return card;
    })
  );
}

function renderDemoControls() {
  if (!state.presenterMode) {
    return;
  }

  els.demoControls.hidden = false;
  renderScenarioPicker();
  renderScenarioSteps();
  els.demoActions.replaceChildren(
    ...state.demoActions.map((action) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.demoAction = action.id;
      button.innerHTML = `
        <strong>${escapeHtml(action.label)}</strong>
        <span>${escapeHtml(action.description)}</span>
      `;
      return button;
    })
  );
  renderRampLog();
  const scenario = selectedScenario();
  setRampStatus(scenario.label, scenario.description);
  updateRampControls();
}

function renderScenarioPicker() {
  if (!state.presenterMode) {
    return;
  }

  els.scenarioPicker.replaceChildren(
    ...state.scenarios.map((scenario) => {
      const button = document.createElement("button");
      const isSelected = scenario.id === state.selectedScenarioId;
      button.type = "button";
      button.className = `scenario-option ${isSelected ? "selected" : ""}`;
      button.dataset.scenarioId = scenario.id;
      button.setAttribute("aria-pressed", isSelected ? "true" : "false");
      button.innerHTML = `
        <span>${escapeHtml(scenario.eyebrow)}</span>
        <strong>${escapeHtml(scenario.label)}</strong>
        <small>${escapeHtml(scenario.description)}</small>
      `;
      return button;
    })
  );
}

function renderScenarioSteps() {
  if (!state.presenterMode) {
    return;
  }

  const scenario = selectedScenario();
  els.scenarioSteps.replaceChildren(
    ...scenario.phases.map((phase, index) => {
      const item = document.createElement("span");
      item.textContent = `${index + 1}. ${phase.label}`;
      return item;
    })
  );
}

function renderRampLog() {
  if (!state.presenterMode) {
    return;
  }

  if (state.ramp.recent.length === 0) {
    els.rampLog.replaceChildren(emptyState("No ramp requests yet."));
    return;
  }

  els.rampLog.replaceChildren(
    ...state.ramp.recent.map((entry) => {
      const row = document.createElement("div");
      row.className = `ramp-row ${entry.ok ? "ok" : "bad"}`;
      row.innerHTML = `
        <span>${escapeHtml(entry.phase)}</span>
        <strong>${escapeHtml(entry.kind)}</strong>
        <span>${escapeHtml(entry.status)}</span>
        <span>${escapeHtml(entry.durationMs)}ms</span>
      `;
      return row;
    })
  );
}

function rememberRampResult(entry) {
  state.ramp.recent = [entry, ...state.ramp.recent].slice(0, 8);
  renderRampLog();
}

function emptyState(message) {
  const el = document.createElement("p");
  el.className = "empty-state";
  el.textContent = message;
  return el;
}

function formatPrice(value) {
  return `KRW ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadConfig() {
  if (!state.presenterMode) {
    return;
  }
  const result = await request("/config");
  state.config = result.payload;
  els.appVersion.textContent = state.config.appVersion || "unknown";
}

async function refreshOrders(options = {}) {
  if (!state.presenterMode) {
    return;
  }

  const { updateResult = true } = options;
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders");
    if (response.ok) {
      els.apiStatus.className = "ok";
      els.apiStatus.textContent = "Connected";
      els.apiDetail.textContent = `orders-api ${payload.appVersion || "unknown"} / DEMO_MODE=${payload.demoMode || "unknown"}`;
      renderOrders(payload);
      if (updateResult) {
        recordPresenterSignal("ok", "Collection feed loaded", `Fetched ${payload.count ?? 0} orders in ${durationMs}ms.`);
      }
    } else {
      els.apiStatus.className = "bad";
      els.apiStatus.textContent = "Error";
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || payload.message || "orders-api response error");
    }
  } catch (error) {
    els.apiStatus.className = "bad";
    els.apiStatus.textContent = "Connection failed";
    recordPresenterSignal("bad", "Request failed", error instanceof Error ? error.message : String(error));
  }
}

async function createOrder() {
  const item = state.collections.find((collection) => collection.scenario === "normal") || state.collections[0];
  await createProductOrder(item);
}

async function createProductOrder(item) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders", {
      method: "POST",
      body: JSON.stringify({ item: item.title, quantity: 1 }),
    });

    if (!response.ok) {
      showToast("We couldn't add that item. Please try again.", "bad");
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || payload.message || "Order creation failed");
      return;
    }

    showToast(`${item.title} added to your bag.`);
    recordPresenterSignal("ok", `${item.title} added to bag`, `Order #${payload.order.id} accepted (${durationMs}ms).`);
    await refreshOrders({ updateResult: false });
  } catch (error) {
    showToast("Add to bag is unavailable right now.", "bad");
    recordPresenterSignal("bad", "Add to bag failed", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callSlowEndpoint(item = null) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/slow");
    if (response.ok) {
      showToast(`${item?.title || "Collection"} details are ready.`);
      recordPresenterSignal("warn", `${item?.title || "Collection"} details loaded`, `Product detail API was slow (${durationMs}ms).`);
    } else {
      showToast("Collection details are unavailable right now.", "bad");
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || "Product detail lookup failed");
    }
  } catch (error) {
    showToast("Collection details are unavailable right now.", "bad");
    recordPresenterSignal("bad", "Product detail lookup failed", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callCheckoutEndpoint(item = null, mode = null) {
  setBusy(true);
  try {
    const suffix = mode ? `?mode=${encodeURIComponent(mode)}` : "";
    const { response, payload, durationMs } = await request(`/api-proxy/orders/checkout${suffix}`);
    if (response.ok) {
      showToast(`${item?.title || "Selection"} is ready for checkout.`);
      recordPresenterSignal("ok", `${item?.title || "Selection"} ready for checkout`, `Payment and inventory checks completed (${durationMs}ms).`);
    } else {
      showToast("Stock check is taking too long. Try again soon.", "bad");
      recordPresenterSignal("bad", `${item?.title || "Selection"} processing failed`, `${payload.detail || "External dependency response error"} (${durationMs}ms)`);
    }
  } catch (error) {
    showToast("Checkout is unavailable right now.", "bad");
    recordPresenterSignal("bad", "Order processing failed", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callErrorEndpoint(item = null) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/error");
    if (response.ok) {
      showToast(`${item?.title || "Collection"} details are ready.`);
      recordPresenterSignal("ok", "Product details loaded", `catalog API returned HTTP ${response.status} (${durationMs}ms)`);
    } else {
      showToast("We couldn't load that collection just now.", "bad");
      recordPresenterSignal("bad", `${item?.title || "Collection"} detail lookup failed`, `${payload.detail || `catalog API returned HTTP ${response.status}`} (${durationMs}ms)`);
    }
  } catch (error) {
    showToast("We couldn't load that collection just now.", "bad");
    recordPresenterSignal("bad", "Product detail lookup failed", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callMemoryPressureEndpoint(item = null) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/memory-pressure?mb=96&hold_seconds=3");
    if (response.ok) {
      showToast("Bulk room-kit quote is ready.");
      recordPresenterSignal("warn", `${item?.title || "Bulk room-kit quote"} processed`, `Bulk quote used ${payload.allocatedMb}MiB for ${payload.heldSeconds} seconds (${durationMs}ms).`);
    } else {
      showToast("Bulk quote is unavailable right now.", "bad");
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || "Bulk quote processing failed");
    }
  } catch (error) {
    showToast("Bulk quote is unavailable right now.", "bad");
    recordPresenterSignal("bad", "Bulk quote processing failed", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

function getRampRequest(phase, index) {
  if (phase.requestType === "dependency") {
    const mode = phase.dependencyMode || "normal";
    return {
      path: `/api-proxy/orders/checkout?mode=${encodeURIComponent(mode)}`,
      method: "GET",
      body: null,
      kind: mode === "normal" ? "checkout" : mode,
    };
  }

  if (phase.requestType === "memory") {
    const megabytes = phase.megabytes || 64;
    const holdSeconds = phase.holdSeconds || 1.5;
    return {
      path: `/api-proxy/orders/memory-pressure?mb=${encodeURIComponent(megabytes)}&hold_seconds=${encodeURIComponent(holdSeconds)}`,
      method: "GET",
      body: null,
      kind: `${megabytes}MiB`,
    };
  }

  if (phase.requestType === "read") {
    return { path: "/api-proxy/orders", method: "GET", body: null, kind: "read" };
  }

  if (phase.requestType === "write") {
    return {
      path: "/api-proxy/orders",
      method: "POST",
      body: { item: `${phase.label} ${index}`, quantity: 1 },
      kind: "write",
    };
  }

  if (phase.requestType === "slow") {
    return { path: "/api-proxy/orders/slow", method: "GET", body: null, kind: "slow" };
  }

  if (phase.requestType === "error") {
    return { path: "/api-proxy/orders/error", method: "GET", body: null, kind: "500" };
  }

  const roll = Math.random() * 100;
  const errorLimit = phase.errorPercent;
  const slowLimit = errorLimit + phase.slowPercent;

  if (roll < errorLimit) {
    return { path: "/api-proxy/orders/error", method: "GET", body: null, kind: "500" };
  }
  if (roll < slowLimit) {
    return { path: "/api-proxy/orders/slow", method: "GET", body: null, kind: "slow" };
  }
  if (index % 5 === 0) {
    return {
      path: "/api-proxy/orders",
      method: "POST",
      body: { item: `Ramp Order ${phase.name} ${index}`, quantity: 1 },
      kind: "write",
    };
  }
  return { path: "/api-proxy/orders", method: "GET", body: null, kind: "read" };
}

async function sendRampRequest(phase, index) {
  const spec = getRampRequest(phase, index);
  const options = { method: spec.method };
  if (spec.body) {
    options.body = JSON.stringify(spec.body);
  }

  try {
    const { response, payload, durationMs } = await request(spec.path, options);
    return {
      ok: response.ok,
      status: `${response.status}`,
      durationMs,
      kind: spec.kind,
      detail: payload.detail || payload.status || payload.message || "",
    };
  } catch (error) {
    return {
      ok: false,
      status: "network",
      durationMs: 0,
      kind: spec.kind,
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}

function summarizeRampPhase(results) {
  if (results.length === 0) {
    return { failures: 0, averageMs: 0, p95Ms: 0 };
  }

  const durations = results.map((result) => result.durationMs).sort((a, b) => a - b);
  const failures = results.filter((result) => !result.ok).length;
  const averageMs = Math.round(durations.reduce((total, value) => total + value, 0) / durations.length);
  const p95Index = Math.min(durations.length - 1, Math.max(0, Math.ceil(durations.length * 0.95) - 1));
  return { failures, averageMs, p95Ms: durations[p95Index] };
}

async function runIncidentRamp() {
  if (!state.presenterMode || state.ramp.running) {
    return;
  }

  const scenario = selectedScenario();
  state.ramp.running = true;
  state.ramp.stopRequested = false;
  state.ramp.completedRequests = 0;
  state.ramp.totalRequests = scenario.phases.reduce((total, phase) => total + phase.requests, 0);
  state.ramp.recent = [];
  renderRampLog();
  setRampStatus("Starting", scenario.operatorView);
  recordPresenterSignal("warn", `${scenario.label} started`, scenario.operatorView);
  showToast(`${scenario.label} started.`);

  for (const phase of scenario.phases) {
    if (state.ramp.stopRequested) {
      break;
    }

    const phaseResults = [];
    const phaseDetail = phase.requestType === "traffic"
      ? `${phase.requests} requests / slow ${phase.slowPercent}% / errors ${phase.errorPercent}%`
      : `${phase.requests} requests / ${phase.requestType}`;
    setRampStatus(phase.label, phaseDetail);
    recordPresenterSignal("warn", `${scenario.label}: ${phase.label}`, phaseDetail);

    for (let i = 1; i <= phase.requests; i += 1) {
      if (state.ramp.stopRequested) {
        break;
      }

      const result = await sendRampRequest(phase, i);
      phaseResults.push(result);
      state.ramp.completedRequests += 1;
      rememberRampResult({
        phase: phase.name,
        kind: result.kind,
        ok: result.ok,
        status: result.status,
        durationMs: result.durationMs,
      });
      setRampStatus(
        `${phase.label} ${i}/${phase.requests}`,
        `${result.kind} returned ${result.status} in ${result.durationMs}ms`
      );
      await sleep(phase.delayMs);
    }

    const summary = summarizeRampPhase(phaseResults);
    const warningPhase =
      phase.requestType === "slow" ||
      phase.requestType === "memory" ||
      phase.dependencyMode === "slow" ||
      (phase.slowPercent || 0) > 0;
    const kind = summary.failures > 0 ? "bad" : warningPhase ? "warn" : "ok";
    recordPresenterSignal(
      kind,
      `${phase.label} complete`,
      `${phaseResults.length} requests, ${summary.failures} failures, avg ${summary.averageMs}ms, p95 ${summary.p95Ms}ms.`
    );
    await refreshOrders({ updateResult: false });
  }

  state.ramp.running = false;
  updateRampControls();

  if (state.ramp.stopRequested) {
    state.ramp.stopRequested = false;
    setRampStatus("Stopped", `${state.ramp.completedRequests}/${state.ramp.totalRequests} requests sent.`);
    recordPresenterSignal("warn", `${scenario.label} stopped`, `${state.ramp.completedRequests} requests were sent before stop.`);
    return;
  }

  setRampStatus("Complete", `${state.ramp.completedRequests} requests sent. Check logs and metrics.`);
  recordPresenterSignal("bad", `${scenario.label} complete`, "Logs and metrics now contain the selected scenario signals.");
}

function stopIncidentRamp() {
  if (!state.ramp.running) {
    return;
  }

  state.ramp.stopRequested = true;
  setRampStatus("Stopping", "The current request will finish, then the ramp will stop.");
}

async function runScenario(item) {
  if (item.scenario === "normal") {
    await createProductOrder(item);
    return;
  }
  if (item.scenario === "checkout") {
    await callCheckoutEndpoint(item);
    return;
  }
  if (item.scenario === "slow") {
    await callSlowEndpoint(item);
    return;
  }
  if (item.scenario === "error") {
    await callErrorEndpoint(item);
    return;
  }
  if (item.scenario === "timeout") {
    await callCheckoutEndpoint(item, "timeout");
    return;
  }
  if (item.scenario === "memory") {
    await callMemoryPressureEndpoint(item);
  }
}

async function handleCollectionAction(event) {
  const button = event.target.closest("button[data-product-id]");
  if (!button) {
    return;
  }

  const item = state.collections.find((collection) => collection.id === button.dataset.productId);
  if (!item) {
    return;
  }
  await runScenario(item);
}

async function handleDemoAction(event) {
  const button = event.target.closest("button[data-demo-action]");
  if (!button) {
    return;
  }

  const action = state.demoActions.find((item) => item.id === button.dataset.demoAction);
  if (!action) {
    return;
  }

  if (state.ramp.running) {
    showToast("Incident ramp is already running.");
    return;
  }

  if (action.scenario === "slow") {
    await callSlowEndpoint({ title: "Calm Weave Cover" });
    return;
  }
  if (action.scenario === "error") {
    await callErrorEndpoint({ title: "LUMA Adaptive Lamp" });
    return;
  }
  if (action.scenario === "timeout") {
    await callCheckoutEndpoint({ title: "STACK Storage Cube 6P" }, "timeout");
    return;
  }
  if (action.scenario === "memory") {
    await callMemoryPressureEndpoint({ title: "Orbit Room Kit" });
  }
}

function handleScenarioSelection(event) {
  const button = event.target.closest("button[data-scenario-id]");
  if (!button) {
    return;
  }

  selectScenario(button.dataset.scenarioId);
}

els.searchButton.addEventListener("click", () => {
  showToast("Search is ready. Browse the curated room systems below.");
});
els.createOrder?.addEventListener("click", createOrder);
els.startRamp?.addEventListener("click", () => {
  void runIncidentRamp();
});
els.stopRamp?.addEventListener("click", stopIncidentRamp);
document.body.addEventListener("click", handleCollectionAction);
els.demoActions.addEventListener("click", handleDemoAction);
els.scenarioPicker.addEventListener("click", handleScenarioSelection);

applyRouteMode();
renderCollections();
renderDemoControls();
await loadConfig();
await refreshOrders({ updateResult: false });

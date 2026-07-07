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
};

const els = {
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
  searchButton: document.querySelector("#refresh-orders"),
  createOrder: document.querySelector("#create-order"),
  toast: document.querySelector("#bag-toast"),
};

function setBusy(isBusy) {
  state.busy = isBusy;
  document.querySelectorAll("button").forEach((button) => {
    button.disabled = isBusy;
  });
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

els.searchButton.addEventListener("click", () => {
  showToast("Search is ready. Browse the curated room systems below.");
});
els.createOrder?.addEventListener("click", createOrder);
document.body.addEventListener("click", handleCollectionAction);
els.demoActions.addEventListener("click", handleDemoAction);

renderCollections();
renderDemoControls();
await loadConfig();
await refreshOrders({ updateResult: false });

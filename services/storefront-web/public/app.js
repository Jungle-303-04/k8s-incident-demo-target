const state = {
  config: null,
  busy: false,
  products: [
    {
      id: "hoodie",
      title: "Jungle Green Hoodie",
      category: "개발자 굿즈",
      price: 39000,
      badge: "정상",
      scenario: "normal",
      visual: "hoodie",
      description: "평범한 주문 생성 요청을 만듭니다.",
      actionLabel: "구매하기",
    },
    {
      id: "stickers",
      title: "Kubernetes Sticker Pack",
      category: "문구",
      price: 4900,
      badge: "베스트",
      scenario: "normal",
      visual: "stickers",
      description: "빠른 정상 주문으로 baseline을 만듭니다.",
      actionLabel: "담기",
    },
    {
      id: "coffee",
      title: "Demo Coffee Beans",
      category: "식품",
      price: 12800,
      badge: "결제 확인",
      scenario: "checkout",
      visual: "coffee",
      description: "결제/재고 dependency 호출을 확인합니다.",
      actionLabel: "결제 확인",
    },
    {
      id: "slow-delivery",
      title: "느린 배송 체험권",
      category: "배송",
      price: 0,
      badge: "Latency",
      scenario: "slow",
      visual: "delivery",
      description: "일부러 느린 API 응답을 발생시킵니다.",
      actionLabel: "느린 배송 조회",
    },
    {
      id: "soldout-500",
      title: "품절 500 테스트 상품",
      category: "장애 테스트",
      price: 500,
      badge: "HTTP 500",
      scenario: "error",
      visual: "error",
      description: "의도적인 500 응답과 에러 로그를 만듭니다.",
      actionLabel: "품절 확인",
    },
    {
      id: "timeout-box",
      title: "결제 타임아웃 박스",
      category: "장애 테스트",
      price: 5040,
      badge: "Timeout",
      scenario: "timeout",
      visual: "timeout",
      description: "외부 결제 API timeout 상황을 재현합니다.",
      actionLabel: "결제 시도",
    },
    {
      id: "memory-blanket",
      title: "메모리 압박 담요",
      category: "리소스",
      price: 9600,
      badge: "Memory",
      scenario: "memory",
      visual: "memory",
      description: "요청 중 메모리 사용량 증가 신호를 만듭니다.",
      actionLabel: "압박 테스트",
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
  productCount: document.querySelector("#product-count"),
  productsGrid: document.querySelector("#products-grid"),
};

function setBusy(isBusy) {
  state.busy = isBusy;
  document.querySelectorAll("button").forEach((button) => {
    button.disabled = isBusy;
  });
}

function setLastResult(kind, title, detail) {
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
  const orders = payload.orders || [];
  els.orderCount.textContent = `${orders.length}개`;
  if (orders.length === 0) {
    els.orders.replaceChildren(emptyState("아직 주문이 없습니다."));
    return;
  }
  els.orders.replaceChildren(
    ...orders.map((order) => {
      const row = document.createElement("div");
      row.className = "order-row";
      row.innerHTML = `
        <span class="muted">#${order.id}</span>
        <strong>${escapeHtml(order.item)}</strong>
        <span>${order.quantity}개</span>
        <span>${escapeHtml(order.status)}</span>
      `;
      return row;
    })
  );
}

function renderProducts() {
  els.productCount.textContent = `${state.products.length}개 상품`;
  els.productsGrid.replaceChildren(
    ...state.products.map((product) => {
      const card = document.createElement("article");
      card.className = `product-card scenario-${product.scenario}`;
      card.innerHTML = `
        <div class="product-visual ${product.visual}" aria-hidden="true">
          <span>${escapeHtml(product.badge)}</span>
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${escapeHtml(product.category)}</span>
            <strong>${formatPrice(product.price)}</strong>
          </div>
          <h3>${escapeHtml(product.title)}</h3>
          <p>${escapeHtml(product.description)}</p>
        </div>
        <button type="button" data-product-id="${escapeHtml(product.id)}">${escapeHtml(product.actionLabel)}</button>
      `;
      return card;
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
  if (value === 0) {
    return "무료";
  }
  return `${value.toLocaleString("ko-KR")}원`;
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
  const result = await request("/config");
  state.config = result.payload;
  els.appVersion.textContent = state.config.appVersion || "unknown";
}

async function refreshOrders() {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders");
    if (response.ok) {
      els.apiStatus.className = "ok";
      els.apiStatus.textContent = "연결됨";
      els.apiDetail.textContent = `orders-api ${payload.appVersion || "unknown"} / DEMO_MODE=${payload.demoMode || "unknown"}`;
      renderOrders(payload);
      setLastResult("ok", "주문 조회 성공", `${durationMs}ms 안에 ${payload.count ?? 0}개 주문을 가져왔습니다.`);
    } else {
      els.apiStatus.className = "bad";
      els.apiStatus.textContent = "오류";
      setLastResult("bad", `HTTP ${response.status}`, payload.detail || payload.message || "orders-api 응답 오류");
    }
  } catch (error) {
    els.apiStatus.className = "bad";
    els.apiStatus.textContent = "연결 실패";
    setLastResult("bad", "요청 실패", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function createOrder() {
  const product = state.products.find((item) => item.scenario === "normal") || state.products[0];
  await createProductOrder(product);
}

async function createProductOrder(product) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders", {
      method: "POST",
      body: JSON.stringify({ item: product.title, quantity: 1 }),
    });

    if (!response.ok) {
      setLastResult("bad", `HTTP ${response.status}`, payload.detail || payload.message || "주문 생성 실패");
      return;
    }

    setLastResult("ok", `${product.title} 주문 완료`, `#${payload.order.id} 생성 완료 (${durationMs}ms)`);
    await refreshOrders();
  } catch (error) {
    setLastResult("bad", "주문 생성 실패", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callSlowEndpoint(product = null) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/slow");
    setLastResult(
      response.ok ? "warn" : "bad",
      response.ok ? `${product?.title || "느린 요청"} 완료` : `HTTP ${response.status}`,
      response.ok ? `${durationMs}ms 걸렸습니다. 메트릭의 latency bucket을 확인하세요.` : payload.detail || "느린 요청 실패"
    );
  } catch (error) {
    setLastResult("bad", "느린 요청 실패", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callCheckoutEndpoint(product = null, mode = null) {
  setBusy(true);
  try {
    const suffix = mode ? `?mode=${encodeURIComponent(mode)}` : "";
    const { response, payload, durationMs } = await request(`/api-proxy/orders/checkout${suffix}`);
    setLastResult(
      response.ok ? "ok" : "bad",
      response.ok ? `${product?.title || "결제/재고"} 확인 성공` : `HTTP ${response.status}`,
      response.ok
        ? `dependencyMode=${payload.dependencyMode || "unknown"} (${durationMs}ms)`
        : payload.detail || "외부 의존성 응답 오류"
    );
  } catch (error) {
    setLastResult("bad", "외부 의존성 요청 실패", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callErrorEndpoint(product = null) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/error");
    setLastResult(
      response.ok ? "ok" : "bad",
      response.ok ? "예상 밖 성공" : `${product?.title || "의도적 오류"} HTTP ${response.status}`,
      `${payload.detail || "500 에러 발생"} (${durationMs}ms)`
    );
  } catch (error) {
    setLastResult("bad", "에러 요청 실패", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callMemoryPressureEndpoint(product = null) {
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/memory-pressure?mb=96&hold_seconds=3");
    setLastResult(
      response.ok ? "warn" : "bad",
      response.ok ? `${product?.title || "메모리 압박"} 완료` : `HTTP ${response.status}`,
      response.ok ? `${payload.allocatedMb}MiB를 ${payload.heldSeconds}초 유지했습니다 (${durationMs}ms)` : payload.detail || "메모리 압박 실패"
    );
  } catch (error) {
    setLastResult("bad", "메모리 압박 실패", error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function handleProductAction(event) {
  const button = event.target.closest("button[data-product-id]");
  if (!button) {
    return;
  }

  const product = state.products.find((item) => item.id === button.dataset.productId);
  if (!product) {
    return;
  }

  if (product.scenario === "normal") {
    await createProductOrder(product);
    return;
  }
  if (product.scenario === "checkout") {
    await callCheckoutEndpoint(product);
    return;
  }
  if (product.scenario === "slow") {
    await callSlowEndpoint(product);
    return;
  }
  if (product.scenario === "error") {
    await callErrorEndpoint(product);
    return;
  }
  if (product.scenario === "timeout") {
    await callCheckoutEndpoint(product, "timeout");
    return;
  }
  if (product.scenario === "memory") {
    await callMemoryPressureEndpoint(product);
  }
}

document.querySelector("#refresh-orders").addEventListener("click", refreshOrders);
document.querySelector("#create-order").addEventListener("click", createOrder);
els.productsGrid.addEventListener("click", handleProductAction);

renderProducts();
await loadConfig();
await refreshOrders();

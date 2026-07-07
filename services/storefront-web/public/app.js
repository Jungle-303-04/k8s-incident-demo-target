const LANGUAGE_STORAGE_KEY = "greencart-language";
const SUPPORTED_LANGUAGES = new Set(["en", "ko"]);

function getInitialLanguage() {
  const params = new URLSearchParams(window.location.search);
  const queryLanguage = params.get("lang");
  if (SUPPORTED_LANGUAGES.has(queryLanguage)) {
    return queryLanguage;
  }

  try {
    const savedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (SUPPORTED_LANGUAGES.has(savedLanguage)) {
      return savedLanguage;
    }
  } catch {
    return "en";
  }

  return "en";
}

const STATIC_COPY = {
  en: {
    titleHome: "GreenCart Home",
    titleConsole: "GreenCart Scenario Console",
    announcement: "Adaptive living drop ships this week - room kits, smart storage, ambient light",
    brandHome: "GreenCart Home",
    primaryNavLabel: "Primary navigation",
    languageLabel: "Language",
    navShop: "Shop",
    navRooms: "Rooms",
    navEdit: "The edit",
    navServices: "Services",
    search: "Search",
    bag: "Bag",
    consoleEntryLabel: "Open scenario console",
    heroAlt: "Adaptive home living room kit with desk, storage, lighting, and textiles",
    heroEyebrow: "New room system",
    heroTitle: "Home, rewritten for the next shift.",
    heroPill: "Curated kit",
    heroProductTitle: "Orbit Room Kit",
    heroDescription: "A compact living system with adaptive desk, modular storage, ambient lamp, and textile layers.",
    heroShipping: "Ships from nearby stock",
    heroButton: "Request quote",
    heroSmall: "Designed for studios, hybrid work, and homes that change from morning to night.",
    roomsLabel: "Shop by room",
    roomFocusTitle: "Focus room",
    roomFocusCopy: "Desk, light, chair, cable-free storage.",
    roomLivingTitle: "Reset lounge",
    roomLivingCopy: "Soft textiles and modular objects.",
    roomPantryTitle: "Smart pantry",
    roomPantryCopy: "Stackable storage and restock flow.",
    editEyebrow: "The adaptive living edit",
    editTitle: "Build the room in pieces.",
    splitEyebrow: "Designed like a retail service",
    splitTitle: "Browse first. Decide fast. Checkout when the room makes sense.",
    smartStock: "Smart stock",
    smartStockCopy: "Check availability before the bag.",
    roomQuote: "Room quote",
    roomQuoteCopy: "Bundle furniture without leaving the flow.",
    servicePickup: "Pickup",
    servicePickupTitle: "Reserve nearby stock",
    servicePickupCopy: "Choose a pickup window for smaller items and room-kit samples.",
    serviceDelivery: "Delivery",
    serviceDeliveryTitle: "One-room delivery",
    serviceDeliveryCopy: "Furniture and home goods arrive together for easier setup.",
    servicePlanning: "Planning",
    servicePlanningTitle: "Preview the room",
    servicePlanningCopy: "Compare room kits before committing to a larger purchase.",
    consoleBrand: "GreenCart Scenario Console",
    openStorefront: "Open storefront",
    metrics: "Metrics",
    stageEyebrow: "Presenter scenario board",
    stageTitle: "Run the incident story from one screen.",
    liveControls: "Live controls",
    scenarioExecution: "Scenario execution",
    consoleHelp: "Use this console while logs, metrics, and Kubernetes status are visible in nearby terminals.",
    scenarioSelectionLabel: "Scenario selection",
    selectedScenario: "Selected scenario",
    ready: "Ready",
    rampDetailInitial: "Baseline -> latency -> intermittent 500 -> incident window",
    startSelectedScenario: "Start selected scenario",
    stop: "Stop",
    runtime: "Runtime",
    loading: "loading",
    apiWaiting: "Waiting for orders-api.",
    signal: "Signal",
    checking: "Checking",
    noDemoSignal: "No demo signal yet.",
    capturedOrders: "Captured orders",
    hiddenFromPublic: "Hidden from public storefront",
    signalFeed: "Signal feed",
    noRequests: "No requests yet",
    createSampleOrder: "Create sample order",
    scenarioProbes: "Scenario probes",
    scenarioProbesTitle: "Trigger focused symptoms.",
    k8sOnly: "Kubernetes-only scenarios",
    k8sOnlyTitle: "Run these from PowerShell when the story needs cluster state changes.",
    serviceSelectorBreak: "Service selector break",
    stopBeforeSwitch: "Stop the running scenario before switching.",
    noCapturedOrders: "No captured orders yet.",
    itemSingular: "item",
    itemPlural: "items",
    noRampRequests: "No ramp requests yet.",
    connected: "Connected",
    error: "Error",
    connectionFailed: "Connection failed",
    collectionFeedLoaded: "Collection feed loaded",
    fetchedOrders: "Fetched {count} orders in {durationMs}ms.",
    responseError: "orders-api response error",
    requestFailed: "Request failed",
    searchToast: "Search is ready. Browse the curated room systems below.",
    addedToBagToast: "{title} added to your bag.",
    addedToBagSignal: "{title} added to bag",
    orderAccepted: "Order #{orderId} accepted ({durationMs}ms).",
    addItemFailedToast: "We couldn't add that item. Please try again.",
    orderCreationFailed: "Order creation failed",
    addUnavailable: "Add to bag is unavailable right now.",
    addFailed: "Add to bag failed",
    detailsReadyToast: "{title} details are ready.",
    detailsLoaded: "{title} details loaded",
    productDetailSlow: "Product detail API was slow ({durationMs}ms).",
    collectionFallback: "Collection",
    collectionUnavailable: "Collection details are unavailable right now.",
    productDetailLookupFailed: "Product detail lookup failed",
    checkoutReadyToast: "{title} is ready for checkout.",
    readyForCheckout: "{title} ready for checkout",
    checksComplete: "Payment and inventory checks completed ({durationMs}ms).",
    selectionFallback: "Selection",
    stockCheckSlow: "Stock check is taking too long. Try again soon.",
    processingFailed: "{title} processing failed",
    dependencyError: "External dependency response error",
    checkoutUnavailable: "Checkout is unavailable right now.",
    orderProcessingFailed: "Order processing failed",
    productDetailsLoaded: "Product details loaded",
    catalogReturned: "catalog API returned HTTP {status} ({durationMs}ms)",
    collectionLoadFailedToast: "We couldn't load that collection just now.",
    catalogReturnedDetail: "catalog API returned HTTP {status}",
    bulkQuoteReadyToast: "Bulk room-kit quote is ready.",
    bulkQuoteProcessed: "{title} processed",
    bulkQuoteFallback: "Bulk room-kit quote",
    bulkQuoteUsed: "Bulk quote used {allocatedMb}MiB for {heldSeconds} seconds ({durationMs}ms).",
    bulkQuoteUnavailable: "Bulk quote is unavailable right now.",
    bulkQuoteFailed: "Bulk quote processing failed",
    rampAlreadyRunning: "Incident ramp is already running.",
    starting: "Starting",
    scenarioStarted: "{label} started",
    scenarioStartedToast: "{label} started.",
    phaseDetailTraffic: "{requests} requests / slow {slowPercent}% / errors {errorPercent}%",
    phaseDetailGeneric: "{requests} requests / {type}",
    phaseRequestResult: "{kind} returned {status} in {durationMs}ms",
    phaseComplete: "{label} complete",
    phaseCompleteDetail: "{requests} requests, {failures} failures, avg {averageMs}ms, p95 {p95Ms}ms.",
    stopped: "Stopped",
    stoppedDetail: "{completed}/{total} requests sent.",
    scenarioStopped: "{label} stopped",
    scenarioStoppedDetail: "{completed} requests were sent before stop.",
    complete: "Complete",
    completeDetail: "{completed} requests sent. Check logs and metrics.",
    scenarioComplete: "{label} complete",
    scenarioCompleteDetail: "Logs and metrics now contain the selected scenario signals.",
    stopping: "Stopping",
    stoppingDetail: "The current request will finish, then the ramp will stop.",
  },
  ko: {
    titleHome: "GreenCart Home",
    titleConsole: "GreenCart 시나리오 콘솔",
    announcement: "이번 주 입고: 룸 키트, 스마트 수납, 앰비언트 조명",
    brandHome: "GreenCart Home",
    primaryNavLabel: "주요 내비게이션",
    languageLabel: "언어 선택",
    navShop: "쇼핑",
    navRooms: "공간",
    navEdit: "큐레이션",
    navServices: "서비스",
    search: "검색",
    bag: "장바구니",
    consoleEntryLabel: "시나리오 콘솔 열기",
    heroAlt: "책상, 수납, 조명, 패브릭으로 구성된 미래형 홈 리빙 룸 키트",
    heroEyebrow: "새로운 룸 시스템",
    heroTitle: "다음 생활 리듬에 맞춘 집.",
    heroPill: "큐레이션 키트",
    heroProductTitle: "Orbit 룸 키트",
    heroDescription: "적응형 데스크, 모듈형 수납, 앰비언트 램프, 패브릭 레이어를 묶은 컴팩트 리빙 시스템.",
    heroShipping: "근처 재고에서 출고",
    heroButton: "견적 요청",
    heroSmall: "스튜디오, 하이브리드 업무, 아침부터 밤까지 바뀌는 집을 위해 설계되었습니다.",
    roomsLabel: "공간별 쇼핑",
    roomFocusTitle: "집중 공간",
    roomFocusCopy: "책상, 조명, 의자, 케이블 없는 수납.",
    roomLivingTitle: "리셋 라운지",
    roomLivingCopy: "부드러운 패브릭과 모듈형 오브젝트.",
    roomPantryTitle: "스마트 팬트리",
    roomPantryCopy: "쌓을 수 있는 수납과 재입고 흐름.",
    editEyebrow: "적응형 리빙 큐레이션",
    editTitle: "공간을 조각처럼 완성하세요.",
    splitEyebrow: "리테일 서비스처럼 설계",
    splitTitle: "먼저 둘러보고, 빠르게 결정하고, 공간이 맞을 때 체크아웃하세요.",
    smartStock: "스마트 재고",
    smartStockCopy: "장바구니에 담기 전 재고를 확인하세요.",
    roomQuote: "룸 견적",
    roomQuoteCopy: "흐름을 벗어나지 않고 가구를 번들로 묶으세요.",
    servicePickup: "픽업",
    servicePickupTitle: "근처 재고 예약",
    servicePickupCopy: "작은 상품과 룸 키트 샘플의 픽업 시간을 선택하세요.",
    serviceDelivery: "배송",
    serviceDeliveryTitle: "원룸 단위 배송",
    serviceDeliveryCopy: "가구와 홈 상품이 함께 도착해 더 쉽게 설치할 수 있습니다.",
    servicePlanning: "플래닝",
    servicePlanningTitle: "공간 미리보기",
    servicePlanningCopy: "큰 구매 전에 룸 키트를 비교해보세요.",
    consoleBrand: "GreenCart 시나리오 콘솔",
    openStorefront: "쇼핑몰 열기",
    metrics: "메트릭",
    stageEyebrow: "발표자 시나리오 보드",
    stageTitle: "장애 흐름을 한 화면에서 실행하세요.",
    liveControls: "실시간 컨트롤",
    scenarioExecution: "시나리오 실행",
    consoleHelp: "주변 터미널에 로그, 메트릭, Kubernetes 상태를 띄워두고 이 콘솔을 사용하세요.",
    scenarioSelectionLabel: "시나리오 선택",
    selectedScenario: "선택한 시나리오",
    ready: "준비됨",
    rampDetailInitial: "기준 트래픽 -> 지연 증가 -> 간헐적 500 -> 장애 구간",
    startSelectedScenario: "선택한 시나리오 시작",
    stop: "중지",
    runtime: "런타임",
    loading: "로딩 중",
    apiWaiting: "orders-api 응답 대기 중.",
    signal: "신호",
    checking: "확인 중",
    noDemoSignal: "아직 데모 신호가 없습니다.",
    capturedOrders: "캡처된 주문",
    hiddenFromPublic: "공개 쇼핑몰에는 숨김",
    signalFeed: "신호 피드",
    noRequests: "아직 요청 없음",
    createSampleOrder: "샘플 주문 생성",
    scenarioProbes: "시나리오 프로브",
    scenarioProbesTitle: "집중 증상을 직접 발생시킵니다.",
    k8sOnly: "Kubernetes 전용 시나리오",
    k8sOnlyTitle: "클러스터 상태 변화가 필요한 흐름은 PowerShell에서 실행하세요.",
    serviceSelectorBreak: "Service selector 오류",
    stopBeforeSwitch: "실행 중인 시나리오를 중지한 뒤 변경하세요.",
    noCapturedOrders: "아직 캡처된 주문이 없습니다.",
    itemSingular: "개",
    itemPlural: "개",
    noRampRequests: "아직 램프 요청이 없습니다.",
    connected: "연결됨",
    error: "오류",
    connectionFailed: "연결 실패",
    collectionFeedLoaded: "컬렉션 피드 로드됨",
    fetchedOrders: "주문 {count}건을 {durationMs}ms 만에 가져왔습니다.",
    responseError: "orders-api 응답 오류",
    requestFailed: "요청 실패",
    searchToast: "검색 준비 완료. 아래 큐레이션 룸 시스템을 둘러보세요.",
    addedToBagToast: "{title} 장바구니에 담았습니다.",
    addedToBagSignal: "{title} 장바구니 추가",
    orderAccepted: "주문 #{orderId} 접수됨 ({durationMs}ms).",
    addItemFailedToast: "상품을 담지 못했습니다. 다시 시도해주세요.",
    orderCreationFailed: "주문 생성 실패",
    addUnavailable: "지금은 장바구니 담기를 사용할 수 없습니다.",
    addFailed: "장바구니 담기 실패",
    detailsReadyToast: "{title} 상세 정보를 준비했습니다.",
    detailsLoaded: "{title} 상세 로드됨",
    productDetailSlow: "상품 상세 API가 느리게 응답했습니다 ({durationMs}ms).",
    collectionFallback: "컬렉션",
    collectionUnavailable: "지금은 컬렉션 상세를 불러올 수 없습니다.",
    productDetailLookupFailed: "상품 상세 조회 실패",
    checkoutReadyToast: "{title} 체크아웃 준비 완료.",
    readyForCheckout: "{title} 체크아웃 준비됨",
    checksComplete: "결제와 재고 확인 완료 ({durationMs}ms).",
    selectionFallback: "선택 상품",
    stockCheckSlow: "재고 확인이 지연되고 있습니다. 잠시 후 다시 시도하세요.",
    processingFailed: "{title} 처리 실패",
    dependencyError: "외부 의존성 응답 오류",
    checkoutUnavailable: "지금은 체크아웃을 사용할 수 없습니다.",
    orderProcessingFailed: "주문 처리 실패",
    productDetailsLoaded: "상품 상세 로드됨",
    catalogReturned: "catalog API가 HTTP {status} 반환 ({durationMs}ms)",
    collectionLoadFailedToast: "방금은 해당 컬렉션을 불러오지 못했습니다.",
    catalogReturnedDetail: "catalog API가 HTTP {status} 반환",
    bulkQuoteReadyToast: "룸 키트 대량 견적이 준비되었습니다.",
    bulkQuoteProcessed: "{title} 처리됨",
    bulkQuoteFallback: "룸 키트 대량 견적",
    bulkQuoteUsed: "견적 처리에 {allocatedMb}MiB를 {heldSeconds}초 동안 사용했습니다 ({durationMs}ms).",
    bulkQuoteUnavailable: "지금은 대량 견적을 사용할 수 없습니다.",
    bulkQuoteFailed: "대량 견적 처리 실패",
    rampAlreadyRunning: "장애 램프가 이미 실행 중입니다.",
    starting: "시작 중",
    scenarioStarted: "{label} 시작",
    scenarioStartedToast: "{label} 시작됨.",
    phaseDetailTraffic: "{requests}개 요청 / 지연 {slowPercent}% / 오류 {errorPercent}%",
    phaseDetailGeneric: "{requests}개 요청 / {type}",
    phaseRequestResult: "{kind} 요청이 {status}를 {durationMs}ms에 반환",
    phaseComplete: "{label} 완료",
    phaseCompleteDetail: "{requests}개 요청, 실패 {failures}건, 평균 {averageMs}ms, p95 {p95Ms}ms.",
    stopped: "중지됨",
    stoppedDetail: "{completed}/{total}개 요청 전송됨.",
    scenarioStopped: "{label} 중지",
    scenarioStoppedDetail: "중지 전 {completed}개 요청을 보냈습니다.",
    complete: "완료",
    completeDetail: "{completed}개 요청 전송됨. 로그와 메트릭을 확인하세요.",
    scenarioComplete: "{label} 완료",
    scenarioCompleteDetail: "선택한 시나리오 신호가 로그와 메트릭에 쌓였습니다.",
    stopping: "중지 중",
    stoppingDetail: "현재 요청이 끝나면 램프가 중지됩니다.",
  },
};

const ENTITY_COPY = {
  ko: {
    collections: {
      desk: {
        title: "NORD 적응형 데스크",
        category: "적응형 업무",
        badge: "베스트셀러",
        description: "집중 모드에서 저녁 모드까지 바뀌는 집을 위한 높이 대응 데스크 시스템.",
        actionLabel: "장바구니 담기",
      },
      shelf: {
        title: "BIRCH 모듈 선반",
        category: "스마트 수납",
        badge: "픽업 가능",
        description: "기기, 책, 시각적 정돈을 위한 유연한 수납 벽.",
        actionLabel: "담기",
      },
      chair: {
        title: "ERGO 메시 체어",
        category: "적응형 업무",
        badge: "인기",
        description: "긴 업무 세션과 빠른 공간 전환을 위한 통기성 회전 의자.",
        actionLabel: "바로 구매",
      },
      "sofa-cover": {
        title: "Calm 위브 커버",
        category: "거실",
        badge: "신규 색상",
        description: "소파를 바꾸지 않고도 공간의 분위기를 바꾸는 부드러운 직조 텍스처.",
        actionLabel: "상세 보기",
      },
      lamp: {
        title: "LUMA 적응형 램프",
        category: "앰비언트 조명",
        badge: "신상품",
        description: "늦은 업무, 독서, 저에너지 저녁을 위한 책상 조명.",
        actionLabel: "상세 보기",
      },
      "storage-box": {
        title: "STACK 수납 큐브 6P",
        category: "스마트 수납",
        badge: "재고 확인",
        description: "팬트리 재입고, 케이블, 계절용품을 위한 적층형 큐브.",
        actionLabel: "장바구니 담기",
      },
      rug: {
        title: "SOFT 센서 러그",
        category: "패브릭",
        badge: "추천",
        description: "유연한 업무 코너를 시각적으로 잡아주는 러너 러그.",
        actionLabel: "장바구니 담기",
      },
      "room-kit": {
        title: "Orbit 룸 키트",
        category: "룸 키트",
        badge: "큐레이션",
        description: "책상, 수납, 조명, 패브릭 레이어를 결합한 컴팩트 룸 키트.",
        actionLabel: "견적 요청",
      },
    },
    demoActions: {
      "catalog-latency": {
        label: "상품 상세 지연",
        description: "Calm 위브 커버 상세 조회가 느려집니다",
      },
      "catalog-500": {
        label: "상품 상세 500",
        description: "LUMA 적응형 램프 상세 API가 HTTP 500을 반환합니다",
      },
      "inventory-timeout": {
        label: "재고 확인 타임아웃",
        description: "STACK 수납 큐브 담기 흐름이 재고 확인에서 타임아웃됩니다",
      },
      "memory-pressure": {
        label: "대량 견적 메모리 압박",
        description: "Orbit 룸 키트 견적 처리 중 메모리 사용량이 증가합니다",
      },
    },
    scenarios: {
      "traffic-ramp": {
        label: "점진적 트래픽 장애",
        eyebrow: "메인 스토리",
        description: "정상 트래픽이 지연 증가와 간헐적 500으로 서서히 악화됩니다.",
        operatorView: "p95 지연, 5xx, 요청 로그, 장애 주입 카운터를 확인합니다.",
      },
      "dependency-brownout": {
        label: "의존성 brownout",
        eyebrow: "체크아웃 경로",
        description: "재고와 결제 확인이 정상, 지연, 타임아웃, upstream 오류로 악화됩니다.",
        operatorView: "의존성 로그, 503/504 응답, 체크아웃 요청 지연을 확인합니다.",
      },
      "checkout-timeout-spike": {
        label: "체크아웃 타임아웃 급증",
        eyebrow: "결제 경계",
        description: "체크아웃은 정상으로 시작하지만 의존성 타임아웃이 경로를 지배합니다.",
        operatorView: "체크아웃 504, dependency_timeout 로그, 요청 지연 상승을 확인합니다.",
      },
      "catalog-latency": {
        label: "카탈로그 지연 파도",
        eyebrow: "탐색 경로",
        description: "상품 탐색은 가능하지만 상세 조회가 눈에 띄게 느려집니다.",
        operatorView: "하드 실패는 적지만 slow endpoint 로그와 latency histogram bucket을 확인합니다.",
      },
      "catalog-5xx-spike": {
        label: "카탈로그 5xx 급증",
        eyebrow: "오류 예산",
        description: "상품 상세 경로에서 HTTP 500 응답이 집중적으로 발생합니다.",
        operatorView: "5xx 카운터, intentional_error_endpoint 로그, 오류 예산 소모를 확인합니다.",
      },
      "write-path-degradation": {
        label: "쓰기 경로 악화",
        eyebrow: "주문 생성",
        description: "주문 쓰기가 먼저 성공한 뒤 느린 요청과 실패 요청이 섞여 나타납니다.",
        operatorView: "order_created 로그와 slow/500 요청 샘플을 함께 확인합니다.",
      },
      "resource-pressure": {
        label: "리소스 압박 burst",
        eyebrow: "용량 신호",
        description: "정상 read 경로 이후 제한된 메모리 압박 burst가 이어집니다.",
        operatorView: "무제어 crash 없이 memory-pressure 로그와 요청 시간을 확인합니다.",
      },
      "recovery-verification": {
        label: "복구 검증",
        eyebrow: "조치 이후",
        description: "완화 이후 clean read, write, checkout probe를 실행합니다.",
        operatorView: "장애 흐름이나 롤백 뒤 정상 2xx 트래픽이 돌아오는지 확인합니다.",
      },
    },
    phases: {
      "1-baseline": "기준 트래픽",
      "2-latency-creep": "지연 증가",
      "3-intermittent-errors": "간헐적 500",
      "4-degraded-service": "서비스 악화",
      "5-incident-window": "장애 구간",
      "1-checkout-baseline": "체크아웃 기준",
      "2-dependency-slow": "의존성 지연",
      "3-dependency-timeout": "의존성 타임아웃",
      "4-upstream-error": "Upstream 오류",
      "1-checkout-warmup": "체크아웃 예열",
      "2-payment-lag": "결제 지연",
      "3-timeout-spike": "타임아웃 급증",
      "1-browse-baseline": "탐색 기준",
      "2-detail-slowdown": "상세 지연",
      "3-browse-retry": "탐색 재시도",
      "1-catalog-baseline": "카탈로그 기준",
      "2-error-spike": "오류 급증",
      "3-post-spike-read": "급증 이후 read",
      "1-write-baseline": "쓰기 기준",
      "2-mixed-degradation": "혼합 악화",
      "3-write-recheck": "쓰기 재확인",
      "1-resource-baseline": "리소스 기준",
      "2-memory-64": "메모리 압박 64MiB",
      "3-memory-96": "메모리 압박 96MiB",
      "1-read-check": "Read 확인",
      "2-write-check": "Write 확인",
      "3-checkout-check": "체크아웃 확인",
    },
    requestTypes: {
      traffic: "트래픽",
      dependency: "의존성",
      memory: "메모리",
      read: "read",
      write: "write",
      slow: "slow",
      error: "error",
    },
  },
};

const state = {
  config: null,
  busy: false,
  language: getInitialLanguage(),
  lastOrdersPayload: null,
  apiStatusKey: "checking",
  hasPresenterSignal: false,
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

function t(key, replacements = {}) {
  const template = STATIC_COPY[state.language]?.[key] ?? STATIC_COPY.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => `${replacements[name] ?? ""}`);
}

function localized(namespace, item, key) {
  return ENTITY_COPY[state.language]?.[namespace]?.[item.id]?.[key] ?? item[key];
}

function localizedPhase(phase) {
  return ENTITY_COPY[state.language]?.phases?.[phase.name] ?? phase.label;
}

function localizedPhaseByName(name, fallback = name) {
  return ENTITY_COPY[state.language]?.phases?.[name] ?? fallback;
}

function localizedRequestType(type) {
  return ENTITY_COPY[state.language]?.requestTypes?.[type] ?? type;
}

function applyLanguage() {
  document.documentElement.lang = state.language === "ko" ? "ko-KR" : "en";
  document.title = state.presenterMode ? t("titleConsole") : t("titleHome");

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((node) => {
    node.setAttribute("title", t(node.dataset.i18nTitle));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
    node.setAttribute("alt", t(node.dataset.i18nAlt));
  });
  document.querySelectorAll("[data-language]").forEach((button) => {
    const isSelected = button.dataset.language === state.language;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
  });

  if (state.presenterMode) {
    if (!state.config) {
      els.appVersion.textContent = t("loading");
      els.apiDetail.textContent = t("apiWaiting");
    }
    els.apiStatus.textContent = t(state.apiStatusKey);
    if (!state.hasPresenterSignal) {
      els.lastResult.textContent = t("noRequests");
      els.lastResultDetail.textContent = t("noDemoSignal");
    }
  }
}

function setLanguage(language) {
  if (!SUPPORTED_LANGUAGES.has(language) || language === state.language) {
    return;
  }

  state.language = language;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // The language switch still works without persistence.
  }
  applyLanguage();
  renderCollections();
  renderDemoControls();
  if (state.presenterMode && state.lastOrdersPayload) {
    renderOrders(state.lastOrdersPayload);
  }
}

function applyRouteMode() {
  if (!state.presenterMode) {
    els.demoConsole.hidden = true;
    els.storefrontShell.hidden = false;
    document.body.classList.remove("presenter-route");
    return;
  }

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

  state.hasPresenterSignal = true;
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
    showToast(t("stopBeforeSwitch"));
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
  setRampStatus(localized("scenarios", scenario, "label"), localized("scenarios", scenario, "description"));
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

  state.lastOrdersPayload = payload;
  const orders = payload.orders || [];
  els.orderCount.textContent = `${orders.length}`;
  if (orders.length === 0) {
    els.orders.replaceChildren(emptyState(t("noCapturedOrders")));
    return;
  }

  els.orders.replaceChildren(
    ...orders.map((order) => {
      const row = document.createElement("div");
      row.className = "order-row";
      row.innerHTML = `
        <span class="muted">#${order.id}</span>
        <strong>${escapeHtml(order.item)}</strong>
        <span>${order.quantity} ${escapeHtml(order.quantity === 1 ? t("itemSingular") : t("itemPlural"))}</span>
        <span>${escapeHtml(order.status)}</span>
      `;
      return row;
    })
  );
}

function renderCollections() {
  els.collectionGrid.replaceChildren(
    ...state.collections.map((item, index) => {
      const title = localized("collections", item, "title");
      const category = localized("collections", item, "category");
      const badge = localized("collections", item, "badge");
      const description = localized("collections", item, "description");
      const actionLabel = localized("collections", item, "actionLabel");
      const card = document.createElement("article");
      card.className = `collection-card ${item.image} ${index % 5 === 0 ? "feature" : ""}`;
      card.innerHTML = `
        <button class="image-button" type="button" data-product-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(actionLabel)} ${escapeHtml(title)}">
          <span class="collection-image" aria-hidden="true"></span>
        </button>
        <div class="collection-meta">
          <div>
            <p>${escapeHtml(category)}</p>
            <h2>${escapeHtml(title)}</h2>
          </div>
          <span>${escapeHtml(badge)}</span>
        </div>
        <p class="collection-copy">${escapeHtml(description)}</p>
        <div class="collection-footer">
          <strong>${formatPrice(item.price)}</strong>
          <button type="button" data-product-id="${escapeHtml(item.id)}">${escapeHtml(actionLabel)}</button>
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
        <strong>${escapeHtml(localized("demoActions", action, "label"))}</strong>
        <span>${escapeHtml(localized("demoActions", action, "description"))}</span>
      `;
      return button;
    })
  );
  renderRampLog();
  const scenario = selectedScenario();
  setRampStatus(localized("scenarios", scenario, "label"), localized("scenarios", scenario, "description"));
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
        <span>${escapeHtml(localized("scenarios", scenario, "eyebrow"))}</span>
        <strong>${escapeHtml(localized("scenarios", scenario, "label"))}</strong>
        <small>${escapeHtml(localized("scenarios", scenario, "description"))}</small>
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
      item.textContent = `${index + 1}. ${localizedPhase(phase)}`;
      return item;
    })
  );
}

function renderRampLog() {
  if (!state.presenterMode) {
    return;
  }

  if (state.ramp.recent.length === 0) {
    els.rampLog.replaceChildren(emptyState(t("noRampRequests")));
    return;
  }

  els.rampLog.replaceChildren(
    ...state.ramp.recent.map((entry) => {
      const row = document.createElement("div");
      row.className = `ramp-row ${entry.ok ? "ok" : "bad"}`;
      row.innerHTML = `
        <span>${escapeHtml(localizedPhaseByName(entry.phaseName, entry.phase))}</span>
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
  const formatted = new Intl.NumberFormat(state.language === "ko" ? "ko-KR" : "en-US", { maximumFractionDigits: 0 }).format(value);
  return state.language === "ko" ? `${formatted}원` : `KRW ${formatted}`;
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
      state.apiStatusKey = "connected";
      els.apiStatus.textContent = t("connected");
      els.apiDetail.textContent = `orders-api ${payload.appVersion || "unknown"} / DEMO_MODE=${payload.demoMode || "unknown"}`;
      renderOrders(payload);
      if (updateResult) {
        recordPresenterSignal("ok", t("collectionFeedLoaded"), t("fetchedOrders", { count: payload.count ?? 0, durationMs }));
      }
    } else {
      els.apiStatus.className = "bad";
      state.apiStatusKey = "error";
      els.apiStatus.textContent = t("error");
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || payload.message || t("responseError"));
    }
  } catch (error) {
    els.apiStatus.className = "bad";
    state.apiStatusKey = "connectionFailed";
    els.apiStatus.textContent = t("connectionFailed");
    recordPresenterSignal("bad", t("requestFailed"), error instanceof Error ? error.message : String(error));
  }
}

async function createOrder() {
  const item = state.collections.find((collection) => collection.scenario === "normal") || state.collections[0];
  await createProductOrder(item);
}

async function createProductOrder(item) {
  const title = localized("collections", item, "title");
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders", {
      method: "POST",
      body: JSON.stringify({ item: title, quantity: 1 }),
    });

    if (!response.ok) {
      showToast(t("addItemFailedToast"), "bad");
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || payload.message || t("orderCreationFailed"));
      return;
    }

    showToast(t("addedToBagToast", { title }));
    recordPresenterSignal("ok", t("addedToBagSignal", { title }), t("orderAccepted", { orderId: payload.order.id, durationMs }));
    await refreshOrders({ updateResult: false });
  } catch (error) {
    showToast(t("addUnavailable"), "bad");
    recordPresenterSignal("bad", t("addFailed"), error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callSlowEndpoint(item = null) {
  const title = item ? localized("collections", item, "title") : t("collectionFallback");
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/slow");
    if (response.ok) {
      showToast(t("detailsReadyToast", { title }));
      recordPresenterSignal("warn", t("detailsLoaded", { title }), t("productDetailSlow", { durationMs }));
    } else {
      showToast(t("collectionUnavailable"), "bad");
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || t("productDetailLookupFailed"));
    }
  } catch (error) {
    showToast(t("collectionUnavailable"), "bad");
    recordPresenterSignal("bad", t("productDetailLookupFailed"), error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callCheckoutEndpoint(item = null, mode = null) {
  const title = item ? localized("collections", item, "title") : t("selectionFallback");
  setBusy(true);
  try {
    const suffix = mode ? `?mode=${encodeURIComponent(mode)}` : "";
    const { response, payload, durationMs } = await request(`/api-proxy/orders/checkout${suffix}`);
    if (response.ok) {
      showToast(t("checkoutReadyToast", { title }));
      recordPresenterSignal("ok", t("readyForCheckout", { title }), t("checksComplete", { durationMs }));
    } else {
      showToast(t("stockCheckSlow"), "bad");
      recordPresenterSignal("bad", t("processingFailed", { title }), `${payload.detail || t("dependencyError")} (${durationMs}ms)`);
    }
  } catch (error) {
    showToast(t("checkoutUnavailable"), "bad");
    recordPresenterSignal("bad", t("orderProcessingFailed"), error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callErrorEndpoint(item = null) {
  const title = item ? localized("collections", item, "title") : t("collectionFallback");
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/error");
    if (response.ok) {
      showToast(t("detailsReadyToast", { title }));
      recordPresenterSignal("ok", t("productDetailsLoaded"), t("catalogReturned", { status: response.status, durationMs }));
    } else {
      showToast(t("collectionLoadFailedToast"), "bad");
      recordPresenterSignal("bad", t("productDetailLookupFailed"), `${payload.detail || t("catalogReturnedDetail", { status: response.status })} (${durationMs}ms)`);
    }
  } catch (error) {
    showToast(t("collectionLoadFailedToast"), "bad");
    recordPresenterSignal("bad", t("productDetailLookupFailed"), error instanceof Error ? error.message : String(error));
  } finally {
    setBusy(false);
  }
}

async function callMemoryPressureEndpoint(item = null) {
  const title = item ? localized("collections", item, "title") : t("bulkQuoteFallback");
  setBusy(true);
  try {
    const { response, payload, durationMs } = await request("/api-proxy/orders/memory-pressure?mb=96&hold_seconds=3");
    if (response.ok) {
      showToast(t("bulkQuoteReadyToast"));
      recordPresenterSignal("warn", t("bulkQuoteProcessed", { title }), t("bulkQuoteUsed", { allocatedMb: payload.allocatedMb, heldSeconds: payload.heldSeconds, durationMs }));
    } else {
      showToast(t("bulkQuoteUnavailable"), "bad");
      recordPresenterSignal("bad", `HTTP ${response.status}`, payload.detail || t("bulkQuoteFailed"));
    }
  } catch (error) {
    showToast(t("bulkQuoteUnavailable"), "bad");
    recordPresenterSignal("bad", t("bulkQuoteFailed"), error instanceof Error ? error.message : String(error));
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
      body: { item: `${localizedPhase(phase)} ${index}`, quantity: 1 },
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
      body: { item: `${localizedPhase(phase)} ${index}`, quantity: 1 },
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
  const scenarioLabel = localized("scenarios", scenario, "label");
  const operatorView = localized("scenarios", scenario, "operatorView");
  state.ramp.running = true;
  state.ramp.stopRequested = false;
  state.ramp.completedRequests = 0;
  state.ramp.totalRequests = scenario.phases.reduce((total, phase) => total + phase.requests, 0);
  state.ramp.recent = [];
  renderRampLog();
  setRampStatus(t("starting"), operatorView);
  recordPresenterSignal("warn", t("scenarioStarted", { label: scenarioLabel }), operatorView);
  showToast(t("scenarioStartedToast", { label: scenarioLabel }));

  for (const phase of scenario.phases) {
    if (state.ramp.stopRequested) {
      break;
    }

    const phaseResults = [];
    const phaseLabel = localizedPhase(phase);
    const phaseDetail = phase.requestType === "traffic"
      ? t("phaseDetailTraffic", { requests: phase.requests, slowPercent: phase.slowPercent, errorPercent: phase.errorPercent })
      : t("phaseDetailGeneric", { requests: phase.requests, type: localizedRequestType(phase.requestType) });
    setRampStatus(phaseLabel, phaseDetail);
    recordPresenterSignal("warn", `${scenarioLabel}: ${phaseLabel}`, phaseDetail);

    for (let i = 1; i <= phase.requests; i += 1) {
      if (state.ramp.stopRequested) {
        break;
      }

      const result = await sendRampRequest(phase, i);
      phaseResults.push(result);
      state.ramp.completedRequests += 1;
      rememberRampResult({
        phase: phase.name,
        phaseName: phase.name,
        kind: result.kind,
        ok: result.ok,
        status: result.status,
        durationMs: result.durationMs,
      });
      setRampStatus(
        `${phaseLabel} ${i}/${phase.requests}`,
        t("phaseRequestResult", { kind: result.kind, status: result.status, durationMs: result.durationMs })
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
      t("phaseComplete", { label: phaseLabel }),
      t("phaseCompleteDetail", {
        requests: phaseResults.length,
        failures: summary.failures,
        averageMs: summary.averageMs,
        p95Ms: summary.p95Ms,
      })
    );
    await refreshOrders({ updateResult: false });
  }

  state.ramp.running = false;
  updateRampControls();

  if (state.ramp.stopRequested) {
    state.ramp.stopRequested = false;
    setRampStatus(t("stopped"), t("stoppedDetail", { completed: state.ramp.completedRequests, total: state.ramp.totalRequests }));
    recordPresenterSignal("warn", t("scenarioStopped", { label: scenarioLabel }), t("scenarioStoppedDetail", { completed: state.ramp.completedRequests }));
    return;
  }

  setRampStatus(t("complete"), t("completeDetail", { completed: state.ramp.completedRequests }));
  recordPresenterSignal("bad", t("scenarioComplete", { label: scenarioLabel }), t("scenarioCompleteDetail"));
}

function stopIncidentRamp() {
  if (!state.ramp.running) {
    return;
  }

  state.ramp.stopRequested = true;
  setRampStatus(t("stopping"), t("stoppingDetail"));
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
    showToast(t("rampAlreadyRunning"));
    return;
  }

  if (action.scenario === "slow") {
    await callSlowEndpoint(state.collections.find((item) => item.id === "sofa-cover"));
    return;
  }
  if (action.scenario === "error") {
    await callErrorEndpoint(state.collections.find((item) => item.id === "lamp"));
    return;
  }
  if (action.scenario === "timeout") {
    await callCheckoutEndpoint(state.collections.find((item) => item.id === "storage-box"), "timeout");
    return;
  }
  if (action.scenario === "memory") {
    await callMemoryPressureEndpoint(state.collections.find((item) => item.id === "room-kit"));
  }
}

function handleLanguageSelection(event) {
  const button = event.target.closest("button[data-language]");
  if (!button || button.disabled) {
    return;
  }

  setLanguage(button.dataset.language);
}

function handleScenarioSelection(event) {
  const button = event.target.closest("button[data-scenario-id]");
  if (!button) {
    return;
  }

  selectScenario(button.dataset.scenarioId);
}

els.searchButton.addEventListener("click", () => {
  showToast(t("searchToast"));
});
els.createOrder?.addEventListener("click", createOrder);
els.startRamp?.addEventListener("click", () => {
  void runIncidentRamp();
});
els.stopRamp?.addEventListener("click", stopIncidentRamp);
document.body.addEventListener("click", handleLanguageSelection);
document.body.addEventListener("click", handleCollectionAction);
els.demoActions.addEventListener("click", handleDemoAction);
els.scenarioPicker.addEventListener("click", handleScenarioSelection);

applyRouteMode();
applyLanguage();
renderCollections();
renderDemoControls();
await loadConfig();
await refreshOrders({ updateResult: false });

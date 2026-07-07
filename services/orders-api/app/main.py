import asyncio
import json
import logging
import os
import random
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, PlainTextResponse
from pydantic import BaseModel, Field


SERVICE_NAME = "orders-api"
APP_VERSION = os.getenv("APP_VERSION", "1.0.0")
DEMO_MODE = os.getenv("DEMO_MODE", "normal").lower()
VALID_DEMO_MODES = {"normal", "slow", "error", "unstable"}
DEPENDENCY_MODE = os.getenv("DEPENDENCY_MODE", "normal").lower()
VALID_DEPENDENCY_MODES = {"normal", "slow", "timeout", "error"}
STARTUP_CRASH = os.getenv("STARTUP_CRASH", "false").lower() in {"1", "true", "yes", "on"}

if DEMO_MODE not in VALID_DEMO_MODES:
    DEMO_MODE = "normal"

if DEPENDENCY_MODE not in VALID_DEPENDENCY_MODES:
    DEPENDENCY_MODE = "normal"


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload = {
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(record.created)),
            "level": record.levelname,
            "service": SERVICE_NAME,
            "message": record.getMessage(),
            "app_version": APP_VERSION,
            "demo_mode": DEMO_MODE,
            "dependency_mode": DEPENDENCY_MODE,
        }

        extra = getattr(record, "extra", None)
        if isinstance(extra, dict):
            payload.update(extra)

        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)

        return json.dumps(payload, ensure_ascii=False)


handler = logging.StreamHandler()
handler.setFormatter(JsonFormatter())
logger = logging.getLogger(SERVICE_NAME)
logger.setLevel(os.getenv("LOG_LEVEL", "INFO").upper())
logger.handlers.clear()
logger.addHandler(handler)
logger.propagate = False


class Metrics:
    def __init__(self) -> None:
        self.started_at = time.time()
        self.requests: dict[tuple[str, str, int], int] = defaultdict(int)
        self.errors: dict[tuple[str, int], int] = defaultdict(int)
        self.duration_count: dict[tuple[str, str], int] = defaultdict(int)
        self.duration_sum: dict[tuple[str, str], float] = defaultdict(float)
        self.duration_buckets: dict[tuple[str, str, float], int] = defaultdict(int)
        self.orders_created = 0
        self.failure_injections: dict[tuple[str, str], int] = defaultdict(int)

    def observe(self, method: str, path: str, status_code: int, duration: float) -> None:
        method = method.upper()
        route = normalize_path(path)
        self.requests[(method, route, status_code)] += 1
        self.duration_count[(method, route)] += 1
        self.duration_sum[(method, route)] += duration

        for bucket in (0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0):
            if duration <= bucket:
                self.duration_buckets[(method, route, bucket)] += 1

        if status_code >= 500:
            self.errors[(route, status_code)] += 1

    def record_order_created(self) -> None:
        self.orders_created += 1

    def record_injection(self, mode: str, reason: str) -> None:
        self.failure_injections[(mode, reason)] += 1

    def render_prometheus(self) -> str:
        lines = [
            "# HELP demo_orders_api_up Whether the orders-api process is running.",
            "# TYPE demo_orders_api_up gauge",
            "demo_orders_api_up 1",
            "# HELP demo_orders_api_info Static service information.",
            "# TYPE demo_orders_api_info gauge",
            f'demo_orders_api_info{{service="{SERVICE_NAME}",app_version="{APP_VERSION}"}} 1',
            "# HELP demo_orders_api_demo_mode Current demo failure mode.",
            "# TYPE demo_orders_api_demo_mode gauge",
        ]

        for mode in sorted(VALID_DEMO_MODES):
            value = 1 if mode == DEMO_MODE else 0
            lines.append(f'demo_orders_api_demo_mode{{mode="{mode}"}} {value}')

        lines.extend(
            [
                "# HELP demo_orders_api_dependency_mode Current simulated dependency mode.",
                "# TYPE demo_orders_api_dependency_mode gauge",
            ]
        )
        for mode in sorted(VALID_DEPENDENCY_MODES):
            value = 1 if mode == DEPENDENCY_MODE else 0
            lines.append(f'demo_orders_api_dependency_mode{{mode="{mode}"}} {value}')

        lines.extend(
            [
                "# HELP demo_orders_api_requests_total Total HTTP requests.",
                "# TYPE demo_orders_api_requests_total counter",
            ]
        )
        for (method, route, status), count in sorted(self.requests.items()):
            lines.append(
                f'demo_orders_api_requests_total{{method="{method}",path="{route}",status="{status}"}} {count}'
            )

        lines.extend(
            [
                "# HELP demo_orders_api_errors_total Total HTTP 5xx responses.",
                "# TYPE demo_orders_api_errors_total counter",
            ]
        )
        for (route, status), count in sorted(self.errors.items()):
            lines.append(f'demo_orders_api_errors_total{{path="{route}",status="{status}"}} {count}')

        lines.extend(
            [
                "# HELP demo_orders_api_request_duration_seconds HTTP request latency histogram.",
                "# TYPE demo_orders_api_request_duration_seconds histogram",
            ]
        )
        for (method, route), count in sorted(self.duration_count.items()):
            running_total = 0
            for bucket in (0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0):
                running_total = self.duration_buckets.get((method, route, bucket), running_total)
                lines.append(
                    f'demo_orders_api_request_duration_seconds_bucket{{method="{method}",path="{route}",le="{bucket}"}} {running_total}'
                )
            lines.append(
                f'demo_orders_api_request_duration_seconds_bucket{{method="{method}",path="{route}",le="+Inf"}} {count}'
            )
            lines.append(
                f'demo_orders_api_request_duration_seconds_sum{{method="{method}",path="{route}"}} {self.duration_sum[(method, route)]:.6f}'
            )
            lines.append(f'demo_orders_api_request_duration_seconds_count{{method="{method}",path="{route}"}} {count}')

        lines.extend(
            [
                "# HELP demo_orders_created_total Total demo orders created.",
                "# TYPE demo_orders_created_total counter",
                f"demo_orders_created_total {self.orders_created}",
                "# HELP demo_orders_api_failure_injections_total Total intentional demo failures or slowdowns.",
                "# TYPE demo_orders_api_failure_injections_total counter",
            ]
        )
        for (mode, reason), count in sorted(self.failure_injections.items()):
            lines.append(f'demo_orders_api_failure_injections_total{{mode="{mode}",reason="{reason}"}} {count}')

        lines.extend(
            [
                "# HELP demo_orders_api_process_start_time_seconds Unix start time of the process.",
                "# TYPE demo_orders_api_process_start_time_seconds gauge",
                f"demo_orders_api_process_start_time_seconds {self.started_at:.0f}",
            ]
        )

        return "\n".join(lines) + "\n"


metrics = Metrics()

orders = [
    {"id": 1001, "item": "Jungle Hoodie", "quantity": 1, "status": "paid"},
    {"id": 1002, "item": "Kubernetes Sticker Pack", "quantity": 3, "status": "packing"},
]
next_order_id = 1003


class OrderCreate(BaseModel):
    item: str = Field(default="Demo Coffee Beans", min_length=1, max_length=80)
    quantity: int = Field(default=1, ge=1, le=20)


@asynccontextmanager
async def lifespan(_: FastAPI):
    if STARTUP_CRASH:
        logger.critical(
            "startup crash requested",
            extra={"extra": {"event": "startup_crash", "reason": "STARTUP_CRASH=true"}},
        )
        raise RuntimeError("STARTUP_CRASH=true requested for CrashLoopBackOff demo")
    logger.info(
        "orders-api started",
        extra={"extra": {"event": "startup", "mode": DEMO_MODE, "dependency_mode": DEPENDENCY_MODE}},
    )
    yield
    logger.info("orders-api stopped", extra={"extra": {"event": "shutdown"}})


app = FastAPI(title="Demo Orders API", version=APP_VERSION, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_logging_and_metrics(request: Request, call_next):
    start = time.perf_counter()
    status_code = 500
    try:
        response = await call_next(request)
        status_code = response.status_code
        return response
    except Exception:
        status_code = 500
        logger.exception(
            "request failed unexpectedly",
            extra={"extra": {"event": "request_exception", "path": request.url.path}},
        )
        raise
    finally:
        duration = time.perf_counter() - start
        metrics.observe(request.method, request.url.path, status_code, duration)
        logger.info(
            "request completed",
            extra={
                "extra": {
                    "event": "http_request",
                    "method": request.method,
                    "path": normalize_path(request.url.path),
                    "status": status_code,
                    "duration_ms": round(duration * 1000, 2),
                    "client": request.client.host if request.client else None,
                }
            },
        )


def normalize_path(path: str) -> str:
    if path.startswith("/api/orders/"):
        return path
    if path == "/api/orders":
        return path
    if path in {"/healthz", "/readyz", "/metrics"}:
        return path
    return path


async def apply_demo_mode(endpoint: str) -> None:
    if endpoint in {"/healthz", "/readyz", "/metrics"}:
        return

    if DEMO_MODE == "slow":
        metrics.record_injection(DEMO_MODE, "global_slow_response")
        logger.warning(
            "demo mode injected slow response",
            extra={"extra": {"event": "failure_injection", "reason": "global_slow_response"}},
        )
        await asyncio.sleep(2.0)
        return

    if DEMO_MODE == "error":
        metrics.record_injection(DEMO_MODE, "global_error_response")
        logger.error(
            "demo mode injected error response",
            extra={"extra": {"event": "failure_injection", "reason": "global_error_response"}},
        )
        raise HTTPException(status_code=500, detail="DEMO_MODE=error forced this response")

    if DEMO_MODE == "unstable":
        roll = random.random()
        if roll < 0.35:
            metrics.record_injection(DEMO_MODE, "random_error_response")
            logger.error(
                "demo mode injected unstable error",
                extra={"extra": {"event": "failure_injection", "reason": "random_error_response"}},
            )
            raise HTTPException(status_code=500, detail="DEMO_MODE=unstable randomly failed")
        if roll < 0.7:
            metrics.record_injection(DEMO_MODE, "random_slow_response")
            logger.warning(
                "demo mode injected unstable latency",
                extra={"extra": {"event": "failure_injection", "reason": "random_slow_response"}},
            )
            await asyncio.sleep(1.2)


def active_dependency_mode(override: str | None) -> str:
    if override and override.lower() in VALID_DEPENDENCY_MODES:
        return override.lower()
    return DEPENDENCY_MODE


async def call_demo_dependency(name: str, mode: str | None = None) -> dict[str, Any]:
    dependency_mode = active_dependency_mode(mode)
    if dependency_mode == "normal":
        await asyncio.sleep(0.08)
        logger.info(
            "dependency call succeeded",
            extra={"extra": {"event": "dependency_call", "dependency": name, "status": "ok", "dependency_mode": dependency_mode}},
        )
        return {"dependency": name, "status": "ok", "latencyMs": 80}

    if dependency_mode == "slow":
        metrics.record_injection("dependency", "slow_dependency")
        logger.warning(
            "dependency call is slow",
            extra={"extra": {"event": "dependency_slow", "dependency": name, "dependency_mode": dependency_mode, "sleep_seconds": 2.5}},
        )
        await asyncio.sleep(2.5)
        return {"dependency": name, "status": "slow_ok", "latencyMs": 2500}

    if dependency_mode == "timeout":
        metrics.record_injection("dependency", "dependency_timeout")
        logger.error(
            "dependency call timed out",
            extra={"extra": {"event": "dependency_timeout", "dependency": name, "dependency_mode": dependency_mode, "timeout_ms": 3000}},
        )
        await asyncio.sleep(3.0)
        raise HTTPException(status_code=504, detail=f"{name} timed out")

    metrics.record_injection("dependency", "dependency_error")
    logger.error(
        "dependency returned error",
        extra={"extra": {"event": "dependency_error", "dependency": name, "dependency_mode": dependency_mode, "upstream_status": 503}},
    )
    raise HTTPException(status_code=503, detail=f"{name} returned 503")


@app.get("/healthz")
async def healthz() -> dict[str, Any]:
    return {"status": "ok", "service": SERVICE_NAME, "appVersion": APP_VERSION}


@app.get("/readyz")
async def readyz() -> JSONResponse:
    if DEMO_MODE == "error":
        return JSONResponse(
            status_code=503,
            content={
                "status": "not_ready",
                "reason": "DEMO_MODE=error",
                "service": SERVICE_NAME,
                "appVersion": APP_VERSION,
            },
        )
    if DEPENDENCY_MODE in {"timeout", "error"}:
        return JSONResponse(
            status_code=503,
            content={
                "status": "not_ready",
                "reason": f"DEPENDENCY_MODE={DEPENDENCY_MODE}",
                "service": SERVICE_NAME,
                "appVersion": APP_VERSION,
            },
        )
    return JSONResponse(
        content={
            "status": "ready",
            "service": SERVICE_NAME,
            "appVersion": APP_VERSION,
            "demoMode": DEMO_MODE,
            "dependencyMode": DEPENDENCY_MODE,
        }
    )


@app.get("/api/orders")
async def list_orders() -> dict[str, Any]:
    await apply_demo_mode("/api/orders")
    return {
        "orders": orders,
        "count": len(orders),
        "service": SERVICE_NAME,
        "appVersion": APP_VERSION,
        "demoMode": DEMO_MODE,
        "dependencyMode": DEPENDENCY_MODE,
    }


@app.post("/api/orders", status_code=201)
async def create_order(order: OrderCreate) -> dict[str, Any]:
    await apply_demo_mode("/api/orders")

    global next_order_id
    created = {
        "id": next_order_id,
        "item": order.item,
        "quantity": order.quantity,
        "status": "created",
    }
    next_order_id += 1
    orders.insert(0, created)
    metrics.record_order_created()
    logger.info(
        "order created",
        extra={"extra": {"event": "order_created", "order_id": created["id"], "item": created["item"]}},
    )
    return {"order": created, "count": len(orders)}


@app.get("/api/orders/slow")
async def slow_orders() -> dict[str, Any]:
    metrics.record_injection("endpoint", "intentional_slow_endpoint")
    logger.warning(
        "intentional slow endpoint called",
        extra={"extra": {"event": "intentional_slow_endpoint", "sleep_seconds": 3.0}},
    )
    await asyncio.sleep(3.0)
    return {"status": "slow_response_done", "orders": orders, "sleptSeconds": 3.0}


@app.get("/api/orders/error")
async def error_orders() -> dict[str, Any]:
    metrics.record_injection("endpoint", "intentional_error_endpoint")
    logger.error(
        "intentional error endpoint called",
        extra={"extra": {"event": "intentional_error_endpoint"}},
    )
    raise HTTPException(status_code=500, detail="Intentional demo error from /api/orders/error")


@app.get("/api/orders/checkout")
async def checkout_orders(mode: str | None = None) -> dict[str, Any]:
    await apply_demo_mode("/api/orders/checkout")
    dependency_mode = active_dependency_mode(mode)
    inventory = await call_demo_dependency("inventory-db", dependency_mode)
    payment = await call_demo_dependency("payment-api", dependency_mode)
    logger.info(
        "checkout completed",
        extra={"extra": {"event": "checkout_completed", "dependency_mode": dependency_mode}},
    )
    return {
        "status": "checkout_ready",
        "dependencies": [inventory, payment],
        "service": SERVICE_NAME,
        "appVersion": APP_VERSION,
        "dependencyMode": dependency_mode,
    }


@app.get("/api/orders/memory-pressure")
async def memory_pressure(mb: int = 96, hold_seconds: float = 3.0) -> dict[str, Any]:
    mb = max(1, min(mb, 512))
    hold_seconds = max(0.1, min(hold_seconds, 15.0))
    metrics.record_injection("resource", "memory_pressure")
    logger.warning(
        "memory pressure requested",
        extra={"extra": {"event": "memory_pressure", "megabytes": mb, "hold_seconds": hold_seconds}},
    )
    chunk = bytearray(mb * 1024 * 1024)
    try:
        await asyncio.sleep(hold_seconds)
    finally:
        del chunk
    return {"status": "memory_pressure_done", "allocatedMb": mb, "heldSeconds": hold_seconds}


@app.get("/metrics")
async def prometheus_metrics() -> PlainTextResponse:
    return PlainTextResponse(metrics.render_prometheus(), media_type="text/plain; version=0.0.4")

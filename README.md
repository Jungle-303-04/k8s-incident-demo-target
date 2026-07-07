# Kubernetes Incident Demo Target Service

Kubernetes 운영/진단 서비스 발표에서 관찰 대상으로 쓰기 위한 작은 데모 앱입니다.

이 레포는 실제 쇼핑몰을 만들기 위한 서비스가 아닙니다. `GreenCart Home`이라는 가상의 홈퍼니싱 쇼핑몰 UI를 통해 정상적인 사용자 흐름 안에서 Kubernetes 배포 변화와 장애 신호를 관찰하기 위한 "타겟 서비스"입니다.

## 쉬운 비유

이 데모는 작은 매장처럼 보면 됩니다.

- `storefront-web`: 손님이 보는 영어 기반 가상 홈퍼니싱 쇼핑몰 화면입니다. 손님은 room ideas를 보고, 상품을 add to bag 하거나 buy now 흐름을 시도합니다.
- `orders-api`: 매장 안쪽 주방입니다. 실제 주문 목록을 들고 있고, 주문 생성 요청을 처리합니다.
- Kubernetes `Deployment`: 같은 직원을 여러 명 세워두는 방식입니다. 한 명이 교대하거나 새 버전으로 바뀌어도 매장은 계속 돌아가야 합니다.
- Kubernetes `Service`: 손님이나 다른 직원이 "지금 어느 직원에게 말해야 하지?"를 몰라도 항상 같은 창구로 연결해 주는 안내 데스크입니다.
- 로그와 메트릭: 매장의 CCTV와 계산표입니다. 어떤 요청이 왔고, 얼마나 느렸고, 몇 번 실패했는지 확인합니다.

발표에서는 본 서비스가 이 매장을 지켜보면서 "새 버전이 배포됐다", "API가 느려졌다", "500 에러가 늘었다" 같은 상태를 설명하는 흐름을 보여줄 수 있습니다.

## 구성

```text
.
├── services
│   ├── storefront-web      # Node.js 웹 화면 + orders-api 프록시
│   └── orders-api          # FastAPI 주문 API + JSON 로그 + Prometheus 메트릭
├── deploy/k8s              # sandbox namespace용 Kustomize 배포 매니페스트
├── scripts                 # Windows PowerShell용 데모 스크립트
└── docker-compose.yml      # Kubernetes 없이 로컬에서 두 서비스 실행
```

## 라이브 데모 배포 기준

발표 환경에서는 이 레포를 플랫폼 콘솔의 레포 연결 위저드에 연결합니다.

- repo: `Jungle-303-04/k8s-incident-demo-target`
- branch: `main`
- manifest path: `deploy/k8s`
- namespace: `sandbox`
- public service: `storefront-web` `LoadBalancer`
- images:
  - `183548421506.dkr.ecr.ap-northeast-2.amazonaws.com/final-demo-target/orders-api:cb47853c0367`
  - `183548421506.dkr.ecr.ap-northeast-2.amazonaws.com/final-demo-target/storefront-web:cb47853c0367`

`deploy/k8s/kustomization.yaml`이 `namespace: sandbox`를 지정합니다. target cluster agent는 `sandbox` 안의 workload/service/configmap 쓰기만 허용하므로, 이 매니페스트는 별도 `Namespace` 리소스를 만들지 않습니다.

발표자는 쇼핑몰 URL 뒤에 `?demo=true`를 붙여 Scenario Console을 엽니다. 장애 유발은 PowerShell 스크립트보다 브라우저 Scenario Console을 우선 사용합니다.

```text
https://<storefront-load-balancer>/?demo=true
```

PowerShell 스크립트는 로컬/kind 리허설 또는 수동 백업 절차용 참고 자료입니다.

## 서비스 동작

### storefront-web

- `GreenCart Home` 콘셉트의 가상 홈퍼니싱 쇼핑몰 UI
- Shop by room, delivery/pickup 안내, view details, add to bag, buy now 같은 일반 쇼핑몰 흐름 제공
- 특정 사용자 행동이 내부적으로 catalog latency, catalog 500, inventory timeout 같은 운영 신호를 만듦
- 발표자용 Scenario Console은 `http://localhost:8080/?demo=true`에서 별도 화면으로 표시
- 공개 화면에는 운영 상태, 주문 목록, 런타임 값을 노출하지 않음
- Kubernetes rollout 데모의 `APP_VERSION` 값과 주문/신호 내역은 `?demo=true` Scenario Console에서만 확인

### orders-api

FastAPI 기반 API입니다.

- `GET /healthz`
- `GET /readyz`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/orders/slow`
- `GET /api/orders/error`
- `GET /api/orders/checkout`
- `GET /api/orders/memory-pressure`
- `GET /metrics`

JSON 로그를 표준 출력으로 남기고, Prometheus 형식 메트릭을 `/metrics`에서 노출합니다.

장애 모드는 `DEMO_MODE` 환경변수로 바꿉니다.

- `normal`: 정상 동작
- `slow`: 일반 주문 API 응답을 일부러 느리게 만듦
- `error`: 일반 주문 API가 500 에러를 반환하고 readiness도 실패
- `unstable`: 일부 요청은 느리고 일부 요청은 실패

## 로컬 실행: Docker Compose

필요 조건:

- Docker Desktop

실행:

```powershell
docker compose up --build
```

확인:

```powershell
# 웹 화면
Start-Process http://localhost:8080

# API 상태
Invoke-RestMethod http://localhost:8000/healthz
Invoke-RestMethod http://localhost:8000/api/orders

# 메트릭
curl.exe http://localhost:8000/metrics
```

장애 모드로 실행:

```powershell
$env:DEMO_MODE="slow"
docker compose up --build

$env:DEMO_MODE="error"
docker compose up --build

$env:DEMO_MODE="unstable"
docker compose up --build
```

정리:

```powershell
docker compose down
Remove-Item Env:\DEMO_MODE -ErrorAction SilentlyContinue
```

## 테스트 방법

레포를 받은 뒤에는 아래 순서로 확인하면 됩니다.

### 1. 정적 검증

애플리케이션 코드, PowerShell 스크립트, Docker Compose 설정, Kubernetes manifest가 깨지지 않았는지 먼저 확인합니다.

```powershell
node --check services\storefront-web\server.js
node --check services\storefront-web\public\app.js
py -3 -m py_compile services\orders-api\app\main.py

Get-ChildItem scripts -Filter *.ps1 | ForEach-Object {
  $null = [scriptblock]::Create((Get-Content -Raw -LiteralPath $_.FullName))
  "OK $($_.Name)"
}

docker compose config
kubectl kustomize deploy\k8s
```

### 2. 로컬 런타임 검증

두 서비스를 Docker Compose로 띄웁니다.

```powershell
docker compose up --build -d
```

API와 메트릭을 확인합니다.

```powershell
Invoke-RestMethod http://localhost:8000/healthz
Invoke-RestMethod http://localhost:8000/readyz
Invoke-RestMethod http://localhost:8000/api/orders
curl.exe http://localhost:8000/metrics
```

브라우저에서 화면을 확인합니다.

```powershell
Start-Process http://localhost:8080
Start-Process "http://localhost:8080/?demo=true"
```

확인 기준:

- `http://localhost:8080`: 일반 쇼핑몰처럼 보여야 하며 `APP_VERSION`, 주문 목록, API 연결 상태, 데모 컨트롤이 보이면 안 됩니다.
- `Add to bag`, `View details`, `Buy now`, `Request quote`를 눌렀을 때 공개 화면에는 쇼핑몰용 toast만 보여야 합니다.
- `http://localhost:8080/?demo=true`: 상품 페이지가 아니라 발표용 Scenario Console이 보여야 하며 시나리오 선택 카드, 런타임 값, 주문 신호, 장애 트리거 버튼, `Start selected scenario`가 보여야 합니다.

### 3. 장애 신호 검증

정상 쇼핑 흐름이 내부적으로 장애 신호를 만드는지 확인합니다.

```powershell
# 느린 상품 상세 조회
Measure-Command { Invoke-RestMethod http://localhost:8000/api/orders/slow }

# 의도적인 500 응답
try {
  Invoke-RestMethod http://localhost:8000/api/orders/error
} catch {
  $_.Exception.Response.StatusCode.value__
}

# 외부 의존성 timeout 시뮬레이션
try {
  Invoke-RestMethod "http://localhost:8000/api/orders/checkout?mode=timeout"
} catch {
  $_.Exception.Response.StatusCode.value__
}

# 메트릭 카운터 확인
curl.exe http://localhost:8000/metrics
```

정리:

```powershell
docker compose down
```

## Docker 이미지 빌드

```powershell
.\scripts\build-images.ps1
```

기본 태그는 `local`입니다.

```powershell
.\scripts\build-images.ps1 -Tag v1
```

생성되는 이미지:

- `final-demo-target/orders-api:local`
- `final-demo-target/storefront-web:local`

## kind에 배포

필요 조건:

- Docker Desktop 실행 중
- `kind`
- `kubectl`
- kind 클러스터가 이미 존재하거나, 아래처럼 생성

```powershell
kind create cluster
.\scripts\deploy-kind.ps1
```

스크립트가 하는 일:

1. 두 Docker 이미지를 빌드합니다.
2. kind 클러스터에 이미지를 로드합니다.
3. `deploy/k8s` 매니페스트를 적용합니다.
4. 두 Deployment의 rollout 완료를 기다립니다.

웹 화면 열기:

```powershell
kubectl -n sandbox port-forward service/storefront-web 8080:8080
Start-Process http://localhost:8080
```

API 메트릭 보기:

```powershell
kubectl -n sandbox port-forward service/orders-api 8000:8000
curl.exe http://localhost:8000/metrics
```

## 일반 Kubernetes에 배포

이미지 레지스트리에 푸시할 수 있는 환경이라면 이미지 이름을 바꿔서 적용합니다.

```powershell
docker build -t your-registry/orders-api:demo ./services/orders-api
docker build -t your-registry/storefront-web:demo ./services/storefront-web
docker push your-registry/orders-api:demo
docker push your-registry/storefront-web:demo

kubectl apply -k deploy/k8s
kubectl -n sandbox set image deployment/orders-api orders-api=your-registry/orders-api:demo
kubectl -n sandbox set image deployment/storefront-web storefront-web=your-registry/storefront-web:demo
kubectl -n sandbox rollout status deployment/orders-api
kubectl -n sandbox rollout status deployment/storefront-web
```

## 발표 시나리오

### 1. 정상 시나리오

목표: 웹 서비스가 API를 호출하고, 로그와 메트릭이 정상적으로 쌓이는 모습을 보여줍니다.

```powershell
kubectl -n sandbox get pods
kubectl -n sandbox port-forward service/storefront-web 8080:8080
```

브라우저에서 `http://localhost:8080`을 열고:

1. 추천 상품과 room section이 보이는지 확인
2. 일반 상품의 `Add to bag`, `Add`, 또는 `Buy now` 클릭
3. 공개 화면에는 장바구니 toast만 보이고, 주문 수/운영 상태가 노출되지 않는지 확인
4. 발표용 Scenario Console이 필요하면 `http://localhost:8080/?demo=true`에서 런타임 값과 주문 신호를 확인

로그:

```powershell
kubectl -n sandbox logs deployment/orders-api --tail=30
kubectl -n sandbox logs deployment/storefront-web --tail=30
```

메트릭:

```powershell
kubectl -n sandbox port-forward service/orders-api 8000:8000
curl.exe http://localhost:8000/metrics
```

관찰 포인트:

- `demo_orders_api_requests_total`
- `demo_orders_created_total`
- `demo_orders_api_request_duration_seconds_*`

### 2. 배포 시나리오

목표: 새 버전 배포와 rolling update를 화면에서 확인합니다.

```powershell
.\scripts\demo-rollout.ps1 -Version 2.0.0
kubectl -n sandbox get pods -w
```

`http://localhost:8080/?demo=true`를 새로고침하면 Scenario Console의 `APP_VERSION` 값이 `2.0.0`으로 바뀝니다.

직접 명령으로도 가능합니다.

```powershell
kubectl -n sandbox set env deployment/storefront-web APP_VERSION=2.1.0
kubectl -n sandbox rollout status deployment/storefront-web
```

관찰 포인트:

- 새 ReplicaSet 생성
- Pod 교체
- Scenario Console의 `APP_VERSION` 변화
- 서비스 주소는 그대로인데 내부 Pod만 바뀌는 점

### 3. 장애 시나리오

목표: 느림, 에러, 불안정 상태가 로그와 메트릭에 어떻게 나타나는지 보여줍니다.

느린 모드:

```powershell
.\scripts\demo-failure-mode.ps1 -Mode slow
```

브라우저에서 `Calm Weave Cover`의 `View details`를 누르면 상품 상세 조회가 느려집니다.

에러 모드:

```powershell
.\scripts\demo-failure-mode.ps1 -Mode error
```

브라우저에서 `LUMA Adaptive Lamp`의 `View details`를 누르면 상품 상세 API 실패를 화면에서 볼 수 있습니다. `DEMO_MODE=error`에서는 readiness probe도 실패합니다.

불안정 모드:

```powershell
.\scripts\demo-failure-mode.ps1 -Mode unstable
```

요청을 여러 번 누르면 어떤 요청은 느리고 어떤 요청은 실패합니다.

정상 복구:

```powershell
.\scripts\demo-failure-mode.ps1 -Mode normal
```

관찰 포인트:

- JSON 로그의 `event`, `status`, `duration_ms`, `demo_mode`
- `/metrics`의 `demo_orders_api_errors_total`
- `/metrics`의 `demo_orders_api_failure_injections_total`
- `/metrics`의 latency histogram
- `kubectl get pods`에서 readiness 변화

반복 트래픽 만들기:

```powershell
# storefront-web 프록시를 통해 정상/느림/에러 요청을 섞어서 보냅니다.
.\scripts\demo-traffic.ps1 -Scenario mixed -Requests 30

# orders-api에 직접 느린 요청만 보냅니다.
.\scripts\demo-traffic.ps1 -BaseUrl http://localhost:8000 -Target orders-api -Scenario slow -Requests 10
```

이 스크립트는 발표 중 로그와 메트릭에 실패율, 지연 시간, 500 응답을 빠르게 쌓을 때 사용합니다.

점진적 장애 만들기:

```powershell
# 정상 -> 지연 증가 -> 간헐 500 -> 심각 장애 순서로 요청 비율과 빈도를 올립니다.
.\scripts\demo-incident-ramp.ps1

# 발표 리허설에서 더 강한 신호가 필요하면 요청량을 2배로 늘립니다.
.\scripts\demo-incident-ramp.ps1 -RequestMultiplier 2
```

브라우저에서 바로 실행하려면 `http://localhost:8080/?demo=true` Scenario Console을 열고 시나리오 카드를 선택한 뒤 `Start selected scenario`를 누릅니다. 콘솔에는 점진적 트래픽 장애, dependency brownout, checkout timeout spike, catalog latency, catalog 5xx spike, write path degradation, resource pressure, recovery verification 시나리오가 준비되어 있습니다. 실행된 요청은 `orders-api` 로그와 `/metrics`에 신호를 쌓습니다.

발표에서는 이 램프 스크립트를 먼저 쓰는 것이 자연스럽습니다. 서비스가 처음부터 바로 망가지는 것이 아니라, 정상 요청 사이에 느린 요청이 생기고, 그다음 500 응답이 섞이며, 마지막에는 운영자가 인시던트로 봐야 할 만큼 실패율이 올라가는 흐름을 보여줍니다.

## 현실적인 장애 시나리오 모음

발표에서는 아래 중 2~3개만 골라 보여주는 것이 좋습니다. 각 스크립트는 같은 `-Mode normal` 복구 명령을 함께 제공합니다.

| 시나리오 | 실제 상황 | 실행 |
| --- | --- | --- |
| 점진적 트래픽 장애 | 트래픽이 늘며 p95 latency와 5xx가 같이 증가 | `.\scripts\demo-incident-ramp.ps1` |
| 외부 API/DB 장애 | 결제 API, 재고 DB, 외부 dependency가 느리거나 timeout | `.\scripts\demo-dependency-mode.ps1 -Mode timeout` |
| 잘못된 설정 배포 | `ORDERS_API_URL` 오타로 frontend가 backend를 못 찾음 | `.\scripts\demo-config-failure.ps1 -Mode bad-url` |
| readiness 실패 | 앱은 떠 있지만 Kubernetes가 트래픽을 보내면 안 된다고 판단 | `.\scripts\demo-failure-mode.ps1 -Mode error` |
| CrashLoopBackOff | 잘못된 환경변수/시작 설정으로 컨테이너가 계속 재시작 | `.\scripts\demo-crashloop.ps1 -Mode crash` |
| ImagePullBackOff | 존재하지 않는 이미지 태그를 배포 | `.\scripts\demo-image-pullbackoff.ps1 -Mode broken` |
| 메모리 압박 | 요청 처리 중 메모리 사용량이 치솟음 | `.\scripts\demo-memory-pressure.ps1 -Megabytes 96` |
| Service selector 오류 | Pod는 Running인데 Service endpoint가 사라져 503/502 발생 | `.\scripts\demo-service-selector.ps1 -Mode broken` |

외부 API/DB 장애는 화면의 `ERGO Mesh Chair` `Buy now`와 `STACK Storage Cube 6P` `Add to bag` 흐름으로 확인합니다. 발표용 Scenario Console을 보고 싶다면 `http://localhost:8080/?demo=true`로 접속합니다.

```powershell
.\scripts\demo-dependency-mode.ps1 -Mode slow
.\scripts\demo-dependency-mode.ps1 -Mode timeout

# readiness까지 실패하는 cluster-wide dependency 장애가 필요할 때만 사용합니다.
.\scripts\demo-dependency-mode.ps1 -Mode timeout -SetClusterMode
.\scripts\demo-dependency-mode.ps1 -Mode normal -SetClusterMode
```

설정 배포 오류는 `storefront-web`이 잘못된 backend 주소를 바라보는 상황입니다.

```powershell
.\scripts\demo-config-failure.ps1 -Mode bad-url
.\scripts\demo-config-failure.ps1 -Mode normal
```

Kubernetes 자체 장애는 `kubectl get pods`, `kubectl describe pod`, `kubectl get endpoints`로 보여주는 것이 이해하기 쉽습니다.

```powershell
.\scripts\demo-crashloop.ps1 -Mode crash
.\scripts\demo-crashloop.ps1 -Mode normal

.\scripts\demo-image-pullbackoff.ps1 -Mode broken
.\scripts\demo-image-pullbackoff.ps1 -Mode normal

.\scripts\demo-service-selector.ps1 -Mode broken
.\scripts\demo-service-selector.ps1 -Mode normal
```

## 빠른 명령 모음

```powershell
kubectl -n sandbox get deploy,rs,pods,svc
kubectl -n sandbox describe deployment/orders-api
kubectl -n sandbox logs deployment/orders-api --tail=50
kubectl -n sandbox logs deployment/storefront-web --tail=50
kubectl -n sandbox rollout history deployment/storefront-web
kubectl -n sandbox rollout undo deployment/storefront-web
```

## 설계 의도

- DB, 인증, 메시지 큐를 넣지 않았습니다.
- 외부 SaaS에 의존하지 않습니다.
- 모든 상태는 메모리 안에만 있습니다.
- 장애는 운영 사고가 아니라 발표용 신호로 일부러 만듭니다.
- Windows PowerShell에서 복사해 실행하기 쉬운 명령을 우선했습니다.

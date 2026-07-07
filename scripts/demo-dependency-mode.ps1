param(
    [ValidateSet("normal", "slow", "timeout", "error")]
    [string]$Mode = "normal",
    [string]$BaseUrl = "http://localhost:8080",
    [int]$Requests = 8,
    [int]$DelayMilliseconds = 400,
    [string]$Namespace = "demo-target",
    [switch]$SetClusterMode
)

$ErrorActionPreference = "Stop"

if ($SetClusterMode) {
    kubectl -n $Namespace create configmap demo-target-config `
        --from-literal=DEMO_MODE=normal `
        --from-literal=DEPENDENCY_MODE=$Mode `
        --from-literal=ORDERS_API_URL=http://orders-api:8000 `
        --dry-run=client -o yaml | kubectl apply -f -

    kubectl -n $Namespace rollout restart deployment/orders-api

    if ($Mode -in @("normal", "slow")) {
        kubectl -n $Namespace rollout status deployment/orders-api
    } else {
        Start-Sleep -Seconds 8
        kubectl -n $Namespace get pods -l app.kubernetes.io/name=orders-api
    }

    Write-Host "orders-api DEPENDENCY_MODE is now '$Mode'."
    Write-Host "Recovery:"
    Write-Host "  .\scripts\demo-dependency-mode.ps1 -Mode normal -SetClusterMode"
    exit 0
}

Write-Host "Generating dependency-mode checkout traffic"
Write-Host "  base url : $BaseUrl"
Write-Host "  mode     : $Mode"
Write-Host "  requests : $Requests"
Write-Host ""

for ($i = 1; $i -le $Requests; $i++) {
    $timer = [System.Diagnostics.Stopwatch]::StartNew()
    $url = "$BaseUrl/api-proxy/orders/checkout?mode=$Mode"
    try {
        $response = Invoke-WebRequest -Uri $url -TimeoutSec 20 -ErrorAction Stop
        $timer.Stop()
        Write-Host ("[{0}/{1}] OK {2}ms status={3}" -f $i, $Requests, [math]::Round($timer.Elapsed.TotalMilliseconds, 0), [int]$response.StatusCode)
    }
    catch {
        $timer.Stop()
        $status = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { "no-status" }
        Write-Host ("[{0}/{1}] FAIL {2}ms status={3} {4}" -f $i, $Requests, [math]::Round($timer.Elapsed.TotalMilliseconds, 0), $status, $_.Exception.Message)
    }
    Start-Sleep -Milliseconds $DelayMilliseconds
}

Write-Host ""
Write-Host "Try:"
Write-Host "  kubectl -n $Namespace logs deployment/orders-api --tail=50"
Write-Host "  kubectl -n $Namespace port-forward service/storefront-web 8080:8080"
Write-Host "  Open http://localhost:8080 and click '결제 확인'"
Write-Host "Optional cluster-wide readiness demo:"
Write-Host "  .\scripts\demo-dependency-mode.ps1 -Mode timeout -SetClusterMode"

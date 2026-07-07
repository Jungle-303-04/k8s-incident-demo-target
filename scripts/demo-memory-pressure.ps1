param(
    [string]$BaseUrl = "http://localhost:8080",
    [int]$Megabytes = 96,
    [int]$Requests = 3,
    [int]$HoldSeconds = 3,
    [int]$DelayMilliseconds = 500
)

$ErrorActionPreference = "Stop"

Write-Host "Generating memory pressure through storefront-web"
Write-Host "  base url  : $BaseUrl"
Write-Host "  megabytes : $Megabytes"
Write-Host "  requests  : $Requests"
Write-Host ""

for ($i = 1; $i -le $Requests; $i++) {
    $timer = [System.Diagnostics.Stopwatch]::StartNew()
    $url = "$BaseUrl/api-proxy/orders/memory-pressure?mb=$Megabytes&hold_seconds=$HoldSeconds"
    try {
        $response = Invoke-WebRequest -Uri $url -TimeoutSec 30 -ErrorAction Stop
        $timer.Stop()
        Write-Host ("[{0}/{1}] OK {2}ms status={3}" -f $i, $Requests, [math]::Round($timer.Elapsed.TotalMilliseconds, 0), [int]$response.StatusCode)
    }
    catch {
        $timer.Stop()
        Write-Host ("[{0}/{1}] FAIL {2}ms {3}" -f $i, $Requests, [math]::Round($timer.Elapsed.TotalMilliseconds, 0), $_.Exception.Message)
    }
    Start-Sleep -Milliseconds $DelayMilliseconds
}

Write-Host ""
Write-Host "Try:"
Write-Host "  kubectl -n demo-target top pod"
Write-Host "  kubectl -n demo-target logs deployment/orders-api --tail=50"
Write-Host "For an actual OOM-style demo, run with a higher -Megabytes value carefully."

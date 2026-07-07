param(
    [ValidateSet("normal", "crash")]
    [string]$Mode = "crash",
    [string]$Namespace = "demo-target"
)

$ErrorActionPreference = "Stop"

if ($Mode -eq "crash") {
    kubectl -n $Namespace set env deployment/orders-api STARTUP_CRASH=true
    Start-Sleep -Seconds 12
    kubectl -n $Namespace get pods -l app.kubernetes.io/name=orders-api
    Write-Host "orders-api startup crash is enabled. Pods should move toward CrashLoopBackOff."
} else {
    kubectl -n $Namespace set env deployment/orders-api STARTUP_CRASH-
    kubectl -n $Namespace rollout restart deployment/orders-api
    kubectl -n $Namespace rollout status deployment/orders-api
    Write-Host "orders-api startup crash is disabled."
}

Write-Host "Try:"
Write-Host "  kubectl -n $Namespace describe pod -l app.kubernetes.io/name=orders-api"
Write-Host "  kubectl -n $Namespace logs deployment/orders-api --tail=50"
Write-Host "Recovery:"
Write-Host "  .\scripts\demo-crashloop.ps1 -Mode normal"

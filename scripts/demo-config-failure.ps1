param(
    [ValidateSet("normal", "bad-url")]
    [string]$Mode = "bad-url",
    [string]$Namespace = "demo-target"
)

$ErrorActionPreference = "Stop"

$ordersApiUrl = if ($Mode -eq "bad-url") {
    "http://orders-api-missing:8000"
} else {
    "http://orders-api:8000"
}

kubectl -n $Namespace create configmap demo-target-config `
    --from-literal=DEMO_MODE=normal `
    --from-literal=DEPENDENCY_MODE=normal `
    --from-literal=ORDERS_API_URL=$ordersApiUrl `
    --dry-run=client -o yaml | kubectl apply -f -

kubectl -n $Namespace rollout restart deployment/storefront-web

if ($Mode -eq "normal") {
    kubectl -n $Namespace rollout status deployment/storefront-web
} else {
    Start-Sleep -Seconds 8
    kubectl -n $Namespace get pods -l app.kubernetes.io/name=storefront-web
}

Write-Host "storefront-web ORDERS_API_URL is now '$ordersApiUrl'."
Write-Host "Try:"
Write-Host "  kubectl -n $Namespace logs deployment/storefront-web --tail=50"
Write-Host "  kubectl -n $Namespace port-forward service/storefront-web 8080:8080"
Write-Host "  Open http://localhost:8080 and click '주문 새로고침'"
Write-Host "Recovery:"
Write-Host "  .\scripts\demo-config-failure.ps1 -Mode normal"

param(
    [ValidateSet("normal", "slow", "error", "unstable")]
    [string]$Mode = "normal",
    [string]$Namespace = "demo-target"
)

$ErrorActionPreference = "Stop"

kubectl -n $Namespace create configmap demo-target-config `
    --from-literal=DEMO_MODE=$Mode `
    --from-literal=DEPENDENCY_MODE=normal `
    --from-literal=ORDERS_API_URL=http://orders-api:8000 `
    --dry-run=client -o yaml | kubectl apply -f -

kubectl -n $Namespace rollout restart deployment/orders-api
kubectl -n $Namespace rollout status deployment/orders-api

Write-Host "orders-api DEMO_MODE is now '$Mode'."
Write-Host "Try:"
Write-Host "  kubectl -n $Namespace logs deployment/orders-api --tail=30"
Write-Host "  kubectl -n $Namespace port-forward service/orders-api 8000:8000"
Write-Host "  curl.exe http://localhost:8000/metrics"

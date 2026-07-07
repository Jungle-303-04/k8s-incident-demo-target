param(
    [ValidateSet("normal", "broken")]
    [string]$Mode = "broken",
    [string]$Namespace = "demo-target"
)

$ErrorActionPreference = "Stop"

$selectorValue = if ($Mode -eq "broken") { "orders-api-missing" } else { "orders-api" }
$patch = @{
    spec = @{
        selector = @{
            "app.kubernetes.io/name" = $selectorValue
        }
    }
} | ConvertTo-Json -Depth 5 -Compress

kubectl -n $Namespace patch service orders-api --type merge -p $patch
Start-Sleep -Seconds 3

Write-Host "orders-api Service selector now points to '$selectorValue'."
Write-Host "Current Service and Endpoints:"
kubectl -n $Namespace get service orders-api -o wide
kubectl -n $Namespace get endpoints orders-api

Write-Host "Try:"
Write-Host "  kubectl -n $Namespace port-forward service/storefront-web 8080:8080"
Write-Host "  Open http://localhost:8080 and click '주문 새로고침'"
Write-Host "Recovery:"
Write-Host "  .\scripts\demo-service-selector.ps1 -Mode normal"

param(
    [string]$Version = "2.0.0",
    [string]$Namespace = "sandbox"
)

$ErrorActionPreference = "Stop"

kubectl -n $Namespace set env deployment/storefront-web APP_VERSION=$Version
kubectl -n $Namespace rollout status deployment/storefront-web

Write-Host "storefront-web is now showing APP_VERSION=$Version."
Write-Host "Refresh http://localhost:8080 after port-forwarding service/storefront-web."


param(
    [string]$ClusterName = "kind",
    [string]$Tag = "local"
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

& (Join-Path $PSScriptRoot "build-images.ps1") -Tag $Tag

kind load docker-image "final-demo-target/orders-api:$Tag" --name $ClusterName
kind load docker-image "final-demo-target/storefront-web:$Tag" --name $ClusterName

kubectl create namespace sandbox --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -k (Join-Path $Root "deploy/k8s")
kubectl -n sandbox rollout status deployment/orders-api
kubectl -n sandbox rollout status deployment/storefront-web

Write-Host ""
Write-Host "Demo target is deployed."
Write-Host "Open the storefront with:"
Write-Host "  kubectl -n sandbox port-forward service/storefront-web 8080:8080"
Write-Host "Then browse:"
Write-Host "  http://localhost:8080"

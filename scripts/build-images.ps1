param(
    [string]$Tag = "local"
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

docker build -t "final-demo-target/orders-api:$Tag" (Join-Path $Root "services/orders-api")
docker build -t "final-demo-target/storefront-web:$Tag" (Join-Path $Root "services/storefront-web")

Write-Host "Built images:"
Write-Host "  final-demo-target/orders-api:$Tag"
Write-Host "  final-demo-target/storefront-web:$Tag"


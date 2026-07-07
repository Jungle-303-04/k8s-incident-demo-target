param(
    [ValidateSet("normal", "broken")]
    [string]$Mode = "broken",
    [string]$Namespace = "sandbox"
)

$ErrorActionPreference = "Stop"

$image = if ($Mode -eq "broken") {
    "final-demo-target/orders-api:missing-demo-tag"
} else {
    "183548421506.dkr.ecr.ap-northeast-2.amazonaws.com/final-demo-target/orders-api:cb47853c0367"
}

kubectl -n $Namespace set image deployment/orders-api orders-api=$image

if ($Mode -eq "normal") {
    kubectl -n $Namespace rollout status deployment/orders-api
} else {
    Start-Sleep -Seconds 12
    kubectl -n $Namespace get pods -l app.kubernetes.io/name=orders-api
}

Write-Host "orders-api image is now '$image'."
Write-Host "Try:"
Write-Host "  kubectl -n $Namespace describe pod -l app.kubernetes.io/name=orders-api"
Write-Host "Recovery:"
Write-Host "  .\scripts\demo-image-pullbackoff.ps1 -Mode normal"

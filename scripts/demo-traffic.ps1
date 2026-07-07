param(
    [string]$BaseUrl = "http://localhost:8080",
    [ValidateSet("storefront", "orders-api")]
    [string]$Target = "storefront",
    [ValidateSet("normal", "slow", "error", "mixed")]
    [string]$Scenario = "mixed",
    [int]$Requests = 20,
    [int]$DelayMilliseconds = 300
)

$ErrorActionPreference = "Stop"

function Get-DemoPath {
    param(
        [int]$Index,
        [string]$ScenarioName,
        [string]$TargetName
    )

    $prefix = if ($TargetName -eq "orders-api") { "/api/orders" } else { "/api-proxy/orders" }

    if ($ScenarioName -eq "normal") {
        if ($Index % 4 -eq 0) {
            return @{ Path = $prefix; Method = "POST"; Body = @{ item = "Demo Traffic $Index"; quantity = 1 } }
        }
        return @{ Path = $prefix; Method = "GET"; Body = $null }
    }

    if ($ScenarioName -eq "slow") {
        return @{ Path = "$prefix/slow"; Method = "GET"; Body = $null }
    }

    if ($ScenarioName -eq "error") {
        return @{ Path = "$prefix/error"; Method = "GET"; Body = $null }
    }

    $slot = $Index % 6
    if ($slot -eq 0) {
        return @{ Path = "$prefix/error"; Method = "GET"; Body = $null }
    }
    if ($slot -eq 3) {
        return @{ Path = "$prefix/slow"; Method = "GET"; Body = $null }
    }
    if ($slot -eq 4) {
        return @{ Path = $prefix; Method = "POST"; Body = @{ item = "Demo Traffic $Index"; quantity = 1 } }
    }
    return @{ Path = $prefix; Method = "GET"; Body = $null }
}

function Invoke-DemoRequest {
    param(
        [string]$Url,
        [string]$Method,
        [object]$Body
    )

    $timer = [System.Diagnostics.Stopwatch]::StartNew()
    $status = 0
    $ok = $false
    $errorText = $null

    try {
        $args = @{
            Uri = $Url
            Method = $Method
            TimeoutSec = 15
            ErrorAction = "Stop"
        }
        if ($null -ne $Body) {
            $args.ContentType = "application/json"
            $args.Body = ($Body | ConvertTo-Json -Compress)
        }
        $response = Invoke-WebRequest @args
        $status = [int]$response.StatusCode
        $ok = $status -lt 400
    }
    catch {
        $response = $_.Exception.Response
        if ($null -ne $response) {
            $status = [int]$response.StatusCode
        }
        $errorText = $_.Exception.Message
    }
    finally {
        $timer.Stop()
    }

    [pscustomobject]@{
        ok = $ok
        status = $status
        duration_ms = [math]::Round($timer.Elapsed.TotalMilliseconds, 0)
        error = $errorText
    }
}

Write-Host "Generating demo traffic"
Write-Host "  base url : $BaseUrl"
Write-Host "  target   : $Target"
Write-Host "  scenario : $Scenario"
Write-Host "  requests : $Requests"
Write-Host ""

for ($i = 1; $i -le $Requests; $i++) {
    $request = Get-DemoPath -Index $i -ScenarioName $Scenario -TargetName $Target
    $url = "$BaseUrl$($request.Path)"
    $result = Invoke-DemoRequest -Url $url -Method $request.Method -Body $request.Body
    $label = if ($result.ok) { "OK" } else { "FAIL" }
    $statusLabel = if ($result.status -eq 0) { "no-status" } else { $result.status }
    Write-Host ("[{0}/{1}] {2} {3} {4} {5}ms {6}" -f $i, $Requests, $label, $request.Method, $request.Path, $result.duration_ms, $statusLabel)
    if ($result.error) {
        Write-Host "        $($result.error)"
    }
    Start-Sleep -Milliseconds $DelayMilliseconds
}

Write-Host ""
Write-Host "Next checks:"
Write-Host "  kubectl -n demo-target logs deployment/orders-api --tail=50"
Write-Host "  kubectl -n demo-target port-forward service/orders-api 8000:8000"
Write-Host "  curl.exe http://localhost:8000/metrics"

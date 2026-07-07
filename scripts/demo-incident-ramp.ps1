param(
    [string]$BaseUrl = "http://localhost:8080",
    [ValidateSet("storefront", "orders-api")]
    [string]$Target = "storefront",
    [ValidateRange(1, 10)]
    [int]$RequestMultiplier = 1,
    [int]$PhasePauseSeconds = 2,
    [switch]$IncludeRecovery
)

$ErrorActionPreference = "Stop"

function Get-RequestPrefix {
    param([string]$TargetName)
    if ($TargetName -eq "orders-api") {
        return "/api/orders"
    }
    return "/api-proxy/orders"
}

function New-DemoRequest {
    param(
        [int]$Index,
        [hashtable]$Phase,
        [string]$TargetName
    )

    $prefix = Get-RequestPrefix -TargetName $TargetName
    $roll = Get-Random -Minimum 1 -Maximum 101
    $errorLimit = [int]$Phase.ErrorPercent
    $slowLimit = $errorLimit + [int]$Phase.SlowPercent

    if ($roll -le $errorLimit) {
        return @{ Method = "GET"; Path = "$prefix/error"; Body = $null; Kind = "error" }
    }
    if ($roll -le $slowLimit) {
        return @{ Method = "GET"; Path = "$prefix/slow"; Body = $null; Kind = "slow" }
    }
    if ($Index % 5 -eq 0) {
        return @{
            Method = "POST"
            Path = $prefix
            Body = @{ item = "Ramp Order $($Phase.Name) $Index"; quantity = 1 }
            Kind = "write"
        }
    }
    return @{ Method = "GET"; Path = $prefix; Body = $null; Kind = "read" }
}

function Invoke-RampRequest {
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
            TimeoutSec = 20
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

function Write-PhaseSummary {
    param(
        [string]$PhaseName,
        [object[]]$Results
    )

    if ($Results.Count -eq 0) {
        return
    }

    $failures = @($Results | Where-Object { -not $_.ok })
    $durations = @($Results | ForEach-Object { $_.duration_ms } | Sort-Object)
    $average = [math]::Round(($durations | Measure-Object -Average).Average, 0)
    $p95Index = [math]::Min($durations.Count - 1, [math]::Max(0, [math]::Ceiling($durations.Count * 0.95) - 1))
    $p95 = $durations[$p95Index]
    $statusCounts = ($Results | Group-Object status | Sort-Object Name | ForEach-Object { "$($_.Name)=$($_.Count)" }) -join ", "

    Write-Host ""
    Write-Host ("Phase summary: {0}" -f $PhaseName)
    Write-Host ("  requests={0} failures={1} avg_ms={2} p95_ms={3}" -f $Results.Count, $failures.Count, $average, $p95)
    Write-Host ("  statuses: {0}" -f $statusCounts)
}

$phases = @(
    @{
        Name = "1-baseline"
        Description = "Normal user traffic. This is the comparison point."
        Requests = 8
        DelayMilliseconds = 500
        SlowPercent = 0
        ErrorPercent = 0
    },
    @{
        Name = "2-latency-creep"
        Description = "Traffic increases and some requests become slow."
        Requests = 12
        DelayMilliseconds = 350
        SlowPercent = 20
        ErrorPercent = 0
    },
    @{
        Name = "3-intermittent-errors"
        Description = "Slow requests continue and occasional 500s begin."
        Requests = 18
        DelayMilliseconds = 250
        SlowPercent = 25
        ErrorPercent = 10
    },
    @{
        Name = "4-degraded-service"
        Description = "Users see a mix of slow responses and failed orders."
        Requests = 24
        DelayMilliseconds = 180
        SlowPercent = 30
        ErrorPercent = 25
    },
    @{
        Name = "5-incident-window"
        Description = "The incident is obvious: high request rate plus many failures."
        Requests = 30
        DelayMilliseconds = 120
        SlowPercent = 35
        ErrorPercent = 40
    }
)

if ($IncludeRecovery) {
    $phases += @{
        Name = "6-recovery-check"
        Description = "Normal traffic after the operator applies recovery."
        Requests = 10
        DelayMilliseconds = 400
        SlowPercent = 0
        ErrorPercent = 0
    }
}

Write-Host "Starting gradual incident ramp"
Write-Host "  base url           : $BaseUrl"
Write-Host "  target             : $Target"
Write-Host "  request multiplier : $RequestMultiplier"
Write-Host ""

foreach ($phase in $phases) {
    $requestCount = [int]$phase.Requests * $RequestMultiplier
    Write-Host ""
    Write-Host ("=== {0} ===" -f $phase.Name)
    Write-Host ("{0}" -f $phase.Description)
    Write-Host ("requests={0} slow_percent={1} error_percent={2} delay_ms={3}" -f $requestCount, $phase.SlowPercent, $phase.ErrorPercent, $phase.DelayMilliseconds)

    $phaseResults = @()
    for ($i = 1; $i -le $requestCount; $i++) {
        $request = New-DemoRequest -Index $i -Phase $phase -TargetName $Target
        $url = "$BaseUrl$($request.Path)"
        $result = Invoke-RampRequest -Url $url -Method $request.Method -Body $request.Body
        $phaseResults += $result
        $label = if ($result.ok) { "OK" } else { "FAIL" }
        $statusLabel = if ($result.status -eq 0) { "no-status" } else { $result.status }
        Write-Host ("[{0}/{1}] {2} {3,-5} {4,-24} {5,5}ms {6}" -f $i, $requestCount, $label, $request.Method, $request.Kind, $result.duration_ms, $statusLabel)
        Start-Sleep -Milliseconds ([int]$phase.DelayMilliseconds)
    }
    Write-PhaseSummary -PhaseName $phase.Name -Results $phaseResults

    if ($PhasePauseSeconds -gt 0) {
        Start-Sleep -Seconds $PhasePauseSeconds
    }
}

Write-Host ""
Write-Host "Next checks:"
Write-Host "  kubectl -n demo-target logs deployment/orders-api --tail=80"
Write-Host "  kubectl -n demo-target port-forward service/orders-api 8000:8000"
Write-Host "  curl.exe http://localhost:8000/metrics"
Write-Host ""
Write-Host "Optional final outage step:"
Write-Host "  .\scripts\demo-failure-mode.ps1 -Mode error"
Write-Host ""
Write-Host "Recovery:"
Write-Host "  .\scripts\demo-failure-mode.ps1 -Mode normal"

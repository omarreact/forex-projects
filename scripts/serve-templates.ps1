# Starts one python -m http.server per Webflow template, each in its own PowerShell window.
# Paths are resolved from this script's folder, not from hard-coded absolute paths.

$ErrorActionPreference = "Stop"

function Test-PortFree {
    param([int]$Port)

    $listener = $null
    try {
        $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
        $listener.Start()
        return $true
    }
    catch {
        return $false
    }
    finally {
        if ($null -ne $listener) {
            $listener.Stop()
        }
    }
}

function Get-AvailablePort {
    param(
        [int]$PreferredPort,
        [System.Collections.Generic.HashSet[int]]$Reserved
    )

    $port = $PreferredPort
    while ($true) {
        if ($Reserved.Contains($port)) {
            Write-Host "Port $port is already reserved for another preview. Picking the next free port."
            $port++
            continue
        }
        if (-not (Test-PortFree -Port $port)) {
            Write-Host "Port $port is already in use. Picking the next free port."
            $port++
            continue
        }
        if ($port -gt 65535) {
            throw "No free TCP port found starting at $PreferredPort."
        }
        return $port
    }
}

$projectRoot = Split-Path -Parent $PSScriptRoot
$reserved = [System.Collections.Generic.HashSet[int]]::new()

$templates = @(
    @{
        Site          = "greylabelbroker-com"
        Template      = "kovra-site"
        Relative      = "sites\greylabelbroker-com\template\kovra-site"
        PreferredPort = 3001
    },
    @{
        Site          = "greylabelforex-org"
        Template      = "sinora"
        Relative      = "sites\greylabelforex-org\template\sinora"
        PreferredPort = 3002
    },
    @{
        Site          = "forexbrokertech-net"
        Template      = "introx1"
        Relative      = "sites\forexbrokertech-net\template\introx1"
        PreferredPort = 3003
    },
    @{
        Site          = "forexbrokertechnology-com"
        Template      = "fundoro"
        Relative      = "sites\forexbrokertechnology-com\template\fundoro"
        PreferredPort = 3004
    }
)

foreach ($item in $templates) {
    $dir = Join-Path $projectRoot $item.Relative
    if (-not (Test-Path -LiteralPath $dir)) {
        Write-Host "ERROR: template folder not found: $dir"
        continue
    }

    $port = Get-AvailablePort -PreferredPort $item.PreferredPort -Reserved $reserved
    [void]$reserved.Add($port)

    if ($port -ne $item.PreferredPort) {
        Write-Host "$($item.Site): preferred port $($item.PreferredPort) was not free; using $port."
    }

    $dirEscaped = $dir.Replace("'", "''")
    $title = "preview $($item.Site) :$port"
    $command = @"
`$Host.UI.RawUI.WindowTitle = '$title'
Set-Location -LiteralPath '$dirEscaped'
Write-Host 'Serving $($item.Site) / $($item.Template)'
Write-Host 'Folder: $dirEscaped'
Write-Host 'URL: http://localhost:$port/'
python -m http.server $port
"@

    Start-Process -FilePath "powershell.exe" -WorkingDirectory $dir -ArgumentList @(
        "-NoExit",
        "-NoProfile",
        "-ExecutionPolicy", "Bypass",
        "-Command", $command
    )

    Write-Host "STARTED site=$($item.Site) template=$($item.Template) port=$port url=http://localhost:$port/"
}

Write-Host "Done. Close each preview window to stop that server."

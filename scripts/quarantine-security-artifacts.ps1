[CmdletBinding()]
param(
    [switch]$PlanOnly
)

$ErrorActionPreference = 'Stop'

$workspaceRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')).TrimEnd(
    [IO.Path]::DirectorySeparatorChar,
    [IO.Path]::AltDirectorySeparatorChar
)
$workspacePrefix = $workspaceRoot + [IO.Path]::DirectorySeparatorChar
$quarantineRelativeRoot = 'artifacts\quarantine\2026-08-15-phase1'
$quarantineRoot = [IO.Path]::GetFullPath((Join-Path $workspaceRoot $quarantineRelativeRoot))

function Assert-InWorkspace {
    param(
        [Parameter(Mandatory = $true)]
        [string]$ResolvedPath
    )

    if (-not $ResolvedPath.StartsWith($workspacePrefix, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Refusing path outside workspace: $ResolvedPath"
    }
}

function Write-Manifest {
    param(
        [Parameter(Mandatory = $true)]
        [System.Collections.IDictionary]$Manifest
    )

    $manifestPath = Join-Path $quarantineRoot 'manifest.json'
    $Manifest | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $manifestPath -Encoding UTF8
}

$inventory = @(
    @{
        Original = 'out\OS Browser Setup 1.0.0.exe'
        Category = 'stale-unsigned-release-container'
        Evidence = 'Stale installer built before source containment; Authenticode verification reported NotSigned.'
    },
    @{
        Original = 'out\win-unpacked\OS Browser.exe'
        Category = 'retired-football-provider-credential'
        Evidence = 'Direct stable-fingerprint match; Authenticode verification also reported NotSigned.'
    },
    @{
        Original = 'out\win-unpacked\resources\app.asar'
        Category = 'retired-device-enrollment-secret'
        Evidence = 'Direct stable-fingerprint match.'
    },
    @{
        Original = 'out\OS-Mini-v1.0.0-release.apk'
        Category = 'retired-device-enrollment-secret'
        Evidence = 'Direct stable-fingerprint match.'
    },
    @{
        Original = 'os-browser-mobile\OS-Mini-v1.0.0-release.apk'
        Category = 'retired-device-enrollment-secret'
        Evidence = 'Direct stable-fingerprint match.'
    },
    @{
        Original = 'os-browser-mobile\app-release.apk'
        Category = 'retired-device-enrollment-secret'
        Evidence = 'Direct stable-fingerprint match.'
    },
    @{
        Original = 'os-browser-mobile\dist\_expo\static\js\android\index-5ccd6e4057815e6ca69d8f1045c76d4f.hbc'
        Category = 'retired-device-enrollment-secret'
        Evidence = 'Direct stable-fingerprint match.'
    },
    @{
        Original = 'os-browser-mobile\dist\_expo\static\js\android\index-5ccd6e4057815e6ca69d8f1045c76d4f.hbc.map'
        Category = 'retired-device-enrollment-secret'
        Evidence = 'Direct stable-fingerprint match.'
    }
)

Assert-InWorkspace -ResolvedPath $quarantineRoot

$records = @()
foreach ($entry in $inventory) {
    $sourcePath = [IO.Path]::GetFullPath((Join-Path $workspaceRoot $entry.Original))
    $destinationRelative = Join-Path $quarantineRelativeRoot $entry.Original
    $destinationPath = [IO.Path]::GetFullPath((Join-Path $workspaceRoot $destinationRelative))

    Assert-InWorkspace -ResolvedPath $sourcePath
    Assert-InWorkspace -ResolvedPath $destinationPath

    if (-not (Test-Path -LiteralPath $sourcePath -PathType Leaf)) {
        throw "Required quarantine source is missing: $($entry.Original)"
    }
    if (Test-Path -LiteralPath $destinationPath) {
        throw "Quarantine destination already exists: $destinationRelative"
    }

    $item = Get-Item -LiteralPath $sourcePath
    $hash = (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash.ToLowerInvariant()
    $records += [ordered]@{
        originalPath = $entry.Original.Replace('\', '/')
        quarantinePath = $destinationRelative.Replace('\', '/')
        category = $entry.Category
        evidence = $entry.Evidence
        sha256 = $hash
        bytes = $item.Length
        lastWriteTimeUtc = $item.LastWriteTimeUtc.ToString('o')
        state = 'planned'
    }
}

Write-Host "Verified $($records.Count) exact source and destination paths inside workspace."
foreach ($record in $records) {
    Write-Host "PLAN`t$($record.category)`t$($record.originalPath)`tsha256:$($record.sha256)"
}

if ($PlanOnly) {
    Write-Host 'Plan-only verification complete; no files were moved.'
    exit 0
}

New-Item -ItemType Directory -Path $quarantineRoot -Force | Out-Null
$manifest = [ordered]@{
    schemaVersion = 1
    createdAtUtc = [DateTime]::UtcNow.ToString('o')
    workspace = '.'
    status = 'moving'
    rawSecretValuesIncluded = $false
    artifacts = $records
}
Write-Manifest -Manifest $manifest

try {
    foreach ($record in $records) {
        $sourcePath = [IO.Path]::GetFullPath((Join-Path $workspaceRoot $record.originalPath))
        $destinationPath = [IO.Path]::GetFullPath((Join-Path $workspaceRoot $record.quarantinePath))
        $destinationDirectory = Split-Path -Parent $destinationPath

        Assert-InWorkspace -ResolvedPath $sourcePath
        Assert-InWorkspace -ResolvedPath $destinationPath
        New-Item -ItemType Directory -Path $destinationDirectory -Force | Out-Null
        Move-Item -LiteralPath $sourcePath -Destination $destinationPath

        $destinationHash = (Get-FileHash -LiteralPath $destinationPath -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($destinationHash -ne $record.sha256) {
            throw "Post-move hash verification failed for $($record.originalPath)"
        }

        $record.state = 'quarantined'
        $record.movedAtUtc = [DateTime]::UtcNow.ToString('o')
        Write-Manifest -Manifest $manifest
    }

    $manifest.status = 'quarantined'
    $manifest.completedAtUtc = [DateTime]::UtcNow.ToString('o')
    Write-Manifest -Manifest $manifest
} catch {
    $manifest.status = 'incomplete'
    $manifest.failureAtUtc = [DateTime]::UtcNow.ToString('o')
    $manifest.failureCategory = 'quarantine-operation-failed'
    Write-Manifest -Manifest $manifest
    throw
}

Write-Host 'Quarantine complete. Manifest: artifacts/quarantine/2026-08-15-phase1/manifest.json'
Write-Host 'No files were deleted. Raw credential values were not logged.'

$ErrorActionPreference = "Stop"

# Ensure TLS 1.2 on Windows PowerShell 5.1 (no-op / safe on PowerShell 7+)
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
} catch {
    # Ignore on runtimes where SecurityProtocol is managed automatically
}

$RepoZip = "https://github.com/BMQ-1/feelcraft/archive/refs/heads/main.zip"
$TmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("feelcraft-" + [System.Guid]::NewGuid().ToString("N"))

try {
    New-Item -ItemType Directory -Path $TmpDir -Force | Out-Null
    $ZipPath = Join-Path $TmpDir "feelcraft.zip"
    Write-Host "Downloading Feelcraft..."
    Invoke-WebRequest -Uri $RepoZip -OutFile $ZipPath -UseBasicParsing
    Expand-Archive -Path $ZipPath -DestinationPath $TmpDir -Force

    $SrcDir = Join-Path $TmpDir "feelcraft-main\feelcraft"
    if (-not (Test-Path $SrcDir)) {
        throw "Could not locate feelcraft directory inside archive."
    }

    function Get-FeelcraftVersion([string]$SkillMdPath) {
        if (-not (Test-Path $SkillMdPath)) { return $null }
        foreach ($line in (Get-Content -Path $SkillMdPath -TotalCount 30)) {
            if ($line -match '^\s*version:\s*(\S+)') {
                return $Matches[1]
            }
        }
        return $null
    }

    $NewVer = Get-FeelcraftVersion (Join-Path $SrcDir "SKILL.md")
    if (-not $NewVer) { $NewVer = "unknown" }

    $Targets = @(
        @{ Check = "$HOME\.gemini"; Dest = "$HOME\.gemini\config\skills\feelcraft"; Name = "Antigravity" },
        @{ Check = "$HOME\.codex";  Dest = "$HOME\.codex\skills\feelcraft";         Name = "OpenAI Codex" },
        @{ Check = "$HOME\.claude"; Dest = "$HOME\.claude\skills\feelcraft";        Name = "Claude Code" },
        @{ Check = "$HOME\.cursor"; Dest = "$HOME\.cursor\skills\feelcraft";        Name = "Cursor" },
        @{ Check = $HOME;           Dest = "$HOME\.agents\skills\feelcraft";        Name = "Universal (.agents)" }
    )

    $Count = 0
    foreach ($T in $Targets) {
        if (Test-Path $T.Check) {
            $Parent = Split-Path $T.Dest -Parent
            New-Item -ItemType Directory -Path $Parent -Force | Out-Null
            $OldVer = Get-FeelcraftVersion (Join-Path $T.Dest "SKILL.md")
            if (Test-Path $T.Dest) { Remove-Item -Path $T.Dest -Recurse -Force }
            Copy-Item -Path $SrcDir -Destination $T.Dest -Recurse -Force
            if (-not $OldVer) {
                Write-Host "  + Installed Feelcraft v$NewVer for $($T.Name) -> $($T.Dest)"
            } elseif ($OldVer -eq $NewVer) {
                Write-Host "  + Feelcraft v$NewVer already on latest (refreshed) for $($T.Name) -> $($T.Dest)"
            } else {
                Write-Host "  + Updated Feelcraft v$OldVer -> v$NewVer for $($T.Name) -> $($T.Dest)"
            }
            $Count++
        }
    }

    Write-Host ""
    Write-Host "Done! Feelcraft v$NewVer installed in $Count location(s)."
    Write-Host "Try it in your agent: /feelcraft  or  `$feelcraft  or  'Use feelcraft on this project'"
}
finally {
    if (Test-Path $TmpDir) { Remove-Item -Path $TmpDir -Recurse -Force -ErrorAction SilentlyContinue }
}

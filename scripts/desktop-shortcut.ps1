# Creates a desktop icon that opens 韩语学习 in its own Edge app window.
# Run: powershell -ExecutionPolicy Bypass -File scripts\desktop-shortcut.ps1
$url = "https://hanguk-study.github.io/"
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw "Microsoft Edge not found" }
$icon = Join-Path $PSScriptRoot "..\desktop\hanguk.ico" | Resolve-Path
$desktop = [Environment]::GetFolderPath("Desktop")
$link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $desktop "韩语学习.lnk"))
$link.TargetPath = $edge
$link.Arguments = "--app=$url --window-size=1200,860"
$link.IconLocation = "$icon,0"
$link.Description = "韩语学习：从零基础到 TOPIK 6"
$link.WorkingDirectory = Split-Path $edge
$link.Save()
Write-Output "Created: $(Join-Path $desktop "韩语学习.lnk")"

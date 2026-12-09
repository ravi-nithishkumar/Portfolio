$ErrorActionPreference = 'SilentlyContinue'
$RepoRoot = 'd:\portfolio'
$BackendDir = Join-Path $RepoRoot 'backend'
$NodeExe = 'C:\Program Files\nodejs\node.exe'
$LogFile = Join-Path $BackendDir 'portfolio-server.log'

while ($true) {
    $listening = Get-NetTCPConnection -LocalPort 5000 -State Listen
    if (-not $listening) {
        Add-Content -Path $LogFile -Value "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] Starting Portfolio Server on http://localhost:5000"
        $proc = Start-Process -FilePath $NodeExe -ArgumentList 'src/server.js' -WorkingDirectory $BackendDir -WindowStyle Hidden -PassThru
        if ($proc) {
            $proc.WaitForExit()
            Add-Content -Path $LogFile -Value "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] Portfolio Server exited with code $($proc.ExitCode); restarting in 3s"
        }
    }
    Start-Sleep -Seconds 3
}

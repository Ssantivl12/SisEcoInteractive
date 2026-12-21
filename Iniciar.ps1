param([int]$Port = 4173, [switch]$SinNavegador)
$ErrorActionPreference = 'Stop'
$nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
if ($nodeCommand) {
    $nodePath = $nodeCommand.Source
} else {
    $nodePath = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' |
        Sort-Object Version -Descending |
        ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' } |
        Where-Object { Test-Path -LiteralPath $_ } |
        Select-Object -First 1
}
if (-not $nodePath) {
    Write-Warning 'Falta Node 22 o posterior. Abriendo la copia sin servidor.'
    if (-not $SinNavegador) { Start-Process -FilePath (Join-Path $PSScriptRoot 'dist\index.html') }
    return
}
$env:PORT = "$Port"
$env:HOST = '127.0.0.1'
$address = "http://127.0.0.1:$Port/"
$child = Start-Process -FilePath $nodePath -ArgumentList @('server.mjs') -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru
try {
    for ($i=0; $i -lt 25; $i++) {
        Start-Sleep -Milliseconds 200
        if ($child.HasExited) { throw 'No se pudo iniciar el servidor. Comprueba Node y el puerto.' }
        try {
            $null = Invoke-WebRequest -Uri $address -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
            break
        } catch {
            if ($i -eq 24) { throw }
        }
    }
    Write-Host "CHRONOS en $address - Pulsa Ctrl+C para detenerlo."
    if (-not $SinNavegador) { Start-Process -FilePath $address }
    while (-not $child.HasExited) { Start-Sleep -Seconds 1 }
} finally {
    if (-not $child.HasExited) { Stop-Process -InputObject $child }
}

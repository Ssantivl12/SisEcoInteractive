$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = $PSScriptRoot
$name = Join-Path $root 'CHRONOS-feria.zip'
$items = @('dist','src','test','node_modules\ws','package.json','package-lock.json','build.mjs','server.mjs','Iniciar.ps1','Empaquetar.ps1','README.md','Dockerfile','.dockerignore','compose.yaml')
$stream = [IO.File]::Open($name,[IO.FileMode]::Create)
try {
    $zip = [IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
    foreach ($item in $items) {
        $path = Join-Path $root $item
        $files = if (Test-Path -LiteralPath $path -PathType Container) {
            Get-ChildItem -LiteralPath $path -File -Recurse -Force
        } else { Get-Item -LiteralPath $path -Force }
        foreach ($file in $files) {
            $entry = $file.FullName.Substring($root.Length+1).Replace('\','/')
            $null = [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$entry)
        }
    }
} finally {
    if ($zip) { $zip.Dispose() }
    $stream.Dispose()
}
Get-Item -LiteralPath $name | Select-Object Name,Length

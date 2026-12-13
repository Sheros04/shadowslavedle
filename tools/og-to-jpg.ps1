# Convierte las tarjetas OG de img/og/*.png a JPG (calidad 90) y borra los PNG.
# Uso: powershell -ExecutionPolicy Bypass -File tools\og-to-jpg.ps1
# Flujo completo de regeneracion:
#   1) node tools/og-generate.js
#   2) powershell -ExecutionPolicy Bypass -File tools/og-to-jpg.ps1
#   3) node tools/og-update-meta.js   (solo si cambian nombres de fichero)

Add-Type -AssemblyName System.Drawing

$dir = Join-Path (Split-Path $PSScriptRoot -Parent) 'img\og'
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }

Get-ChildItem "$dir\*.png" | ForEach-Object {
    $img = [System.Drawing.Image]::FromFile($_.FullName)
    $jpgPath = [System.IO.Path]::ChangeExtension($_.FullName, '.jpg')
    $params = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]90)
    $img.Save($jpgPath, $codec, $params)
    $img.Dispose()
    $params.Dispose()
    $kb = [math]::Round((Get-Item $jpgPath).Length / 1KB)
    Write-Output ("$($_.BaseName).jpg -> $kb KB")
    Remove-Item $_.FullName
}

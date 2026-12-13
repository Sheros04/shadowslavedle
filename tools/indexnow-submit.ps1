# IndexNow - ShadowSlavedle
# Envia a Bing (via api.indexnow.org => Bing / Yandex / Seznam / Naver) todas las URLs del sitemap,
# o solo las que se pasen como argumento.
#
# Uso:
#   powershell -ExecutionPolicy Bypass -File tools\indexnow-submit.ps1
#   powershell -ExecutionPolicy Bypass -File tools\indexnow-submit.ps1 https://shadowslavedle.com/lore.html
#
# Requisito: el fichero <clave>.txt debe estar en la raiz del sitio (subido a Plesk).

$ErrorActionPreference = 'Stop'

$key         = 'd39e4f5af6f84012a85b02de223e811a'
$hostName    = 'shadowslavedle.com'
$keyLocation = "https://$hostName/$key.txt"
$endpoint    = 'https://api.indexnow.org/indexnow'

$projectRoot = Split-Path $PSScriptRoot -Parent
$sitemapPath = Join-Path $projectRoot 'sitemap.xml'

# 1) URLs: argumentos o sitemap completo
if ($args.Count -gt 0) {
    $urls = @($args)
} else {
    [xml]$sitemap = Get-Content $sitemapPath -Raw
    $urls = @($sitemap.urlset.url | ForEach-Object { $_.loc })
}
if ($urls.Count -eq 0) { throw 'No hay URLs que enviar.' }

# 2) Preflight: la clave debe estar viva en el servidor y coincidir
Write-Output ("Comprobando clave en " + $keyLocation + " ...")
try {
    $kr = Invoke-WebRequest -Uri $keyLocation -UseBasicParsing -TimeoutSec 20
    if ($kr.Content.Trim() -ne $key) { throw 'El fichero de clave existe pero su contenido no coincide.' }
    Write-Output ("Clave OK (HTTP " + $kr.StatusCode + ").")
} catch {
    Write-Output ("ERROR: no puedo leer el fichero de clave: " + $_.Exception.Message)
    Write-Output ("Sube $key.txt a la raiz del sitio en Plesk antes de enviar URLs.")
    exit 1
}

# 3) POST a IndexNow
$payload = @{
    host        = $hostName
    key         = $key
    keyLocation = $keyLocation
    urlList     = @($urls)
} | ConvertTo-Json -Depth 3

Write-Output ("Enviando " + $urls.Count + " URLs a IndexNow...")
try {
    $response = Invoke-WebRequest -Uri $endpoint -Method Post -ContentType 'application/json; charset=utf-8' -Body ([System.Text.Encoding]::UTF8.GetBytes($payload)) -UseBasicParsing -TimeoutSec 60
    Write-Output ("OK - HTTP " + $response.StatusCode + ". Bing las revisara en las proximas horas; estado en Bing Webmaster Tools > IndexNow.")
} catch {
    $status = $null
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) { $status = [int]$_.Exception.Response.StatusCode }
    Write-Output ("ERROR - HTTP " + $status)
    switch ($status) {
        400 { Write-Output '400 = peticion mal formada (revisar JSON/host).' }
        403 { Write-Output '403 = clave no encontrada o no coincide con el contenido del fichero.' }
        422 { Write-Output '422 = URLs no pertenecen al host o clave invalida.' }
        429 { Write-Output '429 = demasiadas peticiones, esperar un rato.' }
        default { Write-Output $_.Exception.Message }
    }
    exit 1
}

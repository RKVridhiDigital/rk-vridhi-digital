@echo off
title Website Preview - band karne ke liye ye window band karein
set "SELF=%~f0"
set "SITE=%~dp0."
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=Get-Content -Raw -LiteralPath $env:SELF; iex ($s -split '#PS#')[-1]"
pause
exit /b
#PS#
$root = [IO.Path]::GetFullPath($env:SITE).TrimEnd('\','/')
$sep = [IO.Path]::DirectorySeparatorChar
if (-not (Test-Path -LiteralPath (Join-Path $root 'index.html'))) {
  Write-Host "index.html nahi mila. Is file ko website folder mein index.html ke saath rakhein." -ForegroundColor Red
  return
}
$listener = $null
foreach ($port in 8080..8099) {
  try { $l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$port/"); $l.Start(); $listener = $l; break } catch {}
}
if (-not $listener) { Write-Host "Preview start nahi hua: port 8080-8099 khali nahi mile." -ForegroundColor Red; return }
$url = "http://localhost:$port/"
Write-Host "Preview chal raha hai: $url" -ForegroundColor Green
Write-Host "Band karne ke liye ye window band karein."
if (-not $env:NOOPEN) { Start-Process $url }
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8';
  '.json'='application/json'; '.xml'='application/xml'; '.txt'='text/plain; charset=utf-8'; '.svg'='image/svg+xml';
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp'; '.ico'='image/x-icon'; '.pdf'='application/pdf' }
while ($listener.IsListening) {
  $c = $listener.GetContext()
  try {
    $path = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($path -eq '' -or $path.EndsWith('/')) { $path += 'index.html' }
    $file = [IO.Path]::GetFullPath((Join-Path $root $path))
    if (-not [IO.File]::Exists($file) -and [IO.File]::Exists("$file.html")) { $file = "$file.html" }
    if (-not $file.StartsWith($root + $sep) -or -not [IO.File]::Exists($file)) {
      $c.Response.StatusCode = 404; $file = Join-Path $root '404.html'
    }
    $type = $types[[IO.Path]::GetExtension($file).ToLower()]
    if ($type) { $c.Response.ContentType = $type }
    $c.Response.Headers.Add('Cache-Control','no-store')
    if ([IO.File]::Exists($file)) {
      $bytes = [IO.File]::ReadAllBytes($file)
      $c.Response.ContentLength64 = $bytes.Length
      if ($c.Request.HttpMethod -ne 'HEAD') { $c.Response.OutputStream.Write($bytes, 0, $bytes.Length) }
    }
  } catch {} finally { try { $c.Response.Close() } catch {} }
}

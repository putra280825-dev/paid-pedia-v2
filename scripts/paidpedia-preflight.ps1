param(
  [switch]$Build
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $root

Write-Host "Paid Pedia preflight" -ForegroundColor Cyan
Write-Host "Project: $root"

$requiredFiles = @(
  'apps/web/app/layout.tsx',
  'apps/web/app/sitemap.ts',
  'apps/web/app/robots.ts',
  'apps/web/components/StructuredData.tsx',
  'apps/web/app/products/page.tsx',
  'apps/web/app/products/[slug]/page.tsx',
  'apps/web/app/categories/[slug]/page.tsx',
  'apps/web/app/orders/page.tsx',
  'apps/web/app/orders/[invoice]/page.tsx',
  'apps/web/app/orders/[invoice]/payment/page.tsx',
  'apps/web/app/orders/[invoice]/payment/[method]/page.tsx'
)

$missing = @()
foreach ($file in $requiredFiles) {
  if (-not (Test-Path -LiteralPath (Join-Path $root $file))) {
    $missing += $file
  }
}
if ($missing.Count -gt 0) {
  Write-Host "`nMissing expected files:" -ForegroundColor Red
  $missing | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
  Write-Host "Some optional/previous patches may not have been installed, or paths may differ. Do not overwrite files blindly." -ForegroundColor Yellow
  exit 1
}
Write-Host "Required route/component files: OK" -ForegroundColor Green

# Read site URL from process environment or web/root .env files.
$siteUrl = $env:NEXT_PUBLIC_SITE_URL
$envFiles = @('.env.local', 'apps/web/.env.local', '.env', 'apps/web/.env')
if ([string]::IsNullOrWhiteSpace($siteUrl)) {
  foreach ($envFile in $envFiles) {
    $fullPath = Join-Path $root $envFile
    if (Test-Path -LiteralPath $fullPath) {
      $line = Get-Content -LiteralPath $fullPath | Where-Object { $_ -match '^\s*NEXT_PUBLIC_SITE_URL\s*=' } | Select-Object -First 1
      if ($line) {
        $siteUrl = ($line -replace '^\s*NEXT_PUBLIC_SITE_URL\s*=\s*', '').Trim()
        $siteUrl = $siteUrl.Trim('"').Trim("'").TrimEnd('/')
        break
      }
    }
  }
}
if ([string]::IsNullOrWhiteSpace($siteUrl)) {
  Write-Host "NEXT_PUBLIC_SITE_URL: NOT SET (OK for local dev; set the real public domain before production deployment)." -ForegroundColor Yellow
} else {
  try {
    $parsed = [Uri]$siteUrl
    if (-not $parsed.IsAbsoluteUri -or $parsed.Scheme -notin @('http', 'https')) { throw 'URL must start with http:// or https://' }
    if ($parsed.Host -in @('localhost', '127.0.0.1')) {
      Write-Host "NEXT_PUBLIC_SITE_URL points to localhost. Change it to the real public domain before production deployment." -ForegroundColor Yellow
    } else {
      Write-Host "NEXT_PUBLIC_SITE_URL: $siteUrl" -ForegroundColor Green
    }
  } catch {
    Write-Host "Invalid NEXT_PUBLIC_SITE_URL '$siteUrl': $($_.Exception.Message)" -ForegroundColor Red
    exit 1
  }
}

Write-Host "`nRunning web TypeScript check..." -ForegroundColor Cyan
& pnpm exec tsc --noEmit -p apps/web/tsconfig.json
if ($LASTEXITCODE -ne 0) {
  Write-Host "TypeScript check failed. Fix reported errors before continuing." -ForegroundColor Red
  exit $LASTEXITCODE
}
Write-Host "TypeScript check: OK" -ForegroundColor Green

if ($Build) {
  Write-Host "`nRunning production build..." -ForegroundColor Cyan
  & pnpm --filter web build
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Production build failed. Fix reported errors before deployment." -ForegroundColor Red
    exit $LASTEXITCODE
  }
  Write-Host "Production build: OK" -ForegroundColor Green
}

Write-Host "`nPreflight checks complete." -ForegroundColor Green
if (-not $Build) { Write-Host "For a production build, rerun with -Build." }

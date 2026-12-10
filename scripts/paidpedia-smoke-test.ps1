param(
  [string]$BaseUrl = 'http://localhost:3000',
  [string]$ProductSlug = 'mobilll-legend',
  [string]$CategorySlug = 'social-media'
)

$ErrorActionPreference = 'Stop'
$BaseUrl = $BaseUrl.TrimEnd('/')

function Test-Url([string]$Path, [string]$Label, [switch]$MustContainJsonLd) {
  $url = "$BaseUrl$Path"
  try {
    $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 30
    if ([int]$response.StatusCode -ne 200) {
      Write-Host "FAIL $Label ($($response.StatusCode)): $url" -ForegroundColor Red
      return $false
    }
    if ($MustContainJsonLd -and $response.Content -notmatch 'application/ld\+json') {
      Write-Host "WARN $Label returned 200 but no JSON-LD script was detected." -ForegroundColor Yellow
      return $true
    }
    Write-Host "PASS $Label (200)" -ForegroundColor Green
    return $true
  } catch {
    $status = 'request failed'
    if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode }
    Write-Host "FAIL $Label ($status): $url" -ForegroundColor Red
    return $false
  }
}

Write-Host "Paid Pedia HTTP smoke test: $BaseUrl" -ForegroundColor Cyan
$results = @()
$results += Test-Url '/' 'Homepage'
$results += Test-Url '/products' 'Product catalog'
$results += Test-Url '/robots.txt' 'robots.txt'
$results += Test-Url '/sitemap.xml' 'sitemap.xml'
$results += Test-Url "/products/$ProductSlug" 'Product detail' -MustContainJsonLd
$results += Test-Url "/products/$ProductSlug/order" 'Product order page'
$results += Test-Url "/categories/$CategorySlug" 'Category page' -MustContainJsonLd

if ($results -contains $false) {
  Write-Host "`nOne or more smoke tests failed. Check the dev/server terminal for the underlying error. If your current product/category slug differs, rerun with -ProductSlug and -CategorySlug." -ForegroundColor Red
  exit 1
}
Write-Host "`nSmoke tests passed. A 200 response confirms routing, not business correctness; manually test order creation/payment with a test product." -ForegroundColor Green

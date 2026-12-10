$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$actions = @(
    @{ Path = 'apps/admin/app/dashboard/banners/actions/createBanner.ts'; Function = 'createBanner' },
    @{ Path = 'apps/admin/app/dashboard/banners/actions/deleteBanner.ts'; Function = 'deleteBanner' },
    @{ Path = 'apps/admin/app/dashboard/banners/actions/updateBanner.ts'; Function = 'updateBanner' },
    @{ Path = 'apps/admin/app/dashboard/banners/actions/uploadBanner.ts'; Function = 'uploadBanner' },
    @{ Path = 'apps/admin/app/dashboard/categories/actions/createCategory.ts'; Function = 'createCategory' },
    @{ Path = 'apps/admin/app/dashboard/categories/actions/deleteCategory.ts'; Function = 'deleteCategory' },
    @{ Path = 'apps/admin/app/dashboard/categories/actions/updateCategory.ts'; Function = 'updateCategory' },
    @{ Path = 'apps/admin/app/dashboard/product-types/actions/createProductType.ts'; Function = 'createProductType' },
    @{ Path = 'apps/admin/app/dashboard/product-types/actions/deleteProductType.ts'; Function = 'deleteProductType' },
    @{ Path = 'apps/admin/app/dashboard/product-types/actions/updateProductType.ts'; Function = 'updateProductType' },
    @{ Path = 'apps/admin/app/dashboard/products/actions/createProduct.ts'; Function = 'createProduct' },
    @{ Path = 'apps/admin/app/dashboard/products/actions/deleteproduct.ts'; Function = 'deleteProduct' },
    @{ Path = 'apps/admin/app/dashboard/products/actions/updateproduct.ts'; Function = 'updateProduct' },
    @{ Path = 'apps/admin/app/dashboard/settings/actions/updatePaymentSettings.ts'; Function = 'updatePaymentSettings' },
    @{ Path = 'apps/admin/app/dashboard/vouchers/actions/createVoucher.ts'; Function = 'createVoucher' },
    @{ Path = 'apps/admin/app/dashboard/vouchers/actions/deleteVoucher.ts'; Function = 'deleteVoucher' },
    @{ Path = 'apps/admin/app/dashboard/vouchers/actions/updateVoucher.ts'; Function = 'updateVoucher' }
)

# Validate every target before changing any file.
$pending = @()
foreach ($action in $actions) {
    $fullPath = Join-Path $projectRoot $action.Path
    if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
        throw "File tidak ditemukan: $($action.Path). Tidak ada file yang diubah."
    }

    $content = [System.IO.File]::ReadAllText($fullPath)
    $marker = "export async function $($action.Function)("
    if ($content.IndexOf($marker, [System.StringComparison]::Ordinal) -lt 0) {
        throw "Pola fungsi '$($action.Function)' tidak ditemukan di $($action.Path). Tidak ada file yang diubah."
    }
    $pending += [pscustomobject]@{ Path = $fullPath; RelativePath = $action.Path; Function = $action.Function; Content = $content }
}

$utf8NoBom = New-Object System.Text.UTF8Encoding -ArgumentList $false
$changed = 0
$alreadyProtected = 0

foreach ($item in $pending) {
    $content = $item.Content
    $newline = if ($content.Contains("`r`n")) { "`r`n" } else { "`n" }

    if ($content.Contains('await requireAdminAction();')) {
        Write-Output "SKIP (guard sudah ada): $($item.RelativePath)"
        $alreadyProtected++
        continue
    }

    # Insert the helper import directly after the server-action directive.
    if (-not $content.Contains('from "@/lib/require-admin-action"')) {
        $directive = '"use server";'
        $directiveIndex = $content.IndexOf($directive, [System.StringComparison]::Ordinal)
        if ($directiveIndex -lt 0) {
            $directive = "'use server';"
            $directiveIndex = $content.IndexOf($directive, [System.StringComparison]::Ordinal)
        }
        if ($directiveIndex -lt 0) {
            throw "Directive 'use server' tidak ditemukan di $($item.RelativePath)."
        }
        $directiveEnd = $directiveIndex + $directive.Length
        $importLine = $newline + 'import { requireAdminAction } from "@/lib/require-admin-action";'
        $content = $content.Insert($directiveEnd, $importLine)
    }

    # Find the body brace after this function's parameter list, then guard at function entry.
    $functionMarker = "export async function $($item.Function)("
    $functionIndex = $content.IndexOf($functionMarker, [System.StringComparison]::Ordinal)
    $bodyBrace = $content.IndexOf('{', $functionIndex + $functionMarker.Length)
    if ($bodyBrace -lt 0) {
        throw "Awal body fungsi '$($item.Function)' tidak ditemukan di $($item.RelativePath)."
    }
    $guardText = $newline + '  await requireAdminAction();'
    $content = $content.Insert($bodyBrace + 1, $guardText)

    $backupPath = $item.RelativePath + '.security-backup'
    $backupFullPath = Join-Path $projectRoot $backupPath
    if (-not (Test-Path -LiteralPath $backupFullPath)) {
        Copy-Item -LiteralPath $item.Path -Destination $backupFullPath
    }

    [System.IO.File]::WriteAllText($item.Path, $content, $utf8NoBom)
    Write-Output "UPDATED: $($item.RelativePath) (backup: $backupPath)"
    $changed++
}

Write-Output ''
Write-Output "Selesai. Action diperbarui: $changed; sudah ada guard: $alreadyProtected."
Write-Output 'Pastikan apps/admin/lib/require-admin-action.ts sudah diekstrak dari paket patch.'
Write-Output 'Jalankan TypeScript dan production build Admin sebelum runtime test.'

<#
.SYNOPSIS
  Headless Antigravity CLI runner for continuous Arees Perfumes SEO optimization
  using your Google AI Pro subscription (for manual runs or Windows Task Scheduler).

.EXAMPLE
  .\seo\scripts\run-seo-agent-cli.ps1 -Mode daily
  .\seo\scripts\run-seo-agent-cli.ps1 -Mode weekly
  .\seo\scripts\run-seo-agent-cli.ps1 -Mode monthly
#>
param(
    [ValidateSet("daily", "weekly", "monthly")]
    [string]$Mode = "daily",
    [string]$Timeout = "20m"
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$LogDir = Join-Path $RepoRoot "seo\logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

$Stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$LogFile = Join-Path $LogDir "agy-seo-$Mode-$Stamp.json"

$Guardrails = "Read seo/rules.md first and obey all 9 rules strictly. Stay read-only on storefront/**, admin/**, server/**, netlify.toml, .env*, and never open tools/gsc/key.json or tools/ga4/key.json. Never commit, push, deploy, submit sitemaps, install packages, or call paid APIs."

$Prompt = switch ($Mode) {
    "daily" {
        "$Guardrails Run the daily Arees Perfumes SEO monitor: (1) node seo/scripts/spend-guard.js, (2) python seo/scripts/seo_drift.py compare, (3) node tools/gsc/status.js and node tools/gsc/report.js --days 28, (4) node tools/ga4/status.js. Summarize any CRITICAL/WARNING drift, GSC CTR quick wins, and funnel changes in seo/reports/daily-monitor-$(Get-Date -Format 'yyyy-MM-dd').md."
    }
    "weekly" {
        "$Guardrails Use the arees-seo skill and run the full weekly multi-agent SEO audit for https://www.areesperfumes.in/: run node seo/scripts/spend-guard.js, python seo/scripts/seo_audit_engine.py, python seo/scripts/seo_drift.py compare, GSC 28d/90d + GA4 funnel reports, delegate parallel checks to seo-technical, seo-ecommerce, seo-schema, seo-google, seo-geo-aeo, seo-local, seo-content, and seo-fix-preparer, and write seo/reports/weekly-audit-$(Get-Date -Format 'yyyy-MM-dd').md plus prepared_not_applied fix packs."
    }
    "monthly" {
        "$Guardrails Run the monthly Arees Perfumes SEO growth & strategy review: run node seo/scripts/spend-guard.js, python seo/scripts/seo_drift.py history, node tools/gsc/report.js --days 90 --dimension query,page, node tools/ga4/report.js --funnel, compare sitemap vs seo/inputs/catalogue.csv, and write seo/reports/monthly-review-$(Get-Date -Format 'yyyy-MM').md with an updated 30/60/90-day priority plan."
    }
}

Push-Location $RepoRoot
try {
    Write-Host "Running Antigravity SEO agent ($Mode) via Google AI Pro..."
    agy -p $Prompt --agent seo-orchestrator --output-format json --print-timeout $Timeout | Out-File -FilePath $LogFile -Encoding utf8
    Write-Host "Completed. JSON output saved to: $LogFile"
}
finally {
    Pop-Location
}

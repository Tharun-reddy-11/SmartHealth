$ErrorActionPreference = "Stop"

Write-Host "Starting SmartHealth dev bootstrap..." -ForegroundColor Cyan

$env:BOOTSTRAP_ADMIN_EMAIL = if ($env:BOOTSTRAP_ADMIN_EMAIL) { $env:BOOTSTRAP_ADMIN_EMAIL } else { "admin@smarthealth.com" }
$env:BOOTSTRAP_ADMIN_PASSWORD = if ($env:BOOTSTRAP_ADMIN_PASSWORD) { $env:BOOTSTRAP_ADMIN_PASSWORD } else { "Admin@12345" }
$env:BOOTSTRAP_ADMIN_NAME = if ($env:BOOTSTRAP_ADMIN_NAME) { $env:BOOTSTRAP_ADMIN_NAME } else { "SmartHealth Admin" }
$env:BOOTSTRAP_ADMIN_PHONE = if ($env:BOOTSTRAP_ADMIN_PHONE) { $env:BOOTSTRAP_ADMIN_PHONE } else { "9000000000" }

Write-Host "Admin bootstrap user: $($env:BOOTSTRAP_ADMIN_EMAIL)" -ForegroundColor Yellow

Push-Location "backend-1"
try {
    mvn -q -DskipTests spring-boot:run
}
finally {
    Pop-Location
}

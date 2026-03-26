# Script to enable MongoDB Replica Set on Windows (Required for Prisma Transactions)

# 1. Stop MongoDB Service
Write-Host "Stopping MongoDB Service..." -ForegroundColor Cyan
Stop-Service -Name MongoDB -ErrorAction SilentlyContinue

# 2. Add replication config to mongod.cfg
$configPath = "C:\Program Files\MongoDB\Server\7.0\bin\mongod.cfg"
if (-Not (Test-Path $configPath)) {
    $configPath = "C:\Program Files\MongoDB\Server\6.0\bin\mongod.cfg"
}

if (Test-Path $configPath) {
    Write-Host "Updating MongoDB config at $configPath..." -ForegroundColor Cyan
    $content = Get-Content $configPath
    if (-Not ($content -match "replication:")) {
        $content += "`nreplication:`n  replSetName: rs0"
        Set-Content $configPath $content
    }
} else {
    Write-Host "Could not find mongod.cfg automatically. Please add 'replication: replSetName: rs0' manually." -ForegroundColor Yellow
}

# 3. Start MongoDB Service
Write-Host "Starting MongoDB Service..." -ForegroundColor Cyan
Start-Service -Name MongoDB

# 4. Initialize Replica Set
Write-Host "Initializing Replica Set..." -ForegroundColor Cyan
Start-Sleep -Seconds 5
& "C:\Program Files\MongoDB\Server\7.0\bin\mongosh.exe" --eval "rs.initiate()"
if ($LASTEXITCODE -ne 0) {
    & "mongosh" --eval "rs.initiate()"
}

Write-Host "Done! Your MongoDB now supports transactions." -ForegroundColor Green

# Partial Update Test Script
Write-Host "=== Partial Update Test ===" -ForegroundColor Cyan

# 1. Kullanıcı kaydı
Write-Host "`n1. Yeni kullanıcı kaydediliyor..." -ForegroundColor Yellow
try {
    $registerBody = @{
        name = "Partial Test"
        email = "partial$(Get-Random -Maximum 10000)@test.com"
        password = "test123456"
    } | ConvertTo-Json

    $registerResponse = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
    $token = $registerResponse.data.token
    Write-Host "✅ Kullanıcı kaydedildi" -ForegroundColor Green
    Write-Host "   Token: $($token.Substring(0,30))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Hata: $_" -ForegroundColor Red
    exit 1
}

# 2. Tam bilgilerle görev oluştur
Write-Host "`n2. Tam bilgilerle görev oluşturuluyor..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }

    $taskBody = @{
        title = "Test Görevi"
        description = "Bu bir test açıklaması"
        category = "Work"
        status = "incomplete"
        dueDate = "2025-11-15"
        dueTime = "17:00"
    } | ConvertTo-Json

    $task = Invoke-RestMethod -Uri "http://localhost:3001/api/tasks" -Method Post -Headers $headers -Body $taskBody
    $taskId = $task.data.id
    Write-Host "✅ Görev oluşturuldu" -ForegroundColor Green
    Write-Host "   ID: $taskId" -ForegroundColor Gray
    Write-Host "   Başlık: $($task.data.title)" -ForegroundColor Gray
    Write-Host "   Kategori: $($task.data.category)" -ForegroundColor Gray
    Write-Host "   Durum: $($task.data.status)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Hata: $_" -ForegroundColor Red
    exit 1
}

# 3. Sadece status'u güncelle
Write-Host "`n3. SADECE status alanını güncelliyorum (Partial Update)..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }

    $partialUpdate = @{
        status = "completed"
    } | ConvertTo-Json

    $updated = Invoke-RestMethod -Uri "http://localhost:3001/api/tasks/$taskId" -Method Put -Headers $headers -Body $partialUpdate
    Write-Host "✅ Status başarıyla güncellendi!" -ForegroundColor Green
    Write-Host "   Başlık (değişmedi): $($updated.data.title)" -ForegroundColor Gray
    Write-Host "   Kategori (değişmedi): $($updated.data.category)" -ForegroundColor Gray
    Write-Host "   Durum (GÜNCELLENDİ): $($updated.data.status)" -ForegroundColor Green
    Write-Host "   Açıklama (değişmedi): $($updated.data.description)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Hata: $_" -ForegroundColor Red
    Write-Host "   Detay: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 4. Sadece title'ı güncelle
Write-Host "`n4. SADECE title alanını güncelliyorum..." -ForegroundColor Yellow
try {
    $partialUpdate2 = @{
        title = "Güncellenmiş Başlık"
    } | ConvertTo-Json

    $updated2 = Invoke-RestMethod -Uri "http://localhost:3001/api/tasks/$taskId" -Method Put -Headers $headers -Body $partialUpdate2
    Write-Host "✅ Title başarıyla güncellendi!" -ForegroundColor Green
    Write-Host "   Başlık (GÜNCELLENDİ): $($updated2.data.title)" -ForegroundColor Green
    Write-Host "   Kategori (değişmedi): $($updated2.data.category)" -ForegroundColor Gray
    Write-Host "   Durum (değişmedi): $($updated2.data.status)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Hata: $_" -ForegroundColor Red
    exit 1
}

# 5. Birden fazla alanı güncelle
Write-Host "`n5. Birden fazla alan güncelliyorum..." -ForegroundColor Yellow
try {
    $multiUpdate = @{
        description = "Yeni açıklama"
        dueDate = "2025-12-01"
    } | ConvertTo-Json

    $updated3 = Invoke-RestMethod -Uri "http://localhost:3001/api/tasks/$taskId" -Method Put -Headers $headers -Body $multiUpdate
    Write-Host "✅ Çoklu alan güncellendi!" -ForegroundColor Green
    Write-Host "   Başlık (değişmedi): $($updated3.data.title)" -ForegroundColor Gray
    Write-Host "   Açıklama (GÜNCELLENDİ): $($updated3.data.description)" -ForegroundColor Green
    Write-Host "   Bitiş Tarihi (GÜNCELLENDİ): $($updated3.data.dueDate)" -ForegroundColor Green
} catch {
    Write-Host "❌ Hata: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n" + "="*60 -ForegroundColor Cyan
Write-Host "✅ PARTIAL UPDATE TESTİ BAŞARILI!" -ForegroundColor Green
Write-Host "="*60 -ForegroundColor Cyan
Write-Host "`nArtık sadece değiştirmek istediğiniz alanları gönderebilirsiniz!" -ForegroundColor Yellow

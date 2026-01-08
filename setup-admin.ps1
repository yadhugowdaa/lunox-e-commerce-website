$body = @{
    email = "yadhumrgowda9@gmail.com"
    password = "Admin@123"  
    firstName = "Admin"
    lastName = "User"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:4000/api/setup-admin" -Method Post -Body $body -ContentType "application/json"
    Write-Host "Admin account created successfully!"
    Write-Host $response
} catch {
    Write-Host "Error: $_"
    Write-Host "Response: $($_.Exception.Response)"
}

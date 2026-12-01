param(
    [switch]$SelfSign,
    [string]$IdentityFile = "$PSScriptRoot\store-identity.json"
)

$ErrorActionPreference = "Stop"
$Root = (Resolve-Path "$PSScriptRoot\..\..").Path
$Staging = Join-Path $Root "msix-staging"
$OutDir = Join-Path $Root "dist-msstore"
$ToolsDir = Join-Path $Root "packages-tools"

$identity = Get-Content $IdentityFile -Raw | ConvertFrom-Json
$Version = $identity.Version
$MsixPath = Join-Path $OutDir "WaveDock_${Version}_x64.msix"

Write-Host "1/4 Generating Microsoft Store PNG tile assets..." -ForegroundColor Cyan
python "$PSScriptRoot\generate_assets.py"
if ($LASTEXITCODE -ne 0) { throw "Asset generation failed." }

Write-Host "2/4 Publishing self-contained WaveDock (win-x64, non-single-file for MSIX speed)..." -ForegroundColor Cyan
if (Test-Path $Staging) { Remove-Item $Staging -Recurse -Force }
New-Item -ItemType Directory -Path $Staging -Force | Out-Null
New-Item -ItemType Directory -Path $OutDir -Force | Out-Null

dotnet publish "$Root\src\AudioSwitch\AudioSwitch.csproj" `
    -c Release -r win-x64 `
    -p:PublishSingleFile=false `
    --self-contained true `
    -o $Staging
if ($LASTEXITCODE -ne 0) { throw "dotnet publish failed." }

# Remove PDBs from Store submission staging
Get-ChildItem $Staging -Filter "*.pdb" -Recurse | Remove-Item -Force -ErrorAction SilentlyContinue

Write-Host "3/4 Staging AppxManifest.xml and Assets..." -ForegroundColor Cyan
$AssetsStaging = Join-Path $Staging "Assets"
New-Item -ItemType Directory -Path $AssetsStaging -Force | Out-Null
Copy-Item "$PSScriptRoot\Assets\*.png" $AssetsStaging -Force

$manifest = Get-Content "$PSScriptRoot\AppxManifest.template.xml" -Raw
$manifest = $manifest.Replace("{{PACKAGE_NAME}}", [Security.SecurityElement]::Escape($identity.PackageName))
$manifest = $manifest.Replace("{{PUBLISHER}}", [Security.SecurityElement]::Escape($identity.Publisher))
$manifest = $manifest.Replace("{{PUBLISHER_DISPLAY_NAME}}", [Security.SecurityElement]::Escape($identity.PublisherDisplayName))
$manifest = $manifest.Replace("{{DISPLAY_NAME}}", [Security.SecurityElement]::Escape($identity.DisplayName))
$manifest = $manifest.Replace("{{DESCRIPTION}}", [Security.SecurityElement]::Escape($identity.Description))
$manifest = $manifest.Replace("{{VERSION}}", [Security.SecurityElement]::Escape($Version))
[System.IO.File]::WriteAllText((Join-Path $Staging "AppxManifest.xml"), $manifest, (New-Object System.Text.UTF8Encoding($false)))

Write-Host "4/4 Locating makeappx.exe and packing MSIX..." -ForegroundColor Cyan
$makeAppx = Get-ChildItem "C:\Program Files (x86)\Windows Kits\10\bin" -Recurse -Filter "makeappx.exe" -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -match '\\x64\\' } |
    Sort-Object FullName -Descending |
    Select-Object -First 1 -ExpandProperty FullName

if (-not $makeAppx) {
    $makeAppx = Get-ChildItem $ToolsDir -Recurse -Filter "makeappx.exe" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -match '\\x64\\' } |
        Select-Object -First 1 -ExpandProperty FullName
}

if (-not $makeAppx) {
    Write-Host "Acquiring Microsoft.Windows.SDK.BuildTools (makeappx.exe) via NuGet..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $ToolsDir -Force | Out-Null
    $nupkgUrl = "https://www.nuget.org/api/v2/package/Microsoft.Windows.SDK.BuildTools/10.0.22621.3233"
    $zipPath = Join-Path $ToolsDir "buildtools.zip"
    Invoke-WebRequest -UseBasicParsing -Uri $nupkgUrl -OutFile $zipPath
    Expand-Archive -Path $zipPath -DestinationPath $ToolsDir -Force
    Remove-Item $zipPath -Force -ErrorAction SilentlyContinue
    $makeAppx = Get-ChildItem $ToolsDir -Recurse -Filter "makeappx.exe" |
        Where-Object { $_.FullName -match '\\x64\\' } |
        Select-Object -First 1 -ExpandProperty FullName
}

if (-not $makeAppx) {
    throw "Could not find or download makeappx.exe."
}

& $makeAppx pack /o /d $Staging /p $MsixPath
if ($LASTEXITCODE -ne 0) { throw "makeappx pack failed with code $LASTEXITCODE" }

if ($SelfSign) {
    $signTool = Get-ChildItem (Split-Path $makeAppx -Parent) -Filter "signtool.exe" | Select-Object -First 1 -ExpandProperty FullName
    if ($signTool) {
        $cert = Get-ChildItem Cert:\CurrentUser\My | Where-Object { $_.Subject -eq $identity.Publisher } | Select-Object -First 1
        if (-not $cert) {
            $cert = New-SelfSignedCertificate -Type Custom -Subject $identity.Publisher -KeyUsage DigitalSignature -FriendlyName "WaveDock Dev Test Cert" -CertStoreLocation "Cert:\CurrentUser\My" -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.3", "2.5.29.19={text}")
        }
        $cerPath = Join-Path $OutDir "WaveDock_TestCert.cer"
        Export-Certificate -Cert $cert -FilePath $cerPath -Force | Out-Null
        & $signTool sign /fd SHA256 /sha1 $cert.Thumbprint /a $MsixPath
        if ($LASTEXITCODE -ne 0) { throw "signtool failed." }
        Write-Host "Self-signed for local testing. Public dev cert exported to: $cerPath" -ForegroundColor Green
    }
}

$hash = (Get-FileHash $MsixPath -Algorithm SHA256).Hash
$bytes = (Get-Item $MsixPath).Length
Write-Host ""
Write-Host "SUCCESS: Built Microsoft Store MSIX package:" -ForegroundColor Green
Write-Host "  File:    $MsixPath ($bytes bytes)"
Write-Host "  SHA-256: $hash"

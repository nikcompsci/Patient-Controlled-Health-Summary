#Requires -Version 5.1
<#
.SYNOPSIS
    Seed, verify, or delete the fictional FHIR R4 patient Ryan Smith on the SMART Health IT sandbox.

.DESCRIPTION
    Uploads 30 FHIR R4 resources with PUT (preserving custom IDs), verifies via Patient/$everything,
    or deletes them in reverse dependency order. Defaults to -Upload when no mode switch is passed.

.PARAMETER Upload
    PUT each resource from -ResourceFolder in dependency order.

.PARAMETER Verify
    GET Patient/ryan-smith-r4/$everything and print a grouped summary.

.PARAMETER Delete
    DELETE all 30 resources in reverse dependency order. 404/410 are treated as already gone.

.PARAMETER FhirBaseUrl
    FHIR R4 base URL (no trailing slash). Default: https://r4.smarthealthit.org

.PARAMETER ResourceFolder
    Folder containing the numbered JSON resource files.
    Default: ../resources next to this script (TestPatient\resources).

.EXAMPLE
    .\Upload-RyanSmith.ps1
    .\Upload-RyanSmith.ps1 -Upload
    .\Upload-RyanSmith.ps1 -Verify
    .\Upload-RyanSmith.ps1 -Delete
#>
[CmdletBinding(DefaultParameterSetName = 'Upload')]
param(
    [Parameter(ParameterSetName = 'Upload')]
    [switch]$Upload,

    [Parameter(ParameterSetName = 'Verify')]
    [switch]$Verify,

    [Parameter(ParameterSetName = 'Delete')]
    [switch]$Delete,

    [Parameter()]
    [string]$FhirBaseUrl = 'https://r4.smarthealthit.org',

    [Parameter()]
    [string]$ResourceFolder
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Windows PowerShell 5.1 defaults to older TLS; SMART Health IT requires TLS 1.2+.
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls13
}
catch {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
}

$script:FhirJsonContentType = 'application/fhir+json; charset=utf-8'
$script:PatientId = 'ryan-smith-r4'

# Strict dependency order: Patient first, Conditions before MedicationRequests that
# reference them, then remaining clinical resources.
$script:ResourceManifest = @(
    @{ File = '01-patient-ryan-smith.json';      Type = 'Patient';            Id = 'ryan-smith-r4' }
    @{ File = '02-allergy-penicillin.json';      Type = 'AllergyIntolerance'; Id = 'ryan-smith-allergy-penicillin' }
    @{ File = '03-allergy-peanut.json';          Type = 'AllergyIntolerance'; Id = 'ryan-smith-allergy-peanut' }
    @{ File = '04-condition-hypertension.json';  Type = 'Condition';          Id = 'ryan-smith-cond-hypertension' }
    @{ File = '05-condition-rhinitis.json';      Type = 'Condition';          Id = 'ryan-smith-cond-rhinitis' }
    @{ File = '17-condition-migraine.json';      Type = 'Condition';          Id = 'ryan-smith-cond-migraine' }
    @{ File = '18-condition-crohns.json';        Type = 'Condition';          Id = 'ryan-smith-cond-crohns' }
    @{ File = '19-condition-obesity.json';       Type = 'Condition';          Id = 'ryan-smith-cond-obesity' }
    @{ File = '20-condition-asthma-recurrence.json'; Type = 'Condition';     Id = 'ryan-smith-cond-asthma' }
    @{ File = '21-condition-eczema-relapse.json'; Type = 'Condition';         Id = 'ryan-smith-cond-eczema' }
    @{ File = '22-condition-wrist-fracture-inactive.json'; Type = 'Condition'; Id = 'ryan-smith-cond-wrist-fracture' }
    @{ File = '23-condition-allergic-conjunctivitis-inactive.json'; Type = 'Condition'; Id = 'ryan-smith-cond-conjunctivitis' }
    @{ File = '24-condition-bronchitis-resolved.json'; Type = 'Condition';   Id = 'ryan-smith-cond-bronchitis' }
    @{ File = '25-condition-ulcerative-colitis-remission.json'; Type = 'Condition'; Id = 'ryan-smith-cond-ulcerative-colitis' }
    @{ File = '06-medreq-lisinopril.json';       Type = 'MedicationRequest';  Id = 'ryan-smith-med-lisinopril' }
    @{ File = '07-medreq-metformin.json';        Type = 'MedicationRequest';  Id = 'ryan-smith-med-metformin' }
    @{ File = '08-medreq-amoxicillin.json';      Type = 'MedicationRequest';  Id = 'ryan-smith-med-amoxicillin' }
    @{ File = '26-medreq-atorvastatin.json';     Type = 'MedicationRequest';  Id = 'ryan-smith-med-atorvastatin' }
    @{ File = '27-medreq-warfarin-onhold.json';  Type = 'MedicationRequest';  Id = 'ryan-smith-med-warfarin' }
    @{ File = '28-medreq-ibuprofen-stopped.json'; Type = 'MedicationRequest'; Id = 'ryan-smith-med-ibuprofen' }
    @{ File = '29-medreq-azithromycin-completed.json'; Type = 'MedicationRequest'; Id = 'ryan-smith-med-azithromycin' }
    @{ File = '30-medreq-prednisone-cancelled.json'; Type = 'MedicationRequest'; Id = 'ryan-smith-med-prednisone' }
    @{ File = '09-obs-blood-pressure.json';      Type = 'Observation';        Id = 'ryan-smith-obs-bp' }
    @{ File = '10-obs-weight.json';              Type = 'Observation';        Id = 'ryan-smith-obs-weight' }
    @{ File = '11-obs-hba1c.json';               Type = 'Observation';        Id = 'ryan-smith-obs-hba1c' }
    @{ File = '12-obs-cholesterol.json';         Type = 'Observation';        Id = 'ryan-smith-obs-cholesterol' }
    @{ File = '13-imm-influenza.json';           Type = 'Immunization';       Id = 'ryan-smith-imm-influenza' }
    @{ File = '14-imm-covid19.json';             Type = 'Immunization';       Id = 'ryan-smith-imm-covid19' }
    @{ File = '15-proc-appendectomy.json';       Type = 'Procedure';          Id = 'ryan-smith-proc-appendectomy' }
    @{ File = '16-proc-chest-xray.json';         Type = 'Procedure';          Id = 'ryan-smith-proc-chest-xray' }
)

function Get-NormalizedFhirBaseUrl {
    param([string]$Url)
    return $Url.TrimEnd('/')
}

function Get-HttpStatusCode {
    param($Exception)

    if ($null -eq $Exception) { return $null }

    if ($Exception.PSObject.Properties['Response'] -and $Exception.Response) {
        $response = $Exception.Response
        if ($response.PSObject.Properties['StatusCode']) {
            return [int]$response.StatusCode
        }
    }

    if ($Exception.PSObject.Properties['StatusCode'] -and $Exception.StatusCode) {
        return [int]$Exception.StatusCode
    }

    $inner = $Exception.InnerException
    if ($inner -and $inner.PSObject.Properties['Response'] -and $inner.Response) {
        return [int]$inner.Response.StatusCode
    }

    if ($Exception.Message -match '\((\d{3})\)') {
        return [int]$Matches[1]
    }

    return $null
}

function Get-HttpExceptionBody {
    param($Exception)

    if ($null -eq $Exception) { return $null }

    if ($Exception.PSObject.Properties['ErrorDetails'] -and $Exception.ErrorDetails -and $Exception.ErrorDetails.Message) {
        return [string]$Exception.ErrorDetails.Message
    }

    $response = $null
    if ($Exception.PSObject.Properties['Response']) { $response = $Exception.Response }
    if (-not $response -and $Exception.InnerException -and $Exception.InnerException.PSObject.Properties['Response']) {
        $response = $Exception.InnerException.Response
    }
    if (-not $response) { return $null }

    try {
        $stream = $response.GetResponseStream()
        if (-not $stream) { return $null }
        $reader = New-Object System.IO.StreamReader($stream)
        try {
            return $reader.ReadToEnd()
        }
        finally {
            $reader.Close()
        }
    }
    catch {
        return $null
    }
}

function ConvertTo-TextContent {
    param($Content)

    if ($null -eq $Content) { return $null }

    if ($Content -is [byte[]]) {
        return [System.Text.Encoding]::UTF8.GetString($Content)
    }

    # Windows PowerShell 5.1 may surface byte payloads as Object[].
    $asArray = @($Content)
    if ($asArray.Count -gt 0 -and ($asArray[0] -is [byte])) {
        return [System.Text.Encoding]::UTF8.GetString([byte[]]$asArray)
    }

    return [string]$Content
}

function Format-OperationOutcome {
    param($Body)

    $Body = ConvertTo-TextContent -Content $Body

    if ([string]::IsNullOrWhiteSpace($Body)) {
        return 'No response body.'
    }

    try {
        $parsed = $Body | ConvertFrom-Json
    }
    catch {
        $trimmed = $Body.Trim()
        if ($trimmed.Length -gt 400) { $trimmed = $trimmed.Substring(0, 400) + '...' }
        return $trimmed
    }

    if ($parsed.resourceType -eq 'OperationOutcome' -and $parsed.issue) {
        $parts = foreach ($issue in @($parsed.issue)) {
            $severity = if ($issue.severity) { $issue.severity } else { 'unknown' }
            $code = if ($issue.code) { $issue.code } else { 'unknown' }
            $diagnostics = $null
            if ($issue.diagnostics) {
                $diagnostics = $issue.diagnostics
            }
            elseif ($issue.details -and $issue.details.text) {
                $diagnostics = $issue.details.text
            }
            elseif ($issue.details -and $issue.details.coding) {
                $coding = @($issue.details.coding)[0]
                $diagnostics = @($coding.display, $coding.code) | Where-Object { $_ } | Select-Object -First 1
            }
            if (-not $diagnostics) { $diagnostics = '(no diagnostics)' }
            "[{0}/{1}] {2}" -f $severity, $code, $diagnostics
        }
        return ($parts -join '; ')
    }

    if ($parsed.resourceType) {
        return "resourceType=$($parsed.resourceType) id=$($parsed.id)"
    }

    $trimmed = $Body.Trim()
    if ($trimmed.Length -gt 400) { $trimmed = $trimmed.Substring(0, 400) + '...' }
    return $trimmed
}

function Invoke-FhirRequest {
    param(
        [Parameter(Mandatory)]
        [ValidateSet('GET', 'PUT', 'DELETE')]
        [string]$Method,

        [Parameter(Mandatory)]
        [string]$Uri,

        [string]$Body
    )

    $headers = @{
        Accept = 'application/fhir+json'
    }

    $params = @{
        Method          = $Method
        Uri             = $Uri
        Headers         = $headers
        UseBasicParsing = $true
    }

    if ($Method -eq 'PUT') {
        $params.ContentType = $script:FhirJsonContentType
        $params.Body = [System.Text.Encoding]::UTF8.GetBytes($Body)
    }

    return Invoke-WebRequest @params
}

function Write-SuccessLine {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-FailedLine {
    param([string]$Message)
    Write-Host "[FAILED]  $Message" -ForegroundColor Red
}

function Write-InfoLine {
    param([string]$Message)
    Write-Host $Message -ForegroundColor Cyan
}

function Resolve-ResourceFolder {
    param([string]$Folder)

    # PowerShell's location and the .NET process directory are not the same.
    # ReadAllText resolves a relative path from the process directory, often
    # C:\WINDOWS\System32, so the folder is made absolute here first.
    if (-not (Test-Path -LiteralPath $Folder -PathType Container)) {
        throw "Resource folder not found: $Folder"
    }

    return (Resolve-Path -LiteralPath $Folder).ProviderPath
}

function Invoke-UploadMode {
    param(
        [string]$BaseUrl,
        [string]$Folder
    )

    if (-not (Test-Path -LiteralPath $Folder -PathType Container)) {
        throw "Resource folder not found: $Folder"
    }

    Write-InfoLine "Uploading $($script:ResourceManifest.Count) FHIR R4 resources to $BaseUrl"
    Write-Host ""

    $ok = 0
    $failed = 0

    foreach ($item in $script:ResourceManifest) {
        $path = Join-Path $Folder $item.File
        $label = "$($item.Type)/$($item.Id) ($($item.File))"

        if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
            Write-FailedLine "$label -- file not found: $path"
            $failed++
            continue
        }

        $json = [System.IO.File]::ReadAllText($path, [System.Text.UTF8Encoding]::new($false))
        $uri = "$BaseUrl/$($item.Type)/$($item.Id)"

        try {
            $response = Invoke-FhirRequest -Method PUT -Uri $uri -Body $json
            $status = [int]$response.StatusCode
            $detail = Format-OperationOutcome -Body $response.Content
            Write-SuccessLine "$label -- HTTP $status -- $detail"
            $ok++
        }
        catch {
            $ex = $_.Exception
            $status = Get-HttpStatusCode -Exception $ex
            $body = Get-HttpExceptionBody -Exception $ex
            if (-not $body -and $_.ErrorDetails) { $body = $_.ErrorDetails.Message }
            $detail = Format-OperationOutcome -Body $body
            $statusText = if ($status) { "HTTP $status" } else { 'HTTP error' }
            Write-FailedLine "$label -- $statusText -- $detail"
            $failed++
        }
    }

    Write-Host ""
    Write-Host "========== Upload summary ==========" -ForegroundColor White
    Write-Host ("Succeeded : {0}" -f $ok) -ForegroundColor Green
    Write-Host ("Failed    : {0}" -f $failed) -ForegroundColor $(if ($failed -gt 0) { 'Red' } else { 'Green' })
    Write-Host ("Total     : {0}" -f ($ok + $failed))
    Write-Host "====================================" -ForegroundColor White

    if ($failed -gt 0) { exit 1 }
}

function Invoke-VerifyMode {
    param([string]$BaseUrl)

    $uri = "$BaseUrl/Patient/$($script:PatientId)/`$everything"
    Write-InfoLine "Verifying patient $script:PatientId via $uri"
    Write-Host ""

    try {
        $response = Invoke-FhirRequest -Method GET -Uri $uri
    }
    catch {
        $ex = $_.Exception
        $status = Get-HttpStatusCode -Exception $ex
        $body = Get-HttpExceptionBody -Exception $ex
        if (-not $body -and $_.ErrorDetails) { $body = $_.ErrorDetails.Message }
        $detail = Format-OperationOutcome -Body $body
        $statusText = if ($status) { "HTTP $status" } else { 'HTTP error' }
        Write-FailedLine "Patient/`$everything -- $statusText -- $detail"
        exit 1
    }

    $bundleJson = ConvertTo-TextContent -Content $response.Content
    $bundle = $bundleJson | ConvertFrom-Json
    if ($bundle.resourceType -ne 'Bundle') {
        Write-FailedLine "Expected a FHIR Bundle, received resourceType=$($bundle.resourceType)"
        exit 1
    }

    $foundByType = @{}
    $foundIds = New-Object 'System.Collections.Generic.HashSet[string]'

    foreach ($entry in @($bundle.entry)) {
        $resource = $entry.resource
        if (-not $resource -or -not $resource.resourceType) { continue }

        $type = [string]$resource.resourceType
        if (-not $foundByType.ContainsKey($type)) {
            $foundByType[$type] = New-Object System.Collections.Generic.List[string]
        }
        $id = if ($resource.id) { [string]$resource.id } else { '(no id)' }
        $foundByType[$type].Add($id) | Out-Null
        if ($resource.id) {
            [void]$foundIds.Add("$type/$($resource.id)")
        }
    }

    $expectedByType = @{}
    foreach ($item in $script:ResourceManifest) {
        if (-not $expectedByType.ContainsKey($item.Type)) {
            $expectedByType[$item.Type] = New-Object System.Collections.Generic.List[string]
        }
        $expectedByType[$item.Type].Add($item.Id) | Out-Null
    }

    $allTypes = @($expectedByType.Keys + $foundByType.Keys) | Sort-Object -Unique

    Write-Host ("{0,-22} {1,8} {2,10}  {3}" -f 'resourceType', 'expected', 'on-server', 'ids on server')
    Write-Host ("{0,-22} {1,8} {2,10}  {3}" -f ('-' * 22), ('-' * 8), ('-' * 10), ('-' * 40))

    $missing = New-Object System.Collections.Generic.List[string]

    foreach ($type in $allTypes) {
        $expectedIds = @()
        if ($expectedByType.ContainsKey($type)) {
            $expectedIds = @($expectedByType[$type])
        }
        $serverIds = @()
        if ($foundByType.ContainsKey($type)) {
            $serverIds = @($foundByType[$type] | Sort-Object)
        }

        foreach ($expectedId in $expectedIds) {
            if (-not $foundIds.Contains("$type/$expectedId")) {
                $missing.Add("$type/$expectedId") | Out-Null
            }
        }

        $idList = if ($serverIds.Count -gt 0) { $serverIds -join ', ' } else { '(none)' }
        $color = 'Green'
        if ($expectedIds.Count -gt 0) {
            $presentCount = @($expectedIds | Where-Object { $foundIds.Contains("$type/$_") }).Count
            if ($presentCount -lt $expectedIds.Count) { $color = 'Yellow' }
        }

        Write-Host ("{0,-22} {1,8} {2,10}  {3}" -f $type, $expectedIds.Count, $serverIds.Count, $idList) -ForegroundColor $color
    }

    Write-Host ""
    Write-Host ("Bundle type      : {0}" -f $bundle.type)
    Write-Host ("Bundle total     : {0}" -f $(if ($bundle.total) { $bundle.total } else { @($bundle.entry).Count }))
    Write-Host ("HTTP status      : {0}" -f [int]$response.StatusCode)

    if ($missing.Count -eq 0) {
        Write-Host ""
        Write-SuccessLine "All $($script:ResourceManifest.Count) expected resources are present on the server."
    }
    else {
        Write-Host ""
        Write-Host "Missing expected resources:" -ForegroundColor Yellow
        foreach ($ref in $missing) {
            Write-Host "  - $ref" -ForegroundColor Yellow
        }
        exit 1
    }
}

function Invoke-DeleteMode {
    param([string]$BaseUrl)

    $reverse = @($script:ResourceManifest)
    [Array]::Reverse($reverse)

    Write-InfoLine "Deleting $($reverse.Count) FHIR R4 resources from $BaseUrl (reverse dependency order)"
    Write-Host ""

    $deleted = 0
    $alreadyGone = 0
    $failed = 0

    foreach ($item in $reverse) {
        $label = "$($item.Type)/$($item.Id)"
        $uri = "$BaseUrl/$($item.Type)/$($item.Id)"

        try {
            $response = Invoke-FhirRequest -Method DELETE -Uri $uri
            $status = [int]$response.StatusCode
            if ($status -eq 404 -or $status -eq 410) {
                Write-SuccessLine "$label -- HTTP $status (already deleted)"
                $alreadyGone++
            }
            else {
                $detail = Format-OperationOutcome -Body $response.Content
                Write-SuccessLine "$label -- HTTP $status -- $detail"
                $deleted++
            }
        }
        catch {
            $ex = $_.Exception
            $status = Get-HttpStatusCode -Exception $ex
            if ($status -eq 404 -or $status -eq 410) {
                Write-SuccessLine "$label -- HTTP $status (already deleted)"
                $alreadyGone++
                continue
            }

            $body = Get-HttpExceptionBody -Exception $ex
            if (-not $body -and $_.ErrorDetails) { $body = $_.ErrorDetails.Message }
            $detail = Format-OperationOutcome -Body $body
            $statusText = if ($status) { "HTTP $status" } else { 'HTTP error' }
            Write-FailedLine "$label -- $statusText -- $detail"
            $failed++
        }
    }

    Write-Host ""
    Write-Host "========== Delete summary ==========" -ForegroundColor White
    Write-Host ("Deleted        : {0}" -f $deleted) -ForegroundColor Green
    Write-Host ("Already gone   : {0}" -f $alreadyGone) -ForegroundColor Green
    Write-Host ("Failed         : {0}" -f $failed) -ForegroundColor $(if ($failed -gt 0) { 'Red' } else { 'Green' })
    Write-Host ("Total          : {0}" -f ($deleted + $alreadyGone + $failed))
    Write-Host "====================================" -ForegroundColor White

    if ($failed -gt 0) { exit 1 }
}

# --- entry point ---
if ([string]::IsNullOrWhiteSpace($ResourceFolder)) {
    $scriptRoot = $PSScriptRoot
    if ([string]::IsNullOrWhiteSpace($scriptRoot)) {
        $scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
    }
    $ResourceFolder = Join-Path $scriptRoot '..\resources'
}

$FhirBaseUrl = Get-NormalizedFhirBaseUrl -Url $FhirBaseUrl

$modeCount = @($Upload, $Verify, $Delete) | Where-Object { $_ } | Measure-Object | Select-Object -ExpandProperty Count
if ($modeCount -gt 1) {
    throw 'Specify only one of -Upload, -Verify, or -Delete.'
}

# DefaultParameterSetName is Upload, but -Upload is still $false unless passed.
# Treat no mode switch as Upload.
if ($Verify) {
    Invoke-VerifyMode -BaseUrl $FhirBaseUrl
}
elseif ($Delete) {
    Invoke-DeleteMode -BaseUrl $FhirBaseUrl
}
else {
    $ResourceFolder = Resolve-ResourceFolder -Folder $ResourceFolder
    Invoke-UploadMode -BaseUrl $FhirBaseUrl -Folder $ResourceFolder
}

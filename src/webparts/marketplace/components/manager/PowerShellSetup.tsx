import * as React from "react";
import { RoleService } from "../../services/RoleService";

type RoleUser = {
  Id: number;
  Title: string;
  Email?: string;
};

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: 8,
  width: "100%",
  boxSizing: "border-box"
};

const previewBox: React.CSSProperties = {
  whiteSpace: "pre-wrap",
  background: "#f7f7f7",
  border: "1px solid #ddd",
  borderRadius: 8,
  padding: 12,
  fontFamily: "Consolas, monospace",
  fontSize: 12,
  maxHeight: 420,
  overflowY: "auto"
};

const sectionStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 14
};

const listBoxStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  padding: 12
};

const errorStyle: React.CSSProperties = {
  background: "#fef2f2",
  border: "1px solid #fecaca",
  color: "#991b1b",
  borderRadius: 8,
  padding: 12
};

const helperStyle: React.CSSProperties = {
  margin: 0,
  color: "#4b5563",
  fontSize: 14,
  lineHeight: 1.5
};

const buttonRowStyle: React.CSSProperties = {
  display: "flex",
  gap: 10,
  flexWrap: "wrap"
};

const toggleBtnStyle: React.CSSProperties = {
  border: "1px solid #d1d5db",
  background: "#fff",
  color: "#374151",
  borderRadius: 999,
  padding: "10px 16px",
  fontWeight: 600,
  cursor: "pointer"
};

const activeToggleBtnStyle: React.CSSProperties = {
  border: "1px solid #0078d4",
  background: "#0078d4",
  color: "#fff",
  borderRadius: 999,
  padding: "10px 16px",
  fontWeight: 700,
  cursor: "pointer"
};

function getDefaultSiteUrl(): string {
  const { origin, pathname } = window.location;
  const match = pathname.match(/^(\/sites\/[^/]+|\/teams\/[^/]+)/i);
  return match ? `${origin}${match[1]}` : `${origin}/sites/Marketplace`;
}

function escapePowerShellSingleQuoted(value: string): string {
  return (value || "").replace(/'/g, "''");
}

const PowerShellSetup: React.FC = () => {
  const siteUrl = React.useMemo(() => getDefaultSiteUrl(), []);
  const tenantDomain = React.useMemo(() => {
    const host = new URL(siteUrl).hostname;
    const tenantPart = host.split(".")[0];
    return `${tenantPart}.onmicrosoft.com`;
  }, [siteUrl]);

  const [staffUsers, setStaffUsers] = React.useState<RoleUser[]>([]);
  const [managerUsers, setManagerUsers] = React.useState<RoleUser[]>([]);
  const [loadingUsers, setLoadingUsers] = React.useState<boolean>(true);
  const [loadError, setLoadError] = React.useState<string>("");
  const [activePreview, setActivePreview] = React.useState<"setup" | "repair">(
    "setup"
  );
  const [repairEntraId, setRepairEntraId] = React.useState<string>("");

  const loadUsers = React.useCallback(async (): Promise<void> => {
    try {
      setLoadingUsers(true);
      setLoadError("");

      const [staff, managers] = await Promise.all([
        RoleService.getUsersByRole("Staff"),
        RoleService.getUsersByRole("Manager")
      ]);

      setStaffUsers(staff || []);
      setManagerUsers(managers || []);
    } catch (err) {
      console.error(err);
      setLoadError(
        "Failed to load current Staff and Manager users. Make sure RoleService is initialized and you have access."
      );
      setStaffUsers([]);
      setManagerUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  React.useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const buildUserArray = (users: RoleUser[]): string => {
    const lines = users
      .filter((user) => !!user.Email)
      .map((user) => `    '${escapePowerShellSingleQuoted(user.Email || "")}'`);

    return lines.length ? `@(\n${lines.join(",\n")}\n)` : "@()";
  };

  const sharedHelpers = `
function Write-Step {
    param([string]$Text)
    Write-Host ""
    Write-Host ("=" * 60) -ForegroundColor DarkGray
    Write-Host $Text -ForegroundColor Cyan
    Write-Host ("=" * 60) -ForegroundColor DarkGray
}

function Ensure-Group {
    param([string]$GroupName)

    try {
        Get-PnPGroup -Identity $GroupName -ErrorAction Stop | Out-Null
        Write-Host "$GroupName already exists" -ForegroundColor Yellow
    }
    catch {
        New-PnPGroup -Title $GroupName | Out-Null
        Write-Host "Created group: $GroupName" -ForegroundColor Green
    }
}

function Test-TenantUser {
    param(
        [string]$Email,
        [string]$ExpectedTenantDomain
    )

    if ([string]::IsNullOrWhiteSpace($Email)) {
        return $false
    }

    $normalized = $Email.Trim().ToLower()
    if ($normalized -notmatch '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$') {
        return $false
    }

    $domain = $normalized.Split("@")[1]
    return $domain -eq $ExpectedTenantDomain.ToLower()
}

function Assert-ValidTenantUsers {
    param(
        [string[]]$Users,
        [string]$RoleLabel,
        [string]$ExpectedTenantDomain
    )

    if (-not $Users -or $Users.Count -lt 1) {
        throw "At least one valid $RoleLabel user is required."
    }

    $validUsers = @()
    foreach ($userEmail in $Users) {
        if (Test-TenantUser -Email $userEmail -ExpectedTenantDomain $ExpectedTenantDomain) {
            $validUsers += $userEmail.Trim().ToLower()
        }
        else {
            throw "Invalid $RoleLabel user '$userEmail'. Users must be actual tenant users in '$ExpectedTenantDomain'."
        }
    }

    if ($validUsers.Count -lt 1) {
        throw "At least one valid $RoleLabel user is required."
    }

    return $validUsers
}

function Add-UsersToGroupOrFail {
    param(
        [string[]]$Users,
        [string]$GroupName
    )

    foreach ($userEmail in $Users) {
        try {
            Add-PnPGroupMember -LoginName $userEmail -Group $GroupName -ErrorAction Stop
            Write-Host "Added $userEmail to $GroupName" -ForegroundColor Green
        }
        catch {
            if ($_.Exception.Message -match "already exists|already a member") {
                Write-Host "$userEmail is already in $GroupName" -ForegroundColor Yellow
            }
            else {
                throw "Could not add '$userEmail' to '$GroupName'. Script stopped. $($_.Exception.Message)"
            }
        }
    }
}

function Get-GroupUserCount {
    param([string]$GroupName)

    try {
        $users = Get-PnPGroupMembers -Identity $GroupName -ErrorAction Stop
        return ($users | Measure-Object).Count
    }
    catch {
        throw "Could not read users from $GroupName. $($_.Exception.Message)"
    }
}
`.trim();

  const buildSetupScript = (): string => {
    const safeSiteUrl = escapePowerShellSingleQuoted(siteUrl);
    const safeTenantDomain = escapePowerShellSingleQuoted(tenantDomain);

    return `# ==========================================
# Marketplace SharePoint Full Setup
# Clears all list data and ensures schema
# No seed data is added
# Editable variables are grouped at the top
# ==========================================

param(
    [string]$SiteUrl = '${safeSiteUrl}'
)

# -----------------------------
# EDIT THESE VARIABLES
# -----------------------------
$env:ENTRAID_APP_ID = ""

$ExpectedTenantDomain = '${safeTenantDomain}'

$GroupCustomers = "Marketplace Customers"
$GroupStaff     = "Marketplace Staff"
$GroupManagers  = "Marketplace Managers"

$ListListings       = "MarketplaceListings"
$ListReservations   = "MarketplaceReservations"
$ListTransactions   = "MarketplaceTransactions"
$ListSystemLogs     = "MarketplaceSystemLogs"
$ListUserDirectory  = "MarketplaceUserDirectory"

$StaffUsers = @(
    "staff1@${safeTenantDomain}"
)

$ManagerUsers = @(
    "manager1@${safeTenantDomain}"
)

$Categories = @(
    "Electronics",
    "Fashion & Clothing",
    "Home & Living",
    "Books & Education",
    "Miscellaneous"
)

# -----------------------------
# PRE-SETUP
# -----------------------------
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

# -----------------------------
# CONNECT
# -----------------------------
Connect-PnPOnline -Url $SiteUrl -Interactive -ClientId $env:ENTRAID_APP_ID

# -----------------------------
# HELPERS
# -----------------------------
${sharedHelpers}

function Reconnect-PnPIfNeeded {
    param([string]$TargetSiteUrl)

    try {
        Get-PnPWeb -ErrorAction Stop | Out-Null
    }
    catch {
        Write-Host "Reconnecting to SharePoint..." -ForegroundColor Yellow
        Connect-PnPOnline -Url $TargetSiteUrl -Interactive -ClientId $env:ENTRAID_APP_ID
    }
}

function Ensure-List {
    param(
        [string]$ListName,
        [string]$Template = "GenericList",
        [switch]$EnableAttachments
    )

    $existing = Get-PnPList | Where-Object { $_.Title -eq $ListName }

    if (-not $existing) {
        New-PnPList -Title $ListName -Template $Template -OnQuickLaunch:$false | Out-Null
        Write-Host "Created list: $ListName" -ForegroundColor Green
    }
    else {
        Write-Host "List already exists: $ListName" -ForegroundColor Yellow
    }

    if ($EnableAttachments) {
        try {
            Set-PnPList -Identity $ListName -EnableAttachments $true | Out-Null
            Write-Host "Enabled attachments on $ListName" -ForegroundColor Green
        }
        catch {
            Write-Host "Could not enable attachments on $ListName" -ForegroundColor Yellow
            Write-Host $_.Exception.Message -ForegroundColor DarkYellow
        }
    }
}

function Get-FieldSafe {
    param(
        [string]$ListName,
        [string]$InternalName
    )

    try {
        return Get-PnPField -List $ListName -Identity $InternalName -ErrorAction Stop
    }
    catch {
        return $null
    }
}

function Escape-XmlValue {
    param([string]$Value)
    return [System.Security.SecurityElement]::Escape($Value)
}

function Ensure-TextField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName,
        [switch]$Required
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $requiredText = if ($Required) { 'Required="TRUE"' } else { 'Required="FALSE"' }

    $xml = @"
<Field Type="Text" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" $requiredText />
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-NoteField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $xml = @"
<Field Type="Note" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" NumLines="8" RichText="FALSE" />
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-NumberField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName,
        [string]$Decimals = "0"
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $xml = @"
<Field Type="Number" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" Decimals="$Decimals" />
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-CurrencyField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName,
        [string]$Decimals = "2"
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $xml = @"
<Field Type="Currency" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" Decimals="$Decimals" LCID="4105" />
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-DateTimeField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName,
        [switch]$DateOnly
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $format = if ($DateOnly) { "DateOnly" } else { "DateTime" }

    $xml = @"
<Field Type="DateTime" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" Format="$format" />
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-ChoiceField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName,
        [string[]]$Choices
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $escapedChoices = $Choices | ForEach-Object { Escape-XmlValue $_ }
    $choiceXml = ($escapedChoices | ForEach-Object { "<CHOICE>$_</CHOICE>" }) -join ""

    $xml = @"
<Field Type="Choice" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" Format="Dropdown">
    <CHOICES>
        $choiceXml
    </CHOICES>
</Field>
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-PersonField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $xml = @"
<Field Type="User" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" UserSelectionMode="PeopleOnly" UserSelectionScope="0" />
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-LookupField {
    param(
        [string]$ListName,
        [string]$DisplayName,
        [string]$InternalName,
        [string]$LookupListTitle,
        [string]$LookupFieldInternalName = "Title"
    )

    $field = Get-FieldSafe -ListName $ListName -InternalName $InternalName
    if ($field) { return }

    $lookupList = Get-PnPList -Identity $LookupListTitle -ErrorAction Stop
    $lookupListId = $lookupList.Id.ToString("B")

    $xml = @"
<Field Type="Lookup" DisplayName="$DisplayName" Name="$InternalName" StaticName="$InternalName" List="$lookupListId" ShowField="$LookupFieldInternalName" />
"@

    Add-PnPFieldFromXml -List $ListName -FieldXml $xml -ErrorAction Stop | Out-Null
}

function Ensure-ListPermissions {
    param(
        [string]$ListName,
        [string]$CustomerPermission,
        [string]$StaffPermission,
        [string]$ManagerPermission = "Full Control"
    )

    $list = Get-PnPList -Identity $ListName -Includes HasUniqueRoleAssignments

    if (-not $list.HasUniqueRoleAssignments) {
        Set-PnPList -Identity $ListName -BreakRoleInheritance -CopyRoleAssignments:$false -ClearSubscopes:$true | Out-Null
    }

    Set-PnPGroupPermissions -Identity $GroupCustomers -List $ListName -AddRole $CustomerPermission | Out-Null
    Set-PnPGroupPermissions -Identity $GroupStaff -List $ListName -AddRole $StaffPermission | Out-Null
    Set-PnPGroupPermissions -Identity $GroupManagers -List $ListName -AddRole $ManagerPermission | Out-Null
}

function Remove-AllListItems {
    param(
        [string]$ListName,
        [int]$RetryCount = 3
    )

    Reconnect-PnPIfNeeded -TargetSiteUrl $SiteUrl
    $items = @(Get-PnPListItem -List $ListName -PageSize 200 -ErrorAction Stop)

    if (-not $items -or $items.Count -eq 0) { return }

    $items = $items | Sort-Object -Property Id -Descending

    foreach ($item in $items) {
        $deleted = $false

        for ($attempt = 1; $attempt -le $RetryCount; $attempt++) {
            try {
                Reconnect-PnPIfNeeded -TargetSiteUrl $SiteUrl
                Remove-PnPListItem -List $ListName -Identity $item.Id -Force -ErrorAction Stop
                $deleted = $true
                break
            }
            catch {
                if ($attempt -lt $RetryCount) {
                    Start-Sleep -Seconds 2
                }
            }
        }

        if (-not $deleted) {
            throw "Could not delete item $($item.Id) from $ListName"
        }
    }
}

# -----------------------------
# 1) VALIDATE REQUIRED USERS
# -----------------------------
Write-Step "1) VALIDATE REQUIRED USERS"

$ValidatedStaffUsers = Assert-ValidTenantUsers -Users $StaffUsers -RoleLabel "Staff" -ExpectedTenantDomain $ExpectedTenantDomain
$ValidatedManagerUsers = Assert-ValidTenantUsers -Users $ManagerUsers -RoleLabel "Manager" -ExpectedTenantDomain $ExpectedTenantDomain

# -----------------------------
# 2) CREATE SHAREPOINT GROUPS
# -----------------------------
Write-Step "2) CREATE SHAREPOINT GROUPS"

Ensure-Group -GroupName $GroupCustomers
Ensure-Group -GroupName $GroupStaff
Ensure-Group -GroupName $GroupManagers

# -----------------------------
# 3) ADD REQUIRED STAFF AND MANAGER USERS
# -----------------------------
Write-Step "3) ADD REQUIRED STAFF AND MANAGER USERS"

Add-UsersToGroupOrFail -Users $ValidatedStaffUsers -GroupName $GroupStaff
Add-UsersToGroupOrFail -Users $ValidatedManagerUsers -GroupName $GroupManagers

# -----------------------------
# 4) CREATE LISTS
# -----------------------------
Write-Step "4) CREATE LISTS"

Ensure-List -ListName $ListListings -EnableAttachments
Ensure-List -ListName $ListReservations
Ensure-List -ListName $ListTransactions
Ensure-List -ListName $ListSystemLogs
Ensure-List -ListName $ListUserDirectory

# -----------------------------
# 5) CREATE FIELDS
# -----------------------------
Write-Step "5) CREATE FIELDS"

Ensure-NoteField     -ListName $ListListings -DisplayName "Description"   -InternalName "Description"
Ensure-NumberField   -ListName $ListListings -DisplayName "Quantity"      -InternalName "Quantity" -Decimals "0"
Ensure-ChoiceField   -ListName $ListListings -DisplayName "Category"      -InternalName "Category" -Choices $Categories
Ensure-CurrencyField -ListName $ListListings -DisplayName "OriginalPrice" -InternalName "OriginalPrice"
Ensure-CurrencyField -ListName $ListListings -DisplayName "UnitPrice"     -InternalName "UnitPrice"

Ensure-LookupField   -ListName $ListReservations -DisplayName "Listing"        -InternalName "Listing" -LookupListTitle $ListListings
Ensure-PersonField   -ListName $ListReservations -DisplayName "ReservedBy"     -InternalName "ReservedBy"
Ensure-PersonField   -ListName $ListReservations -DisplayName "ApprovedBy"     -InternalName "ApprovedBy"
Ensure-NumberField   -ListName $ListReservations -DisplayName "Quantity"       -InternalName "Quantity" -Decimals "0"
Ensure-DateTimeField -ListName $ListReservations -DisplayName "PickupDateTime" -InternalName "PickupDateTime"
Ensure-ChoiceField   -ListName $ListReservations -DisplayName "Status"         -InternalName "Status" -Choices @(
    "Pending",
    "Approved",
    "Rejected",
    "WaitingToBePickedUp",
    "Completed",
    "Cancelled"
)
Ensure-TextField     -ListName $ListReservations -DisplayName "ListingTitle"   -InternalName "ListingTitle"
Ensure-TextField     -ListName $ListReservations -DisplayName "Category"       -InternalName "Category"
Ensure-NoteField     -ListName $ListReservations -DisplayName "Description"    -InternalName "Description"
Ensure-CurrencyField -ListName $ListReservations -DisplayName "OriginalPrice"  -InternalName "OriginalPrice"
Ensure-CurrencyField -ListName $ListReservations -DisplayName "UnitPrice"      -InternalName "UnitPrice"
Ensure-CurrencyField -ListName $ListReservations -DisplayName "FinalPrice"     -InternalName "FinalPrice"
Ensure-CurrencyField -ListName $ListReservations -DisplayName "TotalPrice"     -InternalName "TotalPrice"

Ensure-LookupField   -ListName $ListTransactions -DisplayName "Listing"                   -InternalName "Listing" -LookupListTitle $ListListings
Ensure-LookupField   -ListName $ListTransactions -DisplayName "Reservation"               -InternalName "Reservation" -LookupListTitle $ListReservations
Ensure-TextField     -ListName $ListTransactions -DisplayName "ListingTitle"              -InternalName "ListingTitle"
Ensure-NumberField   -ListName $ListTransactions -DisplayName "Quantity"                  -InternalName "Quantity" -Decimals "0"
Ensure-PersonField   -ListName $ListTransactions -DisplayName "ReservedBy"                -InternalName "ReservedBy"
Ensure-PersonField   -ListName $ListTransactions -DisplayName "ApprovedBy"                -InternalName "ApprovedBy"
Ensure-ChoiceField   -ListName $ListTransactions -DisplayName "Status"                    -InternalName "Status" -Choices @(
    "Pending",
    "Denied",
    "Completed",
    "Cancelled",
    "Refunded"
)
Ensure-ChoiceField   -ListName $ListTransactions -DisplayName "Source"                    -InternalName "Source" -Choices @(
    "MarketplaceReservation",
    "FacebookMarketplace"
)
Ensure-CurrencyField -ListName $ListTransactions -DisplayName "OriginalPrice"             -InternalName "OriginalPrice"
Ensure-CurrencyField -ListName $ListTransactions -DisplayName "UnitPrice"                 -InternalName "UnitPrice"
Ensure-CurrencyField -ListName $ListTransactions -DisplayName "FinalPrice"                -InternalName "FinalPrice"
Ensure-CurrencyField -ListName $ListTransactions -DisplayName "TotalPrice"                -InternalName "TotalPrice"
Ensure-CurrencyField -ListName $ListTransactions -DisplayName "Discount"                  -InternalName "Discount"
Ensure-NumberField   -ListName $ListTransactions -DisplayName "DiscountPercent"           -InternalName "DiscountPercent" -Decimals "2"
Ensure-DateTimeField -ListName $ListTransactions -DisplayName "PickupDateTime"            -InternalName "PickupDateTime"
Ensure-ChoiceField   -ListName $ListTransactions -DisplayName "PaymentMethod"             -InternalName "PaymentMethod" -Choices @(
    "Cash",
    "Visa",
    "MasterCard",
    "Amex",
    "Interac",
    "Cheque"
)
Ensure-TextField     -ListName $ListTransactions -DisplayName "PaymentReference"          -InternalName "PaymentReference"
Ensure-TextField     -ListName $ListTransactions -DisplayName "ReservationStatusSnapshot" -InternalName "ReservationStatusSnapshot"
Ensure-DateTimeField -ListName $ListTransactions -DisplayName "TransactionDate"           -InternalName "TransactionDate"
Ensure-TextField     -ListName $ListTransactions -DisplayName "ExternalCustomerName"      -InternalName "ExternalCustomerName"
Ensure-TextField     -ListName $ListTransactions -DisplayName "ExternalCustomerContact"   -InternalName "ExternalCustomerContact"
Ensure-NoteField     -ListName $ListTransactions -DisplayName "ExternalNotes"             -InternalName "ExternalNotes"

Ensure-ChoiceField -ListName $ListSystemLogs -DisplayName "EventType"  -InternalName "EventType" -Choices @(
    "User",
    "Listing",
    "Reservation",
    "Transaction",
    "System"
)
Ensure-TextField   -ListName $ListSystemLogs -DisplayName "EntityType" -InternalName "EntityType"
Ensure-NumberField -ListName $ListSystemLogs -DisplayName "EntityId"   -InternalName "EntityId" -Decimals "0"
Ensure-NoteField   -ListName $ListSystemLogs -DisplayName "Details"    -InternalName "Details"
Ensure-ChoiceField -ListName $ListSystemLogs -DisplayName "Severity"   -InternalName "Severity" -Choices @(
    "Info",
    "Warning",
    "Error"
)

Ensure-TextField     -ListName $ListUserDirectory -DisplayName "DisplayName" -InternalName "DisplayName"
Ensure-TextField     -ListName $ListUserDirectory -DisplayName "CurrentRole" -InternalName "CurrentRole"
Ensure-DateTimeField -ListName $ListUserDirectory -DisplayName "LastSeen"    -InternalName "LastSeen"

# -----------------------------
# 6) APPLY LIST PERMISSIONS
# -----------------------------
Write-Step "6) APPLY LIST PERMISSIONS"

Ensure-ListPermissions -ListName $ListListings -CustomerPermission "Read" -StaffPermission "Edit"
Ensure-ListPermissions -ListName $ListReservations -CustomerPermission "Contribute" -StaffPermission "Edit"
Ensure-ListPermissions -ListName $ListTransactions -CustomerPermission "Read" -StaffPermission "Edit"
Ensure-ListPermissions -ListName $ListUserDirectory -CustomerPermission "Contribute" -StaffPermission "Edit"

# -----------------------------
# 7) CLEAR ALL LIST DATA
# -----------------------------
Write-Step "7) CLEAR ALL LIST DATA"

Remove-AllListItems -ListName $ListTransactions
Remove-AllListItems -ListName $ListReservations
Remove-AllListItems -ListName $ListSystemLogs
Remove-AllListItems -ListName $ListUserDirectory
Remove-AllListItems -ListName $ListListings

# -----------------------------
# 8) FINAL VALIDATION
# -----------------------------
Write-Step "8) FINAL VALIDATION"

$managerCount = Get-GroupUserCount -GroupName $GroupManagers
$staffCount   = Get-GroupUserCount -GroupName $GroupStaff

if ($managerCount -lt 1) { throw "At least one Manager user is required." }
if ($staffCount -lt 1) { throw "At least one Staff user is required." }

Write-Host "Marketplace setup completed." -ForegroundColor Green
`;
  };

  const buildRepairScript = (): string => {
    const safeSiteUrl = escapePowerShellSingleQuoted(siteUrl);
    const safeTenantDomain = escapePowerShellSingleQuoted(tenantDomain);
    const safeRepairEntraId = escapePowerShellSingleQuoted(repairEntraId);
    const staffArray = buildUserArray(staffUsers);
    const managerArray = buildUserArray(managerUsers);

    return `# ==========================================
# Marketplace SharePoint Repair Script
# Recreates Marketplace groups if missing
# Re-adds current Staff and Manager users
# Only ENTRAID_APP_ID is editable here
# All other values are auto-generated
# ==========================================

param(
    [string]$SiteUrl = '${safeSiteUrl}'
)

# -----------------------------
# EDIT THIS VARIABLE
# -----------------------------
$env:ENTRAID_APP_ID = '${safeRepairEntraId}'

# -----------------------------
# AUTO-GENERATED VALUES
# -----------------------------
$ExpectedTenantDomain = '${safeTenantDomain}'

$GroupCustomers = "Marketplace Customers"
$GroupStaff     = "Marketplace Staff"
$GroupManagers  = "Marketplace Managers"

$StaffUsers = ${staffArray}

$ManagerUsers = ${managerArray}

# -----------------------------
# PRE-SETUP
# -----------------------------
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

# -----------------------------
# CONNECT
# -----------------------------
Connect-PnPOnline -Url $SiteUrl -Interactive -ClientId $env:ENTRAID_APP_ID

# -----------------------------
# HELPERS
# -----------------------------
${sharedHelpers}

# -----------------------------
# 1) VALIDATE REQUIRED USERS
# -----------------------------
Write-Step "1) VALIDATE REQUIRED USERS"

$ValidatedStaffUsers = Assert-ValidTenantUsers -Users $StaffUsers -RoleLabel "Staff" -ExpectedTenantDomain $ExpectedTenantDomain
$ValidatedManagerUsers = Assert-ValidTenantUsers -Users $ManagerUsers -RoleLabel "Manager" -ExpectedTenantDomain $ExpectedTenantDomain

# -----------------------------
# 2) ENSURE SHAREPOINT GROUPS
# -----------------------------
Write-Step "2) ENSURE SHAREPOINT GROUPS"

Ensure-Group -GroupName $GroupCustomers
Ensure-Group -GroupName $GroupStaff
Ensure-Group -GroupName $GroupManagers

# -----------------------------
# 3) RESTORE USERS
# -----------------------------
Write-Step "3) RESTORE USERS"

Add-UsersToGroupOrFail -Users $ValidatedStaffUsers -GroupName $GroupStaff
Add-UsersToGroupOrFail -Users $ValidatedManagerUsers -GroupName $GroupManagers

# -----------------------------
# 4) FINAL VALIDATION
# -----------------------------
Write-Step "4) FINAL VALIDATION"

$staffCount = Get-GroupUserCount -GroupName $GroupStaff
$managerCount = Get-GroupUserCount -GroupName $GroupManagers

if ($staffCount -lt 1) { throw "At least one Staff user is required." }
if ($managerCount -lt 1) { throw "At least one Manager user is required." }

Write-Host "Marketplace repair completed." -ForegroundColor Green
Write-Host "Site URL: $SiteUrl" -ForegroundColor Cyan
`;
  };

  const setupPreview = React.useMemo(() => buildSetupScript(), [siteUrl, tenantDomain]);
  const repairPreview = React.useMemo(
    () => buildRepairScript(),
    [siteUrl, tenantDomain, staffUsers, managerUsers, repairEntraId]
  );

  const currentPreview =
    activePreview === "setup" ? setupPreview : repairPreview;

  const downloadTextFile = (content: string, fileName: string): void => {
    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={sectionStyle}>
      <h3 style={{ margin: 0 }}>PowerShell Setup</h3>
      <p style={helperStyle}>
        Preview either a full setup script or a repair script. The setup script
        keeps editable variables at the top. The repair script auto-generates
        everything except ENTRAID_APP_ID.
      </p>

      <div style={listBoxStyle}>
        <p style={{ marginTop: 0, marginBottom: 8, fontWeight: 600 }}>
          Auto-generated values
        </p>
        <p style={{ margin: 0 }}>
          <strong>Site URL:</strong> {siteUrl}
        </p>
        <p style={{ margin: "8px 0 0 0" }}>
          <strong>Expected tenant domain:</strong> {tenantDomain}
        </p>
      </div>

      <div style={buttonRowStyle}>
        <button
          type="button"
          style={activePreview === "setup" ? activeToggleBtnStyle : toggleBtnStyle}
          onClick={() => setActivePreview("setup")}
        >
          Preview Setup Script
        </button>

        <button
          type="button"
          style={activePreview === "repair" ? activeToggleBtnStyle : toggleBtnStyle}
          onClick={() => setActivePreview("repair")}
        >
          Preview Repair Script
        </button>
      </div>

      {activePreview === "repair" && (
        <div>
          <label
            htmlFor="repair-entra-app-id"
            style={{ display: "block", marginBottom: 6, fontWeight: 600 }}
          >
            ENTRAID_APP_ID
          </label>
          <input
            id="repair-entra-app-id"
            style={inputStyle}
            value={repairEntraId}
            onChange={(e) => setRepairEntraId(e.target.value)}
            placeholder="Enter ENTRAID_APP_ID for repair script preview"
          />
        </div>
      )}

      {loadError && <div style={errorStyle}>{loadError}</div>}

      <div style={previewBox}>{currentPreview}</div>

      <div style={buttonRowStyle}>
        {activePreview === "setup" ? (
          <button
            type="button"
            onClick={() =>
              downloadTextFile(setupPreview, "setup-marketplace.ps1")
            }
          >
            Download Setup Script
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              downloadTextFile(repairPreview, "repair-marketplace.ps1")
            }
          >
            Download Repair Script
          </button>
        )}
      </div>
    </div>
  );
};

export default PowerShellSetup;
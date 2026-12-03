# Ryan Smith SMART Sandbox Test Patient

# Ryan Smith Sandbox Recovery

> **IMPORTANT**
>
> The SMART Health IT R4 sandbox may reset or be refreshed periodically.
>
> Ryan Smith is **not guaranteed to exist** on the server between testing sessions.
>
> Before testing new functionality, verify that Ryan Smith exists.
>
> If Ryan Smith is missing, follow the recovery steps below.

## Recreate Ryan Smith

Open PowerShell:

```
cd C:\Projects\Patient-Controlled-Health-Summary\TestPatient\Windows
```

Allow scripts for the current PowerShell session:

```
Set-ExecutionPolicy Bypass -Scope Process
```

If prompted, enter:

```
A
```

Upload Ryan Smith. From the `Windows` folder, `-ResourceFolder ..\resources` is the shared JSON folder:

```
.\Upload-RyanSmith.ps1 -ResourceFolder ..\resources
```

**Expected result:**

```
Succeeded : 30
Failed    : 0
```

## Verify Ryan Smith

Run:

```
.\Upload-RyanSmith.ps1 -Verify
```

**Expected result:**

```
Patient              1
AllergyIntolerance   2
Condition            11
MedicationRequest    8
Observation          4
Immunization         2
Procedure            2
```

## Open Ryan Smith

Open the SMART Patient Browser:

[SMART Patient Browser](https://patient-browser.smarthealthit.org/index.html?config=r4)

Search for:

```
Ryan Smith
```

Alternatively, search using:

```
ryan-smith-r4
```

Launch Ryan using Will's patient browser workflow.

## Ryan Smith Test Data

Ryan Smith contains the following FHIR R4 resources:

- 1 Patient
- 2 AllergyIntolerance
- 11 Conditions
- 8 MedicationRequests
- 4 Observations
- 2 Immunizations
- 2 Procedures

**Total Resources:**

```
30
```

## Testing Reminder

Before testing new functionality:

1. Verify that Ryan Smith exists in the SMART Health IT R4 sandbox.
2. If Ryan Smith is missing, run the recovery script.
3. Confirm that all 30 resources uploaded successfully.
4. Run the verification command.
5. Open Ryan Smith in the SMART Patient Browser.
6. Continue testing the Patient-Controlled Health Summary application.

**Remember:** The sandbox is temporary. Always verify the test patient before starting a new testing session.

## Purpose

The `TestPatient\Windows` folder contains the PowerShell script for uploading, verifying, and deleting the fictional FHIR R4 patient ("Ryan Smith") on the SMART Health IT R4 Sandbox. The patient JSON files are shared with the macOS/Linux script and live in `TestPatient\resources`.

FHIR Server:

```text
https://r4.smarthealthit.org
```

The SMART sandbox periodically resets, so this project makes it easy to recreate the patient whenever needed.

---

## Folder Structure

```text
TestPatient/
│
├── Windows/
│   ├── Upload-RyanSmith.ps1
│   └── SMART-Sandbox-Test-Patient-Guide-WindowsOS.md
│
├── macOS-Linux/
│   ├── upload-ryan-smith.sh
│   └── SMART-Sandbox-Test-Patient-Guide-macOS.md
│
└── resources/
    ├── 01-patient-ryan-smith.json
    ├── 02-allergy-penicillin.json
    ├── 03-allergy-peanut.json
    ├── 04-condition-hypertension.json
    ├── 05-condition-rhinitis.json
    ├── 06-medreq-lisinopril.json
    ├── 07-medreq-metformin.json
    ├── 08-medreq-amoxicillin.json
    ├── 09-obs-blood-pressure.json
    ├── 10-obs-weight.json
    ├── 11-obs-hba1c.json
    ├── 12-obs-cholesterol.json
    ├── 13-imm-influenza.json
    ├── 14-imm-covid19.json
    ├── 15-proc-appendectomy.json
    ├── 16-proc-chest-xray.json
    ├── 17-condition-migraine.json
    ├── 18-condition-crohns.json
    ├── 19-condition-obesity.json
    ├── 20-condition-asthma-recurrence.json
    ├── 21-condition-eczema-relapse.json
    ├── 22-condition-wrist-fracture-inactive.json
    ├── 23-condition-allergic-conjunctivitis-inactive.json
    ├── 24-condition-bronchitis-resolved.json
    ├── 25-condition-ulcerative-colitis-remission.json
    ├── 26-medreq-atorvastatin.json
    ├── 27-medreq-warfarin-onhold.json
    ├── 28-medreq-ibuprofen-stopped.json
    ├── 29-medreq-azithromycin-completed.json
    └── 30-medreq-prednisone-cancelled.json
```

---

## Patient Summary

Patient Name:

```text
Ryan Smith
```

Includes:

- Patient
- 2 Allergies
- 11 Conditions
  - Hypertension | Active
  - Seasonal allergic rhinitis | Inactive
  - Migraine headaches | Resolved
  - Crohn's disease | Remission
  - Obesity | Active | onset 1991-06-07
  - Asthma | Recurrence | onset 1998-02-01
  - Eczema | Relapse | onset 1995-08-01
  - Wrist fracture | Inactive | onset 2001-03-01
  - Allergic conjunctivitis | Inactive | onset 2026-06-01
  - Acute bronchitis | Resolved | onset 2026-06-01
  - Ulcerative colitis | Remission | onset 2026-06-01
- 8 Medications
  - Lisinopril 10 MG Oral Tablet | Active | 2025-01-15
  - Metformin hydrochloride 500 MG Oral Tablet | Stopped | 2024-06-10
  - Amoxicillin 500 MG Oral Capsule | Completed | 2024-11-01
  - Atorvastatin 20 MG Oral Tablet | Active | 2018-05-01
  - Warfarin Sodium 5 MG Oral Tablet | On-hold | 2016-04-01
  - Ibuprofen 200 MG Oral Tablet | Stopped | 2026-06-01
  - Azithromycin 250 MG Oral Tablet | Completed | 2026-04-01
  - Prednisone 10 MG Oral Tablet | Cancelled | 2026-05-01
- 4 Observations
- 2 Immunizations
- 2 Procedures

Total Resources:

```text
30
```

---

## First Time Setup

Open PowerShell:

```powershell
cd C:\Projects\Patient-Controlled-Health-Summary\TestPatient\Windows
```

If this copy of the project is in a different folder, `cd` to `TestPatient\Windows` inside that copy instead (for example `C:\Users\nicol\first-app\TestPatient\Windows`).

Allow scripts for the current session:

```powershell
Set-ExecutionPolicy Bypass -Scope Process
```

If PowerShell asks for confirmation, choose:

```text
A
```

for "Yes to All".

This only affects the current PowerShell session.

---

## Upload Patient

Creates or updates all resources on the SMART sandbox. Run these commands from `TestPatient\Windows`. `-ResourceFolder ..\resources` is the shared JSON folder `TestPatient\resources`.

```powershell
.\Upload-RyanSmith.ps1 -ResourceFolder ..\resources
```

or

```powershell
.\Upload-RyanSmith.ps1 -Upload -ResourceFolder ..\resources
```

Expected result:

```text
Succeeded : 30
Failed    : 0
```

---

## Verify Patient

Checks what currently exists on the server.

```powershell
.\Upload-RyanSmith.ps1 -Verify
```

Expected counts:

```text
Patient               1
AllergyIntolerance    2
Condition             4
MedicationRequest     3
Observation           4
Immunization          2
Procedure             2
```

Useful after:

- Uploading
- Sandbox resets
- Troubleshooting

---

## Delete Patient Resources

Removes all Ryan Smith resources from the server.

```powershell
.\Upload-RyanSmith.ps1 -Delete
```

Useful for cleanup or testing.

---

## Sandbox Reset Recovery

If the SMART sandbox resets:

1. Open PowerShell

```powershell
cd C:\Projects\Patient-Controlled-Health-Summary\TestPatient\Windows
```

2. Allow scripts

```powershell
Set-ExecutionPolicy Bypass -Scope Process
```

3. Recreate everything

```powershell
.\Upload-RyanSmith.ps1 -ResourceFolder ..\resources
```

Done.

---

## Finding Ryan Smith

After uploading, open:

```text
https://patient-browser.smarthealthit.org/index.html?config=r4
```

Search for:

```text
Ryan Smith
```

or

```text
ryan-smith-r4
```

Then launch the patient through Will's patient browser.

---

## Creating a New Custom Patient

To create a new patient later:

### 1. Copy the folder

```text
TestPatient/
```

to

```text
Patient-Jane-Doe/
```

(or another name)

### 2. Update the Patient resource

Change:

```json
"id": "ryan-smith-r4"
```

to

```json
"id": "jane-doe-r4"
```

Update all resources referencing:

```text
Patient/ryan-smith-r4
```

to

```text
Patient/jane-doe-r4
```

### 3. Rename the upload script

Example:

```text
Windows\Upload-JaneDoe.ps1
```

### 4. Update patient names in the JSON files

Example:

```text
Ryan Smith
```

becomes

```text
Jane Doe
```

### 5. Upload

```powershell
.\Upload-JaneDoe.ps1 -ResourceFolder ..\resources
```

### 6. Verify

```powershell
.\Upload-JaneDoe.ps1 -Verify
```

---

## Notes

- Never upload real PHI.
- The SMART sandbox is public.
- Resources may be wiped during sandbox resets.
- The upload script uses PUT requests and fixed IDs to avoid creating duplicate patients.
- The upload script can safely be rerun after a reset.
- The Ryan Smith patient definition is sourced from the JSON files located in:
  `TestPatient/resources`
  These JSON files stay in that shared folder. Windows and macOS/Linux both use them.
  When resources are added, removed, or modified, this documentation must be updated to keep counts, examples, and verification expectations accurate.

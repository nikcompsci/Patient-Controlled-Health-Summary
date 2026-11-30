# Ryan Smith SMART Sandbox Test Patient

## Purpose

This folder contains a fictional FHIR R4 patient ("Ryan Smith") and a PowerShell script for uploading, verifying, and deleting the patient from the SMART Health IT R4 Sandbox.

FHIR Server:

```text
https://r4.smarthealthit.org
```

The SMART sandbox periodically resets, so this project makes it easy to recreate the patient whenever needed.

---

## Folder Structure

```text
Patient/
│
├── Upload-RyanSmith.ps1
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
    └── 16-proc-chest-xray.json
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
- 2 Conditions
- 3 Medications
- 4 Observations
- 2 Immunizations
- 2 Procedures

Total Resources:

```text
16
```

---

## First Time Setup

Open PowerShell:

```powershell
cd C:\Projects\Patient-Controlled-Health-Summary\Patient
```

If this copy of the project is in a different folder, `cd` there instead (for example `C:\Users\nicol\first-app`).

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

Creates or updates all resources on the SMART sandbox.

```powershell
.\Upload-RyanSmith.ps1
```

or

```powershell
.\Upload-RyanSmith.ps1 -Upload
```

Expected result:

```text
Succeeded : 16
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
Condition             2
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
cd C:\Projects\Patient-Controlled-Health-Summary\Patient
```

2. Allow scripts

```powershell
Set-ExecutionPolicy Bypass -Scope Process
```

3. Recreate everything

```powershell
.\Upload-RyanSmith.ps1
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
Patient/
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
Upload-JaneDoe.ps1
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
.\Upload-JaneDoe.ps1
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

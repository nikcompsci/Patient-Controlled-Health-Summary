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

Open Terminal (`zsh` or `bash`):

```bash
cd ~/Projects/Patient-Controlled-Health-Summary/TestPatient/macOS-Linux
```

If this copy of the project is in a different folder, `cd` to `TestPatient/macOS-Linux` inside that copy.

Make the script executable once, if it is not already:

```bash
chmod +x upload-ryan-smith.sh
```

Upload Ryan Smith. The script reads the shared JSON files in `TestPatient/resources`:

```bash
./upload-ryan-smith.sh
```

**Expected result:**

```text
Succeeded : 30
Failed    : 0
```

## Verify Ryan Smith

Run:

```bash
./upload-ryan-smith.sh --verify
```

**Expected result:**

```text
Patient               1
AllergyIntolerance    2
Condition             11
MedicationRequest     8
Observation           4
Immunization          2
Procedure             2
```

The script prints those counts in a table with `expected`, `on-server`, and the ids on the server. When an expected resource is missing, that row is yellow and the script exits with status 1.

## Open Ryan Smith

Open the SMART App Launcher:

[SMART App Launcher](https://launch.smarthealthit.org/)

1. Set the FHIR version to **R4**. The sandbox server is `https://r4.smarthealthit.org`.
2. In the patient picker, search for `Ryan Smith`.
3. Select the patient whose id is `ryan-smith-r4`.
4. Launch the app.
5. Confirm the launched app shows Ryan Smith (`ryan-smith-r4`).

If the picker does not list Ryan Smith, run `./upload-ryan-smith.sh`, then `./upload-ryan-smith.sh --verify`, and search again.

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

```text
30
```

## Testing Reminder

Before testing new functionality:

1. Verify that Ryan Smith exists in the SMART Health IT R4 sandbox.
2. If Ryan Smith is missing, run the recovery script.
3. Confirm that all 30 resources uploaded successfully.
4. Run the verification command.
5. Open Ryan Smith in the SMART App Launcher or the SMART Patient Browser.
6. Continue testing the Patient-Controlled Health Summary application.

**Remember:** The sandbox is temporary. Always verify the test patient before starting a new testing session.

## Purpose

The `TestPatient/macOS-Linux` folder contains a Bash script for uploading, verifying, and deleting the fictional FHIR R4 patient ("Ryan Smith") on the SMART Health IT R4 Sandbox from macOS Terminal or Linux.

The patient JSON files are shared with the Windows script and live in `TestPatient/resources`.

FHIR Server:

```text
https://r4.smarthealthit.org
```

The SMART sandbox periodically resets, so this project makes it easy to recreate the patient whenever needed.

This script uses `curl` for HTTP and `python3` to read JSON. It does not need `jq`.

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

## Prerequisites

macOS Terminal already includes `curl`. `python3` is included on current macOS releases. If Terminal asks you to install the developer tools the first time you run `python3`, install Xcode Command Line Tools and run the command again.

Check both tools:

```bash
curl --version
python3 --version
```

Linux can run the same script. Install `curl` and `python3` from your package manager if they are not already on `PATH`.

---

## First Time Setup

Open Terminal:

```bash
cd ~/Projects/Patient-Controlled-Health-Summary/TestPatient/macOS-Linux
```

If this copy of the project is in a different folder, `cd` to `TestPatient/macOS-Linux` inside that copy.

Make the script executable once:

```bash
chmod +x upload-ryan-smith.sh
```

You can run `./upload-ryan-smith.sh` from any working directory. It finds `TestPatient/resources` from its own location.

---

## Upload Patient

Creates or updates all resources on the SMART sandbox.

```bash
./upload-ryan-smith.sh
```

or

```bash
./upload-ryan-smith.sh --upload
```

Expected result:

```text
Succeeded : 30
Failed    : 0
```

The script sends each file with HTTP `PUT` to `https://r4.smarthealthit.org/{ResourceType}/{id}` in dependency order. Patient is first, all 11 Conditions come before any MedicationRequest, then Observations, Immunizations, and Procedures.

A failed resource is marked `[FAILED]`. The script still attempts the rest, then exits with status 1 if any resource failed.

---

## Verify Patient

Checks what currently exists on the server.

```bash
./upload-ryan-smith.sh --verify
```

This requests:

```text
https://r4.smarthealthit.org/Patient/ryan-smith-r4/$everything?_count=100
```

Expected counts:

```text
Patient               1
AllergyIntolerance    2
Condition             11
MedicationRequest     8
Observation           4
Immunization          2
Procedure             2
```

Useful after:

- Uploading
- Sandbox resets
- Troubleshooting

When every expected resource is present, the script prints:

```text
[SUCCESS] All 30 expected resources are present on the server.
```

---

## Delete Patient Resources

Removes all Ryan Smith resources from the server, in reverse dependency order.

```bash
./upload-ryan-smith.sh --delete
```

HTTP `404` and `410` are treated as already deleted. They count as `Already gone`, not as failures.

Expected result when the resources exist:

```text
Deleted        : 30
Already gone   : 0
Failed         : 0
```

Useful for cleanup or testing.

---

## Sandbox Reset Recovery

If the SMART sandbox resets:

1. Open Terminal

```bash
cd ~/Projects/Patient-Controlled-Health-Summary/TestPatient/macOS-Linux
```

2. Make the script executable if needed

```bash
chmod +x upload-ryan-smith.sh
```

3. Recreate everything

```bash
./upload-ryan-smith.sh
```

Done.

---

## Launch Ryan Smith

After uploading, open the SMART App Launcher:

```text
https://launch.smarthealthit.org/
```

1. Choose FHIR version **R4** so the server is `https://r4.smarthealthit.org`.
2. Search the patient picker for `Ryan Smith`.
3. Select patient id `ryan-smith-r4`.
4. Launch the app.
5. Confirm the app shows Ryan Smith (`ryan-smith-r4`).

To confirm the sandbox itself has the chart before you launch:

```bash
./upload-ryan-smith.sh --verify
```

---

## Finding Ryan Smith

You can also open the SMART Patient Browser:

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

Keep a single shared `resources` folder. Do not copy those JSON files into `macOS-Linux` or `Windows`.

### 2. Update the Patient resource

In `resources/01-patient-ryan-smith.json`, change:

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

### 3. Update the Bash script

The script keeps its own list of file names, resource types, and ids. In the copied `macOS-Linux/upload-ryan-smith.sh`, update:

- `PATIENT_ID`
- the `FILES`, `TYPES`, and `IDS` lists

so they match the new JSON files. `PATIENT_ID` is the id used by `--verify`.

### 4. Rename the upload script

Example:

```text
macOS-Linux/upload-jane-doe.sh
```

### 5. Update patient names in the JSON files

Example:

```text
Ryan Smith
```

becomes

```text
Jane Doe
```

### 6. Make it executable and upload

```bash
chmod +x upload-jane-doe.sh
./upload-jane-doe.sh
```

### 7. Verify

```bash
./upload-jane-doe.sh --verify
```

---

## Notes

- Never upload real PHI.
- The SMART sandbox is public.
- Resources may be wiped during sandbox resets.
- The upload script uses PUT requests and fixed IDs to avoid creating duplicate patients.
- The upload script can safely be rerun after a reset.
- `--base-url` changes the FHIR server. The default is `https://r4.smarthealthit.org`.
- `--resource-dir` changes the JSON folder. The default is `TestPatient/resources`, resolved from the script's location.
- Pass only one of `--upload`, `--verify`, or `--delete`.
- The Ryan Smith patient definition is sourced from the JSON files located in:
  `TestPatient/resources`
  These JSON files stay in that shared folder. Windows and macOS/Linux both use them.
  When resources are added, removed, or modified, this documentation and the `FILES`, `TYPES`, and `IDS` lists in `upload-ryan-smith.sh` must be updated to keep counts, examples, and verification expectations accurate.

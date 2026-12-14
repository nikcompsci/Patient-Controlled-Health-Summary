<p align="center">
  <img src="https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/img/logo.png"
       alt="Patient-Controlled Health Summary"
       width="100%">

# HealthBoumb™ — My Health Summary 

## *A Patient-Controlled Health Summary*

This is a patient-facing SMART on FHIR app. A patient signs in, chooses which parts of the record to see, and can share that selection with a link or QR code. By showing the minimum information necessary, the user can quickly and easily retrieve, view and share information. With a goal of minimum cognitive load, user experience is prioritized so that patients can drill down to view and send exactly what information they need right at the moment they need it.

A patient-facing SMART on FHIR application that helps people retrieve a focused view of the information in their health record. Built as a static GitHub Pages site with no framework, build step, or backend.

**Back to repo**:  [click here](https://github.com/nikcompsci/Patient-Controlled-Health-Summary).

## Problem statement

Patients often need one part of their health record quickly without searching through the entire record. They may need recent lab results before an appointment, information about a medication they want to research, allergy and reaction information, or several categories together.

## Why I Built This

This idea was influenced by my own experience as a patient. I kept healthcare information on a note in my phone because I found patient portal apps cumbersome when I needed a specific piece of information quickly.

If an urgent care clinic asks for the exact name of a previous procedure, such as a child's tonsillectomy with or without adenoids, most people do not remember.

If a specialist asks about a previous medication, allergy, or vaccine, many patients end up digging through portal screens while trying to answer questions from memory.

If a patient with severe food allergies needs to share allergy information with a caterer, event organizer, school, or camp, sharing an entire health record may be unnecessary.

Most patient portals are designed around displaying everything. This application is designed around helping patients quickly drill down to find exactly what they need right now.

## Application Purpose

The Patient-Controlled Health Summary is designed to allow patients to create focused summaries from their health record and share only the information necessary for a specific use case.

Examples:

- Food allergies shared with a caterer
- Current medications shared with a provider
- Current conditions shared during a medical visit
- Time-limited historical information for a specific purpose
- An International patient summary for a move or travel locally, to another state / province, or internationally

The application intentionally favors minimum necessary disclosure and patient control over sharing the entire health record.

**Simple Core Philosophy:**

- View only the information relevant to the current task.
- Reduce cognitive load and unnecessary scrolling.
- Focus on usability and patient choice.
- Present the minimum necessary information.
- Allow patients to change their minds and explore different views during the same session.
- Support focused summaries instead of overwhelming data dumps.
- Give patients more control over what they view and what they share.

## Solution

After the patient signs in through SMART on FHIR, the app reads their Patient resource and supported clinical resources from the connected FHIR R4 server. Patients choose the sections that matter to them and generate a focused summary from the data already retrieved for that browser session. Changing the selection does not make another FHIR request. The same retrieved dataset can be used to generate multiple focused summaries during a single session.

Patients can generate a SMART Health Link and QR code in either of two ways. The Patient-Controlled Health Summary shares only the sections the patient selected. The IPS export is a separate International Patient Summary (IPS 2.0.1) for a clinician, travel, or another healthcare organization. Required IPS sections the patient does not select stay in that file and are marked not shared. Sharing waits until the patient reads the agreement and chooses to continue. A new link expires 30 days after that agreement is opened.

## Features

- SMART on FHIR patient authentication
- Patient-controlled summaries with selectable sections
- One initial read of each supported resource per browser session
- Multiple summaries from the same retrieved dataset
- Responsive, semantic HTML with keyboard-accessible controls
- Read-only FHIR access
- Timeframe filtering with patient-controlled historical exclusions
- Graceful handling of empty and partially populated resources
- Patient-controlled SMART Health Links
- QR code generation from patient-selected data
- Separate IPS 2.0.1 export for clinical sharing
- Share only selected categories in the patient-controlled summary
- Agreement dialog before either share is created
- FHIR R4 Consent resource included in the shared file
- Optional View Consent JSON control for review
- SMART Health Links expire 30 days after the agreement is opened

## Architecture

```text
index.html
    (signed-out home: Sign In or Test Patient)
    ↓
Sign In → launch.html → SMART authorization
    or
Test Patient → launch-patient-browser.html → choose a patient → SMART authorization
    ↓
index.html
    (read Patient and the supported FHIR resources once; cache them for this session)
    ↓
choice.html
    (select sections, status filters, and a timeframe; save those choices in sessionStorage)
    ↓
index.html
    (display the selected summary from the cached dataset)
    ↓
Agreement dialog
    (read the consent PDF; Continue only after I agree; Cancel creates nothing)
    ↓
Patient-Controlled Health Summary          IPS export (IPS 2.0.1)
(selected sections only)                   (required sections always present)
    ↓                                      ↓
Add the FHIR R4 Consent resource, encrypt the chosen document, and host it
    ↓
Show one SMART Health Link and QR code
(the link expires 30 days after the agreement dialog was opened)
```

A later visit in the same session skips the FHIR read. If choices are already saved, index.html shows the summary. If they are not, it goes to choice.html.

## FHIR resources used

- Patient
- AllergyIntolerance
- MedicationRequest
- Condition
- Observation
- Immunization
- Procedure

FHIR search responses are Bundles. The app reads `Bundle.entry[].resource` and safely treats missing entries as an empty list. A selected section without entries displays “No entries found.”

Generated in the browser, not retrieved:

- Consent

Consent is not retrieved from the server. After the patient agrees, the app builds one FHIR R4 Consent resource in the browser and places it in the document being shared. That resource records the selected categories. It is not requested with a Consent scope, and it is not written back to the EHR.

## Technologies

- SMART on FHIR
- HL7 FHIR R4
- JavaScript, HTML, and CSS
- SMART on FHIR JavaScript client, [fhirclient 3.0.1](https://www.npmjs.com/package/fhirclient)
- GitHub Pages



## SMART scopes required

The authorization request keeps the original scopes and adds read access for every supported resource:

```text
launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read
```

Each `patient/<Resource>.read` scope permits patient-scoped read access to that resource type. The app does not create or update FHIR resources.

### Built-in FHIR Consent Mechanism 

Before creating a SMART Health Link or IPS export, the patient must review and agree to the sharing terms.

After the patient agrees, the application creates a FHIR R4 Consent resource that documents the categories the patient chose to share. The Consent resource uses the patient-privacy scope and records the permitted resource types for the share, such as Condition, MedicationRequest, AllergyIntolerance, Observation, Immunization, or Procedure.

The Consent resource is generated from the patient's selections and included in the shared document. It provides a computable record of the patient's sharing decision and supports transparency regarding what information was authorized for sharing.

The Consent resource is generated locally by the application and is not written back to the SMART Sandbox FHIR server.

## Architecture

```text
index.html
    (signed-out home: Sign In or Test Patient)
    ↓
Sign In → launch.html → SMART authorization
    or
Test Patient → launch-patient-browser.html → choose a patient → SMART authorization
    ↓
index.html
    (read Patient and the supported FHIR resources once; cache them for this session)
    ↓
choice.html
    (select sections, status filters, and a timeframe; save those choices in sessionStorage)
    ↓
index.html
    (display the selected summary from the cached dataset)
    ↓
Agreement dialog
    (read the consent PDF; Continue only after I agree; Cancel creates nothing)
    ↓
Patient-Controlled Health Summary          IPS export (IPS 2.0.1)
(selected sections only)                   (required sections always present)
    ↓                                      ↓
Add the FHIR R4 Consent resource, encrypt the chosen document, and host it
    ↓
Show one SMART Health Link and QR code
(the link expires 30 days after the agreement dialog was opened)
```

A later visit in the same session skips the FHIR read. If choices are already saved, index.html shows the summary. If they are not, it goes to choice.html.

## Project Structure

```
Patient-Controlled-Health-Summary/
│
├── Consent/
│   └── Patient_Sharing_Consent.pdf
│
├── TestPatient/
│   ├── Windows/
│   ├── macOS-Linux/
│   └── resources/
│
├── css/
│   └── styles.css
│
├── img/
│
├── js/
│   └── app.js
│
├── .gitattributes
├── .gitignore
├── .nojekyll
├── README.md
├── choice.html
├── health.html
├── index.html
├── launch-patient-browser.html
└── launch.html
```




### Main Application Files

| File                                  | Purpose                                                      |
| ------------------------------------- | ------------------------------------------------------------ |
| `index.html`                          | Displays the patient summary and sharing features            |
| `choice.html`                         | Allows patients to select health categories and filters      |
| `launch.html`                         | Starts standard SMART authorization                          |
| `launch-patient-browser.html`         | Allows patients to be selected through the SMART Patient Browser |
| `js/app.js`                           | Handles FHIR retrieval, summary generation, filtering, and sharing |
| `css/styles.css`                      | Application styling and responsive layout                    |
| `health.html`                         | Static-hosting health check page                             |
| `Consent/Patient_Sharing_Consent.pdf` | Patient sharing agreement                                    |



## Acknowledgements

- This project was a deliverable of the HL7 Break the Code program.
- Initial SMART on FHIR starter application concepts were provided by [William Laolagi](https://github.com/samoanGuy7/Smart-App).
- The project was expanded and customized into a patient-controlled health summary application using concepts learned through HL7 Break the Code.
- Additional guidance and instruction were provided by Daniel Bach and William Laolagi throughout the program.
- This project uses SMART on FHIR and HL7 FHIR R4 standards.

## Disclaimer

This application is a demonstrational SMART on FHIR project. It is intended to show a patient-controlled way to view selected health record information and does not replace professional medical advice, diagnosis, or treatment.

## Copyright

Copyright © 2026 Nicole Boumans. All rights reserved.

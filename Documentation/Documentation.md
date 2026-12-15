

<p align="center">
  <img src="https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/img/logo.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>


# HealthBoumb™ — My Health Summary 

## *A Patient-Controlled Health Summary*

> *A Nicole Boumans creation*



**Back to repo**: [click here](https://github.com/nikcompsci/Patient-Controlled-Health-Summary).



# Architecture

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



# FHIR resources used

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



# Technologies

- SMART on FHIR
- HL7 FHIR R4
- JavaScript, HTML, and CSS
- SMART on FHIR JavaScript client, [fhirclient 3.0.1](https://www.npmjs.com/package/fhirclient)
- GitHub Pages



# SMART scopes required

The authorization request keeps the original scopes and adds read access for every supported resource:

```text
launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read
```

Each `patient/<Resource>.read` scope permits patient-scoped read access to that resource type. The app does not create or update FHIR resources.



# Built-in FHIR Consent Mechanism 

Before creating a SMART Health Link or IPS export, the patient must review and agree to the sharing terms.

After the patient agrees, the application creates a FHIR R4 Consent resource that documents the categories the patient chose to share. The Consent resource uses the patient-privacy scope and records the permitted resource types for the share, such as Condition, MedicationRequest, AllergyIntolerance, Observation, Immunization, or Procedure.

The Consent resource is generated from the patient's selections and included in the shared document. It provides a computable record of the patient's sharing decision and supports transparency regarding what information was authorized for sharing.

The Consent resource is generated locally by the application and is not written back to the SMART Sandbox FHIR server.



# Project Structure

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




# Main Application Files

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





**Copyright © 2026 Nicole Boumans. All rights reserved.**

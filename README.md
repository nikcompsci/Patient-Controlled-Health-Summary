<p align="center">
  <img src="https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/img/logo.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>

# Application Name: My Health Summary™
This is a patient-facing SMART on FHIR app. A patient signs in, chooses which parts of the record to see, and can share that selection with a link or QR code. By showing the minimum information necessary, the user can quickly and easily retrieve, view and share information. With a goal of minimum cognitive load, user experience is prioritized so that patients can drill down to view and send exactly what information they need right at the moment they need it.

# Credential Requirements

Documentation beyond the requirements:  [click here](https://github.com/nikcompsci/Patient-Controlled-Health-Summary/blob/main/Documentation/Documentation.md).

# Application Links

Application URL: https://nikcompsci.github.io/Patient-Controlled-Health-Summary/

Repository URL: https://github.com/nikcompsci/Patient-Controlled-Health-Summary

# Launch instructions

**First URL.** Open [https://nikcompsci.github.io/Patient-Controlled-Health-Summary/](https://nikcompsci.github.io/Patient-Controlled-Health-Summary/). That address is `index.html`. The page title is **Sign in to view your health record**.

**Sandbox.** Public SMART Health IT R4 sandbox. The app selects it. You do not type a server address.

**Launch mode.** Standalone patient launch. The app is not opened from inside an EHR. **Sign In** and **Test Patient** both use this mode. They differ only in how you choose the patient.

**Configuration.** No reviewer configuration is required. Both paths send the public client id `my_web_app`, return to `index.html`, and request these read-only scopes:

`launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read`

There is no client secret.

## Two launch paths available to start:

<p align="center">
  <img src="img/login.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>

### 1. Standard SMART Launch

The standard smart launch is the original launch sequence in starter app provided by HL7 Break the Code. This provides a list of 10 patients to choose from. 

### 2. Patient Browser Launch

To be able to test this app, a second launch sequence was created for controlled test conditions (e.g., if there were no patients currently in the standard launch with allergies, allergies could not be tested). Ryan Smith (test patient created for this app) and other SMART Sandbox test patients. 


On `index.html`  you are given choice of (the page that opens when you push the main link), choose one button. After SMART authorization, both paths use the same pages.

| | Standard SMART Launch | Patient Browser Launch |
| --- | --- | --- |
| **Button** | **Sign In** | **Test Patient** |
| **Page that opens** **after click** | `launch.html`. The page says it is starting secure sign-in, then the sandbox login opens. | `launch-patient-browser.html`, titled **Choose a patient**. |
| **How you choose the patient** | Pick a patient from the SMART Health IT sandbox dropdown. | Choose **Browse patients**. The SMART Patient Browser pop-up window appears and lists the patients in the sandbox. Select a patient, click **Select** and **OK**. |


## 3. The launch sequence becomes identical:

**SMART authorization**: the user must approve the requested read access to continue.

**Successful Launch**: default index.html; logic programmed to be on choice.html if a selection is to be made or index.html if the user selects to view the summary.

## 4. Successful Launch: shared steps after authorization

- `index.html` reads the record once. On a new visit it then opens `choice.html`.

### 4.1 Choice of Categories:

- On `choice.html`, select one or more sections. Medication and condition choices can also hide historical statuses. Choose

<p align="center">
  <img src="img/SelectCategorieschoice.html.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>

#### Example Selection	

- Allergies and Reactions

- Medications

  - Hide Stopped Medications (hide historical data option)

  - Hide Completed Medications (hide historical data option)

- Medical Conditions
  - Hide Inactive Conditions (hide historical data option)
  - Hide Resolved Conditions (hide historical data option)

- Hide Conditions in Remission (hide historical data option)

- Labs and Health Measurements

- Immunizations

- Tests and Procedures

### 4.2 Click Generate Summary

2. The page stays on `choice.html`, and **Choose a timeframe** opens.

   

3. **All time** is auto selected. Date selections also include **Last 1 year**, **Last 5 years**, or **Since selected date** (user can choose how far back in time they want their summary to include). After the selection is made, click **Continue** (or **Cancel**).

   - Allergies, if selected, cannot be sorted by date selection. For patient safety, once an allergy is recorded, it will not be filtered out.
   - Current medical conditions, if selected,  will be included in every summary, even if they started before this timeframe.
   - Current medications, if selected will be included in every summary, even if they started before this timeframe.


####  Optional Test Patient

- Ryan Smith (test patient created for this app) and other SMART Sandbox test patients. 
1. Step 1: Open Postman

   - **In your browser (fastest):** Open a new tab and go to https://postman.co, then sign in with a free Postman or Google account.
   - **On your computer (Desktop App):** Open your Start Menu (Windows) or Applications/Spotlight (Mac) and search for **Postman**. If it isn't installed, download it from https://postman.com.
     *(Note: Using the Postman Desktop App—or the Postman Desktop Agent if you use the web version—avoids browser CORS restrictions when sending requests to `r4.smarthealthit.org`.)*

   Step 2: Import Your Collection

   1. Once Postman opens, select **Workspaces** -> **My Workspace** from the top navigation bar.
   2. Click the **Import** button near the top-left corner (next to *New*).
   3. Paste the raw GitHub URL for your collection file (`ryan-smith-postman-collection.json`):
      - Build the URL using your repo path: `https://githubusercontent.com` followed by `nikcompsci/Patient-Controlled-Health-Summary/main/TestPatient/ryan-smith-postman-collection.json`.

   Step 3: Run It

   1. Click **Collections** in the left sidebar and open **Load Ryan Smith FHIR R4 Test Patient**.
   2. Click **Run** (or the **▶** icon) in the top-right corner of the collection view.
   3. Click the orange **Run Load Ryan Smith FHIR R4 Test Patient** button to upload all 30 files.

   *(Why your current browser tab shows `HTTP 400 Bad Request`: Navigating directly to `https://r4.smarthealthit.org` in a web browser sends a plain `GET` request to the root server without specifying a resource like `/Patient`, which is why the FHIR server returned that `OperationOutcome` message.)*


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

## Screenshots

Add project screenshots here when available:

- signed-out-home.png — Sign In and Test Patient
- choose-a-patient.png — Test Patient search
- summary-choices.png — sections and status filters
- timeframe.png — timeframe choices
- generated-summary.png — the summary
- consent-dialog.png — the agreement, expiration date, and I agree
- health-link-expires.png — the link with its expiration message

## How to use

1. Open [https://nikcompsci.github.io/Patient-Controlled-Health-Summary/](https://nikcompsci.github.io/Patient-Controlled-Health-Summary/).
2. Choose **Sign In** for the SMART sandbox login, or **Test Patient** to search the sandbox and select a patient.
3. Approve access. The app reads the record once for this visit.
4. Select the sections you want, any status filters, and a timeframe.
5. Your summary shows only those choices.
6. Choose **Back to Summary Choices** to change the sections, filters, or timeframe. This process can be repeated as often as desired.
7. To share the summary, choose **Create health link** for the sections on screen, or **Create IPS export** for an International Patient Summary. Read the agreement. The dialog shows the date and time the link will expire. Check **I agree**, then choose **Continue**. **Cancel** returns to the summary and does not create a link. After the link is created, scan the **QR code**, or choose **Copy Link** or **Open Link**. The success message repeats the expiration date. The choice you clicked is outlined in blue. **View Consent JSON** stays hidden until you ask to see the Consent resource.

## SMART scopes required

The authorization request keeps the original scopes and adds read access for every supported resource:

```text
launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read
```

Each `patient/<Resource>.read` scope permits patient-scoped read access to that resource type. The app does not create or update FHIR resources.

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

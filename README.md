<p align="center">
  <img src="https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/img/logo.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>
# HealthBoumb™ — My Health Summary 

## *A Patient-Controlled Health Summary*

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

## To Begin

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

### 4.1. Choice of Categories:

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

### 4.2. Click Generate Summary

2. The page stays on `choice.html`, and **Choose a timeframe** opens.

   

3. **All time** is auto selected. Date selections also include **Last 1 year**, **Last 5 years**, or **Since selected date** (user can choose how far back in time they want their summary to include). After the selection is made, click **Continue** (or **Cancel**).

   - Allergies, if selected, cannot be sorted by date selection. For patient safety, once an allergy is recorded, it will not be filtered out.
   - Current medical conditions, if selected,  will be included in every summary, even if they started before this timeframe.
   - Current medications, if selected will be included in every summary, even if they started before this timeframe.

4. **Continue** leaves `choice.html` and opens `index.html`, which displays the summary.

   - The top of the page shows patient’s name, date of birth, and age.

   - The summary shows the selected timeframe used to generate the summary.

   - The summary displays historical medication or historical medical conditions the user chose to hide from the summary.

   - Each selected category is displayed in its own summary card.

     - Information is presented in a compact patient-friendly format using plain-language labels and dates.

     - Categories with no matching data display a clear message instead of leaving the section blank.

     - Data is displayed from information previously retrieved during the SMART session; additional FHIR requests are not made when the summary is regenerated.

     - The Back to Summary Choices button returns the patient to `choice.html` where different selections can be made using the same retrieved session data.

     - The Sign Out button clears the browser session and returns the patient to the launch page.

### Share or Download This Summary

The bottom of `index.html` contains sharing options.

     - **Patient-Controlled Health Summary** creates a SMART Health Link containing only the categories visible in the summary.
    
     - **IPS Export** creates an International Patient Summary (IPS) document using the selected information while preserving required IPS section behavior.
    
     - Both sharing options require the patient to review and agree to the consent dialog before a link is generated.
    
     - The generated sharing link expires after 30 days.
    
     - The summary can be shared using:
    
      - SMART Health Link
    
      - QR code
    
      - Copy Link
    
      - Open Link
    
     ### Successful Result

A successful summary generation allows the patient to:

     - Review selected health information.
    
     - Generate a SMART Health Link.
    
     - Generate a QR code.
    
     - Create an International Patient Summary (IPS) export.
    
     - View the generated Consent resource used for the sharing workflow.

5. **Successful launch.** `index.html` shows the a line beginning 

**Showing information from:**, one card for each selected section, and **Share or download this summary** with **Create health link** and **Create IPS export**.

If the record cannot be loaded, `index.html` stays on **Sign in to view your health record** and says **We could not load your health record. Please sign in again.**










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

# Credential Requirements

## Requirement 1: Working App and Clear Purpose

### Intended User

The intended user is a patient who wants convenient access to selected information from their electronic health record.

### Problem Addressed

Traditional patient portals often display large amounts of information. Finding a particular allergy, medication, laboratory result, or previous procedure can require navigating multiple screens.

Patients may also be asked to share health information with another healthcare provider or organization when only a small portion of their record is relevant.

This application provides a more focused approach.

### Main Features

**Patient-controlled information selection**

Patients can choose from six categories:

- Allergies and Reactions
- Medications
- Medical Conditions
- Labs and Health Measurements
- Immunizations
- Tests and Procedures

**Status filtering**

Patients can hide selected historical medication and condition statuses.

For medications, the available filters include stopped and completed medications.

For medical conditions, the available filters include inactive, resolved, and remission statuses.

Current medications and current conditions remain visible.

**Timeframe selection**

Patients can choose:

- Last 1 year
- Last 5 years
- All time
- Since a selected date

Allergy information is intentionally excluded from timeframe filtering.

Current medications and current conditions are retained even when their dates fall outside the selected timeframe.

**Focused summaries**

The application generates a summary using the selected categories and filters. Patients can return to the selection screen and create different summaries using the information already retrieved during that browser session.

**Patient-controlled sharing**

Patients can create a SMART Health Link and QR code for their selected summary or create an IPS export for broader clinical sharing.

### Improvements Beyond the Starter Application

The application extends the original SMART on FHIR starter application into a patient-controlled health summary.

The improvements include:

- Multiple patient-selectable health categories.
- Patient-controlled historical status filters.
- Customizable date ranges.
- Organized, patient-readable summaries.
- Missing-data handling.
- Session-based FHIR data caching.
- Patient-controlled sharing agreements.
- Encrypted SMART Health Links.
- QR-code generation.
- International Patient Summary export.
- FHIR Consent resource generation.

These features provide a more focused patient experience than simply displaying an entire FHIR record.

## Requirement 2: FHIR Data Retrieval and Use

### FHIR Sandbox

The application connects to the SMART Health IT R4 sandbox.

The standard launch configuration constructs the FHIR server URL using:

```
https://launch.smarthealthit.org/v/r4/sim/
```

The application uses the resulting server URL as its SMART `iss` value.

The Test Patient launch also constructs an R4 simulator URL using the selected patient identifier.

### FHIR Resources Requested

The application retrieves seven FHIR resource types.

| FHIR Resource      | How the Application Uses It                             |
| ------------------ | ------------------------------------------------------- |
| Patient            | Patient name, date of birth, and age                    |
| AllergyIntolerance | Allergies, reactions, and severity                      |
| MedicationRequest  | Medication names, dates, dosage information, and status |
| Condition          | Medical conditions, onset dates, and clinical status    |
| Observation        | Laboratory results and health measurements              |
| Immunization       | Immunization names and administration dates             |
| Procedure          | Previous tests and procedures                           |

### How Data Is Retrieved

The application uses the authenticated FHIR client returned by `FHIR.oauth2.ready()`.

First, it retrieves the authorized patient's Patient resource:

```
client.patient.read()
```

It then obtains the patient identifier:

```
client.patient.id
```

The application uses that identifier to make patient-specific searches for the six additional resource types.

The requests follow this pattern:

```
ResourceType?patient=PATIENT_ID&_count=100
```

Each search is performed using `client.request()`.

The six resource searches are executed together using JavaScript `Promise.all()`.

### Processing FHIR Responses

FHIR search responses are returned as Bundles.

The application extracts the resources from:

```
Bundle.entry[].resource
```

The `bundleEntries()` function checks whether entries are available before extracting them.

The retrieved information is organized into patient data and resource collections.

The application saves the retrieved information in browser `sessionStorage` so that patients can create multiple summaries without repeating the original FHIR requests during the same session.

### How Resources Relate

All six resource searches use the authorized patient's identifier.

This ensures that the application retrieves information associated with the patient selected during SMART authorization.

The Patient resource provides the patient's identity. The other resources provide the clinical information displayed in the selected summary sections.

The application does not create or update clinical resources on the connected FHIR server.

### Consent Resource

The FHIR Consent resource is generated locally when the patient agrees to share information.

It is not retrieved from the FHIR server and is not written back to the patient's EHR.

Instead, it is included in the document shared through the SMART Health Link workflow.

## Requirement 3: SMART on FHIR Workflow and Settings

### Launch Type

The application uses a standalone patient launch.

The patient begins at the application's homepage and selects either Sign In or Test Patient.

The application supplies its configured FHIR server URL through the `iss` parameter.

The SMART sandbox handles authentication and provides the patient launch context after authorization.

### FHIR Server Base URL (`iss`)

The standard launch page constructs the SMART sandbox URL using an encoded launch configuration.

The resulting URL is passed to:

```
FHIR.oauth2.authorize()
```

The fhirclient library uses the supplied FHIR server URL to discover the SMART authorization configuration and communicate with the authorization server.

### Client ID

The application uses:

```
my_web_app
```

This identifies the application during SMART authorization.

The client ID is not a password, client secret, or access token.

This is a browser-based public client. No client secret is included in the application code.

### Requested SMART Scopes

The application requests:

```
launch/patient
openid
fhirUser
patient/Patient.read
patient/AllergyIntolerance.read
patient/MedicationRequest.read
patient/Condition.read
patient/Observation.read
patient/Immunization.read
patient/Procedure.read
```

The scopes provide the following access:

- `launch/patient`: Requests patient launch context.
- `openid`: Requests authentication through OpenID Connect.
- `fhirUser`: Requests the authenticated user's FHIR identity.
- `patient/Patient.read`: Allows patient-scoped Patient resource reading.
- `patient/AllergyIntolerance.read`: Allows patient-scoped allergy reading.
- `patient/MedicationRequest.read`: Allows patient-scoped medication request reading.
- `patient/Condition.read`: Allows patient-scoped condition reading.
- `patient/Observation.read`: Allows patient-scoped observation reading.
- `patient/Immunization.read`: Allows patient-scoped immunization reading.
- `patient/Procedure.read`: Allows patient-scoped procedure reading.

These are read-only permissions. The application does not request write access.

The authorization server determines which requested scopes are granted. The application requires the relevant patient and clinical resource permissions to retrieve its supported information.

### Redirect URI

The configured redirect URI is:

```
index.html
```

After the patient authorizes the application, the SMART authorization server returns the browser to this page.

The redirect URI must match the application registration and configuration used by the SMART sandbox.

### Starting Authorization: `FHIR.oauth2.authorize()`

The authorization process begins in `launch.html` or `launch-patient-browser.html`.

The application passes the client ID, requested scopes, redirect URI, and FHIR server URL to:

```
FHIR.oauth2.authorize()
```

The fhirclient library handles the SMART authorization sequence and redirects the browser to the authorization server.

The patient completes the sandbox authentication and grants the requested access.

### Completing Authorization: `FHIR.oauth2.ready()`

After authorization, the browser returns to `index.html`.

The application calls:

```
FHIR.oauth2.ready()
```

The fhirclient library completes the authorization callback, exchanges the authorization code for an access token when required, and restores the authorized FHIR client.

The application then uses the returned client to request the authorized patient's FHIR resources.

The access token is used by the FHIR client to authorize the subsequent requests.

### Authorization Sequence

```
Patient opens application
        |
        v
Selects Sign In or Test Patient
        |
        v
launch.html or launch-patient-browser.html
        |
        v
FHIR.oauth2.authorize()
        |
        v
SMART authorization server
        |
        v
Patient authenticates and grants access
        |
        v
Authorization code returned to index.html
        |
        v
FHIR.oauth2.ready()
        |
        v
Access token obtained and SMART client restored
        |
        v
Patient resource retrieved
        |
        v
Six patient-specific FHIR searches
        |
        v
Health information displayed
```

### SMART Library

The application uses the SMART on FHIR JavaScript client library, `fhirclient` version 3.0.1.

The library is loaded through a CDN in the HTML pages.

Official documentation:

https://docs.smarthealthit.org/client-js/

## Requirement 4: Accurate and Understandable Information

The application presents retrieved information using patient-readable labels and organized sections.

### Patient Identity

The application displays the patient's name, birth date, and calculated age when available.

If the patient's name is missing, the application displays:

```
Name not recorded
```

If the birth date is missing, it displays:

```
Date of birth: Not recorded
```

If the age cannot be calculated, it displays:

```
Age: Not recorded
```

### Clinical Information

The application converts available FHIR information into readable entries.

Examples include:

- Medication names and current or historical status.
- Allergy reactions and severity.
- Condition names and clinical status.
- Laboratory values and units.
- Immunization dates.
- Procedure names and dates.

Medication and condition statuses are translated into patient-friendly labels.

For example, an active medication is displayed as Current.

### Missing Information

The application uses defensive checks when reading FHIR resources.

Missing fields do not automatically prevent the rest of an entry from displaying.

When a date is unavailable, the application displays:

```
Date not found
```

When a selected section contains no returned entries, it displays:

```
No entries found.
```

This message means that no entries were available in the retrieved search results. It should not be interpreted as proof that a patient has never had the condition, allergy, medication, or procedure.

### Data Limitations

The information displayed depends on what is available from the connected FHIR server.

The application cannot guarantee that the patient's complete medical history is present.

It also does not independently verify the clinical accuracy or completeness of the information supplied by the sandbox.

The application is intended to organize and display available information, not interpret it as a diagnosis or treatment recommendation.

## Requirement 5: Responsible Development

### Synthetic Patient Data

The application is designed and demonstrated using synthetic patient data from the SMART Health IT R4 sandbox.

The repository includes a fictional test patient named Ryan Smith.

The test-patient resources include:

- 1 Patient
- 2 AllergyIntolerance resources
- 11 Condition resources
- 8 MedicationRequest resources
- 4 Observation resources
- 2 Immunization resources
- 2 Procedure resources

This represents 30 synthetic FHIR resources.

The repository includes scripts for uploading and verifying the test data.

### Secret Protection

The application is a static browser-based application hosted on GitHub Pages.

The SMART client ID is a public application identifier, not a secret.

The application does not include a client secret or hardcoded patient password.

SMART authorization and access-token handling are delegated to the fhirclient library.

Patient information retrieved during a session is cached in browser `sessionStorage`.

Shared health information is encrypted in the browser before it is uploaded to the external SMART Health Link hosting service.

The encryption key is included in the generated sharing link rather than uploaded as part of the encrypted file.

The sharing link must therefore be treated as sensitive information. Anyone who obtains the complete link may be able to access the shared information until expiration.

Only synthetic patient data should be used for demonstrations and testing.

### Current Limitations

- The application is read-only against the connected FHIR server.
- It does not update or modify the patient's EHR.
- It depends on the resources and permissions provided by the sandbox.
- FHIR searches currently request up to 100 resources per resource type and do not implement pagination.
- The application does not independently validate the clinical accuracy of returned information.
- The application is not a substitute for professional medical advice.
- SMART Health Links depend on external hosting and viewer services.
- The IPS export has not yet been established as fully profile-validated against the IPS specification.
- The application currently has limited handling of individual FHIR request failures.

## Requirement 6: Kill the Clipboard Feature

**Applicable: Yes.**

The Patient-Controlled Health Summary is a patient-facing application that includes a patient-controlled health information sharing workflow.

The purpose is to reduce repeated manual information collection by allowing patients to share relevant health information electronically.

### Patient-Controlled Health Summary Link

The patient selects the categories they want to share.

The application creates a FHIR document Bundle containing the Patient resource and the selected clinical information.

Unselected categories are excluded.

The patient must first read the sharing agreement and check the I agree box before the application creates the shared document.

### FHIR Consent

After the patient agrees, the application generates a FHIR R4 Consent resource.

The Consent resource records:

- The patient associated with the agreement.
- The date and time of consent.
- The selected categories of information.
- The permitted sharing action.
- The reference to the patient sharing agreement.

The Consent resource is included in the shared document.

It is not written back to the original patient record.

### SMART Health Link and QR Code

The application uses client-side encryption before uploading the document to the external hosting service.

The implementation uses the `jose` JavaScript library with:

- Direct encryption (`dir`).
- AES-256-GCM (`A256GCM`).
- A randomly generated 32-byte encryption key.

The encrypted document is uploaded to:

https://api.vaxx.link

The application then creates a SMART Health Link containing the document location, decryption key, label, and expiration.

The link is displayed as a viewer URL and converted into a QR code.

The recipient can open the link or scan the QR code to access the shared document through the SMART Health Link viewer.

The application sets the link expiration to 30 days.

### International Patient Summary Export

The application also provides an IPS export option.

The IPS export is different from the patient-controlled summary.

The patient-controlled summary contains only the selected categories.

The IPS export includes its required sections even when the patient does not select those categories. Sections not shared are identified using FHIR list-empty-reason codes and explanatory narrative.

Recommended and optional sections are included when selected and populated.

The export is structured as a FHIR document Bundle with a Composition resource.

### What Works and What Remains Limited

The application implements:

- Patient-selected sharing.
- A sharing agreement.
- FHIR Consent generation.
- Encrypted document creation.
- SMART Health Link generation.
- QR-code generation.
- A 30-day expiration.
- A separate IPS export workflow.

The sharing workflow depends on external hosting and viewer services. The IPS document structure still requires complete validation against the applicable IPS profiles before it can be described as fully validated.

The feature reduces the need for patients to repeatedly locate and manually enter selected health information when sharing it with another person or healthcare organization.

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

## Technologies Used

- HTML5
- CSS3
- JavaScript
- HL7 FHIR R4
- SMART on FHIR
- fhirclient 3.0.1
- jose 4.15.5
- QRCode.js
- GitHub Pages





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
- Automatic navigation to newly generated sharing controls after successful link creation
- Back to Top navigation button for efficient movement through lengthy patient summaries and sharing results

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
## To share the summary
choose **Create health link** for the sections on screen, or **Create IPS export** for an International Patient Summary. Read the agreement. The dialog shows the date and time the link will expire. Check **I agree**, then choose **Continue**. **Cancel** returns to the summary and does not create a link. 

After the link is created, the page automatically scrolls to the sharing controls so the QR code, Copy Link, and Open Link options are immediately visible.

The success message repeats the expiration date. The choice you clicked is outlined in blue. **View Consent JSON** stays hidden until you ask to see the Consent resource.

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

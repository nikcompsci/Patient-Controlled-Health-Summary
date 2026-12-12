<p align="center">
  <img src="https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/img/logo.png"
       alt="Patient-Controlled Health Summary"
       width="100%">

This is a patient-facing SMART on FHIR app. A patient signs in, chooses which parts of the record to see, and can share that selection with a link or QR code. By showing the minimum information necessary, the user can quickly and easily retrieve, view and share information. With a goal of minimum cognitive load, user experience is prioritized so that patients can drill down to view and send exactly what information they need right at the moment they need it.

# Credential Requirements

Documentation beyond the requirements:  [Test Patient setup instructions](https://github.com/nikcompsci/Patient-Controlled-Health-Summary/tree/main/TestPatient).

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

![login](C:\Users\nicol\OneDrive\Grad School Florida\Other Related Organizations\HL7\app build\README.md\READMEImages\login.png)

<p align="center">
  <img src="img/login.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>

### 1. Standard SMART Launch

The standard smart launch is the original launch sequence in starter app provided by HL7 Break the Code. This provides a list of 10 patients to choose from. 

### 2. Patient Browser Launch

To be able to test this app, a second launch sequence was created for controlled test conditions (e.g., if there were no patients currently in the standard launch with allergies, allergies could not be tested). Ryan Smith (test patient created for this app) and other SMART Sandbox test patients. 

####  Optional Test Patient

- Ryan Smith (test patient created for this app) and other SMART Sandbox test patients. 

- If Ryan Smith is missing, follow the [Test Patient setup instructions](https://github.com/nikcompsci/Patient-Controlled-Health-Summary/tree/main/TestPatient).

## Loading the Ryan Smith Test Patient (FHIR R4)

This directory contains 30 synthetic FHIR R4 resources (`resources/01-patient-ryan-smith.json` through `30-medreq-prednisone-cancelled.json`) for the test patient **Ryan Smith**.

---

### Option 1: Load Directly from GitHub via Postman (No Cloning Required)

You can seed all 30 resources into the [SMART Health IT R4 Sandbox](https://r4.smarthealthit.org) directly from this repository using Postman's Collection Runner:

1. Open **Postman** and click **Import** (top-left).
2. Paste the raw URL for the Postman collection:
   ```text
   https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/TestPatient/ryan-smith-postman-collection.json
   
   ```
3. In the left sidebar, select **Load Ryan Smith FHIR R4 Test Patient** and click **Run** (or the **▶ Run collection** icon).
4. Click **Run Load Ryan Smith FHIR R4 Test Patient** to upload all 30 resources sequentially (`01` → `30`).

> **Note:** The collection automatically pulls the latest JSON files from `TestPatient/resources/` on `main` and creates/updates the `Patient` record first so all clinical references resolve cleanly.

---

### Option 2: Load Locally via Terminal Script

If you have cloned this repository locally:

* **Windows (PowerShell):**
  ```powershell
  cd TestPatient\Windows
  .\Upload-RyanSmith.ps1
  ```
* **macOS / Linux (Bash):**
  ```bash
  cd TestPatient/macOS-Linux
  chmod +x upload-ryan-smith.sh
  ./upload-ryan-smith.sh
  ```

---

### Verifying the Upload

Once complete, verify that the patient record exists on the sandbox by opening or sending a `GET` request to:

```text
https://smarthealthit.org
```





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

![image-20261211234714390](C:\Users\nicol\AppData\Roaming\Typora\typora-user-images\image-20261211234714390.png)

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


4. **Continue** leaves `choice.html` and opens `index.html`, which displays the summary.
   
   - The top of the page shows patient’s name, date of birth, and age.
   
   - The summary shows the selected timeframe used to generate the summary.
   
   - The summary displays historical medication or historical medical conditions the user chose to hide from the summary.
   
   - Each selected category is displayed in its own summary card.
   
     \- Information is presented in a compact patient-friendly format using plain-language labels and dates.
   
     \- Categories with no matching data display a clear message instead of leaving the section blank.
   
     \- Data is displayed from information previously retrieved during the SMART session; additional FHIR requests are not made when the summary is regenerated.
   
     \- The Back to Summary Choices button returns the patient to `choice.html` where different selections can be made using the same retrieved session data.
   
     \- The Sign Out button clears the browser session and returns the patient to the launch page.
   
     \### Share or Download This Summary
   
     The bottom of `index.html` contains sharing options.
   
     \- **Patient-Controlled Health Summary** creates a SMART Health Link containing only the categories visible in the summary.
   
     \- **IPS Export** creates an International Patient Summary (IPS) document using the selected information while preserving required IPS section behavior.
   
     \- Both sharing options require the patient to review and agree to the consent dialog before a link is generated.
   
     \- The generated sharing link expires after 30 days.
   
     \- The summary can be shared using:
   
      \- SMART Health Link
   
      \- QR code
   
      \- Copy Link
   
      \- Open Link
   
     \### Successful Result
   
     A successful summary generation allows the patient to:
   
     \- Review selected health information.
   
     \- Generate a SMART Health Link.
   
     \- Generate a QR code.
   
     \- Create an International Patient Summary (IPS) export.
   
     \- View the generated Consent resource used for the sharing workflow.
   
5. 

**Successful launch.** `index.html` shows the a line beginning 

**Showing information from:**, one card for each selected section, and **Share or download this summary** with **Create health link** and **Create IPS export**.

If the record cannot be loaded, `index.html` stays on **Sign in to view your health record** and says **We could not load your health record. Please sign in again.**

# Requirement 1: Working app and clear purpose

The app gives a patient a short, readable view of selected information from their own record, and a way to share that view without copying the chart by hand.

The intended user is the patient. In this review, the reviewer acts as the patient by signing in to the SMART sandbox.

The project began from SMART on FHIR starter concepts provided by William Laolagi. This version adds patient control. The patient chooses the sections, can hide historical medication and condition statuses, and chooses a timeframe. The summary uses plain-language labels. The same visit can produce a patient-controlled summary or an International Patient Summary, and sharing waits until the patient agrees.

# Requirement 2: FHIR data retrieval and use

After sign-in, the app reads the record once for the browser session.

It reads the **Patient** resource, then searches these types for that same patient, up to 100 matches each:

- AllergyIntolerance
- MedicationRequest
- Condition
- Observation
- Immunization
- Procedure

Each search is `Resource?patient={id}&_count=100`. The response is a Bundle. The app uses `Bundle.entry[].resource`. Every clinical search is tied to the patient id from the SMART session.

The app uses the data as follows:

- **Patient:** official name, birth date, and age.
- **AllergyIntolerance:** allergy name, reaction, and severity. Allergies stay visible for every timeframe.
- **MedicationRequest:** medication name from `medicationCodeableConcept` or `medicationReference.display`, the authored date, and status. The app does not request a separate Medication resource.
- **Condition:** condition name, onset or recorded date, and clinical status.
- **Observation:** result name, value, and effective date. A panel with no single value, such as blood pressure, uses the component values.
- **Immunization:** vaccine name and occurrence date.
- **Procedure:** procedure name and performed date.

Changing sections, status filters, or the timeframe uses the copy already saved for the session. It does not send another FHIR request.

Consent is not read from the server. After the patient agrees to share, the app builds one FHIR R4 Consent resource in the browser and places it inside the shared document. That resource is not written back to the sandbox.

# Requirement 3: SMART workflow and settings

The app uses the **SMART on FHIR JavaScript client, fhirclient 3.0.1**.

**Sign In** starts a standalone patient launch against the public SMART Health IT R4 sandbox. The launch page calls `FHIR.oauth2.authorize`. After the sandbox returns, the summary page calls `FHIR.oauth2.ready()` and then reads the record.

Public settings already in the app:

- Client id: `my_web_app`
- Redirect: `index.html`
- Scopes: `launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read`

Each `patient/*.read` scope is read-only. The app does not create or update FHIR resources on the server. No client secret is used.

**Test Patient** uses the same client, scopes, and redirect. It first asks the SMART patient browser for a patient id, then starts authorization for that patient.

# Requirement 4: Accurate and understandable information

The summary is meant to be scanned. Each item is one line: the name, then the useful facts, such as **Lisinopril 10 MG Oral Tablet | Jan 15, 2025 | Current**.

Dates are shown as calendar dates, such as **June 15, 1985**. Medication status `active` and `on-hold` are shown as **Current**. Condition status `active`, `recurrence`, and `relapse` are shown as **Current**. Historical statuses are shown as **Stopped**, **Completed**, **Inactive**, **Resolved**, or **Remission**.

The page states the limits of what is on screen:

- The choice page says the summary uses information already retrieved for this session.
- The timeframe window says allergies are not limited by date, and that current conditions and current medications remain even when they started earlier.
- The summary repeats the timeframe. If historical statuses were hidden, it lists those choices. Those notes stay on the summary screen and are not placed in the shared file.
- An International Patient Summary keeps required sections the patient left out, and its text says that information was not shared at the patient’s request. When the retrieved record had nothing to show, the text says the information was not available.

Missing data stays visible instead of leaving a blank:

- **Name not recorded**
- **Date of birth: Not recorded**
- **Age: Not recorded**
- **Date not found**
- **No entries found.**

A section with no matches still appears. If one resource type cannot be retrieved, that section is empty and the rest of the summary still loads. Optional facts that are absent are left off the line. An item with no usable date is kept when a timeframe is applied.

# Requirement 5: Responsible development

The app runs only against the public SMART Health IT sandbox and its synthetic patients. Ryan Smith, used by the optional **Test Patient** path, is a fictional patient. Do not enter real patient information.

No secret is stored in the project. The client id is the public sandbox value `my_web_app`. The sign-in token stays in the browser. Retrieved data stays in the browser session until the session ends. When a summary is shared, the browser encrypts it before upload. The file host receives the encrypted file. The decryption key stays inside the SMART Health Link.

Limits of this implementation:

- Access is read-only. Nothing is written back to the FHIR server.
- The app requests the first 100 matches of each resource type, once per browser session.
- The on-screen summary is the patient’s selection, not a complete chart.
- The patient-controlled share includes only the sections on screen. The IPS export follows IPS 2.0.1 section rules, and resource profiles are not stamped on the included resources.
- A new link is a snapshot. It expires 30 days after the agreement is opened.
- This is a demonstration. It does not replace professional medical advice, diagnosis, or treatment.

# Requirement 6: Kill the Clipboard

The patient shares with a SMART Health Link and QR code instead of copying the clinical text.

On the summary, **Create health link** packages only the sections on screen. **Create IPS export** packages an International Patient Summary. Required IPS sections the patient did not select stay in that file and are marked as not shared.

Both choices open **Agree before sharing**. The patient can read the agreement. The dialog shows the date and time the link will expire. **Continue** is available after **I agree** is checked. **Cancel** leaves the summary unchanged and does not create a link, a QR code, or a Consent resource.

After the patient continues, the app encrypts the document, hosts it, and shows one QR code and one viewer link. The success message says what was shared and when the link expires. A reviewer can scan the code or open the link. **Copy Link** copies the viewer address, not the chart. **View Consent JSON** reveals the Consent resource already stored in the shared file. It is there for review and does not create another share.

## Acknowledgements

- This project was a deliverable of the HL7 Break the Code program.
- Initial SMART on FHIR starter application concepts were provided by [William Laolagi](https://github.com/samoanGuy7/Smart-App).
- The project was expanded and customized into a patient-controlled health summary application using concepts learned through HL7 Break the Code.
- Additional guidance and instruction were provided by Daniel Bach and William Laolagi throughout the program.
- This project uses SMART on FHIR and HL7 FHIR R4 standards.

## Disclaimer

This application is a demonstrational SMART on FHIR project. It is intended to show a patient-controlled way to view selected health record information and does not replace professional medical advice, diagnosis, or treatment.

**Copyright © 2026 Nicole Boumans. All rights reserved.**


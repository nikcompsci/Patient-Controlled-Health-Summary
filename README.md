

<p align="center">
  <img src="https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/img/logo.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>




# HealthBoumb™ — My Health Summary 

## *A Patient-Controlled Health Summary*

> *A Nicole Boumans creation*

HealthBoumb™ - My Health Summary is a patient-facing SMART on FHIR app. A patient signs in, chooses which parts of the record to see, controls how much historical information to include, and can share that selection with a link or QR code. By showing the minimum information necessary, the user can quickly and easily retrieve, view, and share information. With a goal of minimum cognitive load, the user experience is designed to be intuitive so patients can retrieve, view, and share exactly the information they need, right at the moment they need it.



## Application Links

App URL: https://nikcompsci.github.io/Patient-Controlled-Health-Summary/

Repo URL: https://github.com/nikcompsci/Patient-Controlled-Health-Summary



## Reviewer Quick-Start

1. Open the application link above.
2. Select **Sign In** and choose a patient from the SMART Health IT Sandbox.
3. Complete SMART authorization.
4. On the choice screen, select **Allergies and Reactions** and **Medications**.
5. Click **Generate Summary**.
6. Select **All time** and click **Continue**.
7. Confirm that the Patient-Controlled Health Summary displays the patient's identity and the selected categories.

**Optional: Test Patient**: Select **Test Patient** instead of **Sign In** to browse a larger selection of synthetic patients in the SMART Health IT Sandbox. This option was added to help test the application with different patient records and clinical scenarios.

**Optional: App Health Check**: Use **App Health Check** on the homepage to confirm that static hosting is working.



## Table of Contents

- [Launch Information](#launch-information)

- [Launch Instructions](#launch-instructions)

- [Two Launch Paths Available to Start](#two-launch-paths-available-to-start)

- [1. To Begin](#1-to-begin)

- [2. Successful Launch: Shared Steps After Authorization](#2-successful-launch-shared-steps-after-authorization)

- [3. Click Generate Summary](#3-click-generate-summary)

- [4. Patient-Controlled Healthcare Summary](#4-patient-controlled-healthcare-summary)

- [5. Share or Download This Summary](#5-share-or-download-this-summary)

- [Requirement 1: Working App and Clear Purpose](#requirement-1-working-app-and-clear-purpose)

- [Requirement 2: FHIR Data Retrieval and Use](#requirement-2-fhir-data-retrieval-and-use)

- [Requirement 3: SMART on FHIR Workflow and Settings](#requirement-3-smart-on-fhir-workflow-and-settings)

- [Requirement 4: Accurate and Understandable Information](#requirement-4-accurate-and-understandable-information)

- [Requirement 5: Responsible Development](#requirement-5-responsible-development)

- [Requirement 6: Kill the Clipboard Feature](#requirement-6-kill-the-clipboard-feature)

  

## Credential Requirements

Documentation beyond the requirements:  [click here](https://github.com/nikcompsci/Patient-Controlled-Health-Summary/blob/main/Documentation/Documentation.md).



## Launch information

**Sandbox.** Public SMART Health IT R4 sandbox. The app selects it. You do not type a server address.

**Launch mode.** Standalone patient launch. The app is not opened from inside an EHR. **Sign In** and **Test Patient** both use this mode. They differ only in how you choose the patient.

**Configuration.** No reviewer configuration is required. Both launch paths use the public SMART client ID `my_web_app`, return to `index.html`, and request the following read-only scopes:

`launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read`

There is no client secret.



# Launch instructions

**First URL.** Open [https://nikcompsci.github.io/Patient-Controlled-Health-Summary/](https://nikcompsci.github.io/Patient-Controlled-Health-Summary/). That address is `index.html`. The page title is **Sign in to view your health record**.

Choose **Sign In** for the dropdown SMART sandbox login, or **Test Patient** to search the sandbox and     select a patient.



## Two launch paths available to start:

<img src="img\login.png" alt="login" style="zoom:100%;" />



> Two launch options are shown in the screenshot.



### 1. Standard SMART Launch

The standard smart launch is the original launch sequence in starter app provided by HL7 Break the Code. This provides a list of 10 patients to choose from. 



### 2. Patient Browser Launch

To be able to test this app, a second launch sequence was created for controlled test conditions (e.g., if there were no patients currently in the drop-down standard launch with allergies, allergies could not be tested). 



#### Optional Test Patient

The application includes a Test Patient workflow that allows reviewers to browse patients available in the entire SMART Health IT Sandbox.

- Ryan Smith is a synthetic patient created for this project. If Ryan Smith is unavailable due to SMART Sandbox resets, reviewers may use any available SMART Sandbox patient when testing the application.

- If you would like to reset Ryan Smith is in the sandbox, follow the [Test Patient setup instructions](https://github.com/nikcompsci/Patient-Controlled-Health-Summary/tree/main/TestPatient).



## 1. To Begin

On `index.html`  (the page that opens when you push the main link), you are given choice of  two buttons. After SMART authorization, both paths use the same pages.

| | Standard SMART Launch | Patient Browser Launch |
| --- | --- | --- |
| **Button** | **Sign In** | **Test Patient** |
| **Page that opens** **after click** | `launch.html`. The page says it is starting secure sign-in, then the sandbox login opens. | `launch-patient-browser.html`, titled **Choose a patient**. |
| **How you choose the patient** | Pick a patient from the SMART Health IT sandbox dropdown. | Choose **Browse patients**. The SMART Patient Browser pop-up window appears and lists the patients in the sandbox. Select a patient, click **Select** and **OK**. |



### 1.1. The launch sequence becomes identical:

**SMART authorization**: the user must approve the requested read access to continue.

**Successful Launch**: default index.html; logic programmed to be on choice.html if a selection is to be made or index.html if the user selects to view the summary.

The app retrieves the record once at the beginning of the browser session and reuses the retrieved information when generating additional summaries during that session.



## 2. Successful Launch: shared steps after authorization

- `index.html` reads the record once. On a new visit it then opens `choice.html`.



### 2.1. Choice of Categories:

- On `choice.html`, select one or more sections. Medication and condition choices can also hide historical statuses. 

<p align="center">
  <img src="img/SelectCategorieschoice.html.png"
       alt="Patient-Controlled Health Summary"
       width="100%">
</p>


> The screenshot shows an example of category selection: Allergies and Reactions, Medications (Hide Stopped Medications) and Medical Conditions (Hide Inactive Conditions and Hide Resolved Conditions) selected.



### 2.2. Selection Categories	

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



## 3. Click Generate Summary

The page stays on `choice.html`, and **Choose a timeframe** opens.

<img src="img\timeframeSelection.png" alt="timeframe secection" style="zoom:100%;" />



> The screenshot displays the "Choose a timeframe" popup module. The date selected in the screenshot is November 1, 2009. Notice is given to user about selections that cannot be filtered out by time. See Category Selections below for more information.



### 3.1. Date selections include: 

- **Last 1 year**
- **Last 5 years**
- **All time** (auto selected).  
- **Since selected date** (user can choose how far back in time they want their summary to include). 



### 3.2. Category Notices

Constraints on timeframe filtering are provided to users. The following notes are provided only when their respective categories are selected:

**Allergies and Reactions:**

 ❗Allergies and Reactions: for patient safety, allergies and reactions are always included regardless of timeframe.

**Medications:**

📌 Medications: for patient safety, current medications are always included regardless of timeframe.

**Medical Conditions:**

📌 Medical Conditions: for patient safety, current medical conditions are always included regardless of timeframe. 



### 3.3. Continue to Patient-Controlled Healthcare Summary

After the timeframe selection is made, click **Continue** (or **Cancel**).



<p align="center">
  <img src="https://raw.githubusercontent.com/nikcompsci/Patient-Controlled-Health-Summary/main/img/timeframeContinurCancel.png"
       alt="Patient-Controlled Health Summary"
       width="65%">
</p>



> Choose continue to view the selected summary or cancel to go back to the category selection.





## 4. Patient-Controlled Healthcare Summary

**Continue** leaves `choice.html` and opens `index.html`, which displays the summary.



<img src="img\summary.png" alt="summary" style="zoom:100%;" />





> Example Patient-Controlled Healthcare Summary interface.





Note: for patient safety, a design decision was to omit dates from allergies.





### 4.1. Displayed on the Patient-Controlled Healthcare Summary:

- The top of the page shows patient’s **name, date of birth,** and **age**.

- The summary shows the **selected timeframe** used to generate the summary.

- **Hidden from this summary**: contains **historical medication** or **historical medical conditions** the user chose to hide from the summary.

- Each selected category is displayed in its own summary card.

- Information is presented in a readable format using plain-language labels and dates.

- Categories with no matching data display a clear message instead of leaving the section blank.

- Data is displayed from information previously retrieved during the SMART session; additional FHIR requests are not made when the summary is regenerated.

- The **Back to Summary Choices** button returns the patient to `choice.html` where different selections can be made using the same retrieved session data.

- Upon return to`choice.html`  the  last choice of categories and timeframe is preserved reflecting the user's last summary.

- The **Sign Out** button clears the browser session and returns the patient to the launch page.

  

### 4.2. Scrolling Through Large Summaries

To improve user experience, a floating Back to Top button appears on lengthy summaries.



<img src="img\back-to-top.png" alt="back-to-top" style="zoom:100%;" />





> The Back to top button appears as users scroll long summaries.





## 5. Share or Download This Summary

The bottom of `index.html` contains two sharing options: **Patient-Controlled Health Summary** and **IPS Export**.



### 5.1. Patient-Controlled Health Summary

Creates a SMART Health Link containing only the categories visible in the generated summary. The resulting document follows the patient's selections exactly and shares only the information shown on screen.



<img src="img\summanyToolTip.png" alt="Summary with tool tip" style="zoom:100%;" />



> The screenshot shows Patient-Controlled Health Summary mouse over tool tip "Informal patient chosen summary".



### 5.1.1. Agree Before Sharing

After clicking Create Health Link, the consent dialog appears. You must click agree to continue. More details about the consent are found in section **5.3. Consent**.



### 5.1.2. Sharing Patient-Controlled Health Summary

After the patient provides consent, the generated SMART Health Link section appears below the **Patient-Controlled Health Summary**  **Create health link** button and displays:

- Share expiration date
- Copy Link action
- Open Link action
- QR code
- View Consent JSON



<img src="img\summarySharing.png" alt="summary sharing options" style="zoom:100%;" />



> The screenshot shows a successfully generated SMART Health Link, including Copy Link, Open Link, QR code sharing, expiration information, and access to the generated FHIR Consent resource through View Consent JSON.



The Patient-Controlled Health Summary shares only the information visible in the generated summary. Categories not selected by the patient are not included in the shared document.

**The generated SMART Health Link contains:**

- The encrypted health summary document.
- The SMART Health Link viewer address.
- A QR code that opens the same SMART Health Link.
- Copy Link and Open Link quick actions for easy sharing.
- An expiration date that limits how long the shared document remains accessible.

The reviewer may also choose **View Consent JSON** to inspect the FHIR Consent resource included in the shared document.



### 5.1.3 Recipient Access to the Shared Summary

The generated SMART Health Link can be shared in several ways.

- **Copy Link** places the complete SMART Health Link on the clipboard so it can be pasted into an email, message, document, or other communication channel.

- **Open Link** opens the SMART Health Link directly in a new browser tab, allowing the patient or reviewer to immediately view the shared information.

- **QR Code** provides an alternative sharing method that can be scanned using a mobile device to open the same SMART Health Link.

All three options access the same shared document. They differ only in how the recipient receives or opens the SMART Health Link.



<img src="img\Summary Viewer.png" alt="summary share view" style="zoom:100%;" />





> The screenshot shows the SMART Health Link viewer after the shared document has been opened. The viewer displays the patient-selected information, organized into sections such as Allergies and Reactions, Medications, and Medical Conditions. Information that was not selected by the patient does not appear.



The shared document can be viewed directly in a web browser by using either the generated SMART Health Link, the Open Link action, or the QR code.

The viewer also provides options to:

- Save the document as a PDF.
- Save the document as a FHIR document.
- View the underlying FHIR source.
- Review the information in an organized, patient-friendly format.

The information displayed in the viewer reflects the selections the patient made when generating the Patient-Controlled Health Summary.



## 5.2. IPS Export

The IPS export is generated from the same retrieved FHIR data used by the Patient-Controlled Health Summary. However, unlike the patient summary workflow, the IPS follows IPS document structure requirements and maintains required sections even when information is not shared or available.

**The IPS export can indicate:**

- Information withheld by the patient.
- Information unavailable in the retrieved record.
- Historical information intentionally excluded from sharing.

The IPS implementation includes the sections supported by the application's available FHIR resources.



### 5.2.1. IPS Sections

Only IPS sections supported by the application's available FHIR resources are included in the export. The application does not currently implement the IPS Medical Devices section because medical device information is not retrieved by the application and the Device resource is not part of the supported resource set.



**Required sections supported by this application:**

- Problem List

- Allergies and Intolerances

- Medication Summary

**Recommended sections supported in this app when information is available and selected:**

- Immunizations
- Diagnostic Results
- Vital Signs
- History of Procedures
- History of Past Problems



**IPS Section Availability:** The IPS export always retains the three required sections. Recommended and optional sections are included when selected by the patient and matching records are available. If no matching records are available, those sections may be omitted, consistent with HL7 IPS guidance. The Patient-Controlled Health Summary continues to display all patient-selected categories, including those with no entries.



### 5.2.2. Sharing IPS Export

After clicking **IPS export**, the consent dialog appears. You must click agree to continue. More details about the consent are found in section **5.3. Consent**.



<img src="img\IPSToolTip.png" alt="IPS tool tip" style="zoom:100%;" />



> The screenshot shows the IPS Export tooltip "Use when sharing health information with a new doctor, while traveling, or between healthcare organizations". Tooltips provide users with guidance without requiring additional documentation or leaving the current page.



After the patient provides consent and agrees to sharing, the generated IPS Export section appears underneath the **IPS Export** section directly beneath the **Create IPS export** button and displays:

- Share expiration date

- Copy Link action

- Open Link action

- QR code

- View Consent JSON



<img src="img\IPSSummaryViewer.png" alt="IPS summary share view" style="zoom:100%;" />



> The screenshot shows a successfully generated SMART Health Link for the IPS , including Copy Link, Open Link, QR code sharing, expiration information, and access to the generated FHIR Consent resource through View Consent JSON.



**The generated SMART Health Link contains:**

- An encrypted health summary document.

- A SMART Health Link viewer address.

- A QR code that opens the same document.

- A fixed 30-day expiration date.



### 5.2.3  Recipient Access to the IPS

The IPS viewer displays the healthcare-oriented summary generated from the patient's selected information. The generated IPS SMART Health Link can be shared in several ways.

- **Copy Link** places the complete SMART Health Link on the clipboard so it can be pasted into an email, message, document, or other communication channel.

- **Open Link** opens the SMART Health Link directly in a new browser tab, allowing the patient or reviewer to immediately view the shared information.

- **QR Code** provides an alternative sharing method that can be scanned using a mobile device to open the same SMART Health Link.

All three options access the same shared document. They differ only in how the recipient receives or opens the SMART Health Link.

Unlike the Patient-Controlled Health Summary, the IPS export preserves required IPS sections and can indicate:

\- Information withheld by the patient.

\- Information unavailable in the retrieved record.

### 5.2.4 Example IPS

**In the following example, the user selected:**

- Allergies and Reactions
- Medications
- Laboratory Results
- Immunizations
- Procedures
-  The selected timeframe: Last 5 Years
- Historical information intentionally hidden: Hide Completed Medications

The IPS includes the patient's selected information while preserving required sections, including those marked as not shared.



<img src="img/IPSStructured.png" alt="International Patient Summary Structured view">





> The screenshot shows an International Patient Summary (IPS) document. Required IPS sections remain present even when information is withheld, allowing recipients to distinguish between information that was intentionally not shared and information that was unavailable in the record. The narrative view is shown in the next screenshot.







<img src="img/IPSNarrative.png" alt="International Patient Summary Structured view">

> The screenshot shows an International Patient Summary (IPS) displayed in narrative view. Required IPS sections remain present even when information is intentionally withheld. In this example, the Active Problems section indicates that problem information was not shared at the patient's request, while additional sections continue to display available clinical information.



## 5.3. Consent 

Both sharing workflows require the patient to review the sharing agreement and select **I agree** before a link can be created.



<img src="img\AgreeConsent.png" alt="Consent form click agree to continue" style="zoom:100%;" />



> The screenshot shows the consent review screen. Patients can read the agreement, open it in a separate browser tab, review the link expiration date, select **I agree**, and choose **Continue** to create a SMART Health Link or IPS export.



The consent dialog appears after either **Create health link** or **Create IPS export** is selected.

**The dialog contains:**

- The Patient-Controlled Health Summary Consent document.
- A link labeled **Open the agreement in a new tab**.
- An **I agree** checkbox.
- The expiration date and time for the generated SMART Health Link.
- **Continue** and **Cancel** actions.

The patient must select **I agree** before **Continue** can complete the sharing workflow.

Selecting **Cancel** closes the dialog without creating a SMART Health Link, QR code, IPS export, or FHIR Consent resource.

The generated SMART Health Link expires 30 days after creation. The consent dialog displays the exact expiration date and time for the share.

**After a successful share, the application displays:**

- SMART Health Link
- QR code
- Copy Link
- Open Link
- View Consent JSON



## Successful Result

A successful Patient-Controlled Health Summary or IPS Export generation allows the patient to:

- Review selected health information.

- Generate a SMART Health Link.

- Generate a QR code.

- Create an International Patient Summary (IPS) export.

- View the generated Consent resource used for the sharing workflow.

A successful summary displays:

- The patient identity information (name, date of birth, and age).

- The selected timeframe.

- Any historical information intentionally hidden from the summary.

- One summary card for each selected category.

- The **Share or download this summary** section containing **Create health link** and **Create IPS export** options.

If the patient's record cannot be loaded, `index.html` remains on the signed-out screen and displays:

We could not load your health record. Please sign in again.



# Credential Requirements



# Requirement 1: Working App and Clear Purpose



## Intended User

This is a patient-facing application. The intended user is a patient who wants to quickly and easily retrieve, view and share specific health information for a particular purpose.

Patients can use this app to retrieve selected information from their electronic health record, generate focused summaries, and share only the information relevant to their current situation.



## Problem statement

HealthBoumb™ - My Health Summary is a patient-facing SMART on FHIR application designed to help patients quickly retrieve, view, and share health information.

The problem it addresses is that patients often need only a small portion of their health information for a specific purpose, but patient portals typically display large amounts of information that can be difficult to navigate.

By showing only the information needed for a specific purpose, the application helps reduce cognitive load and makes it easier for patients to retrieve, view, and share relevant information.



### **Why I built this app**

This idea was influenced by my own experience as a patient and caregiver. I found patient portal apps cumbersome when I needed specific information quickly. I also found it difficult to only share specific pieces of information.

For example: 

- Was your child's tonsillectomy 5 years ago with or without adenoid removal?
- You can't recall that knee injury 10 years ago (e.g., **patella sleeve avulsion** ).
- Did you have a flu shot in the last year?
- Can I easily share my allergies to a caterer for a work event?

Most patient portals are designed around displaying everything. This app is designed around helping users quickly drill down to find exactly what they need right when they need it.

Patients often need one part of their health record quickly without searching through the entire record. They may want to review dates of previous labs or imaging before a physical, information about a recalled medication that sounds like something they maybe took over a year age, allergy and reaction information, or several categories together.

Traditional patient portals often display large amounts of information. Finding a particular allergy, medication, laboratory result, or previous procedure can require navigating multiple screens.

Patients may also be asked to share health information with another healthcare provider or organization when only a small portion of their record is relevant. This application provides a more focused approach.



## Application Purpose

The application intentionally favors minimum necessary disclosure and patient control over sharing the entire health record. The Patient-Controlled Health Summary shares only the selected sections. The IPS export also respects the patient's selections but preserves required IPS sections, marking information that was not shared.



## **Simple Core Philosophy:**

- View only the information relevant to the current task.

- Reduce cognitive load and unnecessary scrolling.

- Focus on usability and patient choice.

- Present the minimum necessary information.

- Allow patients to change their minds and explore different views during the same session.

- Support focused summaries instead of overwhelming data dumps.

- Give patients more control over what they view and what they share.



## Patient Controlled Health Summary

 The Patient-Controlled Health Summary enables patients to quickly create tailored summaries from their health records and securely share only the information relevant to a particular person, service, or situation.

After the patient signs in through SMART on FHIR, the app reads their Patient resource and supported clinical resources from the connected FHIR R4 server. Patients choose the sections that matter to them and generate a focused summary from the data already retrieved for that browser session. Changing the selection does not make another FHIR request. The same retrieved dataset can be used to generate multiple focused summaries during a single session.



**Examples of use:**

- **Communicating dietary requirements** – Share relevant food allergies and intolerances with a caterer, restaurant, school, or care provider.

- **Preparing for a medical appointment** – Share a summary of current conditions, medications, allergies, and relevant medical history with a new healthcare provider.
- **Managing medication** – Generate an up-to-date medication list, including dosages and known allergies, for a pharmacy medication review.
- **Sharing information with emergency contacts** – Make essential health information, such as allergies, current medications, and important conditions, available to a trusted contact.
- **Supporting continuity of care** – Share a focused summary of relevant diagnoses, treatments, and test results when transitioning between healthcare providers.
- **Providing evidence for a specific purpose** – Share selected historical health information, such as vaccination records, test results, or a previous diagnosis, when required for an application or service.



## International Patient Summary (IPS) 

In addition to the Patient-Controlled Health Summary workflow, the application also supports creation of an International Patient Summary (IPS) export. 

The Patient-Controlled Health Summary is intended for patient-selected sharing, while the IPS export provides a more structured healthcare-oriented summary that can be shared with another provider, healthcare organization, or used while traveling locally or internationally.

Patients can generate a SMART Health Link and QR code in either of two ways. The Patient-Controlled Health Summary shares only the sections the patient selected. The IPS export is a separate International Patient Summary (IPS 2.0.1) for a clinician, travel, or another healthcare organization. Required IPS sections the patient does not select stay in that file and are marked not shared. Sharing waits until the patient reads the agreement and chooses to continue. A new link expires 30 days after that agreement is opened.

This app allows users to generate an IPS for sharing with healthcare providers while travelling, relocating, or receiving care across organizations.



## Main Features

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

## Improvements Beyond the Starter Application

The project began from SMART on FHIR starter concepts provided by William Laolagi. This version adds patient control. The patient chooses the sections, can hide historical medication and condition statuses, and choose a timeframe. The summary uses plain-language labels. The same visit can produce a patient-controlled summary or an International Patient Summary, and sharing waits until the patient agrees.

The application extends the original SMART on FHIR starter application into a patient-controlled health summary. Improvements made to the original app are listed below.



| Improvement                                           | Why I Added It                                               |
| ----------------------------------------------------- | :----------------------------------------------------------- |
| Patient Browser Launch Workflow                       | Allows reviewers and patients to select from a much larger SMART Sandbox patient population instead of being limited to the standard SMART dropdown list. |
| Custom SMART Launch Workflow                          | Provides a guided SMART sign-in experience before authorization begins. |
| Patient-Controlled Category Selection                 | Allows patients to generate summaries containing only the information relevant to their current task. |
| Human-Readable Category Names                         | Replaced technical FHIR resource names with patient-friendly labels such as "Allergies and Reactions," "Medical Conditions," and "Labs and Health Measurements" to improve usability. |
| Historical Status Filtering                           | Allows patients to selectively exclude historical health information that may no longer be relevant to the current situation. Patients can hide stopped and completed medications, along with inactive, resolved, and remission conditions, while current medications and current medical conditions remain visible to support patient safety and reduce cognitive load. |
| Timeframe Selection                                   | Allows summaries to focus on a specific period of care while still preserving important information such as allergies, current medications, and current conditions. |
| Since Selected Date Filtering                         | Gives patients more control over how much historical information is included. |
| Clinical Safety Notices                               | Explains why allergies, current medications, and current conditions cannot be fully removed by timeframe filtering. |
| Visible Feedback About Hidden Information             | Patients can see exactly which historical filters were applied through the "Hidden from this summary" section. |
| Session-Based FHIR Data Reuse                         | Retrieves FHIR information once and reuses it throughout the browser session, allowing multiple summaries without repeated FHIR requests. |
| Choice Preservation                                   | Preserves category and timeframe selections when returning to the summary choices page. |
| Input Validation                                      | Prevents summary generation until at least one category is selected. |
| Patient-Friendly Status Labels                        | Converts technical statuses such as active, recurrence, relapse, completed, and stopped into language more understandable to patients. |
| Missing-Data Handling                                 | Displays explicit feedback such as "Date not found" and "No entries found" rather than leaving blank or ambiguous output. |
| Patient-Controlled Health Summary Workflow            | Allows patients to create focused summaries containing only the information they choose to share. |
| IPS Export Workflow                                   | Provides a structured healthcare-oriented sharing option in addition to the patient summary workflow. |
| IPS Narrative Support                                 | Distinguishes between information that is withheld, unavailable, or intentionally excluded from sharing. |
| FHIR R4 Consent resource included in the shared file  | Built-in FHIR consent mechanism: requires patients to review and agree to sharing conditions before any SMART Health Link or IPS export is generated. Can export documentation into a new browser window, SMART Health shared links are automatically set to expire shared links after 30 days. |
| View Consent JSON                                     | Allows reviewers to inspect the generated FHIR Consent resource included in the shared document. |
| Context-Sensitive Tooltips                            | Provides guidance for launch options, sharing options, IPS workflows, and sharing methods without cluttering up the page. |
| Back-to-Top Navigation                                | Improves navigation through lengthy summaries and sharing results. |
| Quick Actions to copy link and open in another bowser | Improve user experience.                                     |



# Requirement 2: FHIR Data Retrieval and Use

## FHIR Sandbox

The application connects to the **SMART Health IT R4 sandbox**, which provides synthetic patient data through a SMART-enabled FHIR R4 server.

The application supports two launch sequences:

- **Standard SMART launch:** `launch.html` constructs the FHIR server URL using the SMART Health IT R4 simulator configuration.
- **Test Patient launch:** `launch-patient-browser.html` allows the user to search for and select a synthetic patient. It then constructs the FHIR server URL using the selected patient identifier.

Both launch sequences use the SMART Health IT R4 simulator:

```
https://launch.smarthealthit.org/v/r4/sim/
```

The FHIR server's base URL is supplied to the SMART authorization process through the `iss` parameter.



## FHIR Resources Requested

The application retrieves seven FHIR resource types: one Patient resource and six patient-specific clinical resource types.


| FHIR Resource      | Example FHIR Request                         | Information Retrieved                      | How the App Uses It                                          |
| ------------------ | -------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------ |
| Patient            | `client.patient.read()`                      | Name and date of birth                     | Patient identity section. Age is calculated from birth date. |
| AllergyIntolerance | `AllergyIntolerance?patient={id}&_count=100` | Allergies, reactions, and severity         | Allergies and Reactions category                             |
| MedicationRequest  | `MedicationRequest?patient={id}&_count=100`  | Medication information and status          | Medications category, status filtering, and sharing          |
| Condition          | `Condition?patient={id}&_count=100`          | Medical conditions and clinical status     | Medical Conditions category, status filtering, and sharing   |
| Observation        | `Observation?patient={id}&_count=100`        | Laboratory results and health measurements | Labs and Health Measurements category                        |
| Immunization       | `Immunization?patient={id}&_count=100`       | Immunization history                       | Immunizations category                                       |
| Procedure          | `Procedure?patient={id}&_count=100`          | Tests and procedures                       | Tests and Procedures category                                |


Each search is `Resource?patient={id}&_count=100`. The response is a Bundle. The app uses `Bundle.entry[].resource`. Every clinical search is tied to the patient id from the SMART session.

Changing sections, status filters, or the timeframe uses the copy already saved for the session. It does not send another FHIR request.



## How Data Is Retrieved

The application uses the authenticated FHIR client returned by `FHIR.oauth2.ready()`.

The retrieval process is implemented in the `retrieveAllData(client)` function in `js/app.js`.

First, the application retrieves the authorized patient's Patient resource:

```
client.patient.read()
```

This returns the Patient resource associated with the SMART session.

The application then obtains the authorized patient identifier:

```
client.patient.id
```

This identifier is used to perform six patient-specific FHIR searches.

Each search follows this pattern:

```
ResourceType?patient=PATIENT_ID&_count=100
```

For example:

```
Observation?patient=PATIENT_ID&_count=100
```

The application uses `client.request()` to perform these searches through the authenticated FHIR client.

The six searches are initiated together using JavaScript `Promise.all()`. This allows the application to retrieve the six clinical resource collections concurrently rather than waiting for each search to finish before starting the next.

The `_count=100` parameter requests a page size of up to 100 resources per search. The current implementation does not retrieve additional pages through FHIR pagination links.



## Processing FHIR Responses

FHIR search responses are returned as Bundles.

The application uses the `bundleEntries()` function to extract the individual resources from:

```
Bundle.entry[].resource
```

The function checks that the Bundle and its entry array are available before extracting resources. Missing or empty entries produce an empty array.

The application organizes the results into two main parts:

- `patient`: The retrieved Patient resource.
- `resources`: The six clinical resource collections.

The application also records a retrieval timestamp.

The combined dataset is saved in the browser's `sessionStorage` using the `storeData()` function.

This allows patients to change their selected summary sections, medication and condition status filters, or timeframe without repeating the original FHIR requests during the same browser session.

The application retrieves the record once and uses the saved dataset to generate different summaries.



## How the Resources Relate

The Patient resource provides the identity information for the authorized patient.

The other six resource searches use the same patient identifier obtained from the SMART session. Each search uses the FHIR `patient` search parameter to retrieve clinical information associated with that patient.

The application organizes these resources into their corresponding summary categories. Patients can select which categories they want to view and share.

The application also provides:

- Medication status filtering.
- Medical condition status filtering.
- Timeframe selection.
- Patient-selected summary sections.
- A separate International Patient Summary (IPS) export.

These features operate on the retrieved dataset rather than making additional FHIR requests whenever the patient changes their selections.

The application uses read-only FHIR access. It does not create, update, or delete clinical resources on the connected FHIR server.



## Consent Resource

The FHIR Consent resource is generated locally in the browser when the patient agrees to share information. It is not retrieved from the FHIR server, and the application does not request a Consent resource or write one back to the patient's EHR. Instead, the application creates a FHIR R4 Consent resource and includes it in the FHIR document being shared through the SMART Health Link workflow.

The Consent resource records the patient's sharing choices and is included in the shared document alongside the selected health information. The application uses this process for both its Patient-Controlled Health Summary and its separate IPS export.



# Requirement 3: SMART on FHIR Workflow and Settings



## Launch Type

The application uses a standalone patient launch.

The patient begins at the application's homepage and selects either Sign In or Test Patient.

The application supplies its configured FHIR server URL through the `iss` parameter.

The SMART sandbox handles authentication and provides the patient launch context after authorization.



## FHIR Server Base URL (`iss`)

The standard launch page constructs the SMART sandbox URL using an encoded launch configuration.

The resulting URL is passed to:

```
FHIR.oauth2.authorize()
```

The fhirclient library uses the supplied FHIR server URL to discover the SMART authorization configuration and communicate with the authorization server.



## Client ID

The application uses:

```
my_web_app
```

This identifies the application during SMART authorization.

The client ID is not a password, client secret, or access token.

This is a browser-based public client. No client secret is included in the application code.



## Requested SMART Scopes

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



## Redirect URI

The configured redirect URI is:

```
index.html
```

After the patient authorizes the application, the SMART authorization server returns the browser to this page.

The redirect URI must match the application registration and configuration used by the SMART sandbox.



## Starting Authorization: `FHIR.oauth2.authorize()`

The authorization process begins in `launch.html` or `launch-patient-browser.html`.

The application passes the client ID, requested scopes, redirect URI, and FHIR server URL to:

```
FHIR.oauth2.authorize()
```

The fhirclient library handles the SMART authorization sequence and redirects the browser to the authorization server.

The patient completes the sandbox authentication and grants the requested access.



## Completing Authorization: `FHIR.oauth2.ready()`

After authorization, the browser returns to `index.html`.

The application calls:

```
FHIR.oauth2.ready()
```

The fhirclient library completes the authorization callback, exchanges the authorization code for an access token when required, and restores the authorized FHIR client.

The application then uses the returned client to request the authorized patient's FHIR resources.

The access token is used by the FHIR client to authorize the subsequent requests.

The SMART JavaScript library handles the authorization-code exchange and supports PKCE (Proof Key for Code Exchange) to help protect that process. Once the access token is obtained, the application can make authorized requests to the FHIR server.

## Authorization Sequence

```
Patient opens index.html (homepage)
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
FHIR.oauth2.ready() runs on index.html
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
Patient data saved for the browser session
        |
        v
If no selections exist, open choice.html
        |
        v
Patient selects categories, filters, and timeframe
        |
        v
Continue opens index.html
        |
        v
Patient-Controlled Health Summary displayed
```



## SMART Library

The application uses the SMART on FHIR JavaScript client library, `fhirclient` version 3.0.1.

The library is loaded through a CDN in the HTML pages.

Official documentation:

https://docs.smarthealthit.org/client-js/



# Requirement 4: Accurate and Understandable Information

The application presents retrieved information using patient-readable labels and organized sections.

## Patient Identity



The application displays the patient's name, birth date, and calculated age when available.

| Situation                         | Message Displayed                                            |
| --------------------------------- | ------------------------------------------------------------ |
| Patient's name is missing         | `Name not recorded`                                          |
| Birth date is missing             | Date of birth: `Not recorded`                                |
| Age cannot be calculated          | Age: `Not recorded`                                          |
| Patient resource cannot be loaded | `We could not load your health record. Please sign in again.` |



## Clinical Information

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

## Patient-Friendly Labels

The application translates technical FHIR resource names and status values into more understandable language for patients.

Examples include:

| FHIR Resource / Status | Displayed to Patient |
|-----------------------|----------------------|
| AllergyIntolerance | Allergies and Reactions |
| MedicationRequest | Medications |
| Condition | Medical Conditions |
| Observation | Labs and Health Measurements |
| Immunization | Immunizations |
| Procedure | Tests and Procedures |
| active medication | Current |
| active condition | Current |
| recurrence condition | Current |
| relapse condition | Current |
| stopped medication | Stopped |
| completed medication | Completed |
| resolved condition | Resolved |
| remission condition | Remission |

The goal is to reduce technical terminology and present information using language that is easier for patients to understand.



## Allergies and Reactions

Allergies and Reactions are included regardless of the selected timeframe for patient safety reasons. The decision to hide allergy record dates was made because these dates could cause confusion and potentially affect patient safety. To avoid any misunderstanding, the original allergy record dates are intentionally not displayed in the generated summary. 



## Patient-Controlled Health Summary

Creates a SMART Health Link containing only the categories visible in the generated summary. The resulting document follows the patient's selections exactly and shares only the information shown on screen.

The Patient-Controlled Health Summary is an informal patient summary . The Create Health Link button follows the patient's selections exactly. Only the categories chosen by the patient are included. Unselected categories are omitted from the shared summary.

The application uses defensive checks when reading FHIR resources.



### Missing Information

Missing fields do not automatically prevent the rest of an entry from displaying.

The application is designed to provide clear, patient-friendly feedback rather than leaving information blank.

| Situation                                                   | Message Displayed       |
| ----------------------------------------------------------- | ----------------------- |
| A date is unavailable                                       | `Date not found`        |
| A selected category has no matching records after filtering | `No entries found.`     |
| An individual FHIR resource request fails                   | `Error retrieving data` |

**Important:** "No entries found." means that no matching information is available for that category after applying the selected filters. It does not mean the patient has never had the condition, allergy, medication, or procedure.

If an individual FHIR resource request fails, other successfully retrieved categories can still be displayed. The application distinguishes between a successful search with no matching records and a failed resource request.



## IPS Export

The IPS Export creates an International Patient Summary (IPS 2.0.1), a HL7 FHIR standard designed to exchange essential healthcare information between clinicians, healthcare organizations, and across geographic regions.

Unlike the Patient-Controlled Health Summary, the IPS export follows IPS section requirements and preserves required sections even when information is not shared.

The IPS implementation includes only sections supported by the application's available FHIR resources.



### IPS Sections

**Required sections supported by this application:**

- Problem List

- Allergies and Intolerances

- Medication Summary

**Additional IPS sections supported in this app when information is available and selected:**

- Immunizations

- Diagnostic Results

- Vital Signs

- History of Procedures

- History of Past Problems

The application does not currently implement the IPS Medical Devices section because medical device information is not retrieved by the application and the Device resource is not part of the supported resource set.



### Missing Information

Unlike the Patient-Controlled Health Summary, the IPS export follows IPS section requirements. Required IPS sections remain present even when information is not shared.

The IPS uses FHIR `list-empty-reason` codes and explanatory narratives to distinguish between missing information, retrieval failures, and information intentionally withheld by the patient.



| Situation                                                    | IPS `emptyReason` Code | Message Displayed                                            |
| ------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------ |
| Patient chose not to share information                       | `withheld`             | `Problem information not shared at the patient's request.` <br>`Medication information not shared at the patient's request.` |
| Successful search with no records                            | `unavailable`          | `No allergy information was available in the retrieved record.` |
| FHIR resource request failed for a selected required IPS section | `unavailable`          | `Error retrieving data`                                      |



#### Withheld Required Categories

The patient can choose not to share information from required IPS sections. These sections remain in the IPS and are marked as withheld.

Examples include:

```
Problem information not shared at the patient's request.
Allergy information not shared at the patient's request.
Medication information not shared at the patient's request.
```



#### Partially Withheld Historical Information

The application can also identify situations where some information is shared while other information is intentionally excluded.

Examples include:

- Historical conditions hidden through status filters.
- Historical medications hidden through status filters.

In these situations the IPS narrative explains that additional information existed but was not shared at the patient's request.

Examples:
```
Some problem information was not shared at the patient's request.
Past problems were not shared at the patient's request.
```

Some information in this section was not shared at the patient's request.

This allows recipients to distinguish between:

- Information not found in the retrieved record.

- Information that is unavailable.

- Information that exists but was intentionally withheld by the patient.

  

## Data Limitations

The information displayed depends on what is available from the connected FHIR server.

The application cannot guarantee that the patient's complete medical history is present.

It also does not independently verify the clinical accuracy or completeness of the information supplied by the sandbox.

The application is intended to organize and display available information, not interpret it as a diagnosis or treatment recommendation.



# Requirement 5: Responsible Development

## Synthetic Patient Data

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



## Secret Protection

The application is a static browser-based application hosted on GitHub Pages.

The SMART client ID is a public application identifier, not a secret.

The application does not include a client secret or hardcoded patient password.

SMART authorization and access-token handling are delegated to the fhirclient library. 

The fhirclient library manages the access token during the authorized browser session. Access tokens are not hardcoded in the application, committed to GitHub, or included in exported health documents.

Patient information retrieved during a session is cached in browser `sessionStorage`.

Shared health information is encrypted in the browser before it is uploaded to the external SMART Health Link hosting service.

The encryption key is included in the generated sharing link rather than uploaded as part of the encrypted file.

The sharing link must therefore be treated as sensitive information. Anyone who obtains the complete link may be able to access the shared information until expiration.

Only synthetic patient data should be used for demonstrations and testing.

The demonstration uses synthetic patient data. Passwords, access tokens, and client secrets are not displayed in the recording.



## Current Limitations

- The application is read-only against the connected FHIR server.

- It does not update or modify the patient's EHR.

- It depends on the resources and permissions provided by the sandbox.

- FHIR searches currently request up to 100 resources per resource type and do not implement pagination.

- The application does not independently validate the clinical accuracy of returned information.

- The application is not a substitute for professional medical advice.

- SMART Health Links depend on external hosting and viewer services.

- The IPS export has not yet been established as fully profile-validated against the IPS specification.

  

## SMART Health Link Expiration

SMART Health Links are intentionally time-limited. The application currently sets link expiration to 30 days. After expiration, the shared information is no longer accessible through the SMART Health Link viewer.



<img src="img/SHL-expired.png" alt="SHL is expired" style="zoom:100%;" />



> Example of an expired SMART Health Link. The viewer indicates that the shared document is no longer available after the configured expiration period.





# Requirement 6: Kill the Clipboard Feature

**Applicable: Yes.**



## What "Kill the Clipboard" Means in This Application

The application allows patients to electronically share selected health information instead of repeatedly recalling, typing, printing, scanning, or re-entering information that already exists in their health record.

Patients can create either:

- A Patient-Controlled Health Summary containing only selected categories.
- An International Patient Summary (IPS) export for healthcare-oriented sharing.

The application generates a SMART Health Link, QR code, and FHIR Consent resource to support sharing.



## What Currently Works

- Patient-selected sharing
- SMART Health Links
- QR codes
- IPS Export
- FHIR Consent generation
- 30-day link expiration



## Current Limitations

- Sharing depends on external SMART Health Link hosting and viewer services.
- IPS export still requires complete profile validation before it can be described as fully validated.

The feature reduces repeated manual data entry by allowing recipients to access shared health information electronically rather than requiring the patient to repeatedly recreate or re-enter the same information.



# Acknowledgements

- This project was a deliverable of the HL7 Break the Code program.
- Initial SMART on FHIR starter application concepts were provided by [William Laolagi](https://github.com/samoanGuy7/Smart-App).
- The project was expanded and customized into a patient-controlled health summary application using concepts learned through HL7 Break the Code.
- Additional guidance and instruction were provided by Daniel Bach and William Laolagi throughout the program.
- This project uses SMART on FHIR and HL7 FHIR R4 standards.



# Disclaimer

This application is a demonstrational SMART on FHIR project. It is intended to show a patient-controlled way to view selected health record information and does not replace professional medical advice, diagnosis, or treatment.



**Copyright © 2026 Nicole Boumans. All rights reserved.**


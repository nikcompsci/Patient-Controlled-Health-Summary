# Patient-Controlled Health Summary

Credential review guide. This is a patient-facing SMART on FHIR app. A patient signs in, chooses which parts of the record to see, and can share that selection with a link or QR code.

## Launch instructions

**First URL.** Open [https://nikcompsci.github.io/Patient-Controlled-Health-Summary/](https://nikcompsci.github.io/Patient-Controlled-Health-Summary/). That address is `index.html`. The page title is **Sign in to view your health record**.

**Sandbox.** Public SMART Health IT R4 sandbox. The app selects it. You do not type a server address.

**Launch mode.** Standalone patient launch. The app is not opened from inside an EHR. **Sign In** and **Test Patient** both use this mode. They differ only in how you choose the patient.

**Configuration.** No reviewer configuration is required. Both paths send the public client id `my_web_app`, return to `index.html`, and request these read-only scopes:

`launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read`

There is no client secret.

### Two ways to start

On `index.html`, choose one button. After SMART authorization, both paths use the same pages.

| | Standard SMART Launch | Patient Browser Launch |
| --- | --- | --- |
| Button | **Sign In** | **Test Patient** |
| Page that opens | `launch.html`. The page says it is starting secure sign-in, then the sandbox login opens. | `launch-patient-browser.html`, titled **Choose a patient**. |
| How you choose the patient | Pick a patient from the SMART Health IT sandbox dropdown. | Choose **Browse patients**. Allow the pop-up. The SMART Patient Browser lists the patients in the sandbox. Select one and choose **Submit**. |
| SMART authorization | Approve the requested read access. | Approve the requested read access. The sandbox dropdown is skipped because the patient was already selected. |
| Where the paths meet | The sandbox returns to `index.html`. | The sandbox returns to `index.html`. |

### Shared steps after authorization

1. `index.html` reads the record once. On a new visit it then opens `choice.html`.
2. On `choice.html`, select one or more sections. Medication and condition choices can also hide older statuses. Choose **Generate Summary**. The page stays on `choice.html`, and **Choose a timeframe** opens.
3. Leave **All time** selected, or pick another range, then choose **Continue**.
4. **Continue** leaves `choice.html` and opens `index.html`, which displays the summary.

**Successful launch.** `index.html` shows the patient’s name, date of birth, and age, a line beginning **Showing information from:**, one card for each selected section, and **Share or download this summary** with **Create health link** and **Create IPS export**.

If the record cannot be loaded, `index.html` stays on **Sign in to view your health record** and says **We could not load your health record. Please sign in again.**

## Requirement 1: Working app and clear purpose

The app gives a patient a short, readable view of selected information from their own record, and a way to share that view without copying the chart by hand.

The intended user is the patient. In this review, the reviewer acts as the patient by signing in to the SMART sandbox.

The project began from SMART on FHIR starter concepts provided by William Laolagi. This version adds patient control. The patient chooses the sections, can hide historical medication and condition statuses, and chooses a timeframe. The summary uses plain-language labels. The same visit can produce a patient-controlled summary or an International Patient Summary, and sharing waits until the patient agrees.

## Requirement 2: FHIR data retrieval and use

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

## Requirement 3: SMART workflow and settings

The app uses the **SMART on FHIR JavaScript client, fhirclient 3.0.1**.

**Sign In** starts a standalone patient launch against the public SMART Health IT R4 sandbox. The launch page calls `FHIR.oauth2.authorize`. After the sandbox returns, the summary page calls `FHIR.oauth2.ready()` and then reads the record.

Public settings already in the app:

- Client id: `my_web_app`
- Redirect: `index.html`
- Scopes: `launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/MedicationRequest.read patient/Condition.read patient/Observation.read patient/Immunization.read patient/Procedure.read`

Each `patient/*.read` scope is read-only. The app does not create or update FHIR resources on the server. No client secret is used.

**Test Patient** uses the same client, scopes, and redirect. It first asks the SMART patient browser for a patient id, then starts authorization for that patient.

## Requirement 4: Accurate and understandable information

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

## Requirement 5: Responsible development

The app runs only against the public SMART Health IT sandbox and its synthetic patients. Ryan Smith, used by the optional **Test Patient** path, is a fictional patient. Do not enter real patient information.

No secret is stored in the project. The client id is the public sandbox value `my_web_app`. The sign-in token stays in the browser. Retrieved data stays in the browser session until the session ends. When a summary is shared, the browser encrypts it before upload. The file host receives the encrypted file. The decryption key stays inside the SMART Health Link.

Limits of this implementation:

- Access is read-only. Nothing is written back to the FHIR server.
- The app requests the first 100 matches of each resource type, once per browser session.
- The on-screen summary is the patient’s selection, not a complete chart.
- The patient-controlled share includes only the sections on screen. The IPS export follows IPS 2.0.1 section rules, and resource profiles are not stamped on the included resources.
- A new link is a snapshot. It expires 30 days after the agreement is opened.
- This is a demonstration. It does not replace professional medical advice, diagnosis, or treatment.

## Requirement 6: Kill the Clipboard

The patient shares with a SMART Health Link and QR code instead of copying the clinical text.

On the summary, **Create health link** packages only the sections on screen. **Create IPS export** packages an International Patient Summary. Required IPS sections the patient did not select stay in that file and are marked as not shared.

Both choices open **Agree before sharing**. The patient can read the agreement. The dialog shows the date and time the link will expire. **Continue** is available after **I agree** is checked. **Cancel** leaves the summary unchanged and does not create a link, a QR code, or a Consent resource.

After the patient continues, the app encrypts the document, hosts it, and shows one QR code and one viewer link. The success message says what was shared and when the link expires. A reviewer can scan the code or open the link. **Copy Link** copies the viewer address, not the chart. **View Consent JSON** reveals the Consent resource already stored in the shared file. It is there for review and does not create another share.

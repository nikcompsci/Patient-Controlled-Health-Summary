(function () {
  "use strict";

  var STORAGE_KEY = "patientHealthSummaryData";
  var SELECTION_KEY = "patientHealthSummarySelections";
  var sections = {
    allergies: {
      title: "Allergies and Reactions",
      resource: "AllergyIntolerance",
    },
    medications: {
      title: "Medications",
      resource: "MedicationRequest",
    },
    conditions: { title: "Medical Conditions", resource: "Condition" },
    observations: { title: "Results", resource: "Observation" },
    immunizations: { title: "Immunizations", resource: "Immunization" },
    procedures: { title: "Procedures", resource: "Procedure" },
  };

  var page = document.body.getAttribute("data-page");
  if (page === "summary") {
    initializeSummary();
  }
  if (page === "choice") {
    initializeChoices();
  }

  // Restores the SMART session, reads Patient and each supported resource once, and shows identity before the selected summary sections.
  // Patient.name and Patient.birthDate provide identity; Bundle.entry contains the matching resources for each section.
  function initializeSummary() {
    var cached = readStoredData();
    if (cached) {
      showSummary(cached);
      return;
    }

    // FHIR.oauth2.ready() restores the authorization granted by the SMART server; its client connects requests to that server with the patient-scoped token.
    // A successful result contains the authorized patient id and shows a loading message until identity and summary data are ready.
    FHIR.oauth2
      .ready()
      .then(function (client) {
        setLoading("Loading your health record…", true);
        return retrieveAllData(client).then(function (data) {
          storeData(data);
          if (readSelections().length) {
            showSummary(data);
          } else {
            location.replace("./choice.html");
          }
        });
      })
      .catch(function () {
        // Only show an error if the patient just returned from sign-in and loading failed.
        // A normal visit with no session (for example, after signing out) just shows the sign-in links.
        var params = new URLSearchParams(location.search);
        var cameBackFromAuth =
          params.has("code") || params.has("error") || params.has("state");
        showSignedOut(
          cameBackFromAuth
            ? "We could not load your health record. Please sign in again."
            : "",
        );
      });
  }

  // Reads the authenticated Patient and six patient-specific FHIR searches using the id supplied by the SMART client.
  // client.patient.read() returns Patient fields such as name and birthDate; each client.request() response is a FHIR Bundle with resource entries.
  function retrieveAllData(client) {
    return client.patient.read().then(function (patient) {
      var patientId = client.patient.id;
      var resources = Object.keys(sections);
      var requests = resources.map(function (key) {
        var type = sections[key].resource;
        // The patient search uses the SMART patient id; the relevant patient/<Resource>.read scope permits this read-only FHIR request.
        // The server returns a Bundle; Bundle.entry.resource contains each resource, and an empty/missing entry list becomes an empty section.
        return client
          .request(
            type + "?patient=" + encodeURIComponent(patientId) + "&_count=100",
          )
          .then(function (bundle) {
            return { key: key, entries: bundleEntries(bundle) };
          })
          .catch(function () {
            return { key: key, entries: [] };
          });
      });
      return Promise.all(requests).then(function (results) {
        var data = {
          patient: patient || {},
          resources: {},
          retrievedAt: new Date().toISOString(),
        };
        results.forEach(function (result) {
          data.resources[result.key] = result.entries;
        });
        return data;
      });
    });
  }

  // Extracts resources from a FHIR search Bundle without assuming entries or resource fields are present.
  // It reads Bundle.entry[].resource and returns an empty list for absent data, so the patient sees “No entries found.”
  function bundleEntries(bundle) {
    if (!bundle || !Array.isArray(bundle.entry)) {
      return [];
    }
    return bundle.entry
      .map(function (entry) {
        return entry && entry.resource;
      })
      .filter(Boolean);
  }

  // Opens the choice page only when the patient data saved in this browser session is available.
  // It reads the stored patient/resource data and shows a friendly sign-in message when the session cache is missing.
  function initializeChoices() {
    var data = readStoredData();
    if (!data) {
      showSignedOut(
        "Your record is not available in this session. Sign in to retrieve it.",
      );
      return;
    }
    document.getElementById("loading").hidden = true;
    document.getElementById("choice-panel").hidden = false;
    var selections = readSelections();
    document
      .querySelectorAll('input[name="sections"]')
      .forEach(function (input) {
        input.checked = selections.indexOf(input.value) !== -1;
      });
    document
      .getElementById("choice-form")
      .addEventListener("submit", function (event) {
        event.preventDefault();
        var selected = Array.prototype.slice
          .call(document.querySelectorAll('input[name="sections"]:checked'))
          .map(function (input) {
            return input.value;
          });
        if (!selected.length) {
          document.getElementById("choice-error").hidden = false;
          return;
        }
        sessionStorage.setItem(SELECTION_KEY, JSON.stringify(selected));
        location.href = "./index.html";
      });
  }

  // Renders patient identity first and only the sections selected on the choice page.
  // It reads Patient.name, Patient.birthDate, the saved selection list, and each resource's available fields; empty sections show “No entries found.”
  function showSummary(data) {
    var patient = data.patient || {};
    var displayName = patientName(patient);
    document.getElementById("loading").hidden = true;
    document.getElementById("signed-out").hidden = true;
    document.getElementById("identity").hidden = false;
    document.getElementById("page-title").textContent =
      displayName === "Name not recorded"
        ? "Your Health Record Summary"
        : displayName + "’s Health Record Summary";
    document.getElementById("patient-name").textContent = displayName;

    // DATE CHANGE 1 of 4: birth date is shown as "June 10, 1995".
    document.getElementById("patient-birth-date").textContent =
      patient.birthDate ? formatDate(patient.birthDate) : "Not recorded";
    document.getElementById("patient-age").textContent = formatAge(
      patient.birthDate,
    );
    document.getElementById("signed-in-actions").hidden = false;

    var selected = readSelections();
    var summary = document.getElementById("summary");
    var container = document.getElementById("summary-sections");
    container.replaceChildren();
    if (!selected.length) {
      summary.hidden = true;
      location.replace("./choice.html");
      return;
    }
    selected.forEach(function (key) {
      if (sections[key]) {
        container.appendChild(
          renderSection(key, data.resources && data.resources[key]),
        );
      }
    });
    document.getElementById("summary-title").textContent =
      "Here is the information you selected from your most recent patient record";
    summary.hidden = false;
  }

  // Builds one selected section from resource entries, displaying available values or a clear empty state.
  // Resource-specific fields are read defensively, so missing values do not prevent the rest of the section from appearing.
  function renderSection(key, resources) {
    var section = document.createElement("section");
    section.className = "summary-card";
    var heading = document.createElement("h3");
    heading.textContent = sections[key].title;
    section.appendChild(heading);
    if (!Array.isArray(resources) || resources.length === 0) {
      section.appendChild(textParagraph("No entries found."));
      return section;
    }
    var list = document.createElement("div");
    list.className = "entry-list";
    sortResources(key, resources).forEach(function (resource) {
      var entry = renderEntry(key, resource || {});
      if (entry) {
        list.appendChild(entry);
      }
    });
    if (!list.childElementCount) {
      section.appendChild(textParagraph("No entries found."));
    } else {
      section.appendChild(list);
    }
    return section;
  }

  // Orders a section's resources for scanning without changing the cached session data.
  // It copies the array, then sorts by clinically useful status groups and/or newest date first.
  // Patients should see current items and recent dates near the top of each section.
  function sortResources(key, resources) {
    return resources.slice().sort(function (left, right) {
      var a = left || {};
      var b = right || {};
      if (key === "medications") {
        // Reads MedicationRequest.status, then MedicationRequest.authoredOn.
        // Current (active/on-hold), then completed, then stopped/cancelled, then newest date first.
        var statusOrder =
          medicationStatusRank(a.status) - medicationStatusRank(b.status);
        if (statusOrder !== 0) {
          return statusOrder;
        }
        return compareDatesDesc(medicationSortDate(a), medicationSortDate(b));
      }
      if (key === "conditions") {
        // Reads Condition.clinicalStatus, then onsetDateTime / onsetPeriod.start / recordedDate.
        // Active conditions first, then newest available date first.
        var conditionOrder =
          conditionStatusRank(a) - conditionStatusRank(b);
        if (conditionOrder !== 0) {
          return conditionOrder;
        }
        return compareDatesDesc(conditionSortDate(a), conditionSortDate(b));
      }
      if (key === "observations") {
        // Reads Observation.effectiveDateTime, effectivePeriod, or effectiveDate.
        // Newest results appear first.
        return compareDatesDesc(
          observationSortDate(a),
          observationSortDate(b),
        );
      }
      if (key === "immunizations") {
        // Reads Immunization.occurrenceDateTime or occurrenceString.
        // Newest administrations appear first.
        return compareDatesDesc(
          immunizationSortDate(a),
          immunizationSortDate(b),
        );
      }
      if (key === "procedures") {
        // Reads Procedure.performedDateTime, performedPeriod, or performedString.
        // Newest procedures appear first.
        return compareDatesDesc(procedureSortDate(a), procedureSortDate(b));
      }
      return 0;
    });
  }

  // Maps MedicationRequest.status into Current, Completed, Stopped, then other.
  // It reads the status code so active medications stay together at the top.
  function medicationStatusRank(status) {
    var code = String(status || "").toLowerCase();
    if (code === "active" || code === "on-hold") {
      return 0;
    }
    if (code === "completed") {
      return 1;
    }
    if (code === "stopped" || code === "cancelled") {
      return 2;
    }
    return 3;
  }

  // Maps Condition.clinicalStatus into Active, Inactive, Resolved, then other.
  // It reads clinicalStatus.coding[].code (or text) so active problems stay together at the top.
  function conditionStatusRank(resource) {
    var code = conceptCode(resource && resource.clinicalStatus);
    if (code === "active" || code === "recurrence" || code === "relapse") {
      return 0;
    }
    if (code === "inactive" || code === "remission") {
      return 1;
    }
    if (code === "resolved") {
      return 2;
    }
    return 3;
  }

  // Reads a CodeableConcept's first coding.code, then text, as a lowercase comparison key.
  // Used for Condition.clinicalStatus so sorting does not depend on display wording.
  function conceptCode(value) {
    if (!value) {
      return "";
    }
    if (typeof value === "string") {
      return value.toLowerCase();
    }
    var coding = Array.isArray(value.coding) ? value.coding[0] : null;
    if (coding && coding.code) {
      return String(coding.code).toLowerCase();
    }
    if (value.text) {
      return String(value.text).toLowerCase();
    }
    return "";
  }

  // Reads MedicationRequest.authoredOn for newest-first sorting within a status group.
  function medicationSortDate(resource) {
    return resource.authoredOn || "";
  }

  // Reads Condition.onsetDateTime, onsetPeriod.start, or recordedDate for newest-first sorting.
  function conditionSortDate(resource) {
    return (
      resource.onsetDateTime ||
      (resource.onsetPeriod && resource.onsetPeriod.start) ||
      resource.recordedDate ||
      ""
    );
  }

  // Reads Observation.effectiveDateTime, effectivePeriod start/end, or effectiveDate.
  function observationSortDate(resource) {
    return (
      resource.effectiveDateTime ||
      (resource.effectivePeriod &&
        (resource.effectivePeriod.start || resource.effectivePeriod.end)) ||
      resource.effectiveDate ||
      ""
    );
  }

  // Reads Immunization.occurrenceDateTime or occurrenceString.
  function immunizationSortDate(resource) {
    return resource.occurrenceDateTime || resource.occurrenceString || "";
  }

  // Reads Procedure.performedDateTime, performedPeriod start/end, or performedString.
  function procedureSortDate(resource) {
    return (
      resource.performedDateTime ||
      (resource.performedPeriod &&
        (resource.performedPeriod.start || resource.performedPeriod.end)) ||
      resource.performedString ||
      ""
    );
  }

  // Compares FHIR date strings newest-first without converting time zones.
  // Missing dates sort last so dated entries remain easier to scan.
  function compareDatesDesc(left, right) {
    var a = dateSortKey(left);
    var b = dateSortKey(right);
    if (!a && !b) {
      return 0;
    }
    if (!a) {
      return 1;
    }
    if (!b) {
      return -1;
    }
    if (a === b) {
      return 0;
    }
    return a > b ? -1 : 1;
  }

  // Keeps the leading YYYY-MM-DD (and time if present) so ISO date strings compare in calendar order.
  function dateSortKey(value) {
    return String(value === undefined || value === null ? "" : value).trim();
  }

  // Converts a FHIR resource into a compact one-line entry patients can scan quickly.
  // It reads the resource name plus clinically useful facts (reaction, value, date, or status) and joins them with " | ".
  // Patients should see lines such as "Lisinopril 10 MG Oral Tablet | Jan 15, 2025 | Active".
  function renderEntry(key, resource) {
    var title = resourceTitle(key, resource);
    var detail = compactDetail(key, resource);
    if (!title && !detail) {
      return null;
    }
    var article = document.createElement("article");
    article.className = "entry";
    var line = document.createElement("p");
    line.className = "entry-line";
    line.textContent =
      title && detail ? title + " | " + detail : title || detail;
    article.appendChild(line);
    return article;
  }

  // Builds the facts shown after the resource name on each compact summary line.
  // Empty facts are skipped so missing FHIR fields do not leave blank " | " segments.
  // Patients should see only the useful pieces that exist for that resource.
  function compactDetail(key, resource) {
    var parts = [];
    if (key === "allergies") {
      // Reads AllergyIntolerance.reaction[].manifestation and AllergyIntolerance.reaction[].severity.
      // Used so the line reads "Penicillin | Reaction: Rash | Severity: Moderate".
      (Array.isArray(resource.reaction) ? resource.reaction : []).forEach(
        function (reaction) {
          var manifestation = firstCode(reaction.manifestation);
          var severity = formatCodeWord(reaction.severity);
          if (manifestation) {
            parts.push("Reaction: " + manifestation);
          }
          if (severity) {
            parts.push("Severity: " + severity);
          }
        },
      );
    } else if (key === "medications") {
      // Reads MedicationRequest.authoredOn and MedicationRequest.status.
      // Used so the line reads "Lisinopril 10 MG Oral Tablet | Jan 15, 2025 | Active".
      if (resource.authoredOn) {
        parts.push(formatShortDate(resource.authoredOn));
      }
      parts.push(formatCodeWord(resource.status));
    } else if (key === "conditions") {
      // Reads Condition.clinicalStatus.
      // Used so the line reads "Hypertension | Active".
      parts.push(codeable(resource.clinicalStatus));
    } else if (key === "observations") {
      // Reads Observation.value[x] (or component values) and Observation.effectiveDateTime.
      // Used so the line reads "Hemoglobin A1c | 5.8 % | Feb 10, 2025".
      parts.push(observationValue(resource));
      var effective =
        resource.effectiveDateTime ||
        (resource.effectivePeriod &&
          (resource.effectivePeriod.start || resource.effectivePeriod.end)) ||
        resource.effectiveDate;
      if (effective) {
        parts.push(formatShortDate(effective));
      }
    } else if (key === "immunizations") {
      // Reads Immunization.occurrenceDateTime (or occurrenceString). Status is not shown.
      // Used so the line reads "Influenza, seasonal, injectable | Oct 15, 2024".
      var given =
        resource.occurrenceDateTime || resource.occurrenceString;
      if (given) {
        parts.push(formatShortDate(given));
      }
    } else if (key === "procedures") {
      // Reads Procedure.performedDateTime, performedPeriod, or performedString. Status is not shown.
      // Used so the line reads "Appendectomy | Jul 22, 2012".
      var performed =
        resource.performedDateTime ||
        (resource.performedPeriod &&
          (resource.performedPeriod.start || resource.performedPeriod.end)) ||
        resource.performedString;
      if (performed) {
        parts.push(formatShortDate(performed));
      }
    }
    return parts.filter(Boolean).join(" | ");
  }

  // Turns a FHIR code such as "active" or "on-hold" into "Active" or "On Hold".
  // It reads the raw status/type string from the resource, not a CodeableConcept.
  // Patients should see ordinary words instead of lowercase FHIR codes.
  function formatCodeWord(value) {
    if (!value || typeof value !== "string") {
      return "";
    }
    return value
      .split(/[-_\s]+/)
      .filter(Boolean)
      .map(function (word) {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(" ");
  }

  // Chooses a patient-readable display name from each supported FHIR resource's CodeableConcept or medication reference.
  // It reads code.text/coding.display, medicationCodeableConcept, and medicationReference.display; the resource name appears as the entry heading.
  function resourceTitle(key, resource) {
    var concept =
      resource.code ||
      resource.vaccineCode ||
      resource.medicationCodeableConcept ||
      resource.medication;
    if (key === "allergies") {
      concept = resource.code;
    }
    if (key === "medications" && resource.medicationReference) {
      return resource.medicationReference.display || "Medication";
    }
    if (key === "medications" && resource.medicationCodeableConcept) {
      concept = resource.medicationCodeableConcept;
    }
    return (
      codeable(concept) ||
      (key === "allergies" ? "Allergy or intolerance" : sections[key].resource)
    );
  }

  // Reads a FHIR CodeableConcept's text or first available coding display, then uses code when display text is absent.
  // Patients see the best available plain-language name without the page failing on incomplete coding.
  function codeable(value) {
    if (!value) {
      return "";
    }
    if (typeof value === "string") {
      return value;
    }
    if (value.text) {
      return value.text;
    }
    var codings = Array.isArray(value.coding) ? value.coding : [];
    for (var i = 0; i < codings.length; i += 1) {
      if (codings[i] && (codings[i].display || codings[i].code)) {
        return codings[i].display || codings[i].code;
      }
    }
    return "";
  }

  // Formats the Observation value[x] field, keeping quantity number and unit together when supplied.
  // It reads valueQuantity, valueCodeableConcept, valueString, valueBoolean, valueInteger, and valueDateTime for display with its unit.
  function observationValue(resource) {
    if (resource.valueQuantity) {
      var quantity = resource.valueQuantity;
      var number = quantity.value;
      if (number === undefined || number === null) {
        return "";
      }
      return (
        String(number) +
        (quantity.unit || quantity.code
          ? " " + (quantity.unit || quantity.code)
          : "")
      );
    }
    if (resource.valueCodeableConcept) {
      return codeable(resource.valueCodeableConcept);
    }
    if (resource.valueString !== undefined) {
      return String(resource.valueString);
    }
    if (resource.valueBoolean !== undefined) {
      return resource.valueBoolean ? "Yes" : "No";
    }
    if (resource.valueInteger !== undefined) {
      return String(resource.valueInteger);
    }
    if (resource.valueDateTime) {
      // DATE CHANGE 2 of 4: a date used as a result value is formatted too.
      return formatDate(resource.valueDateTime);
    }
    // Reads Observation.component[].value[x] when the parent Observation has no single value.
    // Used for panels such as blood pressure so the patient still sees a one-line result.
    if (Array.isArray(resource.component) && resource.component.length) {
      return resource.component
        .map(function (component) {
          return observationValue(component || {});
        })
        .filter(Boolean)
        .join(" / ");
    }
    return "";
  }

  // Reads Dosage instruction text and doseAndRate values for a MedicationRequest.
  // It reads doseQuantity and route from dosageInstruction, showing dose and units when present.
  function dosageText(instructions) {
    if (!Array.isArray(instructions)) {
      return "";
    }
    return instructions
      .map(function (item) {
        var pieces = [];
        if (item.text) {
          pieces.push(item.text);
        }
        (Array.isArray(item.doseAndRate) ? item.doseAndRate : []).forEach(
          function (dose) {
            if (dose.doseQuantity && dose.doseQuantity.value !== undefined) {
              pieces.push(
                String(dose.doseQuantity.value) +
                  (dose.doseQuantity.unit ? " " + dose.doseQuantity.unit : ""),
              );
            }
          },
        );
        var route = codeable(item.route);
        if (route) {
          pieces.push("Route: " + route);
        }
        return pieces.join(" · ");
      })
      .filter(Boolean)
      .join("; ");
  }

  // Reads dosage timing and boundsPeriod for a MedicationRequest's frequency and start date.
  // It reads repeat.frequency, repeat.period, repeat.periodUnit, repeat.boundsPeriod.start, and repeat.boundsPeriod.end for display.
  function firstDosagePeriod(instructions) {
    var item = Array.isArray(instructions) ? instructions[0] : null;
    var repeat = item && item.timing && item.timing.repeat;
    var frequency = repeat && repeat.frequency;
    var period = repeat && repeat.period;
    var unit = repeat && repeat.periodUnit;
    var frequencyText = frequency
      ? frequency +
        " time(s)" +
        (period && unit ? " every " + period + " " + unit : "")
      : "";
    return {
      frequency: frequencyText,
      start: (repeat && repeat.boundsPeriod && repeat.boundsPeriod.start) || "",
      end: (repeat && repeat.boundsPeriod && repeat.boundsPeriod.end) || "",
    };
  }

  // Joins reaction manifestation concepts and formats reference ranges with units when available.
  // It reads manifestation[].text/coding and referenceRange[].low/high; patients see reaction names and readable ranges.
  function firstCode(values) {
    return Array.isArray(values)
      ? values.map(codeable).filter(Boolean).join(", ")
      : codeable(values);
  }

  // Combines the low and high FHIR Quantity values and their units into readable reference ranges.
  // It reads referenceRange.low/high.value and unit; the patient sees only a range that is present.
  function referenceRange(ranges) {
    if (!Array.isArray(ranges)) {
      return "";
    }
    return ranges
      .map(function (range) {
        function q(value) {
          return value && value.value !== undefined
            ? String(value.value) + (value.unit ? " " + value.unit : "")
            : "";
        }
        var low = q(range.low);
        var high = q(range.high);
        if (low && high) {
          return low + "–" + high;
        }
        return low || high || range.text || "";
      })
      .filter(Boolean)
      .join("; ");
  }

  // DATE CHANGE 3 of 4 (new function): turns a FHIR date such as "1995-06-10" or "2026-11-01T14:30:00Z" into "June 10, 1995".
  // It reads the date text directly (no time zone math) so the day never shifts.
  // Partial dates stay partial ("2022-01" becomes "January 2022"), and free text
  // such as "5 years ago" is shown unchanged.
  function formatDate(value) {
    // The month list lives inside the function so it always exists when the function runs.
    var monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    var text = String(
      value === undefined || value === null ? "" : value,
    ).trim();
    var match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?(?:[T ]\d.*)?$/.exec(text);
    if (!match) {
      return text;
    }
    var year = match[1];
    var month = match[2] ? Number(match[2]) : 0;
    var day = match[3] ? Number(match[3]) : 0;
    if (!month) {
      return year;
    }
    if (month < 1 || month > 12) {
      return text;
    }
    if (!day) {
      return monthNames[month - 1] + " " + year;
    }
    return monthNames[month - 1] + " " + day + ", " + year;
  }

  // Turns a FHIR date such as "2025-01-15" or "2025-02-10T10:00:00Z" into a short summary date like "Jan 15, 2025".
  // It reads the date text directly (no time zone math) so the calendar day never shifts.
  // Patients should see compact dates on one-line entries; birth dates still use the longer formatDate().
  function formatShortDate(value) {
    var monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    var text = String(
      value === undefined || value === null ? "" : value,
    ).trim();
    var match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?(?:[T ]\d.*)?$/.exec(text);
    if (!match) {
      return text;
    }
    var year = match[1];
    var month = match[2] ? Number(match[2]) : 0;
    var day = match[3] ? Number(match[3]) : 0;
    if (!month) {
      return year;
    }
    if (month < 1 || month > 12) {
      return text;
    }
    if (!day) {
      return monthNames[month - 1] + " " + year;
    }
    return monthNames[month - 1] + " " + day + ", " + year;
  }

  // Calculates age from the Patient.birthDate, including dates without a month or day.
    // Students should see age in years or "Not recorded" when the birth date is missing.
  // Calculates the patient's age in years from Patient.birthDate (YYYY, YYYY-MM or YYYY-MM-DD).
  // Patients see their age as "Age: 63", or "Age: Not recorded" when the birth date is missing or unreadable.
  function formatAge(birthDate) {
    if (!birthDate) {
      return "Age: Not recorded";
    }
    var parts = String(birthDate).split("-");
    var year = Number(parts[0]);
    var month = Number(parts[1] || 1) - 1;
    var day = Number(parts[2] || 1);
    if (!year || isNaN(month) || isNaN(day)) {
      return "Age: Not recorded";
    }
    var today = new Date();
    var age = today.getFullYear() - year;
    if (
      today.getMonth() < month ||
      (today.getMonth() === month && today.getDate() < day)
    ) {
      age -= 1;
    }
    if (age < 0) {
      return "Age: Not recorded";
    }
    return "Age: " + age;
  }

  // Adds a label/value pair only when the FHIR field has useful content.
  // This keeps incomplete records readable and prevents missing fields from creating empty rows.
  function add(list, label, value) {
    if (value === undefined || value === null || value === "") {
      return;
    }
    if (typeof value === "object") {
      value = codeable(value);
    }
    // DATE CHANGE 4 of 4: every field labeled "... date" is shown as "June 10, 1995".
    if (/date$/i.test(label)) {
      value = formatDate(value);
    }
    if (value !== "") {
      list.push({ label: label, value: String(value) });
    }
  }

  // Formats Patient.name, which is a list whose preferred entry may be missing or incomplete.
  // It reads name.text, name.given, and name.family and shows a clear fallback if the record has no name.
  function patientName(patient) {
    var names = Array.isArray(patient.name) ? patient.name : [];
    var name =
      names.filter(function (item) {
        return item && item.use === "official";
      })[0] || names[0];
    if (!name) {
      return "Name not recorded";
    }
    if (name.text) {
      return name.text;
    }
    var given = Array.isArray(name.given) ? name.given.join(" ") : "";
    return (given + " " + (name.family || "")).trim() || "Name not recorded";
  }

  // Reads the patient/resource data previously retrieved for this browser session without making another FHIR request.
  // Invalid or missing stored JSON returns null so the page can show a sign-in message instead of a blank screen.
  function readStoredData() {
    try {
      var value = sessionStorage.getItem(STORAGE_KEY);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      return null;
    }
  }

  // Saves the retrieved Patient and resource arrays for reuse when summary choices change.
  // It writes only read results to sessionStorage; the patient sees the same dataset until the browser session ends.
  function storeData(data) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      throw new Error(
        "Your browser could not save this session's health record.",
      );
    }
  }

  // Reads the patient's selected section keys from sessionStorage and filters out unknown values.
  // The returned list controls which summary headings and resource entries appear.
  function readSelections() {
    try {
      var selected = JSON.parse(sessionStorage.getItem(SELECTION_KEY) || "[]");
      return Array.isArray(selected)
        ? selected.filter(function (key) {
            return Boolean(sections[key]);
          })
        : [];
    } catch (error) {
      return [];
    }
  }

  // Shows or hides the loading status while the authenticated FHIR data is in flight.
  // It updates visible status text so the patient knows the record is being retrieved.
  function setLoading(message, visible) {
    var node = document.getElementById("loading");
    node.textContent = message;
    node.hidden = !visible;
  }

  // Displays sign-in links and a readable message when the SMART session or session data is unavailable.
  // It updates the page error text and shows the signed-out view instead of leaving an empty page.
  function showSignedOut(message) {
    setLoading("", false);
    document.getElementById("signed-out").hidden = false;
    var error = document.getElementById("page-error");
    error.textContent = message || "";
    error.hidden = !message;
    document.getElementById("signed-in-actions").hidden = true;

    document.querySelectorAll(".nav-action").forEach(function (link) {
      link.hidden = true;
    });
    // The Health check link appears in the nav only on the signed-out screen.
    document.querySelectorAll(".nav-signedout").forEach(function (link) {
      link.hidden = false;
    });
  }

  // Creates a paragraph for a short patient-facing status message.
  // It sets plain text content so information is read safely by assistive technology and cannot be interpreted as HTML.
  function textParagraph(message) {
    var paragraph = document.createElement("p");
    paragraph.textContent = message;
    return paragraph;
  }

  // Signs the patient out of the SMART app and removes this app's cached patient data and choices.
  // It clears sessionStorage before returning to the signed-out home page, so the next visit requests fresh authorization.
  var signOut = document.getElementById("sign-out");
  if (signOut) {
    signOut.addEventListener("click", function (event) {
      event.preventDefault();
      sessionStorage.clear();
      location.href = "./";
    });
  }
})();

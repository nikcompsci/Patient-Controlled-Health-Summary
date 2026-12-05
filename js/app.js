(function () {
  "use strict";

  var STORAGE_KEY = "patientHealthSummaryData";
  var SELECTION_KEY = "patientHealthSummarySelections";
  var SUBFILTER_KEY = "patientHealthSummarySubfilters";
  var TIMEFRAME_KEY = "patientHealthSummaryTimeframe";
  // Checked boxes store historical statuses the patient chose to hide.
  // Current medications (active, on-hold) and current conditions
  // (active, recurrence, relapse) are always shown, so they are not stored.
  var MEDICATION_FILTERS = ["stopped", "completed"];
  var CONDITION_FILTERS = ["inactive", "resolved", "remission"];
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
    observations: { title: "Labs and Health Measurements", resource: "Observation" },
    immunizations: { title: "Immunizations", resource: "Immunization" },
    procedures: { title: "Tests and Procedures", resource: "Procedure" },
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
    var savedFilters = readSubfilters();
    restoreNamedChecks("medication-status", savedFilters.medications);
    restoreNamedChecks("condition-status", savedFilters.conditions);
    syncSubfilterVisibility();
    document
      .querySelectorAll(
        'input[name="sections"][value="medications"], input[name="sections"][value="conditions"]',
      )
      .forEach(function (input) {
        input.addEventListener("change", function () {
          if (!input.checked) {
            clearNamedChecks(
              input.value === "medications"
                ? "medication-status"
                : "condition-status",
            );
          }
          syncSubfilterVisibility();
          updateChoiceError();
        });
      });
    document
      .querySelectorAll(
        'input[name="sections"]:not([value="medications"]):not([value="conditions"])',
      )
      .forEach(function (input) {
        input.addEventListener("change", updateChoiceError);
      });
    document
      .querySelectorAll(
        'input[name="medication-status"], input[name="condition-status"]',
      )
      .forEach(function (input) {
        input.addEventListener("change", function () {
          if (input.checked) {
            checkParentForSubfilter(input.name);
          }
          updateChoiceError();
        });
      });
    document
      .getElementById("choice-form")
      .addEventListener("submit", function (event) {
        event.preventDefault();
        if (!hasValidChoice()) {
          updateChoiceError();
          return;
        }
        openTimeframeDialog();
      });
    var timeframeForm = document.getElementById("timeframe-form");
    if (timeframeForm) {
      timeframeForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!saveTimeframeChoice()) {
          return;
        }
        saveChoiceSelections();
        location.href = "./index.html";
      });
      timeframeForm.addEventListener("change", function (event) {
        if (event.target && event.target.name === "timeframe") {
          syncSinceDateField();
        }
      });
      document
        .getElementById("since-date")
        .addEventListener("input", hideTimeframeError);
      document
        .getElementById("timeframe-cancel")
        .addEventListener("click", function () {
          document.getElementById("timeframe-dialog").close();
        });
    }
    var backToSummary = document.querySelector(".nav-back");
    if (backToSummary) {
      backToSummary.addEventListener("click", function (event) {
        // A summary exists only after Generate Summary writes patientHealthSummarySelections.
        // Missing or empty selections mean the patient has not created a summary yet this session.
        if (!hasGeneratedSummary()) {
          event.preventDefault();
          showChoiceError(
            "No summary available. Create a summary first.",
          );
        }
      });
    }
  }

  // True when the patient has chosen a section checkbox or a historical hide box.
  // A hide box such as Hide Inactive Conditions counts as a valid choice by itself.
  function hasValidChoice() {
    return selectedSectionKeys().length > 0;
  }

  // Collects parent section keys plus any parent implied by a checked hide box.
  // A checked Hide Stopped Medications box still means the Medications section is wanted.
  function selectedSectionKeys() {
    var selected = checkedNamedValues("sections");
    if (
      checkedNamedValues("medication-status").length &&
      selected.indexOf("medications") === -1
    ) {
      selected.push("medications");
    }
    if (
      checkedNamedValues("condition-status").length &&
      selected.indexOf("conditions") === -1
    ) {
      selected.push("conditions");
    }
    return selected;
  }

  // Opens the timeframe dialog on this page. The summary is not created until the patient confirms.
  // The allergy note follows Allergies and Reactions. Condition and medication notes follow their hide boxes.
  function openTimeframeDialog() {
    document.getElementById("allergy-timeframe-note").hidden =
      selectedSectionKeys().indexOf("allergies") === -1;
    document.getElementById("condition-timeframe-note").hidden =
      checkedNamedValues("condition-status").length === 0;
    document.getElementById("medication-timeframe-note").hidden =
      checkedNamedValues("medication-status").length === 0;
    // The calendar cannot offer a day after today. Today itself remains selectable.
    document.getElementById("since-date").max = todayIsoDate();
    restoreTimeframeForm(readTimeframe());
    hideTimeframeError();
    document.getElementById("timeframe-dialog").showModal();
  }

  // Restores the timeframe that produced the current summary. All time is the starting choice.
  function restoreTimeframeForm(choice) {
    var preset = choice.preset || "all";
    var radio = document.querySelector(
      'input[name="timeframe"][value="' + preset + '"]',
    );
    if (radio) {
      radio.checked = true;
    }
    document.getElementById("since-date").value =
      preset === "since" ? choice.start : "";
    syncSinceDateField();
  }

  // The single date field is relevant only for Since selected date.
  function syncSinceDateField() {
    var showSince = selectedTimeframePreset() === "since";
    document.getElementById("since-date-field").hidden = !showSince;
    if (!showSince) {
      hideTimeframeError();
    }
  }

  function selectedTimeframePreset() {
    var checked = document.querySelector('input[name="timeframe"]:checked');
    return checked ? checked.value : "";
  }

  // Saves Last 1 year, Last 5 years, All time, or one since-date.
  // Since selected date must have a date before the summary is created.
  function saveTimeframeChoice() {
    var preset = selectedTimeframePreset();
    if (
      preset !== "1y" &&
      preset !== "5y" &&
      preset !== "all" &&
      preset !== "since"
    ) {
      showTimeframeError("Choose a timeframe to continue.");
      return false;
    }
    var start = "";
    if (preset === "since") {
      start = document.getElementById("since-date").value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) {
        showTimeframeError("Choose a date to continue.");
        return false;
      }
      if (start > todayIsoDate()) {
        showTimeframeError("Choose today or an earlier date.");
        return false;
      }
    }
    sessionStorage.setItem(
      TIMEFRAME_KEY,
      JSON.stringify({ preset: preset, start: start }),
    );
    return true;
  }

  function showTimeframeError(message) {
    var error = document.getElementById("timeframe-error");
    error.textContent = message;
    error.hidden = false;
  }

  function hideTimeframeError() {
    var error = document.getElementById("timeframe-error");
    error.textContent = "";
    error.hidden = true;
  }

  // Writes the section choices and the historical statuses the patient chose to hide.
  // The timeframe is stored separately and does not replace those lists.
  function saveChoiceSelections() {
    var selected = selectedSectionKeys();
    sessionStorage.setItem(SELECTION_KEY, JSON.stringify(selected));
    sessionStorage.setItem(
      SUBFILTER_KEY,
      JSON.stringify({
        medications:
          selected.indexOf("medications") !== -1
            ? checkedNamedValues("medication-status")
            : [],
        conditions:
          selected.indexOf("conditions") !== -1
            ? checkedNamedValues("condition-status")
            : [],
      }),
    );
  }

  // Shows or hides the Generate Summary validation message without reloading.
  // Patients should see "Select at least one section to create your summary." when no category is selected.
  function updateChoiceError() {
    if (hasValidChoice()) {
      hideChoiceError();
      return;
    }
    showChoiceError("Select at least one section to create your summary.");
  }

  // True when Generate Summary has already saved section keys in sessionStorage.
  // It reads patientHealthSummarySelections, not the checkboxes on the current form.
  // A separate message is used because "no sections checked" is not the same as "no summary created yet."
  function hasGeneratedSummary() {
    return readSelections().length > 0;
  }

  // Places a patient-facing message in the existing choice error box without leaving the page.
  function showChoiceError(message) {
    var error = document.getElementById("choice-error");
    if (!error) {
      return;
    }
    error.textContent = message;
    error.hidden = false;
  }

  // Hides the choice error box after a valid selection is made.
  function hideChoiceError() {
    var error = document.getElementById("choice-error");
    if (error) {
      error.hidden = true;
    }
  }

  // Checks the Medications or Medical Conditions parent when a hide box is turned on.
  // This only keeps the parent checkbox in sync for the patient.
  function checkParentForSubfilter(filterName) {
    var parentValue =
      filterName === "medication-status" ? "medications" : "conditions";
    var parent = document.querySelector(
      'input[name="sections"][value="' + parentValue + '"]',
    );
    if (parent && !parent.checked) {
      parent.checked = true;
      syncSubfilterVisibility();
    }
  }

  // Shows medication or condition child options only while that parent section is checked.
  // It reads the Medications and Medical Conditions checkboxes; patients see the nested filters only after selecting the parent.
  function syncSubfilterVisibility() {
    var medicationParent = document.querySelector(
      'input[name="sections"][value="medications"]',
    );
    var conditionParent = document.querySelector(
      'input[name="sections"][value="conditions"]',
    );
    var medicationList = document.getElementById("medication-subfilters");
    var conditionList = document.getElementById("condition-subfilters");
    if (medicationList) {
      medicationList.hidden = !(medicationParent && medicationParent.checked);
    }
    if (conditionList) {
      conditionList.hidden = !(conditionParent && conditionParent.checked);
    }
  }

  // Restores previously chosen hide boxes from the saved lists.
  // It reads stored stopped, completed, inactive, resolved, and remission values.
  function restoreNamedChecks(name, values) {
    var allowed = Array.isArray(values) ? values : [];
    document.querySelectorAll('input[name="' + name + '"]').forEach(
      function (input) {
        input.checked = allowed.indexOf(input.value) !== -1;
      },
    );
  }

  // Clears hide boxes when the parent section is turned off.
  // Patients should not keep a hide box checked after unchecking Medications or Medical Conditions.
  function clearNamedChecks(name) {
    document.querySelectorAll('input[name="' + name + '"]').forEach(
      function (input) {
        input.checked = false;
      },
    );
  }

  // Collects the checked child filter values from the choice form.
  // It reads medication-status or condition-status checkboxes for saving with the section choices.
  function checkedNamedValues(name) {
    return Array.prototype.slice
      .call(document.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (input) {
        return input.value;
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
    // A missing birth date is labeled so the identity card does not leave a blank.
    var birthText = patient.birthDate ? formatDate(patient.birthDate) : "";
    document.getElementById("patient-birth-date").textContent = birthText
      ? birthText
      : "Date of birth: Not recorded";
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
    var timeframeNotice = document.getElementById("timeframe-notice");
    if (timeframeNotice) {
      fillTimeframeNotice(timeframeNotice, readTimeframe());
      timeframeNotice.hidden = false;
    }
    showHiddenSummaryNotices();
    summary.hidden = false;
  }

  // Summary date label only. The exemption sentences live in the timeframe dialog.
  function fillTimeframeNotice(element, choice) {
    var icon = document.createElement("span");
    icon.className = "identity-timeframe-icon";
    icon.textContent = "\uD83D\uDCC5\uFE0F";
    element.replaceChildren(
      icon,
      document.createTextNode(
        " Showing information from: " + timeframeSummaryLabel(choice),
      ),
    );
  }

  // Summary-only feedback. These notes are not written into the IPS or the health link.
  function showHiddenSummaryNotices() {
    var hidden = readSubfilters();
    var selected = readSelections();
    var labels = [];
    if (selected.indexOf("conditions") !== -1) {
      labels = labels.concat(hiddenLabels("conditions", hidden.conditions));
    }
    if (selected.indexOf("medications") !== -1) {
      labels = labels.concat(hiddenLabels("medications", hidden.medications));
    }
    fillHiddenNotice(document.getElementById("summary-hidden-notice"), labels);
  }

  function hiddenLabels(key, stored) {
    var order =
      key === "medications"
        ? ["stopped", "completed"]
        : ["inactive", "resolved", "remission"];
    var labels = {
      inactive: "Hide Inactive Conditions",
      resolved: "Hide Resolved Conditions",
      remission: "Hide Conditions in Remission",
      stopped: "Hide Stopped Medications",
      completed: "Hide Completed Medications",
    };
    return order
      .filter(function (code) {
        return stored.indexOf(code) !== -1;
      })
      .map(function (code) {
        return labels[code];
      });
  }

  function fillHiddenNotice(element, labels) {
    if (!element) {
      return;
    }
    if (!labels.length) {
      element.hidden = true;
      element.replaceChildren();
      return;
    }
    var heading = document.createElement("h3");
    heading.textContent = "Hidden from this summary:";
    var list = document.createElement("div");
    list.className = "subfilter-list";
    labels.forEach(function (text) {
      var row = document.createElement("div");
      row.className = "check-option check-option-child summary-hidden-option";
      var mark = document.createElement("img");
      mark.className = "summary-hidden-mark";
      mark.src = "img/checked-box.png";
      mark.alt = "";
      var name = document.createElement("span");
      name.textContent = text;
      row.appendChild(mark);
      row.appendChild(name);
      list.appendChild(row);
    });
    element.replaceChildren(heading, list);
    element.hidden = false;
  }

  // Builds one selected section from resource entries, displaying available values or a clear empty state.
  // Resource-specific fields are read defensively, so missing values do not prevent the rest of the section from appearing.
  function renderSection(key, resources) {
    var section = document.createElement("section");
    section.className = "summary-card";
    var heading = document.createElement("h3");
    heading.textContent = sections[key].title;
    section.appendChild(heading);
    var source = Array.isArray(resources) ? resources : [];
    var filtered = applyTimeframe(key, filterResources(key, source));
    var list = document.createElement("div");
    list.className = "entry-list";
    if (key === "medications" || key === "conditions") {
      appendCurrentAndHistory(list, key, filtered);
    } else {
      sortResources(key, filtered).forEach(function (resource) {
        var entry = renderEntry(key, resource || {});
        if (entry) {
          list.appendChild(entry);
        }
      });
    }
    if (!list.childElementCount) {
      section.appendChild(textParagraph("No entries found."));
    } else {
      section.appendChild(list);
    }
    return section;
  }

  // Lists current rows first, then historical rows that are still in the filtered list.
  // The current group keeps an empty line when the record has none.
  // A historical group with no remaining rows, including a hidden category, stays off the page.
  function appendCurrentAndHistory(list, key, resources) {
    var used = [];
    var order =
      key === "medications"
        ? ["current", "stopped", "completed"]
        : ["active", "inactive", "resolved", "remission"];
    order.forEach(function (group) {
      var groupResources = sortResources(
        key,
        resources.filter(function (resource) {
          return resourceFilterGroup(key, resource || {}) === group;
        }),
      );
      if (groupResources.length) {
        groupResources.forEach(function (resource) {
          var entry = renderEntry(key, resource || {});
          if (entry) {
            list.appendChild(entry);
            used.push(resource);
          }
        });
      } else if (isCurrentStatusGroup(key, group)) {
        list.appendChild(emptyFilterEntry(emptyFilterMessage(key, group)));
      }
    });
    // Unrecognized FHIR statuses still appear after the known groups.
    sortResources(
      key,
      resources.filter(function (resource) {
        return used.indexOf(resource) === -1;
      }),
    ).forEach(function (resource) {
      var entry = renderEntry(key, resource || {});
      if (entry) {
        list.appendChild(entry);
      }
    });
  }

  // Reads the filter group already mapped from MedicationRequest.status or Condition.clinicalStatus.
  function resourceFilterGroup(key, resource) {
    if (key === "medications") {
      return medicationFilterGroup(resource.status);
    }
    if (key === "conditions") {
      return conditionFilterGroup(resource);
    }
    return "";
  }

  // Builds the empty-filter sentence shown when a selected status has no matching resources.
  // Patients should see "No medications found | Current" instead of a blank section.
  function emptyFilterMessage(key, group) {
    var label = filterGroupDisplayLabel(key, group);
    if (key === "medications") {
      return "No medications found | " + label;
    }
    return "No medical conditions found | " + label;
  }

  // Turns a stored filter value into the patient-facing word used after the pipe.
  // FHIR filter value "active" still means an active condition, but the label shown is "Current".
  function filterGroupDisplayLabel(key, group) {
    if (key === "medications") {
      if (group === "current") {
        return "Current";
      }
      if (group === "stopped") {
        return "Stopped";
      }
      if (group === "completed") {
        return "Completed";
      }
    }
    if (key === "conditions") {
      if (group === "active") {
        return "Current";
      }
      if (group === "inactive") {
        return "Inactive";
      }
      if (group === "resolved") {
        return "Resolved";
      }
      if (group === "remission") {
        return "Remission";
      }
    }
    return formatCodeWord(group);
  }

  // Creates a compact one-line empty-state entry that matches other summary rows.
  function emptyFilterEntry(message) {
    var article = document.createElement("article");
    article.className = "entry";
    var line = document.createElement("p");
    line.className = "entry-line";
    line.textContent = message;
    article.appendChild(line);
    return article;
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
        // Current, then Stopped, then Completed, then newest date first within each group.
        var statusOrder =
          medicationStatusRank(a.status) - medicationStatusRank(b.status);
        if (statusOrder !== 0) {
          return statusOrder;
        }
        return compareDatesDesc(medicationSortDate(a), medicationSortDate(b));
      }
      if (key === "conditions") {
        // Reads Condition.clinicalStatus, then onsetDateTime / onsetPeriod.start / recordedDate.
        // Current, then Inactive, then Resolved, then Remission, then newest available date first.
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

  // Maps MedicationRequest.status into Current, Stopped, Completed, then other.
  // It reads the status code so current medications stay together at the top.
  function medicationStatusRank(status) {
    var code = String(status || "").toLowerCase();
    if (code === "active" || code === "on-hold") {
      return 0;
    }
    if (code === "stopped" || code === "cancelled") {
      return 1;
    }
    if (code === "completed") {
      return 2;
    }
    return 3;
  }

  // Maps Condition.clinicalStatus into Current, Inactive, Resolved, Remission, then other.
  // It reads clinicalStatus.coding[].code (or text) so current problems stay together at the top.
  function conditionStatusRank(resource) {
    var code = conceptCode(resource && resource.clinicalStatus);
    if (code === "active" || code === "recurrence" || code === "relapse") {
      return 0;
    }
    if (code === "inactive") {
      return 1;
    }
    if (code === "resolved") {
      return 2;
    }
    if (code === "remission") {
      return 3;
    }
    return 4;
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
  // Patients should see lines such as "Lisinopril 10 MG Oral Tablet | Jan 15, 2025 | Current".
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
  // A missing date is labeled "Date not found" so the date spot is never blank.
  // Other empty facts are still skipped so missing FHIR fields do not leave blank " | " segments.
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
      // Used so the line reads "Lisinopril 10 MG Oral Tablet | Jan 15, 2025 | Current".
      parts.push(summaryDateText(medicationSortDate(resource)));
      parts.push(medicationDisplayStatus(resource.status));
    } else if (key === "conditions") {
      // Reads the same onset date used for sorting, then Condition.clinicalStatus.
      // Used so the line reads "Asthma | Feb 1, 1998 | Current".
      parts.push(summaryDateText(conditionSortDate(resource)));
      parts.push(conditionDisplayStatus(resource.clinicalStatus));
    } else if (key === "observations") {
      // Reads Observation.value[x] (or component values) and the same effective date used for sorting.
      // Used so the line reads "Hemoglobin A1c | 5.8 % | Feb 10, 2025".
      parts.push(observationValue(resource));
      parts.push(summaryDateText(observationSortDate(resource)));
    } else if (key === "immunizations") {
      // Reads the same occurrence date used for sorting. Status is not shown.
      // Used so the line reads "Influenza, seasonal, injectable | Oct 15, 2024".
      parts.push(summaryDateText(immunizationSortDate(resource)));
    } else if (key === "procedures") {
      // Reads the same performed date used for sorting. Status is not shown.
      // Used so the line reads "Appendectomy | Jul 22, 2012".
      parts.push(summaryDateText(procedureSortDate(resource)));
    }
    return parts.filter(Boolean).join(" | ");
  }

  // Reads MedicationRequest.status and returns a patient-friendly label.
  // FHIR keeps values such as "active"; only the summary text changes.
  function medicationDisplayStatus(status) {
    var code = String(status || "").toLowerCase();
    if (code === "active" || code === "on-hold") {
      // FHIR uses "active" for a medication the patient is taking.
      // Display "Current" because it is more understandable to patients.
      return "Current";
    }
    if (code === "stopped" || code === "cancelled") {
      // FHIR uses "stopped" when the order is no longer being taken.
      // Display "Stopped" so the FHIR code and the patient label match in meaning.
      return "Stopped";
    }
    if (code === "completed") {
      // FHIR uses "completed" for a finished course.
      // Display "Completed" as a plain-language status.
      return "Completed";
    }
    return formatCodeWord(status);
  }

  // Reads Condition.clinicalStatus and returns a patient-friendly label.
  // FHIR coding stays "active"; the summary shows "Current" instead of "Active".
  function conditionDisplayStatus(clinicalStatus) {
    var code = conceptCode(clinicalStatus);
    if (code === "active" || code === "recurrence" || code === "relapse") {
      // FHIR uses "active" for an actively managed condition.
      // Display "Current" because it is more understandable to patients.
      return "Current";
    }
    if (code === "inactive") {
      // FHIR uses "inactive" when the problem is not currently treated as active.
      // Display "Inactive" using the same word patients selected on the choice page.
      return "Inactive";
    }
    if (code === "resolved") {
      // FHIR uses "resolved" when the condition has resolved.
      // Display "Resolved" as a plain-language status.
      return "Resolved";
    }
    if (code === "remission") {
      // FHIR uses "remission" when the condition is in remission.
      // Display "Remission" as a plain-language status.
      return "Remission";
    }
    return codeable(clinicalStatus);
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

  // Summary rows always show a date. A missing or blank date is labeled instead of left empty.
  function summaryDateText(value) {
    var formatted = formatShortDate(value);
    return formatted ? formatted : "Date not found";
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

  // Reads the historical statuses the patient chose to hide.
  // A saved "current" or "active" value is ignored. Those rows are always shown.
  function readSubfilters() {
    try {
      var stored = JSON.parse(sessionStorage.getItem(SUBFILTER_KEY) || "{}");
      if (!stored || typeof stored !== "object") {
        return { medications: [], conditions: [] };
      }
      return {
        medications: allowedFilterValues(
          stored.medications,
          MEDICATION_FILTERS,
        ),
        conditions: allowedFilterValues(stored.conditions, CONDITION_FILTERS),
      };
    } catch (error) {
      return { medications: [], conditions: [] };
    }
  }

  // Keeps only recognized sub-filter values so unexpected stored text cannot break the summary.
  function allowedFilterValues(values, allowed) {
    if (!Array.isArray(values)) {
      return [];
    }
    return values.filter(function (value) {
      return allowed.indexOf(value) !== -1;
    });
  }

  // Keeps every status unless the patient hid that historical category.
  // Current conditions and current medications are always kept.
  // An unrecognized status stays. Other sections are unchanged.
  function filterResources(key, resources) {
    if (key !== "medications" && key !== "conditions") {
      return resources;
    }
    var hidden =
      key === "medications"
        ? readSubfilters().medications
        : readSubfilters().conditions;
    return resources.filter(function (resource) {
      var group = resourceFilterGroup(key, resource || {});
      if (!group || isCurrentStatusGroup(key, group)) {
        return true;
      }
      return hidden.indexOf(group) === -1;
    });
  }

  // Current medication and condition groups are active or on-hold, and active, recurrence, or relapse.
  function isCurrentStatusGroup(key, group) {
    if (key === "medications") {
      return group === "current";
    }
    if (key === "conditions") {
      return group === "active";
    }
    return false;
  }

  // Removes dated resources that fall outside the timeframe saved on the choice page.
  // Allergies are never removed. Current conditions and current medications are never removed.
  // A resource with no usable date stays, because a missing date is not evidence that it falls outside the range.
  function applyTimeframe(key, resources) {
    if (key === "allergies") {
      return resources;
    }
    var choice = readTimeframe();
    if (choice.preset === "all") {
      return resources;
    }
    var range = timeframeWindow(choice);
    if (!range) {
      return resources;
    }
    return resources.filter(function (resource) {
      var item = resource || {};
      if (isCurrentStatusGroup(key, resourceFilterGroup(key, item))) {
        return true;
      }
      return resourceInTimeframe(key, item, range);
    });
  }

  // Reads the timeframe saved for this summary. An unrecognized value means All time.
  function readTimeframe() {
    try {
      var stored = JSON.parse(sessionStorage.getItem(TIMEFRAME_KEY) || "{}");
      if (!stored || typeof stored !== "object") {
        return { preset: "all", start: "" };
      }
      if (
        stored.preset === "1y" ||
        stored.preset === "5y" ||
        stored.preset === "all"
      ) {
        return { preset: stored.preset, start: "" };
      }
      if (
        stored.preset === "since" &&
        typeof stored.start === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(stored.start) &&
        stored.start <= todayIsoDate()
      ) {
        return { preset: "since", start: stored.start };
      }
      return { preset: "all", start: "" };
    } catch (error) {
      return { preset: "all", start: "" };
    }
  }

  // Patient-facing timeframe label shown above the generated summary.
  function timeframeSummaryLabel(choice) {
    if (choice.preset === "1y") {
      return "Last 1 Year";
    }
    if (choice.preset === "5y") {
      return "Last 5 Years";
    }
    if (choice.preset === "since") {
      return formatDate(choice.start);
    }
    return "All Time";
  }

  // Last 1 year and Last 5 years include today. Since selected date has no end date.
  function timeframeWindow(choice) {
    var today = localDateParts(new Date());
    if (choice.preset === "1y" || choice.preset === "5y") {
      var years = choice.preset === "5y" ? 5 : 1;
      var start = new Date(today.y - years, today.m - 1, today.d);
      return { start: localDateParts(start), end: today };
    }
    if (choice.preset === "since") {
      var since = parseFhirDate(choice.start);
      if (!since || since.precision !== "day") {
        return null;
      }
      return {
        start: { y: since.y, m: since.m, d: since.d },
        end: null,
      };
    }
    return null;
  }

  function localDateParts(date) {
    return {
      y: date.getFullYear(),
      m: date.getMonth() + 1,
      d: date.getDate(),
    };
  }

  // Local calendar day as YYYY-MM-DD. Used so the date picker and the summary share one "today."
  function todayIsoDate() {
    var today = localDateParts(new Date());
    var month = today.m < 10 ? "0" + today.m : String(today.m);
    var day = today.d < 10 ? "0" + today.d : String(today.d);
    return today.y + "-" + month + "-" + day;
  }

  // Uses the same date the summary already sorts and displays for that resource.
  // Free text that is not a calendar date is kept.
  function resourceInTimeframe(key, resource, range) {
    var parts = parseFhirDate(resourceTimeframeDate(key, resource));
    if (!parts) {
      return true;
    }
    var interval = expandDateParts(parts);
    if (compareYmd(interval.end, range.start) < 0) {
      return false;
    }
    if (range.end && compareYmd(interval.start, range.end) > 0) {
      return false;
    }
    return true;
  }

  function resourceTimeframeDate(key, resource) {
    if (key === "medications") {
      return medicationSortDate(resource);
    }
    if (key === "conditions") {
      return conditionSortDate(resource);
    }
    if (key === "observations") {
      return observationSortDate(resource);
    }
    if (key === "immunizations") {
      return immunizationSortDate(resource);
    }
    if (key === "procedures") {
      return procedureSortDate(resource);
    }
    return "";
  }

  // Keeps a leading YYYY, YYYY-MM, or YYYY-MM-DD. Any other text is not a usable date.
  function parseFhirDate(value) {
    var text = String(value === undefined || value === null ? "" : value).trim();
    var match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/.exec(text);
    if (!match) {
      return null;
    }
    var year = Number(match[1]);
    var month = match[2] ? Number(match[2]) : 0;
    var day = match[3] ? Number(match[3]) : 0;
    if (month && (month < 1 || month > 12)) {
      return null;
    }
    if (day && !month) {
      return null;
    }
    if (day) {
      var probe = new Date(year, month - 1, day);
      if (
        probe.getFullYear() !== year ||
        probe.getMonth() !== month - 1 ||
        probe.getDate() !== day
      ) {
        return null;
      }
    }
    return {
      y: year,
      m: month || null,
      d: day || null,
      precision: day ? "day" : month ? "month" : "year",
    };
  }

  function expandDateParts(parts) {
    if (parts.precision === "day") {
      return {
        start: { y: parts.y, m: parts.m, d: parts.d },
        end: { y: parts.y, m: parts.m, d: parts.d },
      };
    }
    if (parts.precision === "month") {
      var lastDay = new Date(parts.y, parts.m, 0).getDate();
      return {
        start: { y: parts.y, m: parts.m, d: 1 },
        end: { y: parts.y, m: parts.m, d: lastDay },
      };
    }
    return {
      start: { y: parts.y, m: 1, d: 1 },
      end: { y: parts.y, m: 12, d: 31 },
    };
  }

  function compareYmd(left, right) {
    if (left.y !== right.y) {
      return left.y - right.y;
    }
    if (left.m !== right.m) {
      return left.m - right.m;
    }
    return left.d - right.d;
  }

  // Maps MedicationRequest.status into current, completed, or stopped.
  // active and on-hold are Current; completed is Completed; stopped and cancelled are Stopped.
  // Unknown codes such as draft return "" so filterResources can still show the row.
  function medicationFilterGroup(status) {
    var code = String(status || "").toLowerCase();
    if (code === "active" || code === "on-hold") {
      return "current";
    }
    if (code === "completed") {
      return "completed";
    }
    if (code === "stopped" || code === "cancelled") {
      return "stopped";
    }
    return "";
  }

  // Maps Condition.clinicalStatus into active, inactive, resolved, or remission.
  // It reads clinicalStatus.coding[].code (or text). recurrence and relapse are treated as Current.
  // Unknown codes return "" so filterResources can still show the row.
  function conditionFilterGroup(resource) {
    var code = conceptCode(resource && resource.clinicalStatus);
    if (code === "active" || code === "recurrence" || code === "relapse") {
      return "active";
    }
    if (code === "inactive") {
      return "inactive";
    }
    if (code === "resolved") {
      return "resolved";
    }
    if (code === "remission") {
      return "remission";
    }
    return "";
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

  // Week 10 SMART Health Link.
  // The summary is already on screen. These functions do not read the FHIR server again.
  // They take the same selected, filtered resources and run Will Laolagi's sequence:
  // Assemble IPS → Encrypt → Upload → SMART Health Link → QR code.
  //
  // LOINC codes identify each IPS section. Only a selected summary section is added.
  // Procedures are included because this app lets the patient select Tests and Procedures.
  // Will's app does not retrieve Procedure, so that one section is the addition.
  var ipsSections = {
    allergies: { title: "Allergies and intolerances", code: "48765-2" },
    medications: { title: "Medications", code: "10160-0" },
    conditions: { title: "Problems", code: "11450-4" },
    observations: { title: "Results", code: "30954-2" },
    immunizations: { title: "Immunizations", code: "11369-6" },
    procedures: { title: "History of Procedures", code: "47519-4" },
  };

  // Builds the International Patient Summary document from the cached session.
  // Reads patientHealthSummaryData plus the section keys and status filters
  // already saved for this summary. filterResources() is the same function
  // that builds the on-screen summary, so the document cannot contain a
  // section the patient did not select or a medication/condition status they filtered out.
  // The bundle always has the Patient and a Composition. Clinical resources are added
  // only for the selected keys, in the same order as the summary.
  function ipsBundle(data) {
    var patient = (data && data.patient) || {};
    var selected = readSelections();
    var patientEntry = entry(patient);
    var sectionEntries = [];
    var compositionSections = [];

    selected.forEach(function (key) {
      var definition = ipsSections[key];
      if (!definition || !sections[key]) {
        return;
      }
      var source = data.resources && data.resources[key];
      var list = Array.isArray(source) ? source : [];
      // Same filtered list as the summary. Current conditions and current medications stay.
      // A hidden historical status is already removed. Allergies stay complete.
      var filtered = applyTimeframe(key, filterResources(key, list));
      var entries = filtered.map(entry);
      sectionEntries = sectionEntries.concat(entries);
      compositionSections.push(
        section(definition.title, definition.code, entries),
      );
    });

    // Composition is the table of contents. Its section list is the patient's selection.
    // A selected section with no resources keeps a generated narrative and emptyReason,
    // matching "No entries found."
    var composition = {
      resourceType: "Composition",
      status: "final",
      type: loinc("60591-5", "Patient summary Document"),
      subject: { reference: patientEntry.fullUrl },
      date: new Date().toISOString(),
      title: "International Patient Summary",
      author: [{ display: "Patient-Controlled Health Summary" }],
      section: compositionSections,
    };

    return {
      resourceType: "Bundle",
      type: "document",
      timestamp: new Date().toISOString(),
      entry: [entry(composition), patientEntry].concat(sectionEntries),
    };
  }

  // Wraps one FHIR resource as a Bundle entry, using a copy so the cached summary is unchanged.
  // fullUrl is urn:uuid: plus the resource id. The Composition points at these urls.
  // A resource without an id gets a new one on the copy only.
  function entry(resource) {
    var copy = JSON.parse(JSON.stringify(resource || {}));
    if (!copy.id) {
      copy.id = crypto.randomUUID();
    }
    return { fullUrl: "urn:uuid:" + copy.id, resource: copy };
  }

  // One Composition.section. The LOINC code tells a viewer which IPS section this is.
  // When the patient selected the section but no resources matched, the section carries
  // the same "No entries found." narrative the summary shows, plus emptyReason.
  // Nothing clinical is added to the SMART Health Link for that section.
  // A section that has entries keeps only those entry references.
  function section(title, code, entries) {
    var block = { title: title, code: loinc(code, title) };
    if (entries.length) {
      block.entry = entries.map(function (item) {
        return { reference: item.fullUrl };
      });
    } else {
      var message = "No entries found.";
      block.text = {
        status: "generated",
        div: '<div xmlns="http://www.w3.org/1999/xhtml">' + message + "</div>",
      };
      block.emptyReason = {
        coding: [
          {
            system: "http://terminology.hl7.org/CodeSystem/list-empty-reason",
            code: "unavailable",
            display: "Unavailable",
          },
        ],
        text: message,
      };
    }
    return block;
  }

  // Builds a LOINC CodeableConcept. IPS section codes and the document type use this.
  function loinc(code, display) {
    return {
      coding: [{ system: "http://loinc.org", code: code, display: display }],
    };
  }

  // Runs Will's Week 10 share sequence on the filtered IPS bundle.
  // Encrypts with jose (dir + A256GCM) and a random 32-byte key.
  // Uploads the JWE to api.vaxx.link, then builds a shlink payload with url, key, and label.
  // There is no U flag, so the viewer uses the manifest. The QR code is the viewer address.
  // The link contains only the IPS built above, which is the summary the patient is looking at.
  async function createHealthLink(data) {
    var status = document.getElementById("health-link-status");
    var button = document.getElementById("create-health-link");
    status.hidden = false;
    status.classList.remove("error");
    button.disabled = true;

    try {
      if (!readSelections().length) {
        throw new Error(
          "Choose at least one section before creating a health link.",
        );
      }
      status.textContent = "Encrypting the summary…";
      // Same library and header Will uses. The key encrypts the file; the server never receives it.
      var jose = await import("https://cdn.jsdelivr.net/npm/jose@4.15.5/+esm");
      var bundle = ipsBundle(data);
      var keyBytes = crypto.getRandomValues(new Uint8Array(32));
      var key = base64url(keyBytes);
      var token = await new jose.CompactEncrypt(
        new TextEncoder().encode(JSON.stringify(bundle)),
      )
        .setProtectedHeader({
          alg: "dir",
          enc: "A256GCM",
          cty: "application/fhir+json",
        })
        .encrypt(keyBytes);

      status.textContent = "Hosting the encrypted file…";
      var created = await fetch("https://api.vaxx.link/api/shl", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      if (!created.ok) {
        throw new Error(
          "Could not create a health link (" + created.status + ").",
        );
      }
      var shl = await created.json();
      var uploaded = await fetch(
        "https://api.vaxx.link/api/shl/" +
          encodeURIComponent(shl.id) +
          "/file",
        {
          method: "POST",
          headers: {
            "content-type": "application/fhir+json",
            authorization: "Bearer " + shl.managementToken,
          },
          body: token,
        },
      );
      if (!uploaded.ok) {
        throw new Error(
          "Could not host the encrypted summary (" + uploaded.status + ").",
        );
      }

      // No flag property: the Week 10 diagram says "No U flag → use manifest."
      var payload = {
        url: "https://api.vaxx.link/api/shl/" + shl.id,
        key: key,
        label: "International Patient Summary",
      };
      var shlink = "shlink:/" + base64url(JSON.stringify(payload));
      var viewer = "https://viewer.tcpdev.org/shlink.html#" + shlink;
      var box = document.getElementById("health-link-url");
      box.hidden = false;
      box.value = viewer;
      drawQr(viewer);
      status.textContent =
        "Scan this code, or copy the link. It shares only the sections in this summary.";
    } catch (error) {
      status.classList.add("error");
      status.textContent = (error && error.message) || String(error);
    } finally {
      button.disabled = false;
    }
  }

  // Draws the QR code for the viewer address. Scanning it opens the SMART Health Link.
  // The image is the viewer URL, which includes the shlink payload. Will's QR options are kept.
  function drawQr(text) {
    if (typeof QRCode === "undefined") {
      throw new Error("The QR code library did not load.");
    }
    var holder = document.getElementById("health-link-qr");
    holder.hidden = false;
    holder.textContent = "";
    new QRCode(holder, {
      text: text,
      width: 240,
      height: 240,
      correctLevel: QRCode.CorrectLevel.L,
    });
  }

  // Encodes bytes or a string as base64url, with no padding.
  // The encryption key and the shlink payload both use this encoding.
  function base64url(value) {
    var bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
    var binary = "";
    bytes.forEach(function (byte) {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary).replace(/=+$/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  }

  // Starts a health link from the record already stored for this browser session.
  // Does not request FHIR resources and does not change the saved selections.
  function startHealthLink() {
    var data = readStoredData();
    var status = document.getElementById("health-link-status");
    if (!data) {
      status.hidden = false;
      status.classList.add("error");
      status.textContent =
        "Your record is not available in this session. Sign in to retrieve it.";
      return;
    }
    createHealthLink(data);
  }

  var createLink = document.getElementById("create-health-link");
  if (createLink) {
    createLink.addEventListener("click", startHealthLink);
  }

  // Copy Link and Open Link for a SMART Health Link that is already on screen.
  // These buttons do not create, encrypt, upload, or filter a summary.
  // createHealthLink() is unchanged: it still writes the viewer address into
  // #health-link-url and then redraws the QR code.
  //
  // The address is not stored on the button or in another variable.
  // Each click reads the textbox again. When the patient generates a new
  // link, createHealthLink() replaces the textbox value, so Copy and Open
  // use that new address. The previous address is not kept anywhere in this code.

  // Start of the viewer address createHealthLink() writes into the textbox.
  // Copy and Open ignore a textbox value that is not that kind of address.
  var HEALTH_LINK_VIEWER = "https://viewer.tcpdev.org/shlink.html#shlink:/";

  // The viewer address currently shown in the textbox.
  // Empty when the textbox is hidden or does not hold a SMART Health Link.
  // Call this at the moment of the click. Do not save the result for later,
  // or a newer link would still copy or open the older one.
  function currentHealthLink() {
    var box = document.getElementById("health-link-url");
    if (!box || box.hidden) {
      return "";
    }
    var value = box.value.trim();
    if (value.indexOf(HEALTH_LINK_VIEWER) !== 0) {
      return "";
    }
    return value;
  }

  // Shows Copy and Open only while the textbox holds a viewer address.
  // The hidden row is removed from the tab order. Disabling the buttons
  // is a second guard so they cannot act on an empty or unrelated value.
  function syncHealthLinkActions() {
    var actions = document.getElementById("health-link-actions");
    var copyButton = document.getElementById("copy-health-link");
    var openButton = document.getElementById("open-health-link");
    if (!actions || !copyButton || !openButton) {
      return;
    }
    var available = currentHealthLink() !== "";
    actions.hidden = !available;
    copyButton.disabled = !available;
    openButton.disabled = !available;
  }

  // Removes the previous "Link copied" note.
  // That note described the old address. A new QR code means a new address
  // is already in the textbox, so the old confirmation must not stay on screen.
  function clearHealthLinkCopyStatus() {
    var note = document.getElementById("health-link-copy-status");
    if (!note) {
      return;
    }
    note.hidden = true;
    note.textContent = "";
    note.classList.remove("error");
  }

  // Shows a short result for Copy Link. This is separate from #health-link-status,
  // which createHealthLink() uses for encryption and hosting progress.
  function showHealthLinkCopyStatus(message, isError) {
    var note = document.getElementById("health-link-copy-status");
    if (!note) {
      return;
    }
    note.classList.toggle("error", isError);
    note.textContent = message;
    note.hidden = false;
  }

  // Copies the full viewer address that is in the textbox when the button is clicked.
  // navigator.clipboard needs a secure page (https or localhost) and a click or tap.
  // If that API is missing or the browser rejects it, copyHealthLinkFromTextbox()
  // selects the same textbox. The fallback does not reuse the string from this
  // attempt, so it cannot put an older address on the clipboard.
  function copyHealthLink() {
    var url = currentHealthLink();
    if (!url) {
      return;
    }
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      navigator.clipboard.writeText(url).then(
        function () {
          showHealthLinkCopyStatus("✅ Link copied to clipboard", false);
        },
        function () {
          copyHealthLinkFromTextbox();
        },
      );
      return;
    }
    copyHealthLinkFromTextbox();
  }

  // Last-resort copy for browsers where the clipboard API is unavailable.
  // The textbox is readonly, which still allows select-and-copy.
  // It reads the textbox again so the copied text matches the address on screen.
  function copyHealthLinkFromTextbox() {
    var box = document.getElementById("health-link-url");
    var copied = false;
    if (box && currentHealthLink()) {
      try {
        box.focus();
        box.select();
        copied = document.execCommand("copy");
      } catch (error) {
        copied = false;
      }
    }
    if (copied) {
      showHealthLinkCopyStatus("✅ Link copied to clipboard", false);
      return;
    }
    showHealthLinkCopyStatus(
      "The link could not be copied. Select the address and copy it manually.",
      true,
    );
  }

  // Opens the viewer address that is in the textbox when the button is clicked.
  // noopener and noreferrer stop the viewer page from reaching back into this page.
  // With noopener, window.open often returns null even when the new tab opens,
  // so the return value is not used to decide success or failure.
  function openHealthLink() {
    var url = currentHealthLink();
    if (!url) {
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // Learns that a link is on screen without changing createHealthLink().
  // That function reveals #health-link-url and then replaces the contents of
  // #health-link-qr. A QR redraw means the textbox already holds the new
  // address, so the old copy confirmation is cleared. The buttons still do
  // not save the address; the next click reads the textbox.
  // A failed attempt does not redraw the QR code. The textbox then keeps the
  // previous address, if one was already showing, and the buttons follow it.
  function onHealthLinkChange(records) {
    var qrRedrawn = records.some(function (record) {
      return record.target.id === "health-link-qr";
    });
    if (qrRedrawn) {
      clearHealthLinkCopyStatus();
    }
    syncHealthLinkActions();
  }

  var copyLinkButton = document.getElementById("copy-health-link");
  var openLinkButton = document.getElementById("open-health-link");
  var healthLinkBox = document.getElementById("health-link-url");
  var healthLinkQr = document.getElementById("health-link-qr");
  if (copyLinkButton && openLinkButton && healthLinkBox && healthLinkQr) {
    copyLinkButton.addEventListener("click", copyHealthLink);
    openLinkButton.addEventListener("click", openHealthLink);
    var healthLinkWatcher = new MutationObserver(onHealthLinkChange);
    healthLinkWatcher.observe(healthLinkQr, { childList: true });
    healthLinkWatcher.observe(healthLinkBox, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
    syncHealthLinkActions();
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

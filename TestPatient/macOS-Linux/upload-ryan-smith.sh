#!/usr/bin/env bash
# Seed, verify, or delete the fictional FHIR R4 patient Ryan Smith
# on the SMART Health IT sandbox.
#
# Compatible with macOS bash 3.2 and later. Uses bash, curl, and python3 only.
# Defaults to upload when no mode flag is passed.
set -euo pipefail
unset CDPATH

GREEN=''
RED=''
CYAN=''
YELLOW=''
WHITE=''
RESET=''
if [[ -t 1 ]]; then
  GREEN=$'\033[32m'
  RED=$'\033[31m'
  CYAN=$'\033[36m'
  YELLOW=$'\033[33m'
  WHITE=$'\033[97m'
  RESET=$'\033[0m'
fi

PATIENT_ID="ryan-smith-r4"

# Strict dependency order: Patient first, all Conditions before MedicationRequests
# that reference them, then the remaining clinical resources.
FILES=(
  "01-patient-ryan-smith.json"
  "02-allergy-penicillin.json"
  "03-allergy-peanut.json"
  "04-condition-hypertension.json"
  "05-condition-rhinitis.json"
  "17-condition-migraine.json"
  "18-condition-crohns.json"
  "19-condition-obesity.json"
  "20-condition-asthma-recurrence.json"
  "21-condition-eczema-relapse.json"
  "22-condition-wrist-fracture-inactive.json"
  "23-condition-allergic-conjunctivitis-inactive.json"
  "24-condition-bronchitis-resolved.json"
  "25-condition-ulcerative-colitis-remission.json"
  "06-medreq-lisinopril.json"
  "07-medreq-metformin.json"
  "08-medreq-amoxicillin.json"
  "26-medreq-atorvastatin.json"
  "27-medreq-warfarin-onhold.json"
  "28-medreq-ibuprofen-stopped.json"
  "29-medreq-azithromycin-completed.json"
  "30-medreq-prednisone-cancelled.json"
  "09-obs-blood-pressure.json"
  "10-obs-weight.json"
  "11-obs-hba1c.json"
  "12-obs-cholesterol.json"
  "13-imm-influenza.json"
  "14-imm-covid19.json"
  "15-proc-appendectomy.json"
  "16-proc-chest-xray.json"
)
TYPES=(
  "Patient"
  "AllergyIntolerance"
  "AllergyIntolerance"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "Condition"
  "MedicationRequest"
  "MedicationRequest"
  "MedicationRequest"
  "MedicationRequest"
  "MedicationRequest"
  "MedicationRequest"
  "MedicationRequest"
  "MedicationRequest"
  "Observation"
  "Observation"
  "Observation"
  "Observation"
  "Immunization"
  "Immunization"
  "Procedure"
  "Procedure"
)
IDS=(
  "ryan-smith-r4"
  "ryan-smith-allergy-penicillin"
  "ryan-smith-allergy-peanut"
  "ryan-smith-cond-hypertension"
  "ryan-smith-cond-rhinitis"
  "ryan-smith-cond-migraine"
  "ryan-smith-cond-crohns"
  "ryan-smith-cond-obesity"
  "ryan-smith-cond-asthma"
  "ryan-smith-cond-eczema"
  "ryan-smith-cond-wrist-fracture"
  "ryan-smith-cond-conjunctivitis"
  "ryan-smith-cond-bronchitis"
  "ryan-smith-cond-ulcerative-colitis"
  "ryan-smith-med-lisinopril"
  "ryan-smith-med-metformin"
  "ryan-smith-med-amoxicillin"
  "ryan-smith-med-atorvastatin"
  "ryan-smith-med-warfarin"
  "ryan-smith-med-ibuprofen"
  "ryan-smith-med-azithromycin"
  "ryan-smith-med-prednisone"
  "ryan-smith-obs-bp"
  "ryan-smith-obs-weight"
  "ryan-smith-obs-hba1c"
  "ryan-smith-obs-cholesterol"
  "ryan-smith-imm-influenza"
  "ryan-smith-imm-covid19"
  "ryan-smith-proc-appendectomy"
  "ryan-smith-proc-chest-xray"
)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK_DIR=""
FHIR_STATUS=""
FHIR_CURL_RC=0
FHIR_BODY_FILE=""
FHIR_ERR_FILE=""

cleanup() {
  if [[ -n "${WORK_DIR}" && -d "${WORK_DIR}" ]]; then
    rm -rf "${WORK_DIR}"
  fi
}
trap cleanup EXIT

write_success() {
  printf '%s[SUCCESS] %s%s\n' "$GREEN" "$1" "$RESET"
}

write_failed() {
  printf '%s[FAILED]  %s%s\n' "$RED" "$1" "$RESET"
}

write_info() {
  printf '%s%s%s\n' "$CYAN" "$1" "$RESET"
}

write_white() {
  printf '%s%s%s\n' "$WHITE" "$1" "$RESET"
}

usage() {
  cat <<'EOF'
Usage: upload-ryan-smith.sh [--upload|--verify|--delete] [--base-url URL] [--resource-dir PATH]

Seed, verify, or delete the fictional FHIR R4 patient Ryan Smith
on the SMART Health IT sandbox.

  --upload            PUT each JSON resource in dependency order.
                      This is the default when no mode flag is passed.
  --verify            GET Patient/ryan-smith-r4/$everything?_count=100
                      and print a grouped summary. Exits 1 if any expected
                      resource is missing.
  --delete            DELETE all 30 resources in reverse dependency order.
                      HTTP 404 and 410 count as already deleted.
  --base-url URL      FHIR R4 base URL. Default: https://r4.smarthealthit.org
  --resource-dir PATH Folder of numbered JSON files.
                      Default: ../resources next to this script
                      (the shared TestPatient/resources folder).
  -h, --help          Show this help.

Examples:
  ./upload-ryan-smith.sh
  ./upload-ryan-smith.sh --upload
  ./upload-ryan-smith.sh --verify
  ./upload-ryan-smith.sh --delete
EOF
}

require_tools() {
  if ! command -v curl >/dev/null 2>&1; then
    printf 'curl is required but was not found on PATH.\n' >&2
    exit 1
  fi
  if ! command -v python3 >/dev/null 2>&1; then
    printf 'python3 is required but was not found on PATH.\n' >&2
    exit 1
  fi
}

http_label() {
  case "$1" in
    [1-9][0-9][0-9]) printf 'HTTP %s' "$1" ;;
    *) printf 'HTTP error' ;;
  esac
}

is_2xx() {
  case "$1" in
    2[0-9][0-9]) return 0 ;;
    *) return 1 ;;
  esac
}

format_outcome() {
  PYTHONIOENCODING=utf-8 python3 - "$1" <<'PY'
import json
import sys

def clipped(body):
    trimmed = body.strip()
    if len(trimmed) > 400:
        trimmed = trimmed[:400] + "..."
    return trimmed

def first_coding_text(coding):
    if isinstance(coding, list):
        coding = coding[0] if coding else None
    if not isinstance(coding, dict):
        return None
    return coding.get("display") or coding.get("code")

def format_body(body):
    if body is None or body.strip() == "":
        return "No response body."
    try:
        parsed = json.loads(body)
    except Exception:
        return clipped(body)
    if not isinstance(parsed, dict):
        return clipped(body)
    if parsed.get("resourceType") == "OperationOutcome" and parsed.get("issue"):
        issues = parsed.get("issue")
        if isinstance(issues, dict):
            issues = [issues]
        parts = []
        for issue in issues:
            if not isinstance(issue, dict):
                continue
            severity = issue.get("severity") or "unknown"
            code = issue.get("code") or "unknown"
            diagnostics = issue.get("diagnostics")
            if not diagnostics:
                details = issue.get("details")
                if not isinstance(details, dict):
                    details = {}
                diagnostics = details.get("text")
                if not diagnostics and details.get("coding"):
                    diagnostics = first_coding_text(details.get("coding"))
            if not diagnostics:
                diagnostics = "(no diagnostics)"
            parts.append("[{}/{}] {}".format(severity, code, diagnostics))
        if parts:
            return "; ".join(parts)
    if parsed.get("resourceType"):
        resource_id = parsed.get("id")
        if resource_id is None:
            resource_id = ""
        return "resourceType={} id={}".format(parsed.get("resourceType"), resource_id)
    return clipped(body)

with open(sys.argv[1], encoding="utf-8-sig") as handle:
    print(format_body(handle.read()))
PY
}

response_detail() {
  local body_file="$1"
  local err_file="$2"
  if [[ -s "$body_file" ]]; then
    format_outcome "$body_file"
    return
  fi
  if [[ -s "$err_file" ]]; then
    PYTHONIOENCODING=utf-8 python3 - "$err_file" <<'PY'
import sys
text = open(sys.argv[1], encoding="utf-8", errors="replace").read().strip()
if len(text) > 400:
    text = text[:400] + "..."
print(text if text else "No response body.")
PY
    return
  fi
  printf '%s\n' "No response body."
}

strip_bom_to() {
  PYTHONIOENCODING=utf-8 python3 - "$1" "$2" <<'PY'
import pathlib
import sys
source = pathlib.Path(sys.argv[1])
target = pathlib.Path(sys.argv[2])
data = source.read_bytes()
if data.startswith(b"\xef\xbb\xbf"):
    data = data[3:]
target.write_bytes(data)
PY
}

fhir_request() {
  local method="$1"
  local uri="$2"
  local body_path="${3:-}"
  local out_file="${WORK_DIR}/response-body"
  local err_file="${WORK_DIR}/response-err"
  local -a curl_args
  : >"$out_file"
  : >"$err_file"
  curl_args=(
    -sS
    --max-time 100
    --connect-timeout 30
    -o "$out_file"
    -w "%{http_code}"
    -X "$method"
    -H "Accept: application/fhir+json"
  )
  if [[ "$method" == "PUT" ]]; then
    curl_args+=(
      -H "Content-Type: application/fhir+json; charset=utf-8"
      --data-binary "@${body_path}"
    )
  fi
  set +e
  FHIR_STATUS="$(curl "${curl_args[@]}" "$uri" 2>"$err_file")"
  FHIR_CURL_RC=$?
  set -e
  FHIR_BODY_FILE="$out_file"
  FHIR_ERR_FILE="$err_file"
}

transport_failed() {
  case "$FHIR_STATUS" in
    [1-9][0-9][0-9]) return 1 ;;
    *) return 0 ;;
  esac
}

write_manifest() {
  local dest="$1"
  local i
  : >"$dest"
  for ((i = 0; i < ${#FILES[@]}; i++)); do
    printf '%s\t%s\t%s\n' "${TYPES[$i]}" "${IDS[$i]}" "${FILES[$i]}" >>"$dest"
  done
}

upload_mode() {
  local folder="$1"
  local ok=0
  local failed=0
  local i path label uri detail payload
  if [[ ! -d "$folder" ]]; then
    printf 'Resource folder not found: %s\n' "$folder" >&2
    exit 1
  fi

  write_info "Uploading ${#FILES[@]} FHIR R4 resources to ${BASE_URL}"
  printf '\n'

  for ((i = 0; i < ${#FILES[@]}; i++)); do
    path="${folder}/${FILES[$i]}"
    label="${TYPES[$i]}/${IDS[$i]} (${FILES[$i]})"
    if [[ ! -f "$path" ]]; then
      write_failed "${label} -- file not found: ${path}"
      failed=$((failed + 1))
      continue
    fi
    payload="${WORK_DIR}/payload.json"
    strip_bom_to "$path" "$payload"
    uri="${BASE_URL}/${TYPES[$i]}/${IDS[$i]}"
    fhir_request PUT "$uri" "$payload"
    if [[ "$FHIR_CURL_RC" -ne 0 ]] && transport_failed; then
      detail="$(response_detail "$FHIR_BODY_FILE" "$FHIR_ERR_FILE")"
      write_failed "${label} -- HTTP error -- ${detail}"
      failed=$((failed + 1))
      continue
    fi
    if is_2xx "$FHIR_STATUS"; then
      detail="$(format_outcome "$FHIR_BODY_FILE")"
      write_success "${label} -- HTTP ${FHIR_STATUS} -- ${detail}"
      ok=$((ok + 1))
    else
      detail="$(format_outcome "$FHIR_BODY_FILE")"
      write_failed "${label} -- HTTP ${FHIR_STATUS} -- ${detail}"
      failed=$((failed + 1))
    fi
  done

  printf '\n'
  write_white "========== Upload summary =========="
  printf '%sSucceeded : %s%s\n' "$GREEN" "$ok" "$RESET"
  if [[ "$failed" -gt 0 ]]; then
    printf '%sFailed    : %s%s\n' "$RED" "$failed" "$RESET"
  else
    printf '%sFailed    : %s%s\n' "$GREEN" "$failed" "$RESET"
  fi
  printf 'Total     : %s\n' "$((ok + failed))"
  write_white "===================================="
  if [[ "$failed" -gt 0 ]]; then
    exit 1
  fi
}

verify_mode() {
  local uri detail manifest
  uri="${BASE_URL}/Patient/${PATIENT_ID}/\$everything?_count=100"
  write_info "Verifying patient ${PATIENT_ID} via ${uri}"
  printf '\n'
  fhir_request GET "$uri"
  if [[ "$FHIR_CURL_RC" -ne 0 ]] && transport_failed; then
    detail="$(response_detail "$FHIR_BODY_FILE" "$FHIR_ERR_FILE")"
    write_failed "Patient/\$everything -- HTTP error -- ${detail}"
    exit 1
  fi
  if ! is_2xx "$FHIR_STATUS"; then
    detail="$(format_outcome "$FHIR_BODY_FILE")"
    write_failed "Patient/\$everything -- $(http_label "$FHIR_STATUS") -- ${detail}"
    exit 1
  fi
  manifest="${WORK_DIR}/manifest.tsv"
  write_manifest "$manifest"
  PYTHONIOENCODING=utf-8 python3 - "$FHIR_BODY_FILE" "$FHIR_STATUS" "$manifest" <<'PY'
import json
import sys

body_path, status, manifest_path = sys.argv[1], sys.argv[2], sys.argv[3]
use_color = sys.stdout.isatty()
GREEN = "\033[32m" if use_color else ""
RED = "\033[31m" if use_color else ""
YELLOW = "\033[33m" if use_color else ""
RESET = "\033[0m" if use_color else ""

def paint(color, text):
    if not color:
        return text
    return color + text + RESET

def fail(message):
    print(paint(RED, "[FAILED]  " + message))
    raise SystemExit(1)

def as_list(value):
    if value is None:
        return []
    if isinstance(value, list):
        return value
    return [value]

def load_manifest(path):
    rows = []
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            line = line.rstrip("\n")
            if not line:
                continue
            resource_type, resource_id, _filename = line.split("\t")
            rows.append((resource_type, resource_id))
    return rows

try:
    with open(body_path, encoding="utf-8-sig") as handle:
        raw = handle.read()
    bundle = json.loads(raw)
except Exception:
    fail("Expected a FHIR Bundle, received a response that is not valid JSON")

if not isinstance(bundle, dict):
    fail("Expected a FHIR Bundle, received resourceType=")

resource_type = bundle.get("resourceType")
if resource_type != "Bundle":
    shown = resource_type if isinstance(resource_type, str) else ""
    fail("Expected a FHIR Bundle, received resourceType=" + shown)

manifest = load_manifest(manifest_path)
expected_by_type = {}
for resource_type, resource_id in manifest:
    expected_by_type.setdefault(resource_type, []).append(resource_id)

found_by_type = {}
found_ids = set()
entries = as_list(bundle.get("entry"))
for entry in entries:
    if not isinstance(entry, dict):
        continue
    resource = entry.get("resource")
    if not isinstance(resource, dict):
        continue
    found_type = resource.get("resourceType")
    if not found_type:
        continue
    found_type = str(found_type)
    found_by_type.setdefault(found_type, [])
    found_id = resource.get("id")
    if found_id:
        found_id = str(found_id)
        found_by_type[found_type].append(found_id)
        found_ids.add(found_type + "/" + found_id)
    else:
        found_by_type[found_type].append("(no id)")

all_types = sorted(set(expected_by_type) | set(found_by_type), key=lambda item: item.lower())

def row(col_type, expected, on_server, id_list):
    return "{:<22} {:>8} {:>10}  {}".format(col_type, expected, on_server, id_list)

print(row("resourceType", "expected", "on-server", "ids on server"))
print(row("-" * 22, "-" * 8, "-" * 10, "-" * 40))

missing = []
for found_type in all_types:
    expected_ids = expected_by_type.get(found_type, [])
    server_ids = sorted(found_by_type.get(found_type, []), key=lambda item: item.lower())
    for expected_id in expected_ids:
        token = found_type + "/" + expected_id
        if token not in found_ids:
            missing.append(token)
    id_list = ", ".join(server_ids) if server_ids else "(none)"
    color = GREEN
    if expected_ids:
        present = 0
        for expected_id in expected_ids:
            if (found_type + "/" + expected_id) in found_ids:
                present += 1
        if present < len(expected_ids):
            color = YELLOW
    print(paint(color, row(found_type, len(expected_ids), len(server_ids), id_list)))

total = bundle.get("total")
if total:
    total_display = total
else:
    total_display = len(entries)

bundle_type = bundle.get("type")
if bundle_type is None:
    bundle_type = ""

status_display = int(status) if str(status).isdigit() else status
print("")
print("Bundle type      : {}".format(bundle_type))
print("Bundle total     : {}".format(total_display))
print("HTTP status      : {}".format(status_display))
print("")
if not missing:
    print(paint(GREEN, "[SUCCESS] All {} expected resources are present on the server.".format(len(manifest))))
    raise SystemExit(0)

print(paint(YELLOW, "Missing expected resources:"))
for ref in missing:
    print(paint(YELLOW, "  - " + ref))
raise SystemExit(1)
PY
}

delete_mode() {
  local deleted=0
  local already_gone=0
  local failed=0
  local i label uri detail
  local last=$(( ${#FILES[@]} - 1 ))

  write_info "Deleting ${#FILES[@]} FHIR R4 resources from ${BASE_URL} (reverse dependency order)"
  printf '\n'

  for ((i = last; i >= 0; i--)); do
    label="${TYPES[$i]}/${IDS[$i]}"
    uri="${BASE_URL}/${TYPES[$i]}/${IDS[$i]}"
    fhir_request DELETE "$uri"
    if [[ "$FHIR_CURL_RC" -ne 0 ]] && transport_failed; then
      detail="$(response_detail "$FHIR_BODY_FILE" "$FHIR_ERR_FILE")"
      write_failed "${label} -- HTTP error -- ${detail}"
      failed=$((failed + 1))
      continue
    fi
    if [[ "$FHIR_STATUS" == "404" || "$FHIR_STATUS" == "410" ]]; then
      write_success "${label} -- HTTP ${FHIR_STATUS} (already deleted)"
      already_gone=$((already_gone + 1))
      continue
    fi
    if is_2xx "$FHIR_STATUS"; then
      detail="$(format_outcome "$FHIR_BODY_FILE")"
      write_success "${label} -- HTTP ${FHIR_STATUS} -- ${detail}"
      deleted=$((deleted + 1))
    else
      detail="$(format_outcome "$FHIR_BODY_FILE")"
      write_failed "${label} -- HTTP ${FHIR_STATUS} -- ${detail}"
      failed=$((failed + 1))
    fi
  done

  printf '\n'
  write_white "========== Delete summary =========="
  printf '%sDeleted        : %s%s\n' "$GREEN" "$deleted" "$RESET"
  printf '%sAlready gone   : %s%s\n' "$GREEN" "$already_gone" "$RESET"
  if [[ "$failed" -gt 0 ]]; then
    printf '%sFailed         : %s%s\n' "$RED" "$failed" "$RESET"
  else
    printf '%sFailed         : %s%s\n' "$GREEN" "$failed" "$RESET"
  fi
  printf 'Total          : %s\n' "$((deleted + already_gone + failed))"
  write_white "===================================="
  if [[ "$failed" -gt 0 ]]; then
    exit 1
  fi
}

BASE_URL="https://r4.smarthealthit.org"
RESOURCE_DIR=""
MODE=""
mode_count=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --upload)
      MODE="upload"
      mode_count=$((mode_count + 1))
      shift
      ;;
    --verify)
      MODE="verify"
      mode_count=$((mode_count + 1))
      shift
      ;;
    --delete)
      MODE="delete"
      mode_count=$((mode_count + 1))
      shift
      ;;
    --base-url)
      if [[ $# -lt 2 || -z "${2:-}" || "${2:-}" == --* ]]; then
        printf 'Missing value for --base-url\n' >&2
        exit 1
      fi
      BASE_URL="$2"
      shift 2
      ;;
    --resource-dir)
      if [[ $# -lt 2 || -z "${2:-}" || "${2:-}" == --* ]]; then
        printf 'Missing value for --resource-dir\n' >&2
        exit 1
      fi
      RESOURCE_DIR="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      printf 'Unknown option: %s\n' "$1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ "$mode_count" -gt 1 ]]; then
  printf 'Specify only one of --upload, --verify, or --delete.\n' >&2
  exit 1
fi
if [[ -z "$MODE" ]]; then
  MODE="upload"
fi
if [[ -z "$BASE_URL" ]]; then
  printf 'Missing value for --base-url\n' >&2
  exit 1
fi
while [[ "$BASE_URL" == */ ]]; do
  BASE_URL="${BASE_URL%/}"
done
if [[ -z "$RESOURCE_DIR" ]]; then
  RESOURCE_DIR="${SCRIPT_DIR}/../resources"
  if [[ -d "$RESOURCE_DIR" ]]; then
    RESOURCE_DIR="$(cd "$RESOURCE_DIR" && pwd)"
  fi
fi

if [[ "${#FILES[@]}" -eq 0 || "${#FILES[@]}" -ne "${#TYPES[@]}" || "${#FILES[@]}" -ne "${#IDS[@]}" ]]; then
  printf 'Internal error: resource manifest arrays do not match.\n' >&2
  exit 1
fi

require_tools
WORK_DIR="$(mktemp -d)"

case "$MODE" in
  upload) upload_mode "$RESOURCE_DIR" ;;
  verify) verify_mode ;;
  delete) delete_mode ;;
esac

#!/usr/bin/env bash
# Uploads a Chrome .zip to an existing Chrome Web Store item and submits it
# for review, which publishes it once approved. Needs CWS_PUBLISHER_ID,
# CWS_EXTENSION_ID, and CWS_SERVICE_ACCOUNT_KEY, the JSON key of a service
# account added under Account in the Developer Dashboard. The API cannot
# create items, so the first version goes up in the dashboard.
# https://developer.chrome.com/docs/webstore/using-api
# https://developer.chrome.com/docs/webstore/service-accounts
set -euo pipefail

zip_path="${1:?usage: publish-chrome.sh <zip-path>}"
api_url="https://chromewebstore.googleapis.com"
item_path="publishers/${CWS_PUBLISHER_ID:?}/items/${CWS_EXTENSION_ID:?}"
service_account_key="${CWS_SERVICE_ACCOUNT_KEY:?}"

base64url() {
    openssl base64 -A | tr '+/' '-_' | tr -d '='
}

# Prints the response body on HTTP errors before failing
request() {
    local response
    response="$(curl --silent --show-error --fail-with-body "$@")" ||
        { echo "$response" >&2; return 1; }
    echo "$response"
}

# Exchanges a self-signed JWT for an access token
# https://developers.google.com/identity/protocols/oauth2/service-account#httprest
token_url="$(jq -r .token_uri <<<"$service_account_key")"
issued_at="$(date +%s)"
claims="$(jq --compact-output --null-input \
    --arg iss "$(jq -r .client_email <<<"$service_account_key")" \
    --arg aud "$token_url" \
    --argjson iat "$issued_at" \
    '{iss: $iss, scope: "https://www.googleapis.com/auth/chromewebstore", aud: $aud, iat: $iat, exp: ($iat + 600)}')"
unsigned_jwt="$(printf '%s' '{"alg":"RS256","typ":"JWT"}' | base64url).$(printf '%s' "$claims" | base64url)"
signature="$(printf '%s' "$unsigned_jwt" |
    openssl dgst -sha256 -sign <(jq -r .private_key <<<"$service_account_key") | base64url)"
access_token="$(request "$token_url" \
    --data-urlencode "grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer" \
    --data-urlencode "assertion=$unsigned_jwt.$signature" |
    jq -r '.access_token // error("no access_token in token response")')"
auth_header="Authorization: Bearer $access_token"

response="$(request --header "$auth_header" --request POST --upload-file "$zip_path" \
    "$api_url/upload/v2/$item_path:upload")"
upload_state="$(jq -r .uploadState <<<"$response")"

# Large uploads finish asynchronously
for _ in {1..30}; do
    [[ $upload_state == IN_PROGRESS ]] || break
    sleep 10
    response="$(request --header "$auth_header" "$api_url/v2/$item_path:fetchStatus")"
    upload_state="$(jq -r .lastAsyncUploadState <<<"$response")"
done
if [[ $upload_state != SUCCEEDED ]]; then
    echo "upload ended in state $upload_state: $response" >&2
    exit 1
fi

response="$(request --header "$auth_header" --header "Content-Type: application/json" --data '{}' \
    "$api_url/v2/$item_path:publish")"
jq . <<<"$response"
# A successful HTTP response can still carry REJECTED or CANCELLED
case "$(jq -r .state <<<"$response")" in
PENDING_REVIEW | STAGED | PUBLISHED | PUBLISHED_TO_TESTERS) ;;
*)
    echo "submission was not accepted" >&2
    exit 1
    ;;
esac

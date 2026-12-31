# Worker guide

External research workers talk to Grad School PM over HTTPS. Production is expected at `https://phd.radityafp.com`.

The Owner creates a worker client in **Pengaturan**. The app generates `keyId` and `hmacSecret`, shows the secret **once**, and stores only an encrypted HMAC secret plus a hash. Never commit secrets.

## Required headers

| Header | Value |
| --- | --- |
| `X-Worker-Key-Id` | Worker key id, for example `wk_...` |
| `X-Timestamp` | Unix epoch seconds |
| `X-Nonce` | Unique random string per request |
| `X-Signature` | `v1=` + hex HMAC-SHA256 |
| `Idempotency-Key` | Required for `POST /api/worker/ingest` |

Canonical string:

```
v1\n<METHOD>\n<PATH>\n<TIMESTAMP>\n<NONCE>\n<sha256_hex(rawBody)>
```

`PATH` is the URL pathname only, for example `/api/worker/ingest`. GET requests sign an empty body.

The server rejects missing headers, inactive clients, timestamps outside ±300 seconds, reused nonces, and invalid signatures with HTTP 401.

## Poll and claim

```bash
# GET /api/worker/jobs?status=queued&limit=5
# POST /api/worker/jobs/<id>/claim
# body: {"leaseMinutes":120}
```

Claiming sets `IN_PROGRESS` and `leaseUntil`. Expired leases return to `QUEUED` on the next poll.

## Ingest payload

`POST /api/worker/ingest` returns `202` and creates `ReviewItem` rows. Live tables change only after Owner approval.

```json
{
  "jobId": "job_cuid",
  "summary": "KAUST Fall 2028 timeline is still estimated.",
  "items": [
    {
      "entity": "program",
      "operation": "upsert",
      "externalKey": "PRG-KAUST-MS-CS",
      "data": { "deadline": "2028-01-03", "name": "KAUST MS CS" },
      "sourceUrl": "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines",
      "verifiedAt": "2027-06-01",
      "confidence": "ESTIMATED_PREVIOUS_CYCLE"
    }
  ]
}
```

Supported `entity` values: `university`, `program`, `scholarship`, `deadline`, `requirement`, `source`, `supervisor`, `lab`, `publication`, `research_area`, `research_idea`, `outreach_attempt`, `community`, `tip`.

Every item needs `sourceUrl` and `verifiedAt`. Repeating the same `Idempotency-Key` with the same body returns the original batch. A different body with the same key returns 409.

## Node example

```js
import crypto from "node:crypto";

const baseUrl = process.env.APP_URL ?? "https://phd.radityafp.com";
const keyId = process.env.WORKER_KEY_ID;
const secret = process.env.WORKER_HMAC_SECRET;

function sign(method, path, rawBody) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomBytes(16).toString("hex");
  const bodyHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  const canonical = ["v1", method.toUpperCase(), path, timestamp, nonce, bodyHash].join("\n");
  const signature = "v1=" + crypto.createHmac("sha256", secret).update(canonical).digest("hex");
  return { timestamp, nonce, signature };
}

const path = "/api/worker/jobs?status=queued&limit=5";
const signed = sign("GET", "/api/worker/jobs", "");
const response = await fetch(baseUrl + path, {
  headers: {
    "X-Worker-Key-Id": keyId,
    "X-Timestamp": signed.timestamp,
    "X-Nonce": signed.nonce,
    "X-Signature": signed.signature,
  },
});
console.log(await response.json());
```

## curl sketch

Sign the request in Node or another HMAC helper, then:

```bash
curl -sS "$APP_URL/api/worker/ingest" \
  -H "Content-Type: application/json" \
  -H "X-Worker-Key-Id: $WORKER_KEY_ID" \
  -H "X-Timestamp: $TS" \
  -H "X-Nonce: $NONCE" \
  -H "X-Signature: $SIG" \
  -H "Idempotency-Key: ingest-batch-001" \
  --data-binary @payload.json
```

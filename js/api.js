const STATUS_URL = "/api/gate_portal/status";
const ACTION_URL = "/api/gate_portal/action";
const PIN_HEADER = "X-Gate-Portal-Pin";

export class GatePortalError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "GatePortalError";
    this.status = status;
  }
}

async function parseError(response) {
  let message = response.statusText || "Request failed";
  try {
    const text = await response.text();
    if (text) {
      try {
        const json = JSON.parse(text);
        if (json.enabled === false) {
          return new GatePortalError("Portal is currently unavailable", 503);
        }
        if (json.message) {
          message = json.message;
        } else if (typeof json === "string") {
          message = json;
        }
      } catch {
        message = text;
      }
    }
  } catch {
    // keep default message
  }
  return new GatePortalError(message, response.status);
}

export async function fetchStatus(pin) {
  let response;
  try {
    response = await fetch(STATUS_URL, {
      method: "GET",
      headers: { [PIN_HEADER]: pin },
    });
  } catch {
    throw new GatePortalError(
      "Unable to reach the portal. Check your connection and try again.",
      0
    );
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  const data = await response.json();
  if (!data.enabled) {
    throw new GatePortalError("Portal is currently unavailable", 503);
  }

  return data;
}

export async function runAction(pin, entityId, action) {
  let response;
  try {
    response = await fetch(ACTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin, entity_id: entityId, action }),
    });
  } catch {
    throw new GatePortalError(
      "Unable to reach the portal. Check your connection and try again.",
      0
    );
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json();
}

import { fetchStatus, runAction, GatePortalError } from "./api.js";
import { getPin, setPin, clearPin } from "./session.js";
import {
  applyConfig,
  showPinView,
  showControlView,
  showPinError,
  hidePinError,
  showStatusBanner,
  hideStatusBanner,
  setPinLoading,
  renderEntities,
  setCardLoading,
  pinErrorMessage,
  actionErrorMessage,
} from "./ui.js";

const DEFAULT_CONFIG = {
  title: "Guest Gate Access",
  subtitle: "Enter your access code",
};

let currentEntities = [];

async function loadConfig() {
  try {
    const response = await fetch("/config.json");
    if (response.ok) {
      const config = await response.json();
      applyConfig({ ...DEFAULT_CONFIG, ...config });
      return;
    }
  } catch {
    // use defaults
  }
  applyConfig(DEFAULT_CONFIG);
}

async function enterPortal(pin) {
  const status = await fetchStatus(pin);
  setPin(pin);
  currentEntities = status.entities ?? [];
  renderEntities(currentEntities, handleAction);
  showControlView();
}

async function handleLogin(event) {
  event.preventDefault();
  hidePinError();

  const pin = document.getElementById("pin-input").value.trim();
  if (pin.length < 4) {
    showPinError("Access code must be at least 4 characters.");
    return;
  }

  setPinLoading(true);
  try {
    await enterPortal(pin);
  } catch (error) {
    const message =
      error instanceof GatePortalError
        ? pinErrorMessage(error)
        : "Something went wrong. Please try again.";
    showPinError(message);
  } finally {
    setPinLoading(false);
  }
}

async function handleAction(entityId, action, card) {
  const pin = getPin();
  if (!pin) {
    showPinView();
    return;
  }

  setCardLoading(card, true);
  hideStatusBanner();

  try {
    await runAction(pin, entityId, action);
    const entity = currentEntities.find((e) => e.entity_id === entityId);
    const name = entity?.name ?? "Device";
    showStatusBanner(`${name}: ${action} sent`, "success");
  } catch (error) {
    if (error instanceof GatePortalError && error.status === 401) {
      clearPin();
      showPinView();
      showPinError("Session expired. Please log in again.");
      return;
    }
    const message =
      error instanceof GatePortalError
        ? actionErrorMessage(error)
        : "Action failed. Please try again.";
    showStatusBanner(message, "error");
  } finally {
    setCardLoading(card, false);
  }
}

function handleLogout() {
  clearPin();
  currentEntities = [];
  showPinView();
}

async function restoreSession() {
  const pin = getPin();
  if (!pin) {
    showPinView();
    return;
  }

  setPinLoading(true);
  try {
    await enterPortal(pin);
  } catch (error) {
    clearPin();
    showPinView();
    if (error instanceof GatePortalError && error.status !== 401) {
      showPinError(pinErrorMessage(error));
    }
  } finally {
    setPinLoading(false);
  }
}

async function init() {
  await loadConfig();

  document.getElementById("pin-form").addEventListener("submit", handleLogin);
  document.getElementById("logout-btn").addEventListener("click", handleLogout);

  await restoreSession();
}

init();

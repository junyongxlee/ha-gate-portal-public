import { getActionLabel, isSensitiveAction } from "./actionLabels.js";

const pinView = () => document.getElementById("pin-view");
const controlView = () => document.getElementById("control-view");
const pinError = () => document.getElementById("pin-error");
const statusBanner = () => document.getElementById("status-banner");
const entityList = () => document.getElementById("entity-list");
const pinInput = () => document.getElementById("pin-input");
const pinSubmit = () => document.getElementById("pin-submit");
const portalTitle = () => document.getElementById("portal-title");
const portalSubtitle = () => document.getElementById("portal-subtitle");

export function applyConfig(config) {
  if (config.title) {
    portalTitle().textContent = config.title;
    document.title = config.title;
  }
  if (config.subtitle) {
    portalSubtitle().textContent = config.subtitle;
  }
}

export function showPinView() {
  pinView().classList.remove("hidden");
  controlView().classList.add("hidden");
  hidePinError();
  hideStatusBanner();
  pinInput().value = "";
  pinInput().focus();
}

export function showControlView() {
  pinView().classList.add("hidden");
  controlView().classList.remove("hidden");
  hidePinError();
}

export function showPinError(message) {
  const el = pinError();
  el.textContent = message;
  el.classList.remove("hidden");
}

export function hidePinError() {
  pinError().classList.add("hidden");
  pinError().textContent = "";
}

export function showStatusBanner(message, type = "success") {
  const el = statusBanner();
  el.textContent = message;
  el.className = `status-banner status-banner--${type}`;
  el.classList.remove("hidden");
}

export function hideStatusBanner() {
  statusBanner().classList.add("hidden");
  statusBanner().textContent = "";
}

export function setPinLoading(loading) {
  pinSubmit().disabled = loading;
  pinInput().disabled = loading;
  pinSubmit().textContent = loading ? "Checking…" : "Continue";
}

export function renderEntities(entities, onAction) {
  const list = entityList();
  list.innerHTML = "";

  if (!entities.length) {
    list.innerHTML = '<p class="empty-state">No devices are available.</p>';
    return;
  }

  for (const entity of entities) {
    const card = document.createElement("article");
    card.className = "entity-card";
    card.dataset.entityId = entity.entity_id;

    const title = document.createElement("h3");
    title.className = "entity-card__title";
    title.textContent = entity.name;
    card.appendChild(title);

    const actions = document.createElement("div");
    actions.className = "entity-card__actions";

    for (const action of entity.actions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.dataset.action = action;
      btn.textContent = getActionLabel(action);

      if (isSensitiveAction(action)) {
        btn.classList.add("btn-sensitive");
      } else {
        btn.classList.add("btn-secondary");
      }

      btn.addEventListener("click", () => onAction(entity.entity_id, action, card));
      actions.appendChild(btn);
    }

    card.appendChild(actions);
    list.appendChild(card);
  }
}

export function setCardLoading(card, loading) {
  const buttons = card.querySelectorAll("button");
  for (const btn of buttons) {
    btn.disabled = loading;
  }
  card.classList.toggle("entity-card--loading", loading);
}

export function setAllCardsLoading(loading) {
  const cards = entityList().querySelectorAll(".entity-card");
  for (const card of cards) {
    setCardLoading(card, loading);
  }
}

export function pinErrorMessage(error) {
  if (error.status === 401) {
    return "Incorrect access code. Please try again.";
  }
  if (error.status === 503) {
    return "Portal is currently unavailable.";
  }
  if (error.status === 400 || error.status === 502 || error.status === 504) {
    return error.message;
  }
  if (error.status === 0) {
    return error.message;
  }
  return error.message || "Something went wrong. Please try again.";
}

export function actionErrorMessage(error) {
  if (error.status === 401) {
    return "Session expired. Please log in again.";
  }
  if (error.status === 404) {
    return "Device not available.";
  }
  if (error.status === 503) {
    return "Portal is currently unavailable.";
  }
  return error.message || "Action failed. Please try again.";
}

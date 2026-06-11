const LABELS = {
  open: "Open",
  close: "Close",
  stop: "Stop",
  toggle: "Toggle",
  on: "On",
  off: "Off",
  unlock: "Unlock",
  lock: "Lock",
  press: "Press",
  activate: "Activate",
  run: "Run",
};

const SENSITIVE_ACTIONS = new Set(["open", "unlock", "on", "activate", "run"]);

export function getActionLabel(action) {
  return LABELS[action] ?? action.charAt(0).toUpperCase() + action.slice(1);
}

export function isSensitiveAction(action) {
  return SENSITIVE_ACTIONS.has(action);
}

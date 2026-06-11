const PIN_KEY = "gate_portal_pin";

export function getPin() {
  return sessionStorage.getItem(PIN_KEY);
}

export function setPin(pin) {
  sessionStorage.setItem(PIN_KEY, pin);
}

export function clearPin() {
  sessionStorage.removeItem(PIN_KEY);
}

export function isValidBookingReference(value: string): boolean {
  return /^[A-Z0-9]{5,8}$/.test(value.trim());
}

export function isValidIsoDatetime(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

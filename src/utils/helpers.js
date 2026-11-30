export function validateAbhaId(abhaId) {
  if (!abhaId || !abhaId.trim()) return false;
  // Accepts 14-digit format (e.g. 91-4820-7315-2094) or 14 raw digits
  const digitsOnly = abhaId.replace(/[-\s]/g, '');
  return /^\d{14}$/.test(digitsOnly);
}

export function validatePhoneNumber(phone) {
  if (!phone || !phone.trim()) return false;
  const digitsOnly = phone.replace(/[\s\-+()]/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 13 && /^\d+$/.test(digitsOnly);
}

export function formatAbhaId(input) {
  const digits = input.replace(/\D/g, '').slice(0, 14);
  const parts = [];
  if (digits.length > 0) parts.push(digits.slice(0, 2));
  if (digits.length > 2) parts.push(digits.slice(2, 6));
  if (digits.length > 6) parts.push(digits.slice(6, 10));
  if (digits.length > 10) parts.push(digits.slice(10, 14));
  return parts.join('-');
}

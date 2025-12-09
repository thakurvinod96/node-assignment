// utils/timezone.js

/**
 * Convert a UTC date to another timezone using offset (hours).
 * Example: offset 5.5 -> IST
 */
function convertDateWithOffset(date, offsetHours) {
  if (!date) return null;

  const d = new Date(date);
  const utcMs = d.getTime();
  const offsetMs = offsetHours * 60 * 60 * 1000;

  const localDate = new Date(utcMs + offsetMs);
  return localDate.toISOString(); // you can format differently if needed
}

module.exports = { convertDateWithOffset };

const VERSION_INDEX = 6;
const VARIANT_INDEX = 8;

export const createId = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const hex = Array.from(bytes, (byte, index) => {
    if (index === VERSION_INDEX) return ((byte % 16) + 0x40).toString(16);
    if (index === VARIANT_INDEX) return ((byte % 64) + 0x80).toString(16);
    return byte.toString(16).padStart(2, '0');
  }).join('');

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
};

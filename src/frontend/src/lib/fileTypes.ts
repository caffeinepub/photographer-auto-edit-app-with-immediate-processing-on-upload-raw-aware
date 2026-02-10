export const RAW_EXTENSIONS = [
  '.cr2', '.cr3', // Canon
  '.nef', '.nrw', // Nikon
  '.arw', '.srf', '.sr2', // Sony
  '.dng', // Adobe/Universal
  '.orf', // Olympus
  '.rw2', // Panasonic
  '.pef', '.ptx', // Pentax
  '.raf', // Fujifilm
  '.raw', '.rwl', // Leica
  '.3fr', // Hasselblad
  '.fff', // Imacon
  '.erf', // Epson
  '.mrw', // Minolta
  '.dcr', '.kdc', // Kodak
  '.x3f', // Sigma
  '.iiq', // Phase One
];

export const SUPPORTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export function isRawFile(filename: string): boolean {
  const lowerName = filename.toLowerCase();
  return RAW_EXTENSIONS.some(ext => lowerName.endsWith(ext));
}

export function isSupportedImageType(type: string): boolean {
  return SUPPORTED_IMAGE_TYPES.includes(type);
}

export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts[parts.length - 1].toLowerCase()}` : '';
}

export function getAcceptedFormatsString(): string {
  return [...SUPPORTED_IMAGE_TYPES, ...RAW_EXTENSIONS.map(ext => ext)].join(',');
}

export function getFormatsDescription(): string {
  return 'JPEG, PNG, WebP, and RAW formats (CR2, CR3, NEF, ARW, DNG, etc.)';
}

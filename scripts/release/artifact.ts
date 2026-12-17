import { createHash } from 'node:crypto';

export const bundleName = 'poster-ratings.js';

export function checksum(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex') + '  ' + bundleName + '\n';
}

export function releaseTag(value: string): string {
  if (!/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) throw new Error('Invalid release version');
  return value;
}

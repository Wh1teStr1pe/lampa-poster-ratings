import { createHash } from 'node:crypto';

export const bundleName = 'ratemify.js';

export function checksum(bytes: Uint8Array, name = bundleName): string {
  return createHash('sha256').update(bytes).digest('hex') + '  ' + name + '\n';
}

export function releaseTag(value: string): string {
  if (!/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) throw new Error('Invalid release version');
  return value;
}

import { setupZonelessTestEnv } from 'jest-preset-angular/setup-env/zoneless';

setupZonelessTestEnv();

if (typeof globalThis.crypto.randomUUID !== 'function') {
  Object.defineProperty(globalThis.crypto, 'randomUUID', {
    value: () =>
      '00000000-0000-4000-8000-000000000000' as `${string}-${string}-${string}-${string}-${string}`,
    writable: true,
    configurable: true,
  });
}

import { resolveDevice } from './resolveDevice';

export { DeviceBrowser } from './browser';
export { resolveDevice } from './resolveDevice';
export { DeviceTizen } from './tizen';
export { DeviceWebos } from './webos';

export const device = resolveDevice();

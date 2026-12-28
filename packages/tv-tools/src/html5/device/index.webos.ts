import type { Device } from '../../device/base';
import { DeviceWebos } from './webos';

export * from '../../device/base/Device';

export const device: Device = new DeviceWebos();

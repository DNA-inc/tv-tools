import type { Device } from '../../device/base';
import { DeviceTizen } from './tizen';

export * from '../../device/base/Device';

export const device: Device = new DeviceTizen();

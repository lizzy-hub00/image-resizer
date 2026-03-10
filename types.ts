
export interface ImageData {
  url: string;
  name: string;
  type: string;
  width: number;
  height: number;
}

export interface ResizeSettings {
  width: number;
  height: number;
  maintainAspectRatio: boolean;
  useSafeZone: boolean; // For the forced margin feature
  format: 'png' | 'jpeg' | 'webp';
}

export const PRESET_SIZES = [
  { label: '96x96', width: 96, height: 96 },
  { label: '144x144', width: 144, height: 144 },
  { label: '216x216', width: 216, height: 216 },
  { label: '264x264', width: 264, height: 264 },
  { label: '312x312', width: 312, height: 312 },
];

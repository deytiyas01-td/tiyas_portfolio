export type AppStage = 'start' | 'fullscreen' | 'loading' | 'welcome' | 'lab' | 'admin';

export type ScreenId =
  | 'about'
  | 'education'
  | 'arsenal'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'achievements'
  | 'contact';

export type ScreenState = 'undiscovered' | 'targeted' | 'explored';

export interface ScreenDefinition {
  id: ScreenId;
  number: string; // '01' .. '08'
  title: string;
  shortTitle: string;
  angleDeg: number; // 0, 45, 90, 135, 180, 225, 270, 315
  accent: string; // Primary hex color
  secondaryAccent: string; // Secondary hex color
  themeName: string;
  tagline: string;
  previewLines: string[];
  destructionStyle:
    | 'vortex'
    | 'grid'
    | 'radial'
    | 'prism'
    | 'cascade'
    | 'shatter'
    | 'supernova'
    | 'pulse';
}

export interface ProjectileData {
  id: number;
  start: [number, number, number];
  target: [number, number, number];
  screenId: ScreenId;
  color: string;
  secondaryColor: string;
  createdAt: number;
}

export interface AudioSettings {
  muted: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
}

export interface DeviceInfo {
  deviceCategory: 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown';
  browser: string;
  operatingSystem: string;
  deviceModel: string;
}

export interface ContactSubmission {
  id: string;
  entryType?: 'visit' | 'message';
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  designation: string;
  message: string;
  createdAt: string; // ISO server timestamp
  date: string;
  time: string;
  deviceCategory: string;
  browser: string;
  operatingSystem: string;
  deviceModel: string;
  submissionSource: 'name-gate-visit' | 'form+whatsapp-click-to-chat';
  whatsappDeliveryNote: string;
}

export interface ExternalLinkEntry {
  label: string;
  url: string | null; // null = owner must supply actual URL from CV PDF
  placeholderHint: string;
  category: 'profile' | 'project' | 'experience' | 'achievement' | 'certification' | 'cv';
}

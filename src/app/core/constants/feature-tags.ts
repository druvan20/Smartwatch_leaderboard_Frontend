export const FEATURE_TAGS = [
  'GPS',
  'HRM',
  'STEPS',
  'SPO2',
  'SLEEP',
  'ECG',
  'HRV',
  'STRESS',
  'TEMPERATURE',
  'RESPIRATORY_RATE',
  'FALL_DETECTION',
  'BLOOD_PRESSURE',
  'HYDRATION',
  'VO2_MAX',
] as const;

export type FeatureTag = (typeof FEATURE_TAGS)[number];

export const MANUFACTURERS = ['FitCo', 'Pebble', 'BioWatch', 'DigiWear', 'Healthify', 'SyncTime', 'GigaWear'] as const;

export const CHALLENGE_SCOPES = ['GLOBAL', 'REGIONAL', 'FRIENDLY'] as const;

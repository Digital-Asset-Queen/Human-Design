
export interface Agent {
  name: string;
  greeting: string;
  avatar: string;
  persona: string;
}

export interface UserFormData {
  dob: string;
  tob: string;
  province: string;
  country: string;
  interests: string;
}

export interface HDReport {
  energyType: string;
  energyDescription: string;
  strategy: string;
  strategyDescription: string;
  lifePurpose: string;
  purposeDescription: string;
  masteryAdvice: string;
}

export interface ChatMessage {
  role: 'user' | 'agent';
  text: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  READY = 'READY',
  PROCESSING = 'PROCESSING',
  REPORT_READY = 'REPORT_READY'
}

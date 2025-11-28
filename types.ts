export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number | null;
  altitudeAccuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  status: 'success' | 'error' | 'pending';
  message: string;
  coordinates?: string;
}

export enum TrackerStatus {
  IDLE = 'IDLE',
  TRACKING = 'TRACKING',
  ERROR = 'ERROR'
}


export enum Criticality {
  CRITICAL = 'CRITICAL',
  WARNING = 'WARNING',
  INFO = 'INFO'
}

export type IndexingStatus = 'NONE' | 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface CloudStatus {
  service: 'Cloud Run' | 'Cloud SQL' | 'Cloud Storage';
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  latency?: number;
}

export interface Machine {
  id: string;
  name: string;
  make: string;
  modelNo: string;
  year: number;
  manualName?: string;
  manualUrl?: string; // Real URL in GCS
  diagramName?: string;
  remarks?: string;
  indexingStatus: IndexingStatus;
  processedManualId?: string;
  knowledgeTags?: string[];
  lastIndexedAt?: string;
}

export interface Alarm {
  id: string;
  machineName: string;
  alarmText: string;
  timestamp: string;
  criticality: Criticality;
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';
  symptoms?: string;
  image?: string; // GCS Public URL or Base64 fallback
  actualCause?: string;
  remarks?: string;
  resolutionTimestamp?: string;
  confidenceScore?: number;
}

export interface DiagnosisResult {
  summary: string;
  rankedCauses: {
    cause: string;
    probability: number;
    description: string;
    source?: 'HISTORY' | 'MANUAL' | 'GENERAL_KNOWLEDGE';
  }[];
  checklist: {
    step: string;
    isSafetyCritical: boolean;
  }[];
  safetyWarnings: string[];
  referencedDocs?: string[];
}

export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  role: 'ENGINEER' | 'MANAGER' | 'TECHNICIAN';
}

export type AppView = 'LOGIN' | 'DASHBOARD' | 'HISTORY' | 'LOG_FAULT' | 'DIAGNOSIS' | 'FEEDBACK' | 'ADD_MACHINE' | 'KNOWLEDGE_BASE' | 'CLOUD_CONFIG';

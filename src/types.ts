/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: 'daily' | 'twice_daily' | 'three_daily' | 'weekly' | 'custom';
  times: string[]; // ['08:00', '20:00']
  category: 'Pill' | 'Syrup' | 'Injection' | 'Capsule' | 'Inhaler' | 'Drops' | 'Other';
  instructions: 'Before Food' | 'After Food' | 'With Food' | 'Empty Stomach' | 'None';
  startDate: string;
  endDate: string;
  isActive: boolean;
  notes?: string;
}

export interface IntakeLog {
  id: string;
  medicationId: string;
  medicationName: string;
  timestamp: string; // ISO String
  scheduledTime: string; // '08:00'
  status: 'taken' | 'missed';
}

export interface MedicalRecord {
  id: string;
  title: string;
  type: 'prescription' | 'report' | 'lab';
  fileName: string;
  fileSize?: string;
  uploadDate: string;
  doctorName?: string;
  notes?: string;
  fileDataUrl?: string; // Stored locally as data URL for offline access
  tags: string[];
}

export interface Contact {
  id: string;
  name: string;
  role: 'doctor' | 'hospital' | 'emergency';
  specialty?: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
}

export interface EmergencyInfo {
  bloodGroup: string;
  allergies: string;
  conditions: string;
  medications: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
}

export type AppLanguage = 'en' | 'es' | 'hi' | 'de';

export type ActiveTab = 'dashboard' | 'medicines' | 'records' | 'contacts' | 'settings';

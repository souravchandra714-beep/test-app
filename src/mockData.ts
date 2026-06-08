/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Medication, MedicalRecord, Contact, EmergencyInfo, IntakeLog } from './types';

export const initialMedications: Medication[] = [
  {
    id: 'm1',
    name: 'Atorvastatin (Lipitor)',
    dosage: '20 mg',
    frequency: 'daily',
    times: ['21:00'],
    category: 'Pill',
    instructions: 'After Food',
    startDate: '2026-01-10',
    endDate: '2026-12-31',
    isActive: true,
    notes: 'Prescribed for cholesterol control.',
  },
  {
    id: 'm2',
    name: 'Amoxicillin Trihydrate',
    dosage: '500 mg',
    frequency: 'twice_daily',
    times: ['08:00', '20:00'],
    category: 'Capsule',
    instructions: 'With Food',
    startDate: '2026-06-05',
    endDate: '2026-06-15',
    isActive: true,
    notes: 'Full course mandatory. Tooth infection recovery.',
  },
  {
    id: 'm3',
    name: 'Multivitamin',
    dosage: '1 tablet',
    frequency: 'daily',
    times: ['08:00'],
    category: 'Pill',
    instructions: 'Before Food',
    startDate: '2026-01-01',
    endDate: '2027-01-01',
    isActive: true,
    notes: 'General wellness support.',
  },
];

export const initialRecords: MedicalRecord[] = [
  {
    id: 'rec1',
    title: 'Dental Extraction Prescription',
    type: 'prescription',
    fileName: 'rx_dental_infection_jun26.pdf',
    fileSize: '1.2 MB',
    uploadDate: '2026-06-05',
    doctorName: 'Dr. Sarah Mitchell, DDS',
    notes: 'Prescription for antibiotic course & ibuprofen for post-op swelling recovery.',
    tags: ['Rx', 'Dental', 'Antibiotics'],
  },
  {
    id: 'rec2',
    title: 'Annual Cardiovascular Report',
    type: 'report',
    fileName: 'cardio_health_report_2026.pdf',
    fileSize: '3.4 MB',
    uploadDate: '2026-03-12',
    doctorName: 'Dr. Robert Chen, MD',
    notes: 'General lipid panel and EKG report values within premium healthy range. Recommended mild exercise routine continuation.',
    tags: ['ECG', 'Heart', 'Lipid Panel', 'Annual Examination'],
  },
  {
    id: 'rec3',
    title: 'Complete Blood Count (CBC) Labs',
    type: 'lab',
    fileName: 'blood_panel_cbc_results.pdf',
    fileSize: '890 KB',
    uploadDate: '2026-05-20',
    doctorName: 'Evergreen Diagnostics',
    notes: 'Hemoglobin levels and red count checked; perfectly stable.',
    tags: ['Blood Test', 'Lab Results', 'CBC'],
  },
];

export const initialContacts: Contact[] = [
  {
    id: 'c1',
    name: 'Dr. Robert Chen, MD',
    role: 'doctor',
    specialty: 'Cardiologist',
    phone: '+1 (555) 739-2041',
    email: 'r.chen@evergreenhealth.org',
    address: 'Evergreen Heart Clinic, Suite 402, Seattle, WA',
    notes: 'Primary cardiologist tracker. Contact for heart dosage modifications.',
  },
  {
    id: 'c2',
    name: 'Evergreen Memorial Hospital',
    role: 'hospital',
    specialty: 'Emergency Dept / General Medicine',
    phone: '+1 (555) 911-0000',
    email: 'contacts@evergreenhospital.org',
    address: '1200 Memorial Parkway, Seattle, WA',
    notes: 'Main hospital. Medical record network #902-832-1A.',
  },
  {
    id: 'c3',
    name: 'Dr. Sarah Mitchell, DDS',
    role: 'doctor',
    specialty: 'Maxillofacial Surgeon',
    phone: '+1 (555) 293-8411',
    email: 'info@mitchelldental.com',
    address: 'Mitchell & Associates, 452 Pine St, Bellevue, WA',
    notes: 'Dental health. Contact regarding antibiotics questions.',
  },
];

export const initialEmergencyInfo: EmergencyInfo = {
  bloodGroup: 'O Positive (O+)',
  allergies: 'Penicillin (Severe), Peanuts (Mild)',
  conditions: 'Mild Asthma (Winter season triggers)',
  medications: 'Albuterol Inhaler (PRN), Lipitor 20mg (Once Daily)',
  emergencyContactName: 'Laura Thompson',
  emergencyContactPhone: '+1 (555) 438-1902',
  emergencyContactRelation: 'Spouse',
};

// Seed intake logs for today so that they match 100% adherence just like the user's attachment!
// We'll calculate current date inside the App and populate intake matching today's times so it is "caught up".
export const generateInitialLogs = (meds: Medication[], todayStr: string): IntakeLog[] => {
  const logs: IntakeLog[] = [];
  meds.forEach((m) => {
    if (m.isActive) {
      m.times.forEach((t) => {
        // Amoxicillin or Multivitamin at 08:00 AM - let's set as taken to match the UI photo
        logs.push({
          id: `log-${m.id}-${t}-${todayStr}`,
          medicationId: m.id,
          medicationName: m.name,
          timestamp: `${todayStr}T${t}:00.000Z`,
          scheduledTime: t,
          status: 'taken',
        });
      });
    }
  });
  return logs;
};

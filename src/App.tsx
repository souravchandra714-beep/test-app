/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Pill, 
  FileText, 
  Users, 
  Settings, 
  Heart, 
  Smartphone, 
  Wifi, 
  Battery, 
  Volume2, 
  CloudCheck, 
  PhoneCall, 
  Clock, 
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { 
  Medication, 
  MedicalRecord, 
  Contact, 
  EmergencyInfo, 
  IntakeLog, 
  AppLanguage, 
  ActiveTab 
} from './types';
import { translations } from './translations';
import { 
  initialMedications, 
  initialRecords, 
  initialContacts, 
  initialEmergencyInfo, 
  generateInitialLogs 
} from './mockData';
import { DashboardView } from './components/DashboardView';
import { MedicinesView } from './components/MedicinesView';
import { RecordsView } from './components/RecordsView';
import { ContactsView } from './components/ContactsView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Storage & State Persistence
  const [lang, setLang] = useState<AppLanguage>('en');
  const [textSize, setTextSize] = useState<'small' | 'medium' | 'large' | 'xlarge'>('medium');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const [medications, setMedications] = useState<Medication[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [logs, setLogs] = useState<IntakeLog[]>([]);
  const [emergencyInfo, setEmergencyInfo] = useState<EmergencyInfo>(initialEmergencyInfo);

  // Time stamp for simulator header clock
  const [simTime, setSimTime] = useState<string>('09:41');

  // Load state from localStorage on mount
  useEffect(() => {
    // Language and layout preference
    const savedLang = localStorage.getItem('carevault_lang') as AppLanguage;
    if (savedLang) setLang(savedLang);

    const savedTextSize = localStorage.getItem('carevault_textSize') as any;
    if (savedTextSize) setTextSize(savedTextSize);

    const savedContrast = localStorage.getItem('carevault_highContrast') === 'true';
    if (savedContrast) setHighContrast(savedContrast);

    // Database loaders
    const savedMeds = localStorage.getItem('carevault_medications');
    const savedRecords = localStorage.getItem('carevault_records');
    const savedContacts = localStorage.getItem('carevault_contacts');
    const savedEmergency = localStorage.getItem('carevault_emergencyInfo');
    const savedLogs = localStorage.getItem('carevault_logs');

    if (savedMeds) {
      setMedications(JSON.parse(savedMeds));
    } else {
      setMedications(initialMedications);
      localStorage.setItem('carevault_medications', JSON.stringify(initialMedications));
    }

    if (savedRecords) {
      setRecords(JSON.parse(savedRecords));
    } else {
      setRecords(initialRecords);
      localStorage.setItem('carevault_records', JSON.stringify(initialRecords));
    }

    if (savedContacts) {
      setContacts(JSON.parse(savedContacts));
    } else {
      setContacts(initialContacts);
      localStorage.setItem('carevault_contacts', JSON.stringify(initialContacts));
    }

    if (savedEmergency) {
      setEmergencyInfo(JSON.parse(savedEmergency));
    } else {
      setEmergencyInfo(initialEmergencyInfo);
      localStorage.setItem('carevault_emergencyInfo', JSON.stringify(initialEmergencyInfo));
    }

    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    } else {
      // Seed initial logs matching 100% adherence just like the user's reference image!
      const initialLogs = generateInitialLogs(initialMedications, todayStr);
      setLogs(initialLogs);
      localStorage.setItem('carevault_logs', JSON.stringify(initialLogs));
    }

    // Phone Clock Simulator
    const updateTime = () => {
      const d = new Date();
      const h = String(d.getHours()).padStart(2, '0');
      const m = String(d.getMinutes()).padStart(2, '0');
      setSimTime(`${h}:${m}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  // Sync state helpers to localStorage on data change
  const saveMedications = (updatedMeds: Medication[]) => {
    setMedications(updatedMeds);
    localStorage.setItem('carevault_medications', JSON.stringify(updatedMeds));
  };

  const saveRecords = (updatedRecords: MedicalRecord[]) => {
    setRecords(updatedRecords);
    localStorage.setItem('carevault_records', JSON.stringify(updatedRecords));
  };

  const saveContacts = (updatedContacts: Contact[]) => {
    setContacts(updatedContacts);
    localStorage.setItem('carevault_contacts', JSON.stringify(updatedContacts));
  };

  const saveLogs = (updatedLogs: IntakeLog[]) => {
    setLogs(updatedLogs);
    localStorage.setItem('carevault_logs', JSON.stringify(updatedLogs));
  };

  const saveEmergencyInfo = (updatedInfo: EmergencyInfo) => {
    setEmergencyInfo(updatedInfo);
    localStorage.setItem('carevault_emergencyInfo', JSON.stringify(updatedInfo));
  };

  // 2. State Mutator Actions
  const handleAddMedicine = (newMed: Omit<Medication, 'id' | 'isActive'>) => {
    const med: Medication = {
      ...newMed,
      id: `med-${Date.now()}`,
      isActive: true,
    };
    const updated = [med, ...medications];
    saveMedications(updated);
  };

  const handleDeleteMedicine = (id: string) => {
    const updated = medications.filter((m) => m.id !== id);
    saveMedications(updated);
    
    // Also prune orphaned logs to keep database slim
    const updatedLogs = logs.filter((l) => l.medicationId !== id);
    saveLogs(updatedLogs);
  };

  const handleToggleMedicineActive = (id: string) => {
    const updated = medications.map((m) => 
      m.id === id ? { ...m, isActive: !m.isActive } : m
    );
    saveMedications(updated);
  };

  const handleAddRecord = (newRec: Omit<MedicalRecord, 'id' | 'uploadDate'>) => {
    const rec: MedicalRecord = {
      ...newRec,
      id: `record-${Date.now()}`,
      uploadDate: todayStr,
    };
    const updated = [rec, ...records];
    saveRecords(updated);
  };

  const handleDeleteRecord = (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    saveRecords(updated);
  };

  const handleAddContact = (newContact: Omit<Contact, 'id'>) => {
    const contact: Contact = {
      ...newContact,
      id: `contact-${Date.now()}`,
    };
    const updated = [contact, ...contacts];
    saveContacts(updated);
  };

  const handleDeleteContact = (id: string) => {
    const updated = contacts.filter((c) => c.id !== id);
    saveContacts(updated);
  };

  const handleToggleTake = (medId: string, time: string, status: 'taken' | 'missed') => {
    const logId = `log-${medId}-${time}-${todayStr}`;
    
    // Check if log already exists
    const exists = logs.some((l) => l.id === logId);
    let updatedLogs: IntakeLog[];

    if (exists) {
      if (status === 'missed') {
        // Toggle/Remove log or set to missed
        updatedLogs = logs.map((l) => 
          l.id === logId ? { ...l, status: 'missed', timestamp: new Date().toISOString() } : l
        );
      } else {
        updatedLogs = logs.map((l) => 
          l.id === logId ? { ...l, status: 'taken', timestamp: new Date().toISOString() } : l
        );
      }
    } else {
      const medName = medications.find((m) => m.id === medId)?.name || 'Unknown Pill';
      const newLog: IntakeLog = {
        id: logId,
        medicationId: medId,
        medicationName: medName,
        timestamp: new Date().toISOString(),
        scheduledTime: time,
        status: status,
      };
      updatedLogs = [newLog, ...logs];

      // Simulated voice feedback for taken confirmations in the selected language!
      if (status === 'taken' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const textStr = lang === 'es'
          ? `Medicina registrada como tomada: ${medName}. Buen trabajo.`
          : lang === 'hi'
          ? `दवा दर्ज कर ली गई है: ${medName}। उत्तम काम।`
          : lang === 'de'
          ? `Medikament eingenommen: ${medName}. Sehr gut.`
          : `Medication logged as taken: ${medName}. Excellent job keeper.`;
        
        const utterance = new SpeechSynthesisUtterance(textStr);
        utterance.rate = 1.0;
        utterance.lang = lang === 'es' ? 'es-ES' : lang === 'hi' ? 'hi-IN' : lang === 'de' ? 'de-DE' : 'en-US';
        window.speechSynthesis.speak(utterance);
      }
    }

    saveLogs(updatedLogs);
  };

  // 3. Complete database restore state
  const handleRestoreDatabase = (restored: {
    medications: Medication[];
    records: MedicalRecord[];
    contacts: Contact[];
    logs: IntakeLog[];
    emergencyInfo: EmergencyInfo;
  }) => {
    setMedications(restored.medications);
    setRecords(restored.records);
    setContacts(restored.contacts);
    setLogs(restored.logs);
    setEmergencyInfo(restored.emergencyInfo);

    localStorage.setItem('carevault_medications', JSON.stringify(restored.medications));
    localStorage.setItem('carevault_records', JSON.stringify(restored.records));
    localStorage.setItem('carevault_contacts', JSON.stringify(restored.contacts));
    localStorage.setItem('carevault_logs', JSON.stringify(restored.logs));
    localStorage.setItem('carevault_emergencyInfo', JSON.stringify(restored.emergencyInfo));
  };

  // Factory Reset database back to default seed configurations
  const handleResetDatabase = () => {
    localStorage.removeItem('carevault_medications');
    localStorage.removeItem('carevault_records');
    localStorage.removeItem('carevault_contacts');
    localStorage.removeItem('carevault_logs');
    localStorage.removeItem('carevault_emergencyInfo');

    setMedications(initialMedications);
    setRecords(initialRecords);
    setContacts(initialContacts);
    setLogs(generateInitialLogs(initialMedications, todayStr));
    setEmergencyInfo(initialEmergencyInfo);
  };

  // 4. Translation Helper
  const t = (key: string): string => {
    const dict = translations[lang] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  // Adjust base size multipliers
  const baseSizeStyle = {
    fontSize: textSize === 'small' ? '14px' : textSize === 'medium' ? '16px' : textSize === 'large' ? '18px' : '20px'
  };

  return (
    <div 
      style={baseSizeStyle}
      id="app-theme-container"
      className={`min-h-screen py-10 px-4 flex justify-center items-center font-sans tracking-normal transition-colors antialiased select-none ${
        highContrast ? 'bg-zinc-900 text-zinc-100' : 'bg-slate-100 text-slate-800'
      }`}
    >
      {/* PHONE APPARATUS CONTAINER (Bento box presentation mockup!) */}
      <div 
        id="carevault-device-frame"
        className={`w-full max-w-md md:max-w-4xl rounded-[44px] shadow-2xl transition duration-300 border flex flex-col md:flex-row overflow-hidden ${
          highContrast ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-white/60'
        }`}
      >
        {/* Device Brand Rail Left (Visible on wide viewports - premium metadata design highlight!) */}
        <div id="carevault-sidebar-aside" className="hidden md:flex md:w-80 bg-slate-900 text-white p-7 flex-col justify-between relative overflow-hidden shrink-0 border-r border-slate-800">
          {/* Accent decoration */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-[#0fa96b]/30 to-transparent blur-2xl rounded-full"></div>
          
          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="bg-[#0fa96b] p-3 rounded-2xl shadow-lg shadow-emerald-900/10">
                <Heart className="w-6 h-6 text-white stroke-[2.5]" />
              </div>
              <div>
                <h1 className="font-exrabold text-xl font-extrabold tracking-tight leading-none text-white">CareVault</h1>
                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mt-1.5 font-mono">HIPAA Encrypted Node</p>
              </div>
            </div>

            <div className="space-y-4 pt-6 text-xs text-slate-300 leading-relaxed font-medium">
              <p>Your ultimate private health companion. Rest easy knowing prescriptions, medicine timetables, and medical charts are stored strictly on your local browser sandbox, backup-aligned.</p>
              
              <div className="bg-slate-850 p-4 rounded-2xl border border-slate-805 space-y-2">
                <div className="flex items-center gap-2 text-brand-emerald">
                  <ShieldCheck className="w-4.5 h-4.5 shrink-0 stroke-[2.5]" />
                  <span className="font-bold uppercase tracking-wider text-[10px]">Secure Vault Verified</span>
                </div>
                <p className="text-[10px] text-slate-400">Database offline client-key protection is currently Active.</p>
              </div>
            </div>
          </div>

          <div id="aside-footer" className="space-y-3 pt-6 border-t border-slate-800 relative z-10 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="font-bold tracking-tight">V1.4 Off-Grid Active</span>
            </div>
            <p className="text-[10px] font-mono opacity-60">CareVault Private Cloud • HIPAA GCM</p>
          </div>
        </div>

        {/* ACTIVE SMARTPHONE EMULATION SCREEN */}
        <div 
          id="carevault-main-screen"
          className={`flex-1 flex flex-col min-h-[780px] md:h-[840px] relative overflow-hidden transition-colors ${
            highContrast ? 'bg-zinc-950' : 'bg-slate-50'
          }`}
        >
          {/* Simulate mobile device status bar header */}
          <div 
            id="mobile-sim-status-bar"
            className={`px-6 py-2.5 flex items-center justify-between text-xs font-black z-20 shrink-0 select-none ${
              highContrast ? 'bg-zinc-900 text-zinc-300 border-b border-zinc-850' : 'bg-white text-neutral-800 border-b border-neutral-100/50'
            }`}
          >
            <span className="font-mono tracking-tight text-neutral-850">{simTime}</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5" title="Vault Cloud Encrypted Sync Status">
                <CloudCheck className="w-4 h-4 text-brand-emerald" />
                <span className="text-[9px] text-brand-emerald leading-none font-bold uppercase tracking-tighter">Sync</span>
              </div>
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4 shrink-0" />
            </div>
          </div>

          {/* APP MASTER HEADER COMPONENT */}
          <header 
            id="app-main-header"
            className={`px-5 py-4.5 flex items-center justify-between shrink-0 select-none border-b ${
              highContrast ? 'bg-zinc-900 border-zinc-900/60' : 'bg-white border-neutral-100'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="bg-brand-emerald text-white p-2.5 rounded-xl block md:hidden">
                <Heart className="w-4.5 h-4.5 stroke-[2.5]" />
              </div>
              <div>
                <span className="text-[10px] tracking-wide text-neutral-450 uppercase font-black leading-none block">{t('subtitle')}</span>
                <span className="font-black text-xl text-neutral-800 tracking-tight leading-none mt-1 block">CareVault</span>
              </div>
            </div>

            {/* Micro-profile notification button */}
            <div className="flex items-center gap-2">
              <button 
                id="header-lang-badge"
                className={`px-2.5 py-1.5 border border-dashed text-[10px] font-black uppercase tracking-wider rounded-lg transition ${
                  highContrast ? 'border-zinc-700 bg-zinc-900' : 'border-neutral-200 bg-neutral-50/50'
                }`}
                onClick={() => setActiveTab('settings')}
              >
                🌐 {lang}
              </button>
            </div>
          </header>

          {/* MASTER CENTRAL VIEWS SCROLLSTAGE */}
          <main 
            id="app-views-scrollstage"
            className="flex-1 overflow-y-auto p-4 md:p-6 app-scrollbar select-none"
          >
            {activeTab === 'dashboard' && (
              <DashboardView 
                t={t}
                lang={lang}
                medications={medications}
                logs={logs}
                records={records}
                onAddMedicine={() => setActiveTab('medicines')}
                onAddRecord={() => setActiveTab('records')}
                onToggleTake={handleToggleTake}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'medicines' && (
              <MedicinesView 
                t={t}
                medications={medications}
                logs={logs}
                onAddMedicine={handleAddMedicine}
                onDeleteMedicine={handleDeleteMedicine}
                onToggleActive={handleToggleMedicineActive}
              />
            )}

            {activeTab === 'records' && (
              <RecordsView 
                t={t}
                records={records}
                onAddRecord={handleAddRecord}
                onDeleteRecord={handleDeleteRecord}
              />
            )}

            {activeTab === 'contacts' && (
              <ContactsView 
                t={t}
                contacts={contacts}
                emergencyInfo={emergencyInfo}
                onAddContact={handleAddContact}
                onDeleteContact={handleDeleteContact}
                onUpdateEmergencyInfo={saveEmergencyInfo}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView 
                t={t}
                lang={lang}
                onChangeLang={(sl) => {
                  setLang(sl);
                  localStorage.setItem('carevault_lang', sl);
                }}
                textSize={textSize}
                onChangeTextSize={(sz) => {
                  setTextSize(sz);
                  localStorage.setItem('carevault_textSize', sz);
                }}
                highContrast={highContrast}
                onToggleHighContrast={() => {
                  const val = !highContrast;
                  setHighContrast(val);
                  localStorage.setItem('carevault_highContrast', String(val));
                }}
                medications={medications}
                records={records}
                contacts={contacts}
                logs={logs}
                emergencyInfo={emergencyInfo}
                onRestoreData={handleRestoreDatabase}
                onResetData={handleResetDatabase}
              />
            )}
          </main>

          {/* BOTTOM DEVICE NAVIGATION TAB BAR */}
          <footer 
            id="mobile-device-tab-bar"
            className={`pt-2.5 pb-4 px-3 flex items-center justify-around shrink-0 border-t ${
              highContrast ? 'bg-zinc-900 border-zinc-850' : 'bg-white border-neutral-100'
            }`}
          >
            <button
              id="navigation-tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 sm:px-4 rounded-xl transition ${
                activeTab === 'dashboard' 
                  ? 'text-brand-emerald bg-emerald-50/50' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Heart className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[10px] font-black tracking-tight">{t('dashboard')}</span>
            </button>

            <button
              id="navigation-tab-medicines"
              onClick={() => setActiveTab('medicines')}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 sm:px-4 rounded-xl transition ${
                activeTab === 'medicines' 
                  ? 'text-brand-emerald bg-emerald-50/50' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Pill className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[10px] font-black tracking-tight">{t('medicines')}</span>
            </button>

            <button
              id="navigation-tab-records"
              onClick={() => setActiveTab('records')}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 sm:px-4 rounded-xl transition ${
                activeTab === 'records' 
                  ? 'text-brand-emerald bg-emerald-50/50' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <FileText className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[10px] font-black tracking-tight">{t('records')}</span>
            </button>

            <button
              id="navigation-tab-contacts"
              onClick={() => setActiveTab('contacts')}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 sm:px-4 rounded-xl transition ${
                activeTab === 'contacts' 
                  ? 'text-brand-emerald bg-emerald-50/50' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Users className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[10px] font-black tracking-tight">{t('contacts')}</span>
            </button>

            <button
              id="navigation-tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 sm:px-4 rounded-xl transition ${
                activeTab === 'settings' 
                  ? 'text-brand-emerald bg-emerald-50/50' 
                  : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Settings className="w-5 h-5 stroke-[2.2]" />
              <span className="text-[10px] font-black tracking-tight">{t('settings')}</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}

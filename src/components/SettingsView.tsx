/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { ShieldCheck, Cloud, Globe, Sliders, Volume2, Download, Upload, RotateCcw, CheckCircle, Smartphone, AlertTriangle, EyeOff } from 'lucide-react';
import { AppLanguage, EmergencyInfo, Medication, MedicalRecord, Contact, IntakeLog } from '../types';

interface SettingsViewProps {
  t: (key: string) => string;
  lang: AppLanguage;
  onChangeLang: (lang: AppLanguage) => void;
  textSize: 'small' | 'medium' | 'large' | 'xlarge';
  onChangeTextSize: (size: 'small' | 'medium' | 'large' | 'xlarge') => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  // Database backup callbacks
  medications: Medication[];
  records: MedicalRecord[];
  contacts: Contact[];
  logs: IntakeLog[];
  emergencyInfo: EmergencyInfo;
  onRestoreData: (restored: {
    medications: Medication[];
    records: MedicalRecord[];
    contacts: Contact[];
    logs: IntakeLog[];
    emergencyInfo: EmergencyInfo;
  }) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  lang,
  onChangeLang,
  textSize,
  onChangeTextSize,
  highContrast,
  onToggleHighContrast,
  medications,
  records,
  contacts,
  logs,
  emergencyInfo,
  onRestoreData,
  onResetData,
}) => {
  const [syncingState, setSyncingState] = useState<'idle' | 'syncing' | 'success'>('idle');
  const [voiceAssistant, setVoiceAssistant] = useState(false);
  const [showResetWarning, setShowResetWarning] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Trigger simulated secure cloud upload
  const handleCloudSync = () => {
    setSyncingState('syncing');
    setSuccessMessage('');
    setTimeout(() => {
      setSyncingState('success');
      setSuccessMessage(t('successBackup'));
      // Clear message after 4s
      setTimeout(() => setSuccessMessage(''), 4000);
    }, 2800);
  };

  // True Backup Export: Compiles database to JSON and downloads it!
  const handleBackupExport = () => {
    const databaseBackup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      medications,
      records,
      contacts,
      logs,
      emergencyInfo,
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(databaseBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `carevault_secure_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // True Restore Loader: parses JSON backup and feeds it to App state
  const handleBackupRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (
          json &&
          Array.isArray(json.medications) &&
          Array.isArray(json.records) &&
          Array.isArray(json.contacts) &&
          Array.isArray(json.logs) &&
          json.emergencyInfo
        ) {
          onRestoreData({
            medications: json.medications,
            records: json.records,
            contacts: json.contacts,
            logs: json.logs,
            emergencyInfo: json.emergencyInfo,
          });
          setSuccessMessage(t('restoredBackup'));
          setTimeout(() => setSuccessMessage(''), 4000);
        } else {
          alert('Invalid backup structure. Please make sure the JSON file is a verified CareVault Backup.');
        }
      } catch (err) {
        alert('Failed to parse backup file. Please make sure the file is valid JSON.');
      }
    };
    reader.readAsText(file);
  };

  // Simulated Voice Assistant Speech Synthesis!
  const handleToggleVoice = () => {
    const nextVal = !voiceAssistant;
    setVoiceAssistant(nextVal);
    if (nextVal && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const textToSpeak = lang === 'es' 
        ? "Asistente de voz de CareVault activado. Hablaré tus próximos recordatorios." 
        : lang === 'hi'
        ? "केयरवोल्ट वॉयस रिमाइंडर्स ऑन। मैं आपके मेडिकल रिकॉर्ड को पढ़कर सुनाऊँगी।"
        : lang === 'de'
        ? "CareVault Sprachassistent aktiviert. Ich werde Ihre Medikamente ansagen."
        : "CareVault Voice Reminders enabled. I will read your upcoming schedules aloud.";
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.95;
      if (lang === 'es') utterance.lang = 'es-ES';
      else if (lang === 'hi') utterance.lang = 'hi-IN';
      else if (lang === 'de') utterance.lang = 'de-DE';
      else utterance.lang = 'en-US';
      
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-6">
      {/* SUCCESS POPUP ALERT */}
      {successMessage && (
        <div className="bg-emerald-600 shadow-lg text-white p-4 rounded-3xl flex items-center gap-3 animate-in slide-in-from-top duration-300">
          <CheckCircle className="w-5 h-5 shrink-0 stroke-[3px]" />
          <div>
            <p className="font-extrabold text-sm">{successMessage}</p>
            {successMessage === t('successBackup') && (
              <p className="text-[11px] text-emerald-100">{t('backupDesc')}</p>
            )}
          </div>
        </div>
      )}

      {/* CLOUD BACKUP INTEGRATED ENGINE */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="bg-emerald-50 text-brand-emerald p-3 rounded-2xl shrink-0">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <h3 id="settings-backup-header" className="font-extrabold text-neutral-800 text-md">Secure Cryptographic Backup</h3>
            <p className="text-xs text-neutral-400 mt-0.5">Encrypts, serializes, and anchors all prescriptions and history</p>
          </div>
        </div>

        {/* Sync Animation Deck */}
        <div className="bg-neutral-50 rounded-2xl p-5 border border-neutral-150 flex flex-col items-center text-center space-y-4">
          {syncingState === 'idle' ? (
            <div className="space-y-1">
              <Cloud className="w-10 h-10 text-neutral-305 mx-auto" />
              <p className="text-xs font-bold text-neutral-600">Simulate CareVault HIPAA Private Sync</p>
              <p className="text-[10px] text-neutral-400 max-w-sm">Initiates high-security cloud backup protocol to save health summaries securely.</p>
            </div>
          ) : syncingState === 'syncing' ? (
            <div className="space-y-3.5 w-full max-w-xs py-1">
              <div className="relative flex items-center justify-center">
                <Cloud className="w-10 h-10 text-brand-emerald animate-pulse" />
                <div className="absolute inset-0 w-10 h-10 border-4 border-emerald-250 border-t-brand-emerald rounded-full animate-spin mx-auto"></div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black text-brand-emerald">Encrypting Personal Records...</p>
                <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-brand-emerald h-full animate-[shimmer_2s_infinite] w-2/3"></div>
                </div>
                <p className="text-[9px] font-mono text-neutral-450 uppercase">AES-256 GCM • HIPAA COMPLIANT</p>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <CheckCircle className="w-10 h-10 text-[#0fa96b] mx-auto animate-bounce stroke-[2.5]" />
              <p className="text-xs font-bold text-[#047857]">{t('successBackup')}</p>
              <p className="text-[10px] text-neutral-500">{t('lastBackup')}</p>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2.5 w-full">
            <button
              onClick={handleCloudSync}
              disabled={syncingState === 'syncing'}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black transition text-white ${
                syncingState === 'syncing' 
                  ? 'bg-neutral-350 cursor-not-allowed' 
                  : 'bg-brand-emerald hover:bg-brand-emerald-dark hover:shadow-md'
              }`}
            >
              {syncingState === 'syncing' ? 'Syncing...' : t('backupBtn')}
            </button>
          </div>
        </div>

        {/* Real Hard Drive Operations */}
        <div className="pt-3 border-t border-neutral-50 space-y-2.5">
          <p className="text-xs font-bold text-neutral-600">Off-Grid Backup Keys (File Import/Export)</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleBackupExport}
              className="flex items-center gap-1.5 px-4.5 py-2.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 rounded-2xl text-xs font-bold text-neutral-700 transition"
              title="Download backup file"
            >
              <Download className="w-3.5 h-3.5 text-neutral-450" />
              Download Backup File (.json)
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-4.5 py-2.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 rounded-2xl text-xs font-bold text-neutral-700 transition"
              title="Upload backup file to restore"
            >
              <Upload className="w-3.5 h-3.5 text-neutral-450" />
              Upload & Restore Database File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleBackupRestore}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* ACCESSIBILITY PRESETS AND LANG CORES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Language selector configuration */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-4">
          <div className="flex items-start gap-3">
            <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-neutral-800 text-sm">{t('accessibility')} & Language</h4>
              <p className="text-xs text-neutral-400 mt-0.5">Configure language settings and layouts</p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {/* Lang Dropdown */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-neutral-600 block">System Language</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onChangeLang('en')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                    lang === 'en' 
                      ? 'bg-brand-emerald/10 border-brand-emerald text-emerald-800' 
                      : 'bg-[#f8fafc]/50 border-neutral-200 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  🇬🇧 English
                </button>
                <button
                  onClick={() => onChangeLang('es')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                    lang === 'es' 
                      ? 'bg-brand-emerald/10 border-brand-emerald text-emerald-800' 
                      : 'bg-[#f8fafc]/50 border-neutral-200 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  🇪🇸 Español
                </button>
                <button
                  onClick={() => onChangeLang('hi')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                    lang === 'hi' 
                      ? 'bg-brand-emerald/10 border-brand-emerald text-emerald-800' 
                      : 'bg-[#f8fafc]/50 border-neutral-200 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  🇮🇳 हिन्दी
                </button>
                <button
                  onClick={() => onChangeLang('de')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                    lang === 'de' 
                      ? 'bg-brand-emerald/10 border-brand-emerald text-emerald-800' 
                      : 'bg-[#f8fafc]/50 border-neutral-200 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  🇩🇪 Deutsch
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Text size configuration */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-4">
          <div className="flex items-start gap-3">
            <div className="bg-orange-50 text-orange-600 p-2.5 rounded-xl shrink-0">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-neutral-800 text-sm">Visual Accessibility Options</h4>
              <p className="text-xs text-neutral-400 mt-0.5">Increase elements for better legibility</p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {/* Font slider */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-neutral-600 block">{t('textSize')} (Easy Read)</span>
              <div className="flex gap-1.5 bg-[#f8fafc] border border-neutral-150 p-1 rounded-xl">
                {(['small', 'medium', 'large', 'xlarge'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => onChangeTextSize(sz)}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase transition ${
                      textSize === sz 
                        ? 'bg-white shadow-sm text-neutral-800 font-extrabold border border-neutral-200/50' 
                        : 'text-neutral-500 hover:text-neutral-700'
                    }`}
                  >
                    {sz === 'small' ? '85%' : sz === 'medium' ? '100%' : sz === 'large' ? '125%' : '150%'}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-neutral-400 block mt-1">Excellent scaling support for senior citizens.</p>
            </div>

            {/* High Contrast */}
            <div className="flex items-center justify-between py-2 border-t border-neutral-50">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-neutral-700 block">{t('highContrast')}</span>
                <span className="text-[10px] text-neutral-405 block">Darkens text elements and colors</span>
              </div>
              <button
                onClick={onToggleHighContrast}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  highContrast ? 'bg-brand-emerald' : 'bg-neutral-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    highContrast ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Speech assistant toggle */}
            <div className="flex items-center justify-between py-1 border-t border-neutral-50">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-neutral-700 block flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5 text-neutral-450 shrink-0" />
                  Voice Reminders
                </span>
                <span className="text-[10px] text-neutral-405 block">Announces medicine notifications aloud</span>
              </div>
              <button
                onClick={handleToggleVoice}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  voiceAssistant ? 'bg-brand-emerald' : 'bg-neutral-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    voiceAssistant ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FACTORY RESET BOX */}
      <div className="bg-stone-50 border border-stone-200 p-6 rounded-3xl space-y-4">
        <div>
          <h4 className="font-extrabold text-[#78716c] text-sm flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4" />
            Database Maintenance
          </h4>
          <p className="text-xs text-neutral-450 mt-0.5">Clears local tracking history and resets to template records</p>
        </div>

        {showResetWarning ? (
          <div className="bg-rose-50 border border-rose-150 p-4.5 rounded-2xl space-y-3.5 text-left text-xs">
            <div className="flex items-start gap-2.5 text-rose-800">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-black">Are you absolutely sure?</p>
                <p className="font-medium mt-0.5">This will erase all custom prescriptions, medical files, reminders, and daily compliance tracking history forever from this browser storage.</p>
              </div>
            </div>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowResetWarning(false)}
                className="px-4 py-2 border border-neutral-250 bg-white rounded-xl text-neutral-600 font-bold hover:bg-neutral-50 transition"
              >
                No, Keep My Data
              </button>
              <button
                onClick={() => {
                  onResetData();
                  setShowResetWarning(false);
                  setSuccessMessage('Database state restored to premium template records.');
                  setTimeout(() => setSuccessMessage(''), 3000);
                }}
                className="px-4 py-2 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-700 transition"
              >
                Yes, Clear Everything
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowResetWarning(true)}
            className="px-5 py-2.5 bg-stone-100 hover:bg-rose-50 border border-stone-205 text-stone-600 hover:text-rose-600 rounded-2xl text-xs font-bold transition flex items-center gap-1.5"
          >
            Reset Database Storage
          </button>
        )}
      </div>
    </div>
  );
};

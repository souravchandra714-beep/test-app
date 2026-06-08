/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Pill, Activity, Plus, ShieldAlert, FileText, ArrowRight, CheckCircle2, Phone, Sparkles } from 'lucide-react';
import { Medication, IntakeLog, MedicalRecord } from '../types';
import { motion } from 'motion/react';

interface DashboardViewProps {
  t: (key: string) => string;
  lang: string;
  medications: Medication[];
  logs: IntakeLog[];
  records: MedicalRecord[];
  onAddMedicine: () => void;
  onAddRecord: () => void;
  onToggleTake: (medId: string, time: string, status: 'taken' | 'missed') => void;
  onNavigate: (tab: 'dashboard' | 'medicines' | 'records' | 'contacts' | 'settings') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  t,
  lang,
  medications,
  logs,
  records,
  onAddMedicine,
  onAddRecord,
  onToggleTake,
  onNavigate,
}) => {
  // Format today's date dynamically mirroring the visual: "TODAY • TUESDAY, JUN 9"
  const getFormattedDate = (): string => {
    const d = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric' };
    const locale = lang === 'es' ? 'es-ES' : lang === 'de' ? 'de-DE' : lang === 'hi' ? 'hi-IN' : 'en-US';
    let formatted = d.toLocaleDateString(locale, options).toUpperCase();
    
    // Hindi/ES translation cleanups
    return `${lang === 'hi' ? 'आज' : lang === 'es' ? 'HOY' : lang === 'de' ? 'HEUTE' : 'TODAY'} • ${formatted}`;
  };

  // Get current date string formatted as YYYY-MM-DD
  const getTodayDateStr = (): string => {
    return new Date().toISOString().split('T')[0];
  };

  const todayStr = getTodayDateStr();

  // Filter medications active today
  const activeMeds = medications.filter((m) => {
    if (!m.isActive) return false;
    if (m.startDate && m.startDate > todayStr) return false;
    if (m.endDate && m.endDate < todayStr) return false;
    return true;
  });

  // Calculate today's schedule items: medicine + scheduled time
  const scheduledItems: Array<{ med: Medication; time: string; key: string; taken: boolean }> = [];
  activeMeds.forEach((m) => {
    m.times.forEach((t) => {
      // Check if logged as taken/missed today
      const logKey = `log-${m.id}-${t}-${todayStr}`;
      const log = logs.find((l) => l.id === logKey || (l.medicationId === m.id && l.scheduledTime === t && l.timestamp.startsWith(todayStr)));
      scheduledItems.push({
        med: m,
        time: t,
        key: `${m.id}-${t}`,
        taken: log?.status === 'taken',
      });
    });
  });

  // Sort scheduled items by time
  scheduledItems.sort((a, b) => a.time.localeCompare(b.time));

  const totalToday = scheduledItems.length;
  const takenToday = scheduledItems.filter((i) => i.taken).length;
  const adherencePercent = totalToday > 0 ? Math.round((takenToday / totalToday) * 100) : 100;
  const allCompleted = totalToday > 0 && takenToday === totalToday;

  return (
    <div className="space-y-6">
      {/* 🚀 IMAGE REPRODUCTION WIDGET - THE EMERALD CARD */}
      <div 
        id="dashboard-adherence-card"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0fa96b] to-[#087f50] text-white p-6 shadow-xl shadow-emerald-900/10"
      >
        {/* Floating pill/leave decoration animations simulating the picture */}
        <div className="absolute top-4 right-12 w-24 h-24 pointer-events-none opacity-45">
          <svg viewBox="0 0 100 100" className="w-full h-full animate-pulse">
            {/* Pill illustration matching the image */}
            <g transform="rotate(35, 60, 40) translate(25, -5)">
              <rect x="15" y="4" width="40" height="15" rx="7.5" fill="#fecdd3" opacity="0.9" />
              <rect x="35" y="4" width="20" height="15" rx="0" fill="#f87171" />
              <rect x="42" y="4" width="13" height="15" rx="7.5" fill="#f87171" />
            </g>
            <g transform="rotate(-25, 20, 30) translate(30, 48)">
              <rect x="0" y="0" width="30" height="11" rx="5.5" fill="#a7f3d0" />
              <rect x="15" y="0" width="15" height="11" fill="#10b981" />
              <rect x="20" y="0" width="10" height="11" rx="5.5" fill="#10b981" />
            </g>
            {/* Tiny seeds/leaves */}
            <path d="M75,15 Q82,10 75,25 Q68,20 75,15" fill="#fca5a5" transform="rotate(10, 75, 15)" />
            <path d="M12,50 Q18,44 14,58 Q8,54 12,50" fill="#a7f3d0" />
            <path d="M85,75 Q92,72 88,82 Q81,80 85,75" fill="#fecdd3" />
          </svg>
        </div>

        {/* Date header */}
        <div id="card-date-header" className="text-emerald-100 font-bold text-xs tracking-widest uppercase mb-4 opacity-90">
          {getFormattedDate()}
        </div>

        {/* Dynamic header reflecting adherence status */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5 max-w-xs md:max-w-md">
            <h2 id="card-status-title" className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              {allCompleted || totalToday === 0 ? t('allCaughtUp') : t('upcomingMeds')}
            </h2>
            <p id="card-status-subtitle" className="text-emerald-100/90 text-sm md:text-base font-medium flex items-center gap-1.5">
              {allCompleted || totalToday === 0 ? (
                <>
                  {t('allDone')}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 shrink-0 animate-bounce" />
                  {takenToday} of {totalToday} completed for today
                </>
              )}
            </p>
          </div>

          {/* Adherence Percentage Ring */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/15">
            <div className="relative flex items-center justify-center w-16 h-16">
              {/* SVG Ring */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  className="stroke-emerald-800/40"
                  strokeWidth="5"
                  fill="transparent"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  className="stroke-white transition-all duration-700 ease-out"
                  strokeWidth="5"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 26}
                  strokeDashoffset={2 * Math.PI * 26 * (1 - adherencePercent / 100)}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-sm font-black tracking-tight">{adherencePercent}%</span>
            </div>
            <div>
              <span className="block font-bold text-[10px] tracking-widest text-emerald-200 uppercase leading-none mb-1">
                {t('adherence')}
              </span>
              <span className="font-extrabold text-lg block leading-none">
                {allCompleted ? '100% Correct' : `${adherencePercent}% Today`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK QUICK-ACTIONS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          id="action-btn-add-med"
          onClick={onAddMedicine}
          className="bg-white hover:bg-neutral-50 border border-neutral-100 p-4 rounded-2xl flex flex-col items-start gap-2.5 transition text-left group"
        >
          <div className="bg-emerald-50 text-brand-emerald p-2.5 rounded-xl group-hover:scale-105 transition duration-200">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <span className="block font-bold text-sm text-neutral-800">{t('addMedicine')}</span>
            <span className="text-neutral-400 text-xs mt-0.5 block">Config reminders</span>
          </div>
        </button>

        <button
          id="action-btn-add-rec"
          onClick={onAddRecord}
          className="bg-white hover:bg-neutral-50 border border-neutral-100 p-4 rounded-2xl flex flex-col items-start gap-2.5 transition text-left group"
        >
          <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl group-hover:scale-105 transition duration-200">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="block font-bold text-sm text-neutral-800">{t('addRecord')}</span>
            <span className="text-neutral-400 text-xs mt-0.5 block">Upload report / Rx</span>
          </div>
        </button>

        <button
          id="action-btn-emergency"
          onClick={() => onNavigate('contacts')}
          className="bg-[#fff1f2] hover:bg-[#ffe4e6] border border-red-100 p-4 rounded-2xl flex flex-col items-start gap-2.5 transition text-left group"
        >
          <div className="bg-[#ffe4e6] text-rose-600 p-2.5 rounded-xl group-hover:scale-110 transition duration-200">
            <Phone className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="block font-bold text-sm text-rose-700">{t('emergencyHelp')}</span>
            <span className="text-rose-500/80 text-xs mt-0.5 block">One-tap emergency</span>
          </div>
        </button>

        <button
          id="action-btn-records-tab"
          onClick={() => onNavigate('records')}
          className="bg-white hover:bg-neutral-50 border border-neutral-100 p-4 rounded-2xl flex flex-col items-start gap-2.5 transition text-left group"
        >
          <div className="bg-amber-50 text-amber-600 p-2.5 rounded-xl group-hover:scale-105 transition duration-200">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="block font-bold text-sm text-neutral-800">{t('records')}</span>
            <span className="text-neutral-400 text-xs mt-0.5 block">{records.length} docs stored</span>
          </div>
        </button>
      </div>

      {/* TWO COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scheduled Checklist */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-neutral-100 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 id="schedule-section-title" className="text-lg font-bold text-neutral-800 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-brand-emerald" />
                {t('activeSchedule')}
              </h3>
              <p className="text-xs text-neutral-400">Medication checkoff logs for today</p>
            </div>
            <button 
              onClick={() => onNavigate('medicines')}
              className="text-brand-emerald hover:text-brand-emerald/90 text-xs font-bold flex items-center gap-1 transition"
            >
              See Full Plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {scheduledItems.length === 0 ? (
            <div className="text-center py-10 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
              <Pill className="w-10 h-10 text-neutral-300 mx-auto mb-2.5" />
              <p className="text-neutral-500 text-sm font-medium">{t('noMedicines')}</p>
              <button
                onClick={onAddMedicine}
                className="mt-3 text-xs font-bold text-white bg-brand-emerald hover:bg-brand-emerald/90 px-4 py-2 rounded-xl transition"
              >
                + {t('addMedicine')}
              </button>
            </div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto app-scrollbar pr-1">
              {scheduledItems.map((item, idx) => {
                const instructionsLabel = item.med.instructions !== 'None' 
                  ? t(item.med.instructions.toLowerCase().replace(' ', '_')) 
                  : '';
                return (
                  <div
                    key={item.key}
                    id={`schedule-item-${item.med.id}-${item.time}`}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition duration-150 ${
                      item.taken
                        ? 'bg-emerald-50/50 border-emerald-100/80 hover:bg-emerald-50'
                        : 'bg-white border-neutral-100 hover:border-neutral-200'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`p-3 rounded-xl shrink-0 ${
                        item.taken 
                          ? 'bg-brand-emerald/10 text-brand-emerald' 
                          : 'bg-neutral-100 text-neutral-500'
                      }`}>
                        <Pill className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-neutral-800 truncate">
                            {item.med.name}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-neutral-100 text-neutral-550 border border-neutral-200/50 uppercase tracking-wider shrink-0 font-mono">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-550 mt-0.5 flex flex-wrap items-center gap-1.5 divide-x divide-neutral-200">
                          <span className="font-bold text-neutral-700">{item.med.dosage}</span>
                          {instructionsLabel && (
                            <span className="pl-1.5 text-orange-600 font-semibold text-[11px]">
                              {instructionsLabel}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.taken ? (
                        <button
                          onClick={() => onToggleTake(item.med.id, item.time, 'missed')}
                          className="px-3.5 py-1.5 rounded-xl border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-100/50 text-xs font-bold transition flex items-center gap-1 shrink-0"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          Taken
                        </button>
                      ) : (
                        <button
                          onClick={() => onToggleTake(item.med.id, item.time, 'taken')}
                          className="px-3.5 py-1.5 rounded-xl text-white bg-brand-emerald hover:bg-brand-emerald-dark text-xs font-bold transition shrink-0"
                        >
                          {t('markTaken')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent document files list summary */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 id="recent-docs-title" className="text-lg font-bold text-neutral-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  {t('recordPrescriptions')}
                </h3>
                <p className="text-xs text-neutral-400">Recently uploaded medical documents</p>
              </div>
            </div>

            {records.length === 0 ? (
              <div className="text-center py-8 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
                <FileText className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                <p className="text-neutral-500 text-xs font-medium">{t('noRecords')}</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {records.slice(0, 3).map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => onNavigate('records')}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-neutral-105 hover:border-blue-200 hover:bg-blue-50/20 cursor-pointer transition text-left"
                  >
                    <div className={`p-2.5 rounded-xl shrink-0 ${
                      doc.type === 'prescription' 
                        ? 'bg-emerald-50 text-brand-emerald' 
                        : doc.type === 'report' 
                        ? 'bg-blue-50 text-blue-600' 
                        : 'bg-purple-50 text-purple-600'
                    }`}>
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block font-bold text-xs text-neutral-700 truncate leading-tight">
                        {doc.title}
                      </span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5 font-mono">
                        {doc.uploadDate} • {doc.fileSize || '150 KB'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('records')}
            className="w-full text-center text-xs font-bold text-neutral-550 border border-neutral-200 hover:border-neutral-300 py-3 rounded-2xl flex items-center justify-center gap-1.5 hover:bg-neutral-50 transition"
          >
            Access All Health Folders <ArrowRight className="w-3.5 h-3.5 text-neutral-450" />
          </button>
        </div>
      </div>
    </div>
  );
};

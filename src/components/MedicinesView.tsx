/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Pill, Plus, Calendar, Clock, AlertTriangle, CheckCircle, Trash2, ShieldCheck, Heart, CirclePlus, ClipboardList, Info, Search } from 'lucide-react';
import { Medication, IntakeLog } from '../types';

interface MedicinesViewProps {
  t: (key: string) => string;
  medications: Medication[];
  logs: IntakeLog[];
  onAddMedicine: (med: Omit<Medication, 'id' | 'isActive'>) => void;
  onDeleteMedicine: (id: string) => void;
  onToggleActive: (id: string) => void;
}

export const MedicinesView: React.FC<MedicinesViewProps> = ({
  t,
  medications,
  logs,
  onAddMedicine,
  onDeleteMedicine,
  onToggleActive,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form fields
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'twice_daily' | 'three_daily' | 'weekly' | 'custom'>('daily');
  const [category, setCategory] = useState<'Pill' | 'Syrup' | 'Injection' | 'Capsule' | 'Inhaler' | 'Drops' | 'Other'>('Pill');
  const [instructions, setInstructions] = useState<'Before Food' | 'After Food' | 'With Food' | 'Empty Stomach' | 'None'>('None');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Handle frequency changes to auto-suggest appropriate reminder times
  const handleFrequencyChange = (freq: 'daily' | 'twice_daily' | 'three_daily' | 'weekly' | 'custom') => {
    setFrequency(freq);
    if (freq === 'daily' || freq === 'weekly') {
      setTimes(['08:00']);
    } else if (freq === 'twice_daily') {
      setTimes(['08:00', '20:00']);
    } else if (freq === 'three_daily') {
      setTimes(['08:00', '14:00', '20:00']);
    } else {
      setTimes(['08:00']);
    }
  };

  // Add a specific reminder time slot
  const handleAddTimeSlot = () => {
    if (times.length < 6) {
      setTimes([...times, '12:00']);
    }
  };

  // Update a specific time slot
  const handleTimeChange = (index: number, val: string) => {
    const updated = [...times];
    updated[index] = val;
    setTimes(updated);
  };

  // Remove a reminder time slot
  const handleRemoveTimeSlot = (index: number) => {
    if (times.length > 1) {
      setTimes(times.filter((_, idx) => idx !== index));
    }
  };

  // Submit new medicine
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter the medication name');
      return;
    }
    if (!dosage.trim()) {
      setErrorMsg('Please specify the dosage quantity (e.g. 1 Tablet)');
      return;
    }

    onAddMedicine({
      name,
      dosage,
      frequency,
      times,
      category,
      instructions,
      startDate,
      endDate,
      notes,
    });

    // Reset Form
    setName('');
    setDosage('');
    setFrequency('daily');
    setCategory('Pill');
    setInstructions('None');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setTimes(['08:00']);
    setNotes('');
    setErrorMsg('');
    setShowAddForm(false);
  };

  // Generate compliance grid data for the last 7 days!
  const renderComplianceHistory = () => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      // Calculate taking statistics for that day
      // Active medications on that day
      const medsOnDay = medications.filter((m) => {
        if (!m.isActive) return false;
        if (m.startDate && m.startDate > dateStr) return false;
        if (m.endDate && m.endDate < dateStr) return false;
        return true;
      });

      const totalExpected = medsOnDay.reduce((acc, m) => acc + m.times.length, 0);
      const takenCount = logs.filter((l) => l.timestamp.startsWith(dateStr) && l.status === 'taken').length;
      
      let complianceColor = 'bg-neutral-100 hover:bg-neutral-200';
      let adherenceText = '0%';
      let textColor = 'text-neutral-400';

      if (totalExpected > 0) {
        const percent = Math.round((takenCount / totalExpected) * 100);
        adherenceText = `${percent}%`;
        if (percent === 100) {
          complianceColor = 'bg-emerald-600 hover:bg-emerald-700 text-white';
          textColor = 'text-emerald-700 font-extrabold';
        } else if (percent > 40) {
          complianceColor = 'bg-emerald-100 border border-emerald-300 text-emerald-800';
          textColor = 'text-emerald-600 font-bold';
        } else if (percent > 0) {
          complianceColor = 'bg-orange-100 border border-orange-200 text-orange-850';
          textColor = 'text-orange-600 font-bold';
        } else {
          complianceColor = 'bg-rose-50 border border-rose-200 text-rose-800 animate-pulse';
          textColor = 'text-rose-600 font-bold';
        }
      }

      const weekdayLabel = d.toLocaleDateString(undefined, { weekday: 'narrow' });
      const dayNum = d.getDate();

      days.push({
        dateStr,
        weekdayLabel,
        dayNum,
        color: complianceColor,
        adherenceText,
        textColor,
        totalExpected,
        takenCount
      });
    }

    return (
      <div className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-4">
        <div>
          <h3 className="font-bold text-neutral-800 text-md flex items-center gap-2">
            <Heart className="w-5 h-5 text-neutral-600 shrink-0" />
            {t('complianceMeter')}
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">{t('complianceDescription')}</p>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day, index) => (
            <div key={day.dateStr} className="text-center flex flex-col items-center">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">{day.weekdayLabel}</span>
              <div 
                className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center transition shadow-sm ${day.color}`}
                title={`${day.dayNum}: ${day.takenCount}/${day.totalExpected} taken (${day.adherenceText})`}
              >
                <span className="text-xs font-black">{day.dayNum}</span>
              </div>
              <span className={`text-[9px] mt-1.5 font-semibold ${day.textColor}`}>{day.adherenceText}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const filteredMedications = medications.filter((med) => {
    const q = searchQuery.toLowerCase();
    return (
      med.name.toLowerCase().includes(q) ||
      med.category.toLowerCase().includes(q) ||
      (med.notes && med.notes.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Dynamic Adherence heatmap */}
      {renderComplianceHistory()}

      {/* RETAIN HEADING & BUTTON */}
      <div className="flex items-center justify-between">
        <div>
          <h2 id="medicines-main-header" className="text-xl font-extrabold text-neutral-800 tracking-tight">{t('registeredMeds')}</h2>
          <p className="text-xs text-neutral-400">Total {medications.length} active prescriptions tracked</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-brand-emerald hover:bg-brand-emerald-dark text-white px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-1.5 shadow-md shadow-emerald-900/10"
        >
          {showAddForm ? t('cancel') : <><Plus className="w-4 h-4 shrink-0" /> {t('addMedicine')}</>}
        </button>
      </div>

      {/* Search Input bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('searchPlaceholderMeds') || "Search medicines by name, category, or notes..."}
          className="w-full bg-white border border-neutral-150 pl-11 pr-4 py-3 rounded-2xl text-sm transition outline-none focus:border-neutral-350"
        />
      </div>

      {/* Record Addition Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-brand-emerald"></div>
          <div>
            <h3 className="font-bold text-neutral-800 text-sm">Configure Reminder Scheduler</h3>
            <p className="text-xs text-neutral-450">Set dosage times, frequencies, and timing instructions</p>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Med Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('medicineName')} *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paracetamol, Metformin"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            {/* Dosage */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('dosage')} *</label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g. 500mg, 1 Capsule, 10ml, 2 drops"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            {/* Pill Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('category')}</label>
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              >
                <option value="Pill">{t('pill')}</option>
                <option value="Capsule">{t('capsule')}</option>
                <option value="Syrup">{t('syrup')}</option>
                <option value="Injection">{t('injection')}</option>
                <option value="Inhaler">{t('inhaler')}</option>
                <option value="Drops">{t('drops')}</option>
                <option value="Other">{t('other')}</option>
              </select>
            </div>

            {/* Food instructions */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('instructions')}</label>
              <select
                value={instructions}
                onChange={(e: any) => setInstructions(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              >
                <option value="None">{t('none')}</option>
                <option value="Before Food">{t('beforeFood')}</option>
                <option value="After Food">{t('afterFood')}</option>
                <option value="With Food">{t('withFood')}</option>
                <option value="Empty Stomach">{t('emptyStomach')}</option>
              </select>
            </div>

            {/* Frequency Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('frequency')}</label>
              <select
                value={frequency}
                onChange={(e: any) => handleFrequencyChange(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              >
                <option value="daily">{t('daily')}</option>
                <option value="twice_daily">{t('twice_daily')}</option>
                <option value="three_daily">{t('three_daily')}</option>
                <option value="weekly">{t('weekly')}</option>
                <option value="custom">{t('custom')}</option>
              </select>
            </div>

            {/* Dynamic reminder times */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-neutral-700">{t('times')}</label>
                {times.length < 5 && (
                  <button
                    type="button"
                    onClick={handleAddTimeSlot}
                    className="text-brand-emerald text-xs font-bold flex items-center gap-0.5 hover:underline"
                  >
                    + Add Time
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {times.map((tVal, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 bg-neutral-50 border border-neutral-200 p-2 rounded-xl">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                    <input
                      type="time"
                      value={tVal}
                      onChange={(e) => handleTimeChange(idx, e.target.value)}
                      className="text-xs bg-transparent border-none outline-none font-medium font-mono"
                    />
                    {times.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTimeSlot(idx)}
                        className="text-neutral-400 hover:text-rose-500 font-bold text-xs pl-1"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Dates range */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('startDate')}</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-neutral-50 text-sm px-4 py-2.5 rounded-2xl border border-neutral-200 focus:border-brand-emerald transition outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('endDate')}</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-neutral-50 text-sm px-4 py-2.5 rounded-2xl border border-neutral-200 focus:border-brand-emerald transition outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block">{t('notes')}</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Take with warm water. Avoid dairy 2 hours before/after."
              rows={2}
              className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold text-neutral-550 border border-neutral-200 hover:bg-neutral-50 transition"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl text-xs font-black text-white bg-brand-emerald hover:bg-brand-emerald-dark transition shadow-md shadow-emerald-950/10"
            >
              {t('save')}
            </button>
          </div>
        </form>
      )}

      {/* Medicines active list */}
      <div className="space-y-3">
        {medications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-neutral-100">
            <Pill className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-neutral-500 font-bold block">{t('noMedicines')}</p>
          </div>
        ) : filteredMedications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-neutral-100">
            <Search className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-neutral-500 font-bold block">No medicines found matching "{searchQuery}"</p>
          </div>
        ) : (
          filteredMedications.map((med) => {
            const timeStr = med.times.join(' • ');
            const instKey = med.instructions !== 'None' ? med.instructions.toLowerCase().replace(' ', '_') : '';
            return (
              <div
                key={med.id}
                id={`medicine-card-${med.id}`}
                className={`bg-white rounded-3xl p-5 border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  med.isActive ? 'border-neutral-100 hover:border-neutral-200' : 'border-neutral-200/60 opacity-65 bg-neutral-50/50'
                }`}
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className={`p-3.5 rounded-2xl shrink-0 ${
                    med.isActive ? 'bg-emerald-50 text-brand-emerald' : 'bg-neutral-100 text-neutral-400'
                  }`}>
                    <Pill className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="font-extrabold text-neutral-850 text-md truncate leading-tight">
                        {med.name}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold bg-[#ecfdf5] border border-emerald-100 text-[#047857] px-2.5 py-0.5 rounded-full font-mono">
                        {med.category}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-550 flex flex-wrap items-center gap-1.5 divide-x divide-neutral-200 leading-tight">
                      <span className="font-extrabold text-neutral-750">{med.dosage}</span>
                      <span className="pl-1.5 font-bold text-neutral-600">{t(med.frequency)}</span>
                      {instKey && (
                        <span className="pl-1.5 text-orange-600 font-black">
                          {t(instKey)}
                        </span>
                      )}
                    </p>

                    <div className="flex items-center gap-1.5 text-neutral-450 text-xs font-mono pt-1">
                      <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span className="font-bold text-neutral-600">{timeStr}</span>
                    </div>

                    {med.notes && (
                      <div className="text-xs text-neutral-500 bg-neutral-50/80 px-3 py-1.5 rounded-xl border border-neutral-100 mt-2 italic flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 text-neutral-450 shrink-0 mt-0.5" />
                        <span>{med.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0 pt-2 md:pt-0 border-t border-neutral-50 md:border-t-0">
                  <button
                    onClick={() => onToggleActive(med.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      med.isActive 
                        ? 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-700' 
                        : 'bg-emerald-50 border-emerald-100 hover:bg-emerald-100 text-brand-emerald'
                    }`}
                  >
                    {med.isActive ? 'Pause REM' : 'Activate'}
                  </button>
                  <button
                    onClick={() => onDeleteMedicine(med.id)}
                    className="p-2 border border-neutral-100 hover:border-rose-200 hover:bg-rose-50 text-neutral-400 hover:text-rose-500 rounded-xl transition"
                    title="Delete Prescription reminder"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Plus, ShieldAlert, Heart, Trash2, Activity, User, ClipboardList, Info, AlertOctagon } from 'lucide-react';
import { Contact, EmergencyInfo } from '../types';

interface ContactsViewProps {
  t: (key: string) => string;
  contacts: Contact[];
  emergencyInfo: EmergencyInfo;
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onDeleteContact: (id: string) => void;
  onUpdateEmergencyInfo: (info: EmergencyInfo) => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  t,
  contacts,
  emergencyInfo,
  onAddContact,
  onDeleteContact,
  onUpdateEmergencyInfo,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEmergencyEdit, setShowEmergencyEdit] = useState(false);

  // Form states for Care Contacts
  const [newContactName, setNewContactName] = useState('');
  const [newContactRole, setNewContactRole] = useState<'doctor' | 'hospital' | 'emergency'>('doctor');
  const [newContactSpecialty, setNewContactSpecialty] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactAddress, setNewContactAddress] = useState('');
  const [newContactNotes, setNewContactNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Emergency Profile Edit states
  const [editBloodGroup, setEditBloodGroup] = useState(emergencyInfo.bloodGroup);
  const [editAllergies, setEditAllergies] = useState(emergencyInfo.allergies);
  const [editConditions, setEditConditions] = useState(emergencyInfo.conditions);
  const [editMedications, setEditMedications] = useState(emergencyInfo.medications);
  const [editEmergencyName, setEditEmergencyName] = useState(emergencyInfo.emergencyContactName);
  const [editEmergencyPhone, setEditEmergencyPhone] = useState(emergencyInfo.emergencyContactPhone);
  const [editEmergencyRelation, setEditEmergencyRelation] = useState(emergencyInfo.emergencyContactRelation);

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) {
      setErrorMsg('Please specify a contact or establishment name.');
      return;
    }
    if (!newContactPhone.trim()) {
      setErrorMsg('Please enter a telephone dialing number');
      return;
    }

    onAddContact({
      name: newContactName,
      role: newContactRole,
      specialty: newContactSpecialty.trim() || undefined,
      phone: newContactPhone,
      email: newContactEmail.trim() || undefined,
      address: newContactAddress.trim() || undefined,
      notes: newContactNotes.trim() || undefined,
    });

    // Reset Form
    setNewContactName('');
    setNewContactRole('doctor');
    setNewContactSpecialty('');
    setNewContactPhone('');
    setNewContactEmail('');
    setNewContactAddress('');
    setNewContactNotes('');
    setErrorMsg('');
    setShowAddForm(false);
  };

  const handleSaveEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateEmergencyInfo({
      bloodGroup: editBloodGroup,
      allergies: editAllergies,
      conditions: editConditions,
      medications: editMedications,
      emergencyContactName: editEmergencyName,
      emergencyContactPhone: editEmergencyPhone,
      emergencyContactRelation: editEmergencyRelation,
    });
    setShowEmergencyEdit(false);
  };

  return (
    <div className="space-y-6">
      {/* 🚨 CRITICAL PARAMEDIC GLANCE EMERGENCY WIDGET */}
      <div className="bg-gradient-to-br from-[#fff1f2] to-rose-50 border border-rose-200/80 rounded-3xl p-6 shadow-sm space-y-6 relative overflow-hidden">
        {/* Pulsing visual cues */}
        <div className="absolute top-4 right-4 w-3.5 h-3.5 bg-rose-500 rounded-full animate-ping"></div>
        <div className="absolute top-4 right-4 w-3.5 h-3.5 bg-rose-600 rounded-full"></div>

        <div className="flex items-start gap-4">
          <div className="bg-rose-100 text-rose-600 p-3 rounded-2xl shrink-0 animate-bounce">
            <ShieldAlert className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="font-extrabold text-rose-950 text-md">{t('emergencyHelp')} & Paramedic Glance</h3>
            <p className="text-xs text-rose-800/80 mt-0.5 leading-relaxed">
              {t('emergencyText')}
            </p>
          </div>
        </div>

        {/* Paramedic Critical Sheet */}
        {showEmergencyEdit ? (
          <form onSubmit={handleSaveEmergency} className="bg-white/90 backdrop-blur-sm border border-rose-150 p-5 rounded-2xl space-y-4 text-left">
            <h4 className="font-bold text-neutral-800 text-xs uppercase tracking-wider">Edit Emergency Medical Sheet</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-neutral-600">{t('bloodType')}</label>
                <input
                  type="text"
                  value={editBloodGroup}
                  onChange={(e) => setEditBloodGroup(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl outline-none focus:border-rose-300 border border-neutral-200 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-600">{t('allergies')}</label>
                <input
                  type="text"
                  value={editAllergies}
                  onChange={(e) => setEditAllergies(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl outline-none focus:border-rose-300 border border-neutral-200 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-600">{t('chronicConditions')}</label>
                <input
                  type="text"
                  value={editConditions}
                  onChange={(e) => setEditConditions(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl outline-none focus:border-rose-300 border border-neutral-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-600">Active Daily Medications</label>
                <input
                  type="text"
                  value={editMedications}
                  onChange={(e) => setEditMedications(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl outline-none focus:border-rose-300 border border-neutral-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-600">Contact Person Name</label>
                <input
                  type="text"
                  value={editEmergencyName}
                  onChange={(e) => setEditEmergencyName(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl outline-none focus:border-rose-300 border border-neutral-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-600">Contact Person Phone</label>
                <input
                  type="text"
                  value={editEmergencyPhone}
                  onChange={(e) => setEditEmergencyPhone(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl outline-none focus:border-rose-300 border border-neutral-200"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="font-bold text-neutral-600">Emergency Relation (e.g. Daughter, Spouse)</label>
                <input
                  type="text"
                  value={editEmergencyRelation}
                  onChange={(e) => setEditEmergencyRelation(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl outline-none focus:border-rose-300 border border-neutral-200"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowEmergencyEdit(false)}
                className="px-4 py-2 border border-neutral-200 rounded-xl hover:bg-neutral-50 text-xs font-bold text-neutral-600 transition"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-white bg-rose-600 hover:bg-rose-700 rounded-xl text-xs font-black transition"
              >
                {t('save')}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/85 backdrop-blur-sm border border-rose-100 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-black text-rose-500 tracking-wider block">{t('bloodType')}</span>
                <span className="text-md font-extrabold text-[#991b1b] mt-1 block">{emergencyInfo.bloodGroup}</span>
              </div>
              <span className="text-[9px] text-neutral-400 block mt-2 font-medium">Glance verified</span>
            </div>

            <div className="bg-white/85 backdrop-blur-sm border border-rose-100 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-black text-rose-500 tracking-wider block">{t('allergies')}</span>
                <span className="text-sm font-extrabold text-[#991b1b] mt-1 block line-clamp-2">{emergencyInfo.allergies}</span>
              </div>
              <span className="text-[9px] text-red-750 font-black block mt-2">🚨 SEVERE CAUTION</span>
            </div>

            <div className="bg-white/85 backdrop-blur-sm border border-rose-100 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-black text-rose-500 tracking-wider block">{t('chronicConditions')}</span>
                <span className="text-xs font-bold text-neutral-850 mt-1 block line-clamp-2">{emergencyInfo.conditions}</span>
              </div>
              <span className="text-[9px] text-neutral-400 block mt-2 font-sans">Diagnosis listed</span>
            </div>

            <div className="bg-white/85 backdrop-blur-sm border border-rose-100 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-black text-rose-500 tracking-wider block">{t('emergencyContact')}</span>
                <span className="text-sm font-extrabold text-neutral-850 mt-0.5 block truncate">{emergencyInfo.emergencyContactName}</span>
                <span className="text-[11px] text-neutral-500 font-medium font-mono block mt-0.5">{emergencyInfo.emergencyContactPhone}</span>
              </div>
              <span className="text-[10px] text-rose-650 font-extrabold mt-2 block tracking-tight uppercase">({emergencyInfo.emergencyContactRelation})</span>
            </div>
          </div>
        )}

        {/* Emergency Action triggers */}
        {!showEmergencyEdit && (
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              id="emergency-dial-btn"
              href={`tel:${emergencyInfo.emergencyContactPhone}`}
              className="px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition flex items-center justify-center gap-2 shadow-lg shadow-rose-950/20 shadow-inner shrink-0"
            >
              <Phone className="w-4 h-4 text-white shrink-0 animate-bounce" />
              CALL PRIMARY CONTACT
            </a>

            <a
              href="tel:911"
              className="px-5 py-3.5 border border-rose-200 text-rose-700 font-bold text-xs rounded-2xl bg-white hover:bg-rose-100/50 transition flex items-center justify-center gap-1.5 shrink-0"
            >
              <AlertOctagon className="w-4 h-4 shrink-0 text-rose-600" />
              {t('emergencyPhone')}
            </a>

            <button
              onClick={() => {
                setEditBloodGroup(emergencyInfo.bloodGroup);
                setEditAllergies(emergencyInfo.allergies);
                setEditConditions(emergencyInfo.conditions);
                setEditMedications(emergencyInfo.medications);
                setEditEmergencyName(emergencyInfo.emergencyContactName);
                setEditEmergencyPhone(emergencyInfo.emergencyContactPhone);
                setEditEmergencyRelation(emergencyInfo.emergencyContactRelation);
                setShowEmergencyEdit(true);
              }}
              className="text-xs font-bold text-neutral-550 border border-neutral-350 bg-neutral-100 hover:bg-neutral-205 px-4.5 py-3 rounded-2xl ml-auto transition"
            >
              Update Medical Glance Card
            </button>
          </div>
        )}
      </div>

      {/* RETAIN MEDICAL CONTACTS */}
      <div className="flex items-center justify-between">
        <div>
          <h2 id="contacts-main-header" className="text-lg font-extrabold text-neutral-800 tracking-tight">Physician & Care Directory</h2>
          <p className="text-xs text-neutral-401">A localized index of medical clinics and doctors</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-brand-emerald hover:bg-brand-emerald-dark text-white px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-1.5 shadow-md shadow-emerald-950/10"
        >
          {showAddForm ? t('cancel') : <><Plus className="w-4 h-4 shrink-0" /> {t('addContact')}</>}
        </button>
      </div>

      {/* Care Directory Entry Form */}
      {showAddForm && (
        <form onSubmit={handleSubmitContact} className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-brand-emerald"></div>
          <div>
            <h3 className="font-bold text-neutral-800 text-sm">Add Directory Listing</h3>
            <p className="text-xs text-neutral-450">Save details of physician specialists, hospital networks, or pharmacies</p>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-100 p-3 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">Physician / Clinic Name *</label>
              <input
                type="text"
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                placeholder="e.g. Dr. Arthur Pendelton"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">Directory Role Classification</label>
              <select
                value={newContactRole}
                onChange={(e: any) => setNewContactRole(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              >
                <option value="doctor">Primary Specialist Doctor</option>
                <option value="hospital">Hospital / Emergency Ward</option>
                <option value="emergency">Pharmacy or Care Agent</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('specialty')}</label>
              <input
                type="text"
                value={newContactSpecialty}
                onChange={(e) => setNewContactSpecialty(e.target.value)}
                placeholder="e.g. Cardiology, Orthopedic, General Dentist"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('phone')} *</label>
              <input
                type="text"
                value={newContactPhone}
                onChange={(e) => setNewContactPhone(e.target.value)}
                placeholder="e.g. +1 (555) 723-9020"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('email')} (Optional)</label>
              <input
                type="email"
                value={newContactEmail}
                onChange={(e) => setNewContactEmail(e.target.value)}
                placeholder="e.g. clinic@healthlink.org"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('address')} (Optional)</label>
              <input
                type="text"
                value={newContactAddress}
                onChange={(e) => setNewContactAddress(e.target.value)}
                placeholder="Suite 502, Hospital Tower, Bellevue"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block">{t('notes')} (Optional)</label>
            <textarea
              value={newContactNotes}
              onChange={(e) => setNewContactNotes(e.target.value)}
              placeholder="e.g. Consultation times: Mondays 9AM-12PM only..."
              rows={2}
              className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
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

      {/* RETAIN DIRECTORY INDEX CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {contacts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-neutral-100 col-span-full">
            <User className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-neutral-500 font-bold block">{t('noContacts')}</p>
          </div>
        ) : (
          contacts.map((contact) => (
            <div
              key={contact.id}
              id={`contact-card-${contact.id}`}
              className="bg-white rounded-3xl p-5 border border-neutral-100 hover:border-neutral-220 transition flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl shrink-0 ${
                      contact.role === 'doctor' 
                        ? 'bg-emerald-50 text-brand-emerald' 
                        : contact.role === 'hospital' 
                        ? 'bg-blue-50 text-blue-600' 
                        : 'bg-amber-50 text-amber-600'
                    }`}>
                      {contact.role === 'hospital' ? <Activity className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-neutral-800 text-sm tracking-tight truncate leading-tight">
                        {contact.name}
                      </h4>
                      {contact.specialty ? (
                        <p className="text-xs text-neutral-500 font-medium mt-0.5">{contact.specialty}</p>
                      ) : (
                        <p className="text-xs text-neutral-400 capitalize mt-0.5">{contact.role}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1 text-xs">
                  {/* Phone */}
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-2.5 p-2 bg-neutral-50 hover:bg-neutral-100 rounded-xl transition border border-neutral-150 text-neutral-700 font-bold"
                  >
                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Dial: {contact.phone}</span>
                  </a>

                  {/* Email */}
                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-center gap-2.5 p-2 bg-neutral-50 hover:bg-neutral-100 rounded-xl transition border border-neutral-150 text-neutral-600 font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5 text-neutral-400" />
                      <span className="truncate">{contact.email}</span>
                    </a>
                  )}

                  {/* Address */}
                  {contact.address && (
                    <div className="flex items-start gap-2.5 p-2 bg-neutral-50/50 rounded-xl border border-neutral-100 text-neutral-500 leading-tight">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{contact.address}</span>
                    </div>
                  )}

                  {contact.notes && (
                    <div className="p-2 border border-dashed border-neutral-200 mt-2 rounded-xl text-[11px] text-neutral-450 italic">
                      Notes: {contact.notes}
                    </div>
                  )}
                </div>
              </div>

              {/* Delete action */}
              <div className="flex justify-end pt-2 border-t border-neutral-50">
                <button
                  onClick={() => onDeleteContact(contact.id)}
                  className="p-2 text-neutral-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition border border-transparent hover:border-rose-100"
                  title="Remove listing"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

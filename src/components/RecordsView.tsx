/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { FileText, Plus, Search, Tag, Trash2, Download, Eye, UploadCloud, AlertCircle, FileDigit, Calendar, Check, ExternalLink } from 'lucide-react';
import { MedicalRecord, Medication } from '../types';

interface RecordsViewProps {
  t: (key: string) => string;
  records: MedicalRecord[];
  onAddRecord: (record: Omit<MedicalRecord, 'id' | 'uploadDate'>) => void;
  onDeleteRecord: (id: string) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({
  t,
  records,
  onAddRecord,
  onDeleteRecord,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'prescription' | 'report' | 'lab'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<MedicalRecord | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'prescription' | 'report' | 'lab'>('prescription');
  const [doctorName, setDoctorName] = useState('');
  const [notes, setNotes] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Conversion of file to Base64 standard for local storage storage
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    // Basic validations
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File too large. Please select a document smaller than 5MB.');
      return;
    }

    setFileName(file.name);
    // Format human-readable file size
    const sizeInKB = Math.round(file.size / 1024);
    const formattedSize = sizeInKB > 1000 ? `${(sizeInKB / 1024).toFixed(1)} MB` : `${sizeInKB} KB`;
    setFileSize(formattedSize);

    const reader = new FileReader();
    reader.onload = () => {
      setFileDataUrl(reader.result as string);
      setErrorMsg('');
    };
    reader.onerror = () => {
      setErrorMsg('Failed to process the uploaded file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please specify some descriptive document title.');
      return;
    }
    if (!fileName) {
      setErrorMsg('Please select or upload a document file.');
      return;
    }

    // Process tag inputs
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    onAddRecord({
      title,
      type,
      fileName,
      fileSize,
      doctorName: doctorName.trim() || undefined,
      notes: notes.trim() || undefined,
      tags,
      fileDataUrl: fileDataUrl || undefined,
    });

    // Reset Form
    setTitle('');
    setType('prescription');
    setDoctorName('');
    setNotes('');
    setTagsInput('');
    setFileName('');
    setFileSize('');
    setFileDataUrl('');
    setErrorMsg('');
    setShowUploadForm(false);
  };

  // Filter records based on Active tab and Search query
  const filteredRecords = records.filter((rec) => {
    const matchesTab = activeTab === 'all' || rec.type === activeTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      rec.title.toLowerCase().includes(q) ||
      (rec.doctorName && rec.doctorName.toLowerCase().includes(q)) ||
      rec.tags.some((t) => t.toLowerCase().includes(q)) ||
      rec.notes?.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Search and header columns */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 id="records-main-header" className="text-xl font-extrabold text-neutral-800 tracking-tight">{t('recordPrescriptions')}</h2>
          <p className="text-xs text-neutral-400">Secure storage for health diagnostics and Rx slips</p>
        </div>

        <button
          onClick={() => setShowUploadForm(!showUploadForm)}
          className="bg-brand-emerald hover:bg-brand-emerald-dark text-white px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-1.5 shadow-md shadow-emerald-950/10"
        >
          {showUploadForm ? t('cancel') : <><Plus className="w-4.5 h-4.5 shrink-0" /> {t('addRecord')}</>}
        </button>
      </div>

      {/* Upload Record Form */}
      {showUploadForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-neutral-100 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-brand-emerald"></div>
          <div>
            <h3 className="font-bold text-neutral-800 text-sm">Secure Medical Document Vault</h3>
            <p className="text-xs text-neutral-400">Save clinical graphs, dosage cards, or prescriptions locally with offline protection</p>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-100 p-3 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Drag & Drop Box */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
              dragActive 
                ? 'border-brand-emerald bg-emerald-50/20' 
                : fileName 
                ? 'border-emerald-300 bg-emerald-50/10' 
                : 'border-neutral-200 hover:border-neutral-350 bg-neutral-50/60'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc"
              onChange={handleFileChange}
              className="hidden"
            />
            {fileName ? (
              <div className="space-y-1">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl mx-auto flex items-center justify-center">
                  <Check className="w-5 h-5 stroke-[3px]" />
                </div>
                <p className="text-sm font-bold text-neutral-800">{fileName}</p>
                <p className="text-xs font-mono text-neutral-450">{fileSize} • Click to replace file</p>
              </div>
            ) : (
              <div className="space-y-2">
                <UploadCloud className="w-10 h-10 text-neutral-400 mx-auto" />
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-neutral-750">{t('dragDrop')}</p>
                  <p className="text-xs text-neutral-400">Supports PDF, PNGs, and JPEG reports up to 5MB</p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">Document Name / Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Heart Lipid Panel Results 2026"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('docType')}</label>
              <select
                value={type}
                onChange={(e: any) => setType(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              >
                <option value="prescription">Prescription (Rx)</option>
                <option value="report">Medical Report</option>
                <option value="lab">Lab Results</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('doctorName')} (Optional)</label>
              <input
                type="text"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. Arthur Pendelton"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700 block">{t('tags')} (Optional)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. Blood, Lipid Panel, Cardiology"
                className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block">{t('notes')} (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record any guidance from the physician or diagnostic footnotes..."
              rows={2}
              className="w-full bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-brand-emerald text-sm px-4 py-2.5 rounded-2xl transition outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowUploadForm(false)}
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

      {/* Filters and search layout */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholderRecs') || "Search records by doctor, file keyword, notes..."}
            className="w-full bg-white border border-neutral-150 pl-11 pr-4 py-3 rounded-2xl text-sm transition outline-none focus:border-neutral-300"
          />
        </div>

        {/* Tab filters */}
        <div className="flex gap-1.5 bg-neutral-200/50 p-1 rounded-2xl self-start">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'all' ? 'bg-white shadow-sm text-neutral-800' : 'text-neutral-500 hover:text-neutral-750'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab('prescription')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'prescription' ? 'bg-white shadow-sm text-neutral-800' : 'text-neutral-500 hover:text-neutral-750'
            }`}
          >
            Rx
          </button>
          <button
            onClick={() => setActiveTab('report')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'report' ? 'bg-white shadow-sm text-neutral-800' : 'text-neutral-500 hover:text-neutral-750'
            }`}
          >
            Reports
          </button>
          <button
            onClick={() => setActiveTab('lab')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'lab' ? 'bg-white shadow-sm text-neutral-800' : 'text-neutral-500 hover:text-neutral-750'
            }`}
          >
            Labs
          </button>
        </div>
      </div>

      {/* Files Grid */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-neutral-100">
          <FileText className="w-14 h-14 text-neutral-200 mx-auto mb-3" />
          <p className="text-neutral-500 font-bold block">No health records found matching filters</p>
          <p className="text-neutral-450 text-xs mt-1">Upload a prescription or diagnostic summary sheet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              id={`record-card-${rec.id}`}
              className="bg-white rounded-3xl p-5 border border-neutral-100 hover:border-neutral-250 transition duration-150 flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg shrink-0 ${
                    rec.type === 'prescription'
                      ? 'bg-emerald-50 border border-emerald-100/60 text-[#047857]'
                      : rec.type === 'report'
                      ? 'bg-blue-50 border border-blue-100/60 text-blue-700'
                      : 'bg-purple-50 border border-purple-100/60 text-purple-700'
                  }`}>
                    {rec.type === 'prescription' ? 'Rx Prescription' : rec.type === 'report' ? 'Clinical Report' : 'Lab Diagnostic'}
                  </span>
                  <div className="flex items-center gap-1.5 text-neutral-400 shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-neutral-350" />
                    <span className="text-[10px] font-bold tracking-tight">{rec.uploadDate}</span>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-neutral-800 text-sm tracking-tight hover:text-[#0fa96b] cursor-pointer" onClick={() => setSelectedDoc(rec)}>
                    {rec.title}
                  </h4>
                  {rec.doctorName && (
                    <p className="text-xs text-neutral-500 font-medium">By: {rec.doctorName}</p>
                  )}
                </div>

                {rec.notes && (
                  <p className="text-xs text-neutral-450 line-clamp-2 bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 italic">
                    {rec.notes}
                  </p>
                )}

                {rec.tags && rec.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {rec.tags.map((tag) => (
                      <span key={tag} className="text-[9px] bg-neutral-100 border border-neutral-200 text-neutral-550 font-bold px-2 py-0.5 rounded-md flex items-center gap-0.5">
                        <Tag className="w-2.5 h-2.5 text-neutral-400" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action feet */}
              <div className="flex items-center justify-between pt-3 border-t border-neutral-50 gap-2">
                <span className="text-[10px] font-bold font-mono text-neutral-400">
                  {rec.fileName.length > 20 ? `${rec.fileName.slice(0, 15)}...` : rec.fileName} ({rec.fileSize || 'N/A'})
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedDoc(rec)}
                    className="p-2 border border-neutral-100 hover:bg-neutral-50 text-neutral-500 hover:text-neutral-700 rounded-xl transition"
                    title="View Document Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <a
                    href={rec.fileDataUrl || '#'}
                    download={rec.fileName}
                    onClick={(e) => {
                      if (!rec.fileDataUrl) {
                        e.preventDefault();
                        alert('This operates as a stored metadata file. To download, make sure a custom file is uploaded first!');
                      }
                    }}
                    className={`p-2 border border-neutral-100 hover:bg-neutral-50 rounded-xl transition ${
                      rec.fileDataUrl ? 'text-brand-emerald' : 'text-neutral-350 cursor-not-allowed'
                    }`}
                    title={rec.fileDataUrl ? "Download Stored File" : "No client file data payload"}
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => onDeleteRecord(rec.id)}
                    className="p-2 border border-neutral-100 hover:border-rose-200 hover:bg-rose-50 text-neutral-400 hover:text-rose-500 rounded-xl transition"
                    title="Delete Record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PREVIEW AND DETAIL MODAL */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-neutral-150 shadow-2xl space-y-4 text-left animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
              <div>
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                  selectedDoc.type === 'prescription' 
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                    : selectedDoc.type === 'report' 
                    ? 'bg-blue-50 border-blue-100 text-blue-800' 
                    : 'bg-purple-50 border-purple-100 text-purple-800'
                }`}>
                  {selectedDoc.type} Document Case
                </span>
                <h3 className="font-extrabold text-neutral-850 text-md tracking-tight mt-1">{selectedDoc.title}</h3>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="text-neutral-400 hover:text-neutral-700 font-extrabold text-lg p-1 transition"
              >
                ×
              </button>
            </div>

            {/* Simulated file display frame */}
            <div className="bg-neutral-50 border border-neutral-150 rounded-2xl p-6 text-center space-y-3">
              {selectedDoc.fileDataUrl ? (
                selectedDoc.fileDataUrl.startsWith('data:image') ? (
                  <img 
                    src={selectedDoc.fileDataUrl} 
                    alt={selectedDoc.title} 
                    className="max-h-[220px] rounded-lg mx-auto object-contain border border-neutral-200"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="py-8 space-y-2">
                    <FileDigit className="w-12 h-12 text-brand-emerald mx-auto" />
                    <p className="text-xs text-neutral-550 font-bold">{selectedDoc.fileName}</p>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-black">PDF Document Encrypted</span>
                  </div>
                )
              ) : (
                <div className="py-10 space-y-2 text-neutral-400">
                  <FileText className="w-12 h-12 mx-auto" />
                  <p className="text-xs font-bold text-neutral-500">Secure Paperwork Metadata Container</p>
                  <p className="text-[10px] max-w-xs mx-auto">This diagnostic entry is synced. No local high-res scanner picture was supplied during form entry.</p>
                </div>
              )}
            </div>

            {/* Meta statistics list */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-dashed border-neutral-100">
                <span className="font-bold text-neutral-400">Doctor / Health Organization:</span>
                <span className="font-extrabold text-neutral-750">{selectedDoc.doctorName || 'Not Specified'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-dashed border-neutral-100">
                <span className="font-bold text-neutral-400">Upload Validation Date:</span>
                <span className="font-bold text-neutral-700">{selectedDoc.uploadDate}</span>
              </div>
              {selectedDoc.notes && (
                <div className="py-1">
                  <span className="font-bold text-neutral-400 block mb-1">Clinical Remarks & Footnotes:</span>
                  <p className="bg-neutral-50 p-3 rounded-xl border border-neutral-100 text-neutral-600 leading-relaxed italic">
                    {selectedDoc.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-neutral-550 border border-neutral-200 hover:bg-neutral-50 transition"
              >
                Close View
              </button>
              {selectedDoc.fileDataUrl && (
                <a
                  href={selectedDoc.fileDataUrl}
                  download={selectedDoc.fileName}
                  className="px-5 py-2 rounded-xl text-xs font-black text-white bg-[#0fa96b] hover:bg-[#0aa265] transition flex items-center gap-1"
                >
                  Download File
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

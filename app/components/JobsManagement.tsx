"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { Plus, Filter, Edit, Trash2, TrendingUp, X, Loader2, CheckCircle2 } from "lucide-react";
import { DashboardComponentProps, Job, JobPayload, GetJobsResponse } from "@/types/types";
import { BACKEND_URL } from "@/lib/config";

const INITIAL_FORM_STATE: JobPayload = {
  slug: "",
  location: "",
  type_en: "",
  type_fr: "",
  title_en: "",
  title_fr: "",
  subtitle_en: "",
  subtitle_fr: "",
  description_en: "",
  description_fr: "",
  responsibilities_en: [],
  responsibilities_fr: [],
  requirements_en: [],
  requirements_fr: [],
};

export default function JobsManagement({ searchQuery }: DashboardComponentProps) {
  const [data, setData] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modal & Form State
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState<JobPayload>(INITIAL_FORM_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const API_URL = `${BACKEND_URL}/api/jobs`;

  useEffect(() => {
    fetchJobs();
  }, []);

  // Show temporary toast notifications
  const notify = (message: string, type: "success" | "error") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await axios.get<GetJobsResponse>(API_URL);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
      notify("Failed to fetch jobs. Is the server running?", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this job posting? This action cannot be undone.")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setData(data.filter((item) => item.key !== id));
      notify("Job deleted successfully", "success");
    } catch (error) {
      console.error(error);
      notify("Failed to delete job", "error");
    }
  };

  const openModal = (mode: "create" | "edit", job?: Job) => {
    setModalMode(mode);
    if (mode === "edit" && job) {
      setEditId(job.key); // The numeric ID from the GET payload
      // Map the nested GET structure to the flat Payload structure
      setFormData({
        slug: job.id || "",
        location: job.location || "",
        type_en: job.type?.en || "",
        type_fr: job.type?.fr || "",
        title_en: job.title?.en || "",
        title_fr: job.title?.fr || "",
        subtitle_en: job.subtitle?.en || "",
        subtitle_fr: job.subtitle?.fr || "",
        description_en: job.description?.en || "",
        description_fr: job.description?.fr || "",
        responsibilities_en: job.responsibilities?.en || [],
        responsibilities_fr: job.responsibilities?.fr || [],
        requirements_en: job.requirements?.en || [],
        requirements_fr: job.requirements?.fr || [],
      });
    } else {
      setEditId(null);
      setFormData(INITIAL_FORM_STATE);
    }
    setModalOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Convert textarea lines into arrays for responsibilities/requirements
  const handleArrayChange = (e: React.ChangeEvent<HTMLTextAreaElement>, field: keyof JobPayload) => {
    const valueArray = e.target.value.split("\n").filter((line) => line.trim() !== "");
    setFormData((prev) => ({ ...prev, [field]: valueArray }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      if (modalMode === "create") {
        await axios.post(API_URL, formData);
        notify("Job created successfully", "success");
      } else {
        await axios.put(`${API_URL}/${editId}`, formData);
        notify("Job updated successfully", "success");
      }
      setModalOpen(false);
      fetchJobs(); // Refresh grid
    } catch (error) {
      console.error("Submission error:", error);
      notify("Failed to save the record. Check your connection.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredData = data.filter((item) =>
    item.title?.en?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-8 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded shadow-lg flex items-center gap-3 font-bold text-sm ${
              notification.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
            }`}
          >
            {notification.type === "success" && <CheckCircle2 className="w-5 h-5" />}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER SECTION */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-[#002B49] uppercase tracking-tighter">Jobs Management</h2>
          <p className="text-sm text-gray-500 font-medium mt-1 uppercase tracking-widest">System Administration Hub</p>
        </div>
        <button 
          onClick={() => openModal("create")} 
          className="bg-[#002B49] hover:bg-[#D4AF37] hover:text-[#002B49] text-white px-6 py-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-colors duration-300 border-2 border-[#002B49] hover:border-[#D4AF37] shadow-lg"
        >
          <Plus className="w-4 h-4" /> Add New Job
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="bg-white p-6 border-l-4 border-[#002B49] shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Postings</span>
          <div className="text-4xl font-black text-[#002B49] tracking-tighter mt-2">{data.length}</div>
        </div>
        <div className="bg-white p-6 border-l-4 border-[#D4AF37] shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">System Status</span>
          <div className="text-4xl font-black text-[#002B49] tracking-tighter mt-2">OPTIMAL</div>
        </div>
        <div className="bg-white p-6 border-l-4 border-green-600 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">API Sync</span>
          <div className="text-4xl font-black text-green-700 tracking-tighter mt-2 flex items-center gap-2">LIVE <TrendingUp className="w-6 h-6" /></div>
        </div>
      </div>

      {/* DATA GRID */}
      <div className="bg-white border border-gray-200 flex flex-col shadow-sm relative min-h-[400px] mt-8">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#002B49]">Jobs Registry</h3>
          <button className="p-2 text-gray-500 hover:text-[#002B49] transition-colors border border-gray-300 bg-white">
            <Filter className="w-4 h-4" />
          </button>
        </div>
        
        <div className="overflow-x-auto">
          {loading ? (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 backdrop-blur-sm">
               <div className="w-8 h-8 border-4 border-[#D4AF37] border-t-[#002B49] rounded-full animate-spin" />
            </div>
          ) : (
            <table className="text-left border-collapse shrink-0">
              <thead>
                <tr className="bg-white border-b-2 border-gray-200">
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">ID</th>
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Slug / Role</th>
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Title (EN)</th>
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Location</th>
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Type</th>
                  <th className="p-4 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row) => (
                  <tr key={row.key} className="border-b border-gray-100 hover:bg-[#F8FAFC] transition-colors group">
                    <td className="p-4 font-bold text-xs text-[#002B49]">#{row.key}</td>
                    <td className="p-4 text-xs font-bold text-gray-500">{row.id}</td>
                    <td className="p-4 font-black text-sm text-[#002B49] max-w-xs truncate">{row.title?.en}</td>
                    <td className="p-4 text-xs font-bold text-gray-500">{row.location}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 text-[10px] font-black bg-[#E2E8F0] text-[#002B49] uppercase tracking-wider">
                        {row.type?.en}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openModal("edit", row)} className="p-2 bg-white border border-gray-200 text-gray-500 hover:text-[#002B49] hover:border-[#002B49] transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(row.key)} className="p-2 bg-white border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr><td colSpan={6} className="p-12 text-center text-gray-400 font-bold uppercase tracking-widest">No Records Found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      <div className="">
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-[#001B2E]/80 backdrop-blur-sm z-40 " 
              onClick={() => !submitting && setModalOpen(false)} 
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 max-h-screen w-full max-w-3xl bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200 min-h-0"
            >
              <div className="p-6 border-b border-white/10 bg-[#002B49] text-white flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-xl font-black uppercase tracking-widest">{modalMode === "create" ? "Create New" : "Edit"} Job Posting</h2>
                  <p className="text-xs text-white/60 font-bold tracking-wider mt-1">{modalMode === "edit" ? `Editing ID: #${editId}` : "Fill out the schema fields"}</p>
                </div>
                <button disabled={submitting} onClick={() => setModalOpen(false)} className="p-2 hover:bg-white/10 transition-colors rounded">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 flex flex-col o min-h-0 ">
                <div className="p-8 flex-1  overflow-y-auto space-y-8 bg-gray-50">
                  
                  {/* METADATA */}
                  <div className="">
                    <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 border-b border-gray-200 pb-2 mb-4">Metadata</h3>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Slug ID</label>
                        <input required name="slug" value={formData.slug} onChange={handleInputChange} type="text" placeholder="e.g. senior-mining-engineer" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Location</label>
                        <input required name="location" value={formData.location} onChange={handleInputChange} type="text" placeholder="LUBUMBASHI, DRC" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Type (EN)</label>
                        <input required name="type_en" value={formData.type_en} onChange={handleInputChange} type="text" placeholder="FULL-TIME" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Type (FR)</label>
                        <input required name="type_fr" value={formData.type_fr} onChange={handleInputChange} type="text" placeholder="TEMPS PLEIN" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                    </div>
                  </div>

                  {/* ENGLISH CONTENT */}
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-[#002B49] border-b-2 border-[#002B49] pb-2 mb-4">Content (English)</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Title</label>
                        <input required name="title_en" value={formData.title_en} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Subtitle</label>
                        <input required name="subtitle_en" value={formData.subtitle_en} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Description</label>
                        <textarea required name="description_en" value={formData.description_en} onChange={handleInputChange} rows={3} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-500 flex justify-between">Responsibilities <span>(One per line)</span></label>
                          <textarea required value={formData.responsibilities_en.join('\n')} onChange={(e) => handleArrayChange(e, 'responsibilities_en')} rows={5} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none whitespace-pre-wrap" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-500 flex justify-between">Requirements <span>(One per line)</span></label>
                          <textarea required value={formData.requirements_en.join('\n')} onChange={(e) => handleArrayChange(e, 'requirements_en')} rows={5} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none whitespace-pre-wrap" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* FRENCH CONTENT */}
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] border-b-2 border-[#D4AF37] pb-2 mb-4">Content (French)</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Title</label>
                        <input required name="title_fr" value={formData.title_fr} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Subtitle</label>
                        <input required name="subtitle_fr" value={formData.subtitle_fr} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Description</label>
                        <textarea required name="description_fr" value={formData.description_fr} onChange={handleInputChange} rows={3} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-500 flex justify-between">Responsibilities <span>(One per line)</span></label>
                          <textarea required value={formData.responsibilities_fr.join('\n')} onChange={(e) => handleArrayChange(e, 'responsibilities_fr')} rows={5} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none whitespace-pre-wrap" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-500 flex justify-between">Requirements <span>(One per line)</span></label>
                          <textarea required value={formData.requirements_fr.join('\n')} onChange={(e) => handleArrayChange(e, 'requirements_fr')} rows={5} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none whitespace-pre-wrap" />
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                <div className="p-6 border-t border-gray-200 bg-white flex gap-4 shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-10">
                  <button type="button" disabled={submitting} onClick={() => setModalOpen(false)} className="flex-1 py-4 border-2 border-[#002B49] text-xs font-black uppercase tracking-widest hover:bg-gray-100 transition-colors text-[#002B49]">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="flex-1 py-4 bg-[#002B49] text-white border-2 border-[#002B49] text-xs font-black uppercase tracking-widest hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:text-[#002B49] transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save Job Posting"}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </div>
    </>
  );
}
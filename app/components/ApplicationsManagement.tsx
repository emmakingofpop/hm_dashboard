"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  Trash2, X, Loader2, FileText, Eye, Briefcase, 
  ChevronDown, ChevronUp, Users, Plus, UploadCloud, Edit3, AlertCircle
} from "lucide-react";
import { toast } from "react-hot-toast"; // Assuming you use react-hot-toast
import { BACKEND_URL } from "@/lib/config";
import { Application, JobWithApplications, ApplicationFormState, DashboardComponentProps } from "@/types/job";

const INITIAL_FORM: ApplicationFormState = {
  fullName: "",
  email: "",
  phone: "",
  jobId: "",
  cv: null,
  coverLetter: null,
};

export default function ApplicationsManagement({ searchQuery }: DashboardComponentProps) {
  const [jobs, setJobs] = useState<JobWithApplications[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [expandedJobs, setExpandedJobs] = useState<number[]>([]);
  
  // CRUD & Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [formData, setFormData] = useState<ApplicationFormState>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);

  // File Viewer States
  const [fileViewer, setFileViewer] = useState<{ open: boolean; url: string; title: string }>({
    open: false,
    url: "",
    title: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BACKEND_URL}/api/jobs/applications`);
      if (response.data.success) {
        setJobs(response.data.data);
        // Expand first job by default
        if (response.data.data.length > 0) setExpandedJobs([response.data.data[0].id]);
      }
    } catch (error) {
      toast.error("Failed to load recruitment data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // --- CRUD OPERATIONS ---

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const data = new FormData();
    data.append("fullName", formData.fullName);
    data.append("email", formData.email);
    data.append("phone", formData.phone);
    data.append("jobId", Number(formData.jobId).toString());
    if (formData.cv) data.append("cv", formData.cv);
    if (formData.coverLetter) data.append("coverLetter", formData.coverLetter);

    try {
      if (modalMode === "create") {
        await axios.post(`${BACKEND_URL}/api/applications`, data);
        toast.success("Application registered successfully");
      } else {
        await axios.put(`${BACKEND_URL}/api/applications/${editingId}`, data);
        toast.success("Application updated successfully");
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error("Process failed. Please check inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to remove this candidate?")) return;
    try {
      await axios.delete(`${BACKEND_URL}/api/applications/${id}`);
      toast.success("Candidate removed");
      fetchData();
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const openEdit = (app: Application) => {
    setModalMode("edit");
    setEditingId(app.id);
    setFormData({
      fullName: app.fullName,
      email: app.email,
      phone: app.phone,
      jobId: Number(app.jobId.toString()),
      cv: null,
      coverLetter: null
    });
    setIsModalOpen(true);
  };

  // --- STATS CALCULATION ---
  const stats = {
    total: jobs.reduce((acc, job) => acc + job.applications.length, 0),
    activeRoles: jobs.length,
    newToday: jobs.flatMap(j => j.applications).filter(a => 
      new Date(a.createdAt).toDateString() === new Date().toDateString()
    ).length
  };

  return (
    <div className="space-y-6">
      {/* 1. STATS HEADER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Total Applicants", value: stats.total, icon: Users, color: "text-blue-600" },
          { label: "Open Positions", value: stats.activeRoles, icon: Briefcase, color: "text-[#D4AF37]" },
          { label: "New Entries Today", value: stats.newToday, icon: Plus, color: "text-green-600" },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
              <h4 className="text-2xl font-black text-[#002B49]">{stat.value}</h4>
            </div>
            <stat.icon className={`w-8 h-8 ${stat.color} opacity-20`} />
          </div>
        ))}
      </div>

      {/* 2. ACTIONS BAR */}
      <div className="flex justify-between items-center bg-[#002B49] p-4 text-white">
        <h2 className="text-xs font-black uppercase tracking-[0.2em]">Applicant Pipeline</h2>
        <button 
          onClick={() => { setModalMode("create"); setFormData(INITIAL_FORM); setIsModalOpen(true); }}
          className="bg-[#D4AF37] text-[#002B49] px-4 py-2 text-[10px] font-black uppercase flex items-center gap-2 hover:bg-white transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Candidate
        </button>
      </div>

      {/* 3. GROUPED TABLE CONTENT */}
      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3 bg-white border border-gray-100">
          <Loader2 className="w-8 h-8 animate-spin text-[#D4AF37]" />
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Syncing Database...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const filteredApps = job.applications.filter(a => 
              a.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
              a.email.toLowerCase().includes(searchQuery.toLowerCase())
            );

            if (searchQuery && filteredApps.length === 0) return null;

            return (
              <div key={job.id} className="bg-white border border-gray-200 overflow-hidden">
                <div 
                  onClick={() => setExpandedJobs(prev => prev.includes(job.id) ? prev.filter(id => id !== job.id) : [...prev, job.id])}
                  className="px-6 py-4 bg-gray-50 flex items-center justify-between cursor-pointer border-b border-gray-100 group"
                >
                  <div className="flex items-center gap-4">
                    <Briefcase className="w-5 h-5 text-[#D4AF37]" />
                    <div>
                      <h3 className="text-xs font-black uppercase text-[#002B49]">{job.title_en}</h3>
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{job.location} • {job.type_en}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="bg-[#002B49] text-[#D4AF37] px-2 py-0.5 text-[10px] font-black">{job.applications.length}</span>
                    {expandedJobs.includes(job.id) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                <AnimatePresence>
                  {expandedJobs.includes(job.id) && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                      <table className="w-full text-left border-collapse">
                        <tbody className="divide-y divide-gray-50">
                          {filteredApps.map((app) => (
                            <tr key={app.id} className="hover:bg-gray-50/50 group transition-colors">
                              <td className="px-6 py-4">
                                <p className="text-[11px] font-black uppercase text-[#002B49]">{app.fullName}</p>
                                <p className="text-[10px] text-gray-400 font-medium">{app.email}</p>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex gap-2">
                                  <button onClick={() => setFileViewer({ open: true, url: app.cvUrl, title: "CV" })} className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors rounded-sm"><FileText className="w-4 h-4" /></button>
                                  {app.coverLetterUrl && (
                                    <button onClick={() => setFileViewer({ open: true, url: app.coverLetterUrl, title: "Cover Letter" })} className="p-1.5 bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white transition-colors rounded-sm"><UploadCloud className="w-4 h-4" /></button>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => openEdit(app)} className="text-gray-400 hover:text-blue-600"><Edit3 className="w-4 h-4" /></button>
                                  <button onClick={() => handleDelete(app.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. CRUD MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-[#002B49]/80 backdrop-blur-sm" />
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="relative bg-white w-full max-w-xl shadow-2xl">
              <div className="bg-[#002B49] p-4 flex justify-between text-white">
                <h3 className="text-xs font-black uppercase tracking-widest">{modalMode === "create" ? "Add New Candidate" : "Edit Application"}</h3>
                <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleAction} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Full Name</label>
                    <input required className="w-full border-b-2 border-gray-100 p-2 text-xs focus:border-[#D4AF37] outline-none" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Email Address</label>
                    <input required type="email" className="w-full border-b-2 border-gray-100 p-2 text-xs focus:border-[#D4AF37] outline-none" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Select Position</label>
                    <select required className="w-full border-b-2 border-gray-100 p-2 text-xs outline-none" value={formData.jobId} onChange={e => setFormData({...formData, jobId: e.target.value})}>
                      <option value="">Choose a job...</option>
                      {jobs.map(j => <option key={j.id} value={j.id}>{j.title_en}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Phone</label>
                    <input className="w-full border-b-2 border-gray-100 p-2 text-xs outline-none" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="border-2 border-dashed border-gray-100 p-4 text-center hover:border-[#D4AF37] transition-colors cursor-pointer">
                    <input type="file" id="cv" hidden onChange={e => setFormData({...formData, cv: e.target.files?.[0] || null})} />
                    <label htmlFor="cv" className="cursor-pointer">
                      <FileText className="w-6 h-6 mx-auto text-gray-300 mb-2" />
                      <p className="text-[9px] font-black uppercase text-gray-400">{formData.cv ? formData.cv.name : "Upload CV (PDF)"}</p>
                    </label>
                  </div>
                  <div className="border-2 border-dashed border-gray-100 p-4 text-center hover:border-[#D4AF37] transition-colors cursor-pointer">
                    <input type="file" id="coverLetter" hidden onChange={e => setFormData({...formData, coverLetter: e.target.files?.[0] || null})} />
                    <label htmlFor="coverLetter" className="cursor-pointer">
                      <UploadCloud className="w-6 h-6 mx-auto text-gray-300 mb-2" />
                      <p className="text-[9px] font-black uppercase text-gray-400">{formData.coverLetter ? formData.coverLetter.name : "Cover Letter"}</p>
                    </label>
                  </div>
                </div>

                <button disabled={submitting} type="submit" className="w-full bg-[#002B49] text-white py-4 text-[10px] font-black uppercase tracking-widest hover:bg-[#D4AF37] hover:text-[#002B49] transition-all flex items-center justify-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Application"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. DOCUMENT VIEWER */}
      <AnimatePresence>
        {fileViewer.open && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90">
             <div className="absolute top-6 right-6 flex gap-4">
                <button onClick={() => setFileViewer({...fileViewer, open: false})} className="bg-white p-3 rounded-full hover:bg-[#D4AF37] transition-colors"><X className="w-6 h-6" /></button>
             </div>
             <div className="w-[90vw] h-[90vh] bg-white">
                <iframe src={BACKEND_URL + fileViewer.url} className="w-full h-full border-none" title={fileViewer.title} />
             </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
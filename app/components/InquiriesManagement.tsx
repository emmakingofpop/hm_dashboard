"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  Mail, Building2, Briefcase, Calendar, 
  Trash2, Edit, X, Loader2, CheckCircle2, 
  MessageSquare, ChevronDown, ExternalLink 
} from "lucide-react";
import { 
  DashboardComponentProps, 
  Inquiry, 
  InquiryPayload, 
  GetInquiriesResponse 
} from "@/types/types";
import { BACKEND_URL } from "@/lib/config";

export default function InquiriesManagement({ searchQuery }: DashboardComponentProps) {
  const [data, setData] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  
  // Modal State
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const API_URL = `${BACKEND_URL}/api/inquiries`;

  useEffect(() => {
    fetchInquiries();
  }, []);

  const notify = (message: string, type: "success" | "error") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await axios.get<GetInquiriesResponse>(API_URL);
      if (res.data.success) setData(res.data.data);
    } catch (error) {
      notify("Failed to sync inquiries", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this inquiry permanentely?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setData(data.filter(i => i.id !== id));
      notify("Inquiry removed", "success");
    } catch (error) {
      notify("Delete failed", "error");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry) return;
    setSubmitting(true);
    try {
      const payload: InquiryPayload = {
        fullName: selectedInquiry.fullName,
        company: selectedInquiry.company,
        email: selectedInquiry.email,
        service: selectedInquiry.service,
        projectBrief: selectedInquiry.projectBrief
      };
      await axios.put(`${API_URL}/${selectedInquiry.id}`, payload);
      notify("Inquiry updated successfully", "success");
      setModalOpen(false);
      fetchInquiries();
    } catch (error) {
      notify("Update failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredData = data.filter(i => 
    i.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.service.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-8 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 rounded shadow-lg flex items-center gap-3 font-bold text-sm ${
              notification.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-4xl font-black text-[#002B49] uppercase tracking-tighter">Business Inquiries</h2>
          <p className="text-sm text-gray-500 font-medium mt-1 uppercase tracking-widest">Client Leads & Project Briefs</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Total Requests</span>
          <div className="text-2xl font-black text-[#002B49] tracking-tighter">{data.length}</div>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-[#D4AF37]" /></div>
        ) : filteredData.map((inquiry) => (
          <div key={inquiry.id} className="bg-white border-2 border-gray-100 hover:border-[#002B49] transition-all group overflow-hidden">
            <div 
              className="p-6 flex flex-wrap md:flex-nowrap items-center gap-6 cursor-pointer"
              onClick={() => setExpandedId(expandedId === inquiry.id ? null : inquiry.id)}
            >
              <div className="w-12 h-12 bg-gray-50 flex items-center justify-center text-[#002B49] group-hover:bg-[#002B49] group-hover:text-white transition-colors">
                <MessageSquare className="w-6 h-6" />
              </div>
              
              <div className="flex-1 min-w-[200px]">
                <h3 className="font-black text-[#002B49] uppercase text-sm tracking-tight">{inquiry.fullName}</h3>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 font-bold">
                  <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {inquiry.company}</span>
                  <span className="w-1 h-1 bg-gray-300 rounded-full" />
                  <span className="flex items-center gap-1 text-[#D4AF37] uppercase tracking-tighter">{inquiry.service}</span>
                </div>
              </div>

              <div className="hidden md:block text-right">
                <div className="text-[10px] font-black text-gray-400 uppercase flex items-center justify-end gap-1">
                  <Calendar className="w-3 h-3" /> {new Date(inquiry.created_at).toLocaleDateString()}
                </div>
                <div className="text-[10px] font-bold text-gray-500 mt-1">{inquiry.email}</div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedInquiry(inquiry); setModalOpen(true); }}
                  className="p-2 hover:bg-gray-100 text-gray-400 hover:text-[#002B49] transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDelete(inquiry.id); }}
                  className="p-2 hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <ChevronDown className={`w-5 h-5 text-gray-300 transition-transform duration-300 ${expandedId === inquiry.id ? "rotate-180" : ""}`} />
              </div>
            </div>

            {/* EXPANDABLE BRIEF SECTION */}
            <AnimatePresence>
              {expandedId === inquiry.id && (
                <motion.div 
                  initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                  className="bg-gray-50 border-t border-gray-100 overflow-hidden"
                >
                  <div className="p-8 grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="md:col-span-3">
                      <span className="text-[10px] font-black uppercase text-[#D4AF37] tracking-[0.2em] block mb-4">Project Brief</span>
                      <p className="text-sm text-[#002B49] leading-relaxed font-medium whitespace-pre-wrap">
                        {inquiry.projectBrief}
                      </p>
                    </div>
                    <div className="space-y-4">
                      <span className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] block mb-4">Actions</span>
                      <a 
                        href={`mailto:${inquiry.email}`}
                        className="w-full py-3 bg-[#002B49] text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#D4AF37] transition-colors shadow-md"
                      >
                        <Mail className="w-4 h-4" /> Reply Now
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        {filteredData.length === 0 && !loading && (
          <div className="text-center py-20 border-2 border-dashed border-gray-200">
             <p className="text-xs font-black uppercase tracking-widest text-gray-400">No matching inquiries found</p>
          </div>
        )}
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {isModalOpen && selectedInquiry && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#001B2E]/90 backdrop-blur-sm z-50"
              onClick={() => setModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white z-[60] shadow-2xl border-t-8 border-[#002B49]"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-black text-[#002B49] uppercase tracking-tighter">Edit Inquiry Data</h2>
                  <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-black"><X className="w-6 h-6" /></button>
                </div>

                <form onSubmit={handleUpdate} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400">Full Name</label>
                      <input 
                        required className="w-full border-2 border-gray-100 p-3 text-sm focus:border-[#D4AF37] outline-none font-bold"
                        value={selectedInquiry.fullName}
                        onChange={(e) => setSelectedInquiry({...selectedInquiry, fullName: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400">Email Address</label>
                      <input 
                        required className="w-full border-2 border-gray-100 p-3 text-sm focus:border-[#D4AF37] outline-none font-bold"
                        value={selectedInquiry.email}
                        onChange={(e) => setSelectedInquiry({...selectedInquiry, email: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400">Company</label>
                      <input 
                        required className="w-full border-2 border-gray-100 p-3 text-sm focus:border-[#D4AF37] outline-none font-bold"
                        value={selectedInquiry.company}
                        onChange={(e) => setSelectedInquiry({...selectedInquiry, company: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400">Service Required</label>
                      <select 
                        className="w-full border-2 border-gray-100 p-3 text-sm focus:border-[#D4AF37] outline-none font-bold bg-white"
                        value={selectedInquiry.service}
                        onChange={(e) => setSelectedInquiry({...selectedInquiry, service: e.target.value})}
                      >
                        <option>Workforce & Recruitment</option>
                        <option>Logistics & Mobilisation</option>
                        <option>Mining Innovation</option>
                        <option>General Contracting</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-gray-400">Project Brief</label>
                    <textarea 
                      required rows={5}
                      className="w-full border-2 border-gray-100 p-3 text-sm focus:border-[#D4AF37] outline-none font-bold whitespace-pre-wrap"
                      value={selectedInquiry.projectBrief}
                      onChange={(e) => setSelectedInquiry({...selectedInquiry, projectBrief: e.target.value})}
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button 
                      type="button" onClick={() => setModalOpen(false)}
                      className="flex-1 py-4 border-2 border-[#002B49] text-[10px] font-black uppercase tracking-widest"
                    >
                      Discard
                    </button>
                    <button 
                      type="submit" disabled={submitting}
                      className="flex-1 py-4 bg-[#002B49] text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#D4AF37] hover:text-[#002B49] transition-all flex items-center justify-center gap-2"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
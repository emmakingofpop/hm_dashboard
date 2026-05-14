"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  UserPlus, ShieldCheck, Mail, Trash2, 
  X, Loader2, CheckCircle2, UserCircle, Key 
} from "lucide-react";

import { DashboardComponentProps } from "@/types/types";

import { 
  User, 
  RegisterUserPayload, 
  GetUsersResponse 
} from "@/types/user";
import { BACKEND_URL } from "@/lib/config";

export default function UsersManagement({ searchQuery }: DashboardComponentProps) {
  const [data, setData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [formData, setFormData] = useState<RegisterUserPayload & { password: string }>({
    fullName: "",
    email: "",
    password: "",
  });

  const API_URL = `${BACKEND_URL}/api/auth/register`;

  useEffect(() => {
    fetchUsers();
  }, []);

  const notify = (message: string, type: "success" | "error") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get<GetUsersResponse>(API_URL);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (error) {
      notify("Failed to load user registry", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await axios.post(API_URL, formData);
      if (res.data.success) {
        notify("User registered successfully", "success");
        setModalOpen(false);
        setFormData({ fullName: "", email: "", password: "" });
        fetchUsers();
      }
    } catch (error) {
      notify("Registration failed. Email might already exist.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Note: Your API currently doesn't show a DELETE endpoint for users, 
  // but I've added the UI logic for consistency.
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to revoke access for this user?")) return;
    try {
      // Assuming DELETE http://localhost:3000/api/auth/register/:id
      await axios.delete(`${API_URL}/${id}`);
      setData(data.filter(u => u.id !== id));
      notify("User access revoked", "success");
    } catch (error) {
      notify("Action not permitted", "error");
    }
  };

  const filteredUsers = data.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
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

      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-[#002B49] uppercase tracking-tighter">Access Control</h2>
          <p className="text-sm text-gray-500 font-medium mt-1 uppercase tracking-widest">Platform User Management</p>
        </div>
        <button 
          onClick={() => setModalOpen(true)} 
          className="bg-[#002B49] text-white px-6 py-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest hover:bg-[#D4AF37] hover:text-[#002B49] transition-all border-2 border-[#002B49]"
        >
          <UserPlus className="w-4 h-4" /> Register User
        </button>
      </div>

      {/* STATS BARS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        <div className="bg-white p-6 border-l-4 border-[#002B49] shadow-sm flex justify-between items-center">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Active Accounts</span>
            <div className="text-4xl font-black text-[#002B49] tracking-tighter mt-2">{data.length}</div>
          </div>
          <ShieldCheck className="w-10 h-10 text-gray-100" />
        </div>
        <div className="bg-white p-6 border-l-4 border-[#D4AF37] shadow-sm flex justify-between items-center">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Security Status</span>
            <div className="text-xl font-black text-green-600 tracking-tighter mt-2 uppercase">Encrypted (Bcrypt)</div>
          </div>
          <Key className="w-10 h-10 text-gray-100" />
        </div>
      </div>

      {/* USERS TABLE */}
      <div className="bg-white border border-gray-200 mt-8 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b-2 border-gray-200">
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">User Details</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Access Level</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Created At</th>
                <th className="p-4 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Revoke</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="p-20 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-[#D4AF37]" /></td></tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#002B49] flex items-center justify-center text-[#D4AF37] font-black text-lg">
                        {user.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-black text-sm text-[#002B49] uppercase">{user.fullName}</div>
                        <div className="text-xs text-gray-500 font-bold flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-tighter border border-green-200">
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-xs font-bold text-gray-400">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(user.id)}
                      className="p-2 text-gray-300 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* REGISTRATION SLIDE-OUT */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-[#001B2E]/80 backdrop-blur-sm z-40" 
              onClick={() => !submitting && setModalOpen(false)} 
            />
            <motion.div 
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col border-l-4 border-[#002B49]"
            >
              <div className="p-6 bg-[#002B49] text-white flex justify-between items-center shrink-0">
                <h2 className="text-xl font-black uppercase tracking-widest">New Registration</h2>
                <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-white/10 transition-colors"><X className="w-6 h-6" /></button>
              </div>

              <form onSubmit={handleRegister} className="p-8 space-y-6 flex-1 flex flex-col">
                <div className="flex-1 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-[#002B49]">Full Legal Name</label>
                    <div className="relative">
                      <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                      <input 
                        required 
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        className="w-full border-2 border-gray-100 p-3 pl-11 text-sm focus:border-[#D4AF37] outline-none font-bold" 
                        placeholder="e.g. Jean Kabila"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-[#002B49]">Corporate Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                      <input 
                        required type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full border-2 border-gray-100 p-3 pl-11 text-sm focus:border-[#D4AF37] outline-none font-bold" 
                        placeholder="name@company.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-[#002B49]">Secure Password</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                      <input 
                        required type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="w-full border-2 border-gray-100 p-3 pl-11 text-sm focus:border-[#D4AF37] outline-none font-bold" 
                        placeholder="••••••••"
                      />
                    </div>
                    <p className="text-[9px] text-gray-400 font-bold uppercase italic mt-1">Note: Passwords are encrypted using Salted Bcrypt</p>
                  </div>
                </div>

                <button 
                  disabled={submitting}
                  type="submit"
                  className="w-full py-4 bg-[#002B49] text-white font-black uppercase text-xs tracking-widest hover:bg-[#D4AF37] hover:text-[#002B49] transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Authorize User"}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
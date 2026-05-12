"use client";

import { useState } from "react";
import { 
  Search, 
  Briefcase, 
  Users, 
  FileText, 
  FileCheck, 
  ChevronRight, 
  MessageSquare 
} from "lucide-react";
import { TabType } from "@/types/types";

import JobsManagement from "./components/JobsManagement";
import ArticlesManagement from "./components/ArticlesManagement";
import ApplicationsManagement from "./components/ApplicationsManagement";
import UsersManagement from "./components/UsersManagement";
import InquiriesManagement from "./components/InquiriesManagement"; // New Component

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType | "inquiries">("jobs");
  const [searchQuery, setSearchQuery] = useState("");

  const renderActiveTab = () => {
    switch (activeTab) {
      case "jobs":
        return <JobsManagement searchQuery={searchQuery} />;
      case "articles":
        return <ArticlesManagement searchQuery={searchQuery} />;
      case "applications":
        return <ApplicationsManagement searchQuery={searchQuery} />;
      case "users":
        return <UsersManagement searchQuery={searchQuery} />;
      case "inquiries":
        return <InquiriesManagement searchQuery={searchQuery} />;
      default:
        return <JobsManagement searchQuery={searchQuery} />;
    }
  };

  return (
    <div className="h-screen w-screen bg-gray-50 flex overflow-hidden font-['Helvetica_Neue',_Helvetica,_Arial,_sans-serif]">
      {/* SIDEBAR - FIXED HEIGHT */}
      <aside className="w-64 bg-[#002B49] text-white flex flex-col hidden md:flex border-r border-[#001B2E] shadow-2xl z-20 shrink-0">
        <div className="h-20 flex items-center px-8 border-b border-white/10 relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37] opacity-10 blur-2xl rounded-full mix-blend-screen" />
          <h1 className="font-black text-2xl uppercase tracking-tighter z-10 flex flex-col leading-none">
            SERVICES <span className="text-[#D4AF37]">&amp; LOG</span>
          </h1>
        </div>
        
        <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {[
            { id: "jobs", label: "Job Postings", icon: Briefcase },
            { id: "applications", label: "Applications", icon: FileCheck },
            { id: "inquiries", label: "Business Inquiries", icon: MessageSquare }, // Added Inquiry Tab
            { id: "articles", label: "News & Articles", icon: FileText },
            { id: "users", label: "User Directory", icon: Users },
          ].map((item) => (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-4 text-xs font-black uppercase tracking-widest transition-all border-l-4 ${
                activeTab === item.id 
                  ? "bg-[#D4AF37]/10 border-[#D4AF37] text-[#D4AF37]" 
                  : "border-transparent text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
            <div className="bg-white/5 p-4 rounded-sm">
                <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">System Status</p>
                <div className="flex items-center gap-2 mt-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-green-500 uppercase">Server Online</span>
                </div>
            </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA - FIXED HEIGHT */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* TOP HEADER - FIXED */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
            <span>Admin</span>
            <ChevronRight className="w-4 h-4" />
            <span className="text-[#002B49]">{activeTab.replace("-", " ")}</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="SEARCH RECORDS..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-100 border-none text-xs font-bold uppercase tracking-widest focus:ring-2 focus:ring-[#D4AF37] focus:bg-white transition-all w-64 rounded-none outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                    <p className="text-[10px] font-black text-[#002B49] uppercase leading-none">Administrator</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase mt-1">Super User</p>
                </div>
                <div className="w-10 h-10 bg-[#002B49] text-[#D4AF37] border-2 border-[#D4AF37] flex items-center justify-center font-black text-sm shadow-md cursor-pointer hover:bg-[#D4AF37] hover:text-[#002B49] transition-colors">
                  AD
                </div>
            </div>
          </div>
        </header>

        {/* CONTENT AREA - INDEPENDENT SCROLL */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
          <div className="max-w-[1600px] mx-auto space-y-8 pb-20">
            {renderActiveTab()}
          </div>
        </div>
      </main>
    </div>
  );
}
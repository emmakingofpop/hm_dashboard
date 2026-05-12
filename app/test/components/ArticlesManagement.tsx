"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  Plus, Filter, Edit, Trash2, TrendingUp, 
  X, Loader2, CheckCircle2, Image as ImageIcon, Eye, UploadCloud 
} from "lucide-react";
import {  DashboardComponentProps }  from "@/types/types";
import {  
  Article, 
  ArticleFormState, 
  GetArticlesResponse 
} from "@/types/article";
import { BACKEND_URL } from "@/lib/config";

const INITIAL_FORM_STATE: ArticleFormState = {
  article_slug: "",
  category_en: "",
  category_fr: "",
  published_date: "",
  author: "",
  title_en: "",
  title_fr: "",
  intro_en: "",
  intro_fr: "",
  section1_title_en: "",
  section1_title_fr: "",
  section1_body_en: "",
  section1_body_fr: "",
  quote_en: "",
  quote_fr: "",
  section2_title_en: "",
  section2_title_fr: "",
  section2_body_en: "",
  section2_body_fr: "",
  author_image: null,
  image: null,
};

export default function ArticlesManagement({ searchQuery }: DashboardComponentProps) {
  const [data, setData] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modals & Form State
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState<ArticleFormState>(INITIAL_FORM_STATE);
  const [submitting, setSubmitting] = useState(false);
  
  // File Viewer State
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState<string>("");
  const [currentImageType, setCurrentImageType] = useState<"Article Image" | "Author Image">("Article Image");

  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const API_URL = `${BACKEND_URL}/api/articles`;

  // File Input Refs
  const authorImgRef = useRef<HTMLInputElement>(null);
  const articleImgRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const notify = (message: string, type: "success" | "error") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await axios.get<GetArticlesResponse>(API_URL);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch articles:", error);
      notify("Failed to fetch articles. Check server connection.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this article? This action cannot be undone.")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setData(data.filter((item) => item.key !== id));
      notify("Article deleted successfully", "success");
    } catch (error) {
      console.error(error);
      notify("Failed to delete article", "error");
    }
  };

  const openModal = (mode: "create" | "edit", article?: Article) => {
    setModalMode(mode);
    if (mode === "edit" && article) {
      setEditId(article.key);
      setFormData({
        article_slug: article.id || "",
        category_en: article.category?.en || "",
        category_fr: article.category?.fr || "",
        published_date: article.date ? article.date.split("T")[0] : "", // Convert ISO to YYYY-MM-DD
        author: article.author || "",
        title_en: article.title?.en || "",
        title_fr: article.title?.fr || "",
        intro_en: article.intro?.en || "",
        intro_fr: article.intro?.fr || "",
        section1_title_en: article.section1Title?.en || "",
        section1_title_fr: article.section1Title?.fr || "",
        section1_body_en: article.section1Body?.en || "",
        section1_body_fr: article.section1Body?.fr || "",
        quote_en: article.quote?.en || "",
        quote_fr: article.quote?.fr || "",
        section2_title_en: article.section2Title?.en || "",
        section2_title_fr: article.section2Title?.fr || "",
        section2_body_en: article.section2Body?.en || "",
        section2_body_fr: article.section2Body?.fr || "",
        author_image: null,
        image: null,
      });
    } else {
      setEditId(null);
      setFormData(INITIAL_FORM_STATE);
    }
    
    // Reset file inputs visually
    if (authorImgRef.current) authorImgRef.current.value = "";
    if (articleImgRef.current) articleImgRef.current.value = "";
    
    setModalOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: "author_image" | "image") => {
    if (e.target.files && e.target.files.length > 0) {
      setFormData((prev) => ({ ...prev, [field]: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    const payload = new FormData();
    // Append all text fields
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== "author_image" && key !== "image") {
        payload.append(key, value as string);
      }
    });

    // Append files if they exist
    if (formData.author_image) payload.append("author_image", formData.author_image);
    if (formData.image) payload.append("image", formData.image);

    try {
      if (modalMode === "create") {
        await axios.post(API_URL, payload, { headers: { "Content-Type": "multipart/form-data" } });
        notify("Article created successfully", "success");
      } else {
        await axios.put(`${API_URL}/${editId}`, payload, { headers: { "Content-Type": "multipart/form-data" } });
        notify("Article updated successfully", "success");
      }
      setModalOpen(false);
      fetchArticles();
    } catch (error) {
      console.error("Submission error:", error);
      notify("Failed to save the article.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const viewImage = (url: string, type: "Article Image" | "Author Image") => {
    setCurrentImageUrl(url);
    setCurrentImageType(type);
    setImageViewerOpen(true);
  };

  const filteredData = data.filter((item) =>
    item.title?.en?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.id.toLowerCase().includes(searchQuery.toLowerCase())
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
            {notification.type === "success" && <CheckCircle2 className="w-5 h-5" />}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-[#002B49] uppercase tracking-tighter">Publications</h2>
          <p className="text-sm text-gray-500 font-medium mt-1 uppercase tracking-widest">Article & PR Management</p>
        </div>
        <button 
          onClick={() => openModal("create")} 
          className="bg-[#002B49] hover:bg-[#D4AF37] hover:text-[#002B49] text-white px-6 py-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-colors duration-300 border-2 border-[#002B49] hover:border-[#D4AF37] shadow-lg"
        >
          <Plus className="w-4 h-4" /> Add Article
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="bg-white p-6 border-l-4 border-[#002B49] shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Publications</span>
          <div className="text-4xl font-black text-[#002B49] tracking-tighter mt-2">{data.length}</div>
        </div>
        <div className="bg-white p-6 border-l-4 border-[#D4AF37] shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Authors</span>
          <div className="text-4xl font-black text-[#002B49] tracking-tighter mt-2">
             {new Set(data.map(d => d.author)).size}
          </div>
        </div>
        <div className="bg-white p-6 border-l-4 border-green-600 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">CDN Status</span>
          <div className="text-4xl font-black text-green-700 tracking-tighter mt-2 flex items-center gap-2">LIVE <TrendingUp className="w-6 h-6" /></div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 flex flex-col shadow-sm relative min-h-[400px] mt-8">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#002B49]">Article Registry</h3>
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
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b-2 border-gray-200">
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">ID</th>
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Title / Slug</th>
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Category & Date</th>
                  <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Author & Media</th>
                  <th className="p-4 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row) => (
                  <tr key={row.key} className="border-b border-gray-100 hover:bg-[#F8FAFC] transition-colors group">
                    <td className="p-4 font-bold text-xs text-[#002B49]">#{row.key}</td>
                    <td className="p-4">
                      <div className="font-black text-sm text-[#002B49] max-w-sm truncate">{row.title?.en}</div>
                      <div className="text-[10px] font-bold text-gray-500 mt-1 truncate">{row.id}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 text-[10px] font-black bg-[#E2E8F0] text-[#002B49] uppercase tracking-wider block w-fit mb-1">
                        {row.category?.en}
                      </span>
                      <span className="text-[10px] font-bold text-gray-500">{new Date(row.date).toLocaleDateString()}</span>
                    </td>
                    <td className="p-4">
                      <div className="text-xs font-black text-[#002B49] mb-2">{row.author}</div>
                      <div className="flex gap-2">
                        {row.image && (
                          <button onClick={() => viewImage(row.image!, "Article Image")} className="flex items-center gap-1 text-[10px] font-black uppercase bg-gray-100 px-2 py-1 hover:bg-[#002B49] hover:text-white transition-colors text-[#002B49] rounded-sm">
                            <ImageIcon className="w-3 h-3" /> Cover
                          </button>
                        )}
                        {row.author_image && (
                          <button onClick={() => viewImage(row.author_image!, "Author Image")} className="flex items-center gap-1 text-[10px] font-black uppercase bg-gray-100 px-2 py-1 hover:bg-[#D4AF37] hover:text-[#002B49] transition-colors text-gray-600 rounded-sm">
                            <ImageIcon className="w-3 h-3" /> Author
                          </button>
                        )}
                      </div>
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
                  <tr><td colSpan={5} className="p-12 text-center text-gray-400 font-bold uppercase tracking-widest">No Records Found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-[#001B2E]/80 backdrop-blur-sm z-40" 
              onClick={() => !submitting && setModalOpen(false)} 
            />
            <motion.div 
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} 
              className="fixed top-0 right-0 h-full w-full max-w-4xl bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200"
            >
              <div className="p-6 border-b border-white/10 bg-[#002B49] text-white flex justify-between items-center shrink-0 shadow-md z-10">
                <div>
                  <h2 className="text-xl font-black uppercase tracking-widest">{modalMode === "create" ? "Draft Article" : "Edit Article"}</h2>
                  <p className="text-xs text-white/60 font-bold tracking-wider mt-1">{modalMode === "edit" ? `Article ID: #${editId}` : "Complete content blocks and media"}</p>
                </div>
                <button disabled={submitting} onClick={() => setModalOpen(false)} className="p-2 hover:bg-white/10 transition-colors rounded">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                <div className="p-8 flex-1 overflow-y-auto space-y-8 bg-gray-50">
                  
                  {/* META DETAILS */}
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 border-b border-gray-200 pb-2 mb-4">Metadata & Structure</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Article Slug</label>
                        <input required name="article_slug" value={formData.article_slug} onChange={handleInputChange} type="text" placeholder="e.g. future-of-mining" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Published Date</label>
                        <input required name="published_date" value={formData.published_date} onChange={handleInputChange} type="date" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Category (EN)</label>
                        <input required name="category_en" value={formData.category_en} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Category (FR)</label>
                        <input required name="category_fr" value={formData.category_fr} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <label className="text-[10px] font-black uppercase text-[#002B49]">Author Name</label>
                        <input required name="author" value={formData.author} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* ENGLISH CONTENT */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-widest text-[#002B49] border-b-2 border-[#002B49] pb-2">Content (English)</h3>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Title</label>
                        <input required name="title_en" value={formData.title_en} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Intro</label>
                        <textarea required name="intro_en" value={formData.intro_en} onChange={handleInputChange} rows={3} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 1 Title</label>
                        <input required name="section1_title_en" value={formData.section1_title_en} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 1 Body</label>
                        <textarea required name="section1_body_en" value={formData.section1_body_en} onChange={handleInputChange} rows={4} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none whitespace-pre-wrap" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Pull Quote</label>
                        <textarea name="quote_en" value={formData.quote_en} onChange={handleInputChange} rows={2} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none italic" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 2 Title</label>
                        <input required name="section2_title_en" value={formData.section2_title_en} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 2 Body</label>
                        <textarea required name="section2_body_en" value={formData.section2_body_en} onChange={handleInputChange} rows={4} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#002B49] outline-none whitespace-pre-wrap" />
                      </div>
                    </div>

                    {/* FRENCH CONTENT */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] border-b-2 border-[#D4AF37] pb-2">Content (French)</h3>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Title</label>
                        <input required name="title_fr" value={formData.title_fr} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Intro</label>
                        <textarea required name="intro_fr" value={formData.intro_fr} onChange={handleInputChange} rows={3} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 1 Title</label>
                        <input required name="section1_title_fr" value={formData.section1_title_fr} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 1 Body</label>
                        <textarea required name="section1_body_fr" value={formData.section1_body_fr} onChange={handleInputChange} rows={4} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none whitespace-pre-wrap" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Pull Quote</label>
                        <textarea name="quote_fr" value={formData.quote_fr} onChange={handleInputChange} rows={2} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none italic" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 2 Title</label>
                        <input required name="section2_title_fr" value={formData.section2_title_fr} onChange={handleInputChange} type="text" className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-500">Section 2 Body</label>
                        <textarea required name="section2_body_fr" value={formData.section2_body_fr} onChange={handleInputChange} rows={4} className="w-full border-2 border-gray-200 p-3 text-sm focus:border-[#D4AF37] outline-none whitespace-pre-wrap" />
                      </div>
                    </div>
                  </div>

                  {/* MEDIA UPLOADS */}
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 border-b border-gray-200 pb-2 mb-4">Media Assets</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {/* Author Image Upload */}
                      <div className="border-2 border-dashed border-gray-300 p-6 bg-white flex flex-col items-center justify-center gap-2 group hover:border-[#D4AF37] transition-colors relative">
                        <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-[#D4AF37] transition-colors" />
                        <div className="text-center">
                          <p className="text-sm font-bold text-[#002B49]">Author Headshot (JPG/PNG)</p>
                          <p className="text-[10px] font-black uppercase text-gray-400 mt-1">
                            {formData.author_image ? formData.author_image.name : (modalMode === "edit" ? "Leave empty to keep current" : "Required")}
                          </p>
                        </div>
                        <input 
                          ref={authorImgRef} type="file" accept="image/*"
                          onChange={(e) => handleFileChange(e, "author_image")}
                          required={modalMode === "create"}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                        />
                      </div>

                      {/* Article Image Upload */}
                      <div className="border-2 border-dashed border-gray-300 p-6 bg-white flex flex-col items-center justify-center gap-2 group hover:border-[#D4AF37] transition-colors relative">
                        <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-[#D4AF37] transition-colors" />
                        <div className="text-center">
                          <p className="text-sm font-bold text-[#002B49]">Article Cover Image (JPG/PNG)</p>
                          <p className="text-[10px] font-black uppercase text-gray-400 mt-1">
                            {formData.image ? formData.image.name : (modalMode === "edit" ? "Leave empty to keep current" : "Required")}
                          </p>
                        </div>
                        <input 
                          ref={articleImgRef} type="file" accept="image/*"
                          onChange={(e) => handleFileChange(e, "image")}
                          required={modalMode === "create"}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                        />
                      </div>
                    </div>
                  </div>

                </div>

                <div className="p-6 border-t border-gray-200 bg-white flex gap-4 shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-10">
                  <button type="button" disabled={submitting} onClick={() => setModalOpen(false)} className="flex-1 py-4 border-2 border-[#002B49] text-xs font-black uppercase tracking-widest hover:bg-gray-100 transition-colors text-[#002B49]">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="flex-1 py-4 bg-[#002B49] text-white border-2 border-[#002B49] text-xs font-black uppercase tracking-widest hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:text-[#002B49] transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Publish Article"}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* IMAGE VIEWER MODAL */}
      <AnimatePresence>
        {imageViewerOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-[#001B2E]/90 backdrop-blur-sm" 
              onClick={() => setImageViewerOpen(false)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl h-fit max-h-[85vh] bg-white shadow-2xl flex flex-col overflow-hidden border border-gray-200"
            >
              <div className="bg-[#002B49] p-4 flex justify-between items-center text-white shrink-0">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-[#D4AF37]" />
                  <h3 className="text-sm font-black uppercase tracking-widest">{currentImageType}</h3>
                </div>
                <button onClick={() => setImageViewerOpen(false)} className="p-2 hover:bg-white/10 rounded transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 bg-gray-100 w-full flex items-center justify-center overflow-auto p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={BACKEND_URL+""+currentImageUrl} 
                  alt={currentImageType} 
                  className="max-w-full max-h-[70vh] object-contain shadow-lg border-4 border-white"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
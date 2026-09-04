import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  Plus,
  Edit,
  Trash,
  X,
  BookOpen,
  FolderOpen,
  MessageSquare,
  Image,
  Loader,
  Calendar,
  User,
  Heading
} from "lucide-react";

const Blogs = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog } = useNotification();
  const [activeSubTab, setActiveSubTab] = useState("posts"); // 'posts', 'categories', or 'comments'
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Header State
  const [header, setHeader] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "" });
  const [headerLoading, setHeaderLoading] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);

  // Modals States
  const [postModal, setPostModal] = useState({ open: false, mode: "create", id: null });
  const [categoryModal, setCategoryModal] = useState({ open: false, mode: "create", id: null });
  const [commentModal, setCommentModal] = useState({ open: false, blogId: null, blogTitle: "" });

  // Fields States
  const [postForm, setPostForm] = useState({
    titleAr: "", titleEn: "", descAr: "", descEn: "", contentAr: "", contentEn: "", categoryId: "", createdBy: "", readTime: "", location: "", isPublished: true, img: null, previewImg: ""
  });
  const [categoryForm, setCategoryForm] = useState({ titleAr: "", titleEn: "", img: null, previewImg: "" });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [blogsRes, catsRes] = await Promise.all([
        api.get("/blogs"),
        api.get("/blogs/categories")
      ]);
      setBlogs(blogsRes.data.data || []);
      setCategories(catsRes.data.data || []);
    } catch (err) {
      console.error("Failed to load blog data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHeader = async () => {
    setHeaderLoading(true);
    try {
      const res = await api.get("/blogs/header");
      const d = res.data.data;
      if (d) {
        setHeader({
          titleAr: d.titleAr || "",
          titleEn: d.titleEn || "",
          descAr: d.descAr || "",
          descEn: d.descEn || ""
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setHeaderLoading(false);
    }
  };

  const saveHeader = async () => {
    setHeaderSaving(true);
    try {
      await api.post("/blogs/header", {
        titleAr: header.titleAr,
        titleEn: header.titleEn,
        descAr: header.descAr,
        descEn: header.descEn
      });
      toast.success(t("common.savedSuccess"));
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally {
      setHeaderSaving(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchHeader();
  }, []);

  // --- Category CRUD ---
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", categoryForm.titleAr);
      data.append("titleEn", categoryForm.titleEn);
      if (categoryForm.img) {
        data.append("img", categoryForm.img);
      }

      if (categoryModal.mode === "create") {
        await api.post("/blogs/categories", data, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.put(`/blogs/categories/${categoryModal.id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
      }
      setCategoryModal({ open: false, mode: "create", id: null });
      fetchData();
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/blogs/categories/${id}`);
          fetchData();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        }
      },
      null,
      t("common.delete"),
      t("common.cancel")
    );
  };

  // --- Blog Post CRUD ---
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", postForm.titleAr);
      data.append("titleEn", postForm.titleEn);
      data.append("descAr", postForm.descAr);
      data.append("descEn", postForm.descEn);
      data.append("contentAr", postForm.contentAr || "");
      data.append("contentEn", postForm.contentEn || "");
      data.append("categoryId", postForm.categoryId);
      data.append("createdBy", postForm.createdBy);
      data.append("readTime", postForm.readTime);
      data.append("location", postForm.location || "");
      data.append("isPublished", postForm.isPublished);

      if (postForm.img) {
        data.append("img", postForm.img);
      }

      if (postModal.mode === "create") {
        await api.post("/blogs", data, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.put(`/blogs/${postModal.id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
      }
      setPostModal({ open: false, mode: "create", id: null });
      fetchData();
      toast.success(t("common.success"));
    } catch (err) {
      console.log(err.response);

      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/blogs/${id}`);
          fetchData();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        }
      },
      null,
      t("common.delete"),
      t("common.cancel")
    );
  };

  // --- Comments Management ---
  const fetchComments = async (blogId, blogTitle) => {
    setLoading(true);
    try {
      const response = await api.get(`/blogs/post/${blogs.find(b => b.id === blogId).slug}`);
      setComments(response.data.data?.comments || []);
      setCommentModal({ open: true, blogId, blogTitle });
    } catch (err) {
      console.error(err);
      toast.error(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteComment = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/blogs/comments/${id}`);
          const response = await api.get(`/blogs/post/${blogs.find(b => b.id === commentModal.blogId).slug}`);
          setComments(response.data.data?.comments || []);
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        }
      },
      null,
      t("common.delete"),
      t("common.cancel")
    );
  };

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          {t("nav.blogs")}
        </h2>
        {activeSubTab === "posts" && (
          <button
            onClick={() => {
              setPostForm({
                titleAr: "", titleEn: "", descAr: "", descEn: "", contentAr: "", contentEn: "", categoryId: categories[0]?.id || "", createdBy: "", readTime: "", location: "", isPublished: true, img: null, previewImg: ""
              });
              setPostModal({ open: true, mode: "create", id: null });
            }}
            className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={18} />
            {t("blogs.addPost")}
          </button>
        )}
        {activeSubTab === "categories" && (
          <button
            onClick={() => {
              setCategoryForm({ titleAr: "", titleEn: "", img: null, previewImg: "" });
              setCategoryModal({ open: true, mode: "create", id: null });
            }}
            className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={18} />
            {t("blogs.addCategory")}
          </button>
        )}
      </div>

      {/* Sub Tabs Toggle */}
      <div className="flex bg-slate-200/60 dark:bg-slate-900 p-1 rounded-xl w-fit gap-1">
        <button
          onClick={() => setActiveSubTab("header")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "header"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <Heading size={14} className="inline-block mr-1 ml-1" />
          {t("headers.title") || "عنوان الصفحة"}
        </button>
        <button
          onClick={() => setActiveSubTab("posts")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "posts"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <BookOpen size={14} className="inline-block mr-1 ml-1" />
          {t("blogs.posts")}
        </button>
        <button
          onClick={() => setActiveSubTab("categories")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "categories"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <FolderOpen size={14} className="inline-block mr-1 ml-1" />
          {t("blogs.categories")}
        </button>
      </div>

      {loading && blogs.length === 0 ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : activeSubTab === "header" ? (
        headerLoading ? (
          <div className="py-20 flex items-center justify-center">
            <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-4xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.titleAr")}
                </label>
                <input
                  type="text"
                  required
                  value={header.titleAr}
                  onChange={(e) => setHeader({ ...header, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.titleEn")}
                </label>
                <input
                  type="text"
                  required
                  value={header.titleEn}
                  onChange={(e) => setHeader({ ...header, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all focus:ring-2 focus:ring-emerald-500/40"
                  dir="ltr"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.descAr")}
                </label>
                <textarea
                  required
                  value={header.descAr}
                  onChange={(e) => setHeader({ ...header, descAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all resize-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.descEn")}
                </label>
                <textarea
                  required
                  value={header.descEn}
                  onChange={(e) => setHeader({ ...header, descEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all resize-none focus:ring-2 focus:ring-emerald-500/40"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={saveHeader}
                disabled={headerSaving}
                className="px-6 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-sm font-semibold rounded-xl shadow disabled:opacity-60 flex items-center gap-2 transition-colors"
              >
                {headerSaving && <Loader className="animate-spin" size={15} />}
                {t("common.save")}
              </button>
            </div>
          </div>
        )
      ) : activeSubTab === "posts" ? (
        /* Blogs List */
        blogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm w-full">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-655 mb-4">
              <FolderOpen size={40} />
            </div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
              {t("common.noData")}
            </h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog) => (
            <div
              key={blog.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group transition-all"
            >
              <div>
                <img
                  src={blog.img}
                  alt={blog.titleAr}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="p-5 space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                      {language === "ar" ? blog.category?.titleAr : blog.category?.titleEn}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={10} />
                      {new Date(blog.createdAt).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US")}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-800 dark:text-white text-base line-clamp-2">
                    {language === "ar" ? blog.titleAr : blog.titleEn}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">
                    {language === "ar" ? blog.descAr.replace(/<[^>]*>/g, "") : blog.descEn.replace(/<[^>]*>/g, "")}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => fetchComments(blog.id, language === "ar" ? blog.titleAr : blog.titleEn)}
                    className="flex items-center gap-1 text-slate-500 hover:text-primary-700 dark:hover:text-emerald-400 text-xs font-semibold"
                  >
                    {
                      loading ? <Loader className="animate-spin" size={15} /> : 
                      <>

                    <MessageSquare size={14} />
                    <span>{t("blogs.commentsCount")}</span>
                      </>
                    }
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setPostForm({
                        titleAr: blog.titleAr,
                        titleEn: blog.titleEn,
                        descAr: blog.descAr,
                        descEn: blog.descEn,
                        contentAr: blog.contentAr || "",
                        contentEn: blog.contentEn || "",
                        categoryId: blog.categoryId,
                        createdBy: blog.createdBy,
                        readTime: blog.readTime,
                        location: blog.location || "",
                        isPublished: blog.isPublished,
                        img: null,
                        previewImg: blog.img
                      });
                      setPostModal({ open: true, mode: "edit", id: blog.id });
                    }}
                    className="p-1.5 text-blue-500 hover:bg-white dark:hover:bg-slate-800 border dark:border-slate-800 rounded-lg"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => deletePost(blog.id)}
                    className="p-1.5 text-red-500 hover:bg-white dark:hover:bg-slate-800 border dark:border-slate-800 rounded-lg"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) ) : (
        /* Categories List */
        categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-655 mb-4">
              <FolderOpen size={40} />
            </div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
              {t("common.noData")}
            </h3>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400">
                  <th className="pb-3 pr-4">{t("blogs.categoryImage")}</th>
                  <th className="pb-3">{t("blogs.titleAr")}</th>
                  <th className="pb-3">{t("blogs.titleEn")}</th>
                  <th className="pb-3 text-left">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {categories.map((cat) => (
                  <tr key={cat.id} className="text-sm">
                    <td className="py-3 pr-4">
                      <img src={cat.img} className="w-10 h-10 object-cover rounded-lg border" alt="" />
                    </td>
                    <td className="py-3 font-semibold text-slate-800 dark:text-white">{cat.titleAr}</td>
                    <td className="py-3 text-slate-650 dark:text-slate-300" dir="ltr">{cat.titleEn}</td>
                    <td className="py-3 text-left">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => {
                            setCategoryForm({ titleAr: cat.titleAr, titleEn: cat.titleEn, img: null, previewImg: cat.img });
                            setCategoryModal({ open: true, mode: "edit", id: cat.id });
                          }}
                          className="p-1.5 text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteCategory(cat.id)}
                          className="p-1.5 text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) )}

      {/* --- Modals --- */}

      {/* 1. Blog Post Modal */}
      {postModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4 border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                {postModal.mode === "create" ? t("blogs.addPost") : t("blogs.editPost")}
              </h3>
              <button onClick={() => setPostModal({ open: false })} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>

            <form onSubmit={handlePostSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.titleAr")}</label>
                  <input
                    type="text" required value={postForm.titleAr}
                    onChange={(e) => setPostForm({ ...postForm, titleAr: e.target.value })}
                    placeholder={t("common.placeholderAr")}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.titleEn")}</label>
                  <input
                    type="text" required value={postForm.titleEn}
                    onChange={(e) => setPostForm({ ...postForm, titleEn: e.target.value })}
                    placeholder={t("common.placeholderEn")}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.descAr")} (HTML)</label>
                  <textarea
                    required value={postForm.descAr}
                    onChange={(e) => setPostForm({ ...postForm, descAr: e.target.value })}
                    placeholder={t("common.placeholderAr")}
                    rows={3}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.descEn")} (HTML)</label>
                  <textarea
                    required value={postForm.descEn}
                    onChange={(e) => setPostForm({ ...postForm, descEn: e.target.value })}
                    placeholder={t("common.placeholderEn")}
                    rows={3}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">{t("headers.contentAr")} - {t("blogs.fullContent")} (HTML)</label>
                  <textarea
                    value={postForm.contentAr}
                    onChange={(e) => setPostForm({ ...postForm, contentAr: e.target.value })}
                    placeholder={t("common.placeholderAr")}
                    rows={6}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">{t("headers.contentEn")} - {t("blogs.fullContent")} (HTML)</label>
                  <textarea
                    value={postForm.contentEn}
                    onChange={(e) => setPostForm({ ...postForm, contentEn: e.target.value })}
                    placeholder={t("common.placeholderEn")}
                    rows={6}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.category")}</label>
                  <select
                    value={postForm.categoryId}
                    onChange={(e) => setPostForm({ ...postForm, categoryId: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === "ar" ? c.titleAr : c.titleEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.author")}</label>
                  <input
                    type="text" required value={postForm.createdBy}
                    onChange={(e) => setPostForm({ ...postForm, createdBy: e.target.value })}
                    placeholder={t("blogs.author")}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.readTime")}</label>
                  <input
                    type="text" required value={postForm.readTime}
                    onChange={(e) => setPostForm({ ...postForm, readTime: e.target.value })}
                    placeholder="e.g. 5 min"
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.location")}</label>
                  <input
                    type="text" value={postForm.location}
                    onChange={(e) => setPostForm({ ...postForm, location: e.target.value })}
                    placeholder="e.g. Riyadh"
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>

                {/* Published */}
                <div className="sm:col-span-2 flex items-center gap-2 py-2">
                  <input
                    type="checkbox" id="postPublished" checked={postForm.isPublished}
                    onChange={(e) => setPostForm({ ...postForm, isPublished: e.target.checked })}
                    className="h-4 w-4 text-primary-700 border-slate-300 rounded"
                  />
                  <label htmlFor="postPublished" className="text-sm text-slate-700 dark:text-slate-300">{t("services.published")}</label>
                </div>

                {/* Blog Image */}
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("blogs.postImage")}</label>
                  <div className="flex gap-4 items-center">
                    {postForm.previewImg && (
                      <img src={postForm.previewImg} className="w-16 h-10 object-cover rounded border" alt="" />
                    )}
                    <label className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-colors w-fit">
                      <Image size={14} className="text-slate-400" />
                      <span>{t("common.chooseImage")}</span>
                      <input
                        type="file" accept="image/*" required={postModal.mode === "create"}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) setPostForm({ ...postForm, img: file, previewImg: URL.createObjectURL(file) });
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button" onClick={() => setPostModal({ open: false })}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit" disabled={loading}
                  className="px-5 py-2 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-60"
                >
                  {loading && <Loader className="animate-spin" size={12} />}
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Category Form Modal */}
      {categoryModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {categoryModal.mode === "create" ? t("blogs.addCategory") : t("blogs.editCategory")}
              </h3>
              <button onClick={() => setCategoryModal({ open: false })} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleCategorySubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("blogs.titleAr")}</label>
                <input
                  type="text" required value={categoryForm.titleAr}
                  onChange={(e) => setCategoryForm({ ...categoryForm, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("blogs.titleEn")}</label>
                <input
                  type="text" required value={categoryForm.titleEn}
                  onChange={(e) => setCategoryForm({ ...categoryForm, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("blogs.categoryImage")}</label>
                <div className="flex gap-4 items-center">
                  {categoryForm.previewImg && (
                    <img src={categoryForm.previewImg} className="w-10 h-10 object-cover rounded-lg border" alt="" />
                  )}
                  <label className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-colors w-fit">
                    <Image size={14} className="text-slate-400" />
                    <span>{t("common.chooseImage")}</span>
                    <input
                      type="file" accept="image/*" required={categoryModal.mode === "create"}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) setCategoryForm({ ...categoryForm, img: file, previewImg: URL.createObjectURL(file) });
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setCategoryModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
                <button
                  type="submit" disabled={loading}
                  className="px-5 py-2 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-60"
                >
                  {loading && <Loader className="animate-spin" size={12} />}
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Comments Details Modal */}
      {commentModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white">{t("blogs.comments")}</h3>
                <span className="text-xs text-slate-400 dark:text-slate-500">{commentModal.blogTitle}</span>
              </div>
              <button onClick={() => setCommentModal({ open: false, blogId: null, blogTitle: "" })} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>

            <div className="space-y-4 max-h-[50vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {comments.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">{t("common.noData")}</div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="pt-4 first:pt-0 flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800 dark:text-white">{comment.name}</span>
                        {comment.email && (
                          <span className="text-xs text-slate-400 font-normal">({comment.email})</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-650 dark:text-slate-300">{comment.content}</p>
                    </div>
                    <button
                      onClick={() => deleteComment(comment.id)}
                      className="p-1 text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded border dark:border-slate-800"
                    >
                      <Trash size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        onConfirm={confirmDialog.onConfirm}
        onCancel={confirmDialog.onCancel}
      />
    </div>
  );
};

export default Blogs;

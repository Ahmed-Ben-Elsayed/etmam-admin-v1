import React, { useState, useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import {
  LayoutDashboard,
  Briefcase,
  BookOpen,
  DollarSign,
  Percent,
  Calendar,
  MessageSquare,
  Users,
  CreditCard,
  ListCollapse,
  Menu,
  X,
  Bell,
  Sun,
  Moon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  PhoneCall,
  House,
  Info,
  Megaphone,
  Globe,
  ArrowRightLeft
} from "lucide-react";

const Layout = () => {
  const {
    language,
    theme,
    dir,
    user,
    notifications,
    setNotifications,
    toggleLanguage,
    toggleTheme,
    logoutAdmin,
    t
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Polling function for contact messages & consultation bookings
  const fetchNotifications = async () => {
    try {
      const [messagesRes, bookingsRes] = await Promise.all([
        api.get("/contact/form"),
        api.get("/consultations")
      ]);

      const unreadMessages = (messagesRes.data.data || [])
        .filter(msg => msg.status === "UNREAD")
        .map(msg => ({
          id: `msg-${msg.id}`,
          dbId: msg.id,
          type: "message",
          sender: msg.name,
          time: msg.createdAt,
          title: t("notifications.newMessage", { name: msg.name }),
          link: "/messages"
        }));

      const pendingBookings = (bookingsRes.data.data || [])
        .filter(bk => bk.status === "PENDING")
        .map(bk => ({
          id: `bk-${bk.id}`,
          dbId: bk.id,
          type: "booking",
          sender: bk.fullName,
          time: bk.createdAt,
          title: t("notifications.newBooking", { name: bk.fullName }),
          link: "/bookings"
        }));

      const merged = [...unreadMessages, ...pendingBookings].sort(
        (a, b) => new Date(b.time) - new Date(a.time)
      );

      setNotifications(merged);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  // Run polling on mount and every 20 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, [language]); // Reload notifications on language change to reflect translations

  const handleLogout = () => {
    logoutAdmin();
    navigate("/login");
  };

  const navItems = [
    { name: t("nav.dashboard"), path: "/", icon: LayoutDashboard },
    { name: t("nav.home"), path: "/home", icon: House },
    { name: t("nav.about"), path: "/about", icon: Info },
    { name: t("nav.services"), path: "/services", icon: Briefcase },
    { name: t("nav.blogs"), path: "/blogs", icon: BookOpen },
    { name: t("nav.plans"), path: "/plans", icon: DollarSign },
    { name: t("nav.offers"), path: "/offers", icon: Percent },
    { name: t("nav.bookings"), path: "/bookings", icon: Calendar },
    { name: t("nav.messages"), path: "/messages", icon: MessageSquare },
    { name: t("nav.partners"), path: "/partners", icon: Users },
    { name: t("nav.contact"), path: "/contact", icon: PhoneCall },
    { name: t("nav.adverts"), path: "/adverts", icon: Megaphone },
    { name: t("nav.footer"), path: "/footer", icon: ListCollapse },
    { name: t("nav.terms"), path: "/terms", icon: ShieldAlert },
    { name: t("nav.seo"), path: "/seo", icon: Globe },
    { name: t("nav.redirects"), path: "/redirects", icon: ArrowRightLeft }
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Component */}
      <aside
        className={`fixed inset-y-0 ${dir === "rtl" ? "right-0" : "left-0"
          } z-30 bg-[#063B26] text-white flex flex-col transition-all duration-300 ease-in-out lg:static lg:h-screen ${sidebarOpen
            ? "w-64 translate-x-0"
            : dir === "rtl"
              ? "w-0 translate-x-full lg:translate-x-0 overflow-hidden"
              : "w-0 -translate-x-full lg:translate-x-0 overflow-hidden"
          }`}
      >
        {/* Brand Logo Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#042618] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-wider text-emerald-400">إتمام | Etmam</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1 rounded-md text-slate-300 hover:text-white lg:hidden hover:bg-[#032819]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive
                  ? "bg-emerald-600/20 text-emerald-400 border-l-4 border-emerald-500 pl-2"
                  : "text-slate-300 hover:bg-[#032819] hover:text-white"
                  }`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info & Logout footer */}
        <div className="p-4 border-t border-[#042618] bg-[#032819]">
          <div className="flex items-center justify-between">
            <div className="flex flex-col truncate pr-2">
              <span className="text-sm font-semibold text-white truncate">
                {user?.name || "Admin"}
              </span>
              <span className="text-xs text-slate-400 truncate">
                {user?.email || "admin@etmam.sa"}
              </span>
            </div>
            <button
              onClick={handleLogout}
              title={t("nav.logout")}
              className="p-2 text-slate-300 hover:text-red-400 hover:bg-slate-800/20 rounded-lg transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Navbar Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-10 transition-colors">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-lg font-bold text-slate-800 dark:text-white hidden sm:block">
              {t("nav.dashboard")}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 h-5 w-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900">
                    {notifications.length}
                  </span>
                )}
              </button>

              {/* Dropdown Menu */}
              {notifDropdownOpen && (
                <div
                  className={`absolute mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50 ${dir === "rtl" ? "left-0" : "right-0"
                    }`}
                >
                  <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {t("notifications.bellTitle")}
                    </span>
                    <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                      {notifications.length} {t("common.all")}
                    </span>
                  </div>

                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 dark:text-slate-500">
                        {t("notifications.noNotifications")}
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <button
                          key={notif.id}
                          onClick={() => {
                            setNotifDropdownOpen(false);
                            navigate(notif.link);
                          }}
                          className="w-full text-right p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex flex-col gap-1 transition-colors"
                        >
                          <span className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                            {notif.title}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            {new Date(notif.time).toLocaleDateString(
                              language === "ar" ? "ar-EG" : "en-US",
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Light / Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              title={theme === "light" ? "Dark Mode" : "Light Mode"}
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-700 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-200 dark:border-slate-700"
            >
              {language === "ar" ? "English" : "العربية"}
            </button>
          </div>
        </header>

        {/* Viewport content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950 transition-colors">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;

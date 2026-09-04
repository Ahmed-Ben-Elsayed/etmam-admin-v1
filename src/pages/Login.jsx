import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import { Mail, Lock, AlertCircle, Eye, EyeOff, Sun, Moon, Loader } from "lucide-react";

const Login = () => {
  const { t, language, theme, toggleLanguage, toggleTheme, loginAdmin } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    let isValid = true;
    setEmailError("");
    setPasswordError("");
    setErrorMsg("");

    if (!email) {
      setEmailError(t("common.required"));
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError(language === "ar" ? "الرجاء إدخال بريد إلكتروني صحيح" : "Please enter a valid email address");
      isValid = false;
    }

    if (!password) {
      setPasswordError(t("common.required"));
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError(language === "ar" ? "كلمة المرور يجب أن لا تقل عن 6 أحرف" : "Password must be at least 6 characters");
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await api.post("/auth/login", { email, password });
      if (response.data.success) {
        loginAdmin(response.data.token, response.data.user);
        navigate("/");
      } else {
        setErrorMsg(response.data.message || t("login.failed"));
      }
    } catch (err) {
      console.error(err);
      console.log(err);
      
      setErrorMsg(
        err.response?.data?.message ||
        (language === "ar" ? "فشل الاتصال بالخادم. تأكد من تشغيل السيرفر." : "Connection to server failed. Make sure server is running.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 transition-colors relative overflow-hidden">
      {/* Background Gradient Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary-700/10 blur-[120px] pointer-events-none" />

      {/* Floating Header Controls */}
      <div className="absolute top-6 right-6 left-6 flex justify-between items-center">
        <span className="text-lg font-bold text-primary-700 dark:text-emerald-400">إتمام | Etmam</span>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 shadow-sm"
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button
            onClick={toggleLanguage}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-primary-700 dark:text-emerald-400 shadow-sm"
          >
            {language === "ar" ? "English" : "العربية"}
          </button>
        </div>
      </div>

      {/* Login Box */}
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 p-8 z-10 transition-colors">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {t("login.welcomeBack")}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("login.title")}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl flex items-start gap-3 text-red-600 dark:text-red-400 text-sm">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("login.email")}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-slate-400" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@etmam.sa"
                className={`w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border rounded-xl text-sm outline-none transition-all dark:text-white focus:bg-white dark:focus:bg-slate-900 ${
                  emailError
                    ? "border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-slate-200 dark:border-slate-800 focus:border-primary-500 dark:focus:border-emerald-500"
                }`}
              />
            </div>
            {emailError && (
              <p className="text-xs text-red-500 font-semibold">{emailError}</p>
            )}
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t("login.password")}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-slate-400" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className={`w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-950 border rounded-xl text-sm outline-none transition-all dark:text-white focus:bg-white dark:focus:bg-slate-900 ${
                  passwordError
                    ? "border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-slate-200 dark:border-slate-800 focus:border-primary-500 dark:focus:border-emerald-500"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {passwordError && (
              <p className="text-xs text-red-500 font-semibold">{passwordError}</p>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-emerald-950/20 active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader className="animate-spin" size={16} />}
            {loading ? t("common.loading") : t("login.submit")}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

import React, { createContext, useContext, useState, useEffect } from "react";
import arDict from "../locales/ar.json";
import enDict from "../locales/en.json";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("etmam_lang") || "ar";
  });
  
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("etmam_theme") || "light";
  });

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("etmam_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("etmam_token") || null;
  });

  const [notifications, setNotifications] = useState([]);

  const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

  // Manage theme side-effects
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("etmam_theme", theme);
  }, [theme]);

  // Manage language and direction side-effects
  useEffect(() => {
    document.body.setAttribute("dir", language === "ar" ? "rtl" : "ltr");
    document.body.classList.remove("font-cairo", "font-inter");
    document.body.classList.add(language === "ar" ? "font-cairo" : "font-inter");
    localStorage.setItem("etmam_lang", language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "ar" ? "en" : "ar"));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const loginAdmin = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem("etmam_token", newToken);
    localStorage.setItem("etmam_user", JSON.stringify(userData));
  };

  const logoutAdmin = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("etmam_token");
    localStorage.removeItem("etmam_user");
  };

  // Translation helper resolving nested keys
  const t = (key, params = {}) => {
    const keys = key.split(".");
    let value = language === "ar" ? arDict : enDict;
    for (const k of keys) {
      if (value && value[k] !== undefined) {
        value = value[k];
      } else {
        return key;
      }
    }
    if (typeof value === "string") {
      let formatted = value;
      Object.keys(params).forEach((p) => {
        formatted = formatted.replaceAll(`{${p}}`, params[p]);
      });
      return formatted;
    }
    return key;
  };

  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <AppContext.Provider
      value={{
        language,
        theme,
        dir,
        user,
        token,
        notifications,
        apiBaseUrl,
        setNotifications,
        toggleLanguage,
        toggleTheme,
        loginAdmin,
        logoutAdmin,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};

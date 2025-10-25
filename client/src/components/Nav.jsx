import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaBug, FaMoon, FaSun, FaBars, FaTimes } from "react-icons/fa";

export default function Nav() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    closeMenu();
    navigate("/login");
  };

  const toggleTheme = () => setDarkMode(!darkMode);

  const closeMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const isActive = (path) =>
    location.pathname === path
      ? "text-primary font-semibold"
      : "text-gray-700 dark:text-gray-300";

  return (
    <nav className="sticky top-0 z-50 w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        
        {/* ✅ Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center space-x-2 text-xl font-bold text-primary dark:text-secondary"
        >
          <FaBug size={22} />
          <span>Issue Tracker</span>
        </Link>

        {/* ✅ Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6">
          {token && (
            <>
              <Link to="/" className={isActive("/")}>Dashboard</Link>
              <Link to="/issues/new" className={isActive("/issues/new")}>New Issue</Link>

              {user?.role === "Admin" && (
                <Link to="/admin/users" className={isActive("/admin/users")}>
                  Manage Users
                </Link>
              )}

              {user?.role === "Admin" && (
                <Link to="/activity" className={isActive("/activity")}>
                  Activity Log
                </Link>
              )}

              <Link to="/profile" className={isActive("/profile")}>Profile</Link>
            </>
          )}

          {token ? (
            <button
              onClick={logout}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition"
            >
              Login
            </Link>
          )}

          {/* ✅ Dark Mode */}
          <button
            onClick={toggleTheme}
            className="text-xl dark:text-yellow-400 transition"
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>
        </div>

        {/* ✅ Mobile Menu Toggle */}
        {token && (
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-gray-700 dark:text-gray-300 text-2xl"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        )}
      </div>

      {/* ✅ Mobile Menu */}
      <div
        className={`lg:hidden transition-all duration-300 overflow-hidden ${
          mobileMenuOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-6 py-4 space-y-4">
          <div className="flex flex-col gap-4 text-gray-700 dark:text-gray-200 font-medium">

            <Link to="/" className={isActive("/")} onClick={closeMenu}>
              Dashboard
            </Link>

            <Link to="/issues/new" className={isActive("/issues/new")} onClick={closeMenu}>
              New Issue
            </Link>

            {user?.role === "Admin" && (
              <Link to="/admin/users" className={isActive("/admin/users")} onClick={closeMenu}>
                Manage Users
              </Link>
            )}

            {user?.role === "Admin" && (
              <Link to="/activity" className={isActive("/activity")} onClick={closeMenu}>
                Activity Log
              </Link>
            )}

            <Link to="/profile" className={isActive("/profile")} onClick={closeMenu}>
              Profile
            </Link>

            <button
              onClick={logout}
              className="w-full bg-primary text-white py-2 rounded-lg hover:opacity-90 transition"
            >
              Logout
            </button>

            {/* ✅ Dark Mode */}
            <button
              onClick={() => {
                toggleTheme();
                closeMenu();
              }}
              className="text-xl dark:text-yellow-400 mx-auto"
            >
              {darkMode ? <FaSun /> : <FaMoon />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

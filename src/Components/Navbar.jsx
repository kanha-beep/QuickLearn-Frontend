import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion } from "motion/react";
import {
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  PenLine,
  Search,
  X,
} from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../../api.js";
import {
  clearAuthSession,
  getStoredRole,
  getStoredToken,
  getStoredUser,
} from "../auth.js";

const blogUrl = "https://blogs-frontend-omega.vercel.app/";
const newsUrl = "https://thenewspoll.com/";

export default function Navbar({ onHomeClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const searchDebounceRef = useRef(null);
  const [searchValue, setSearchValue] = useState(
    () => searchParams.get("q") || "",
  );
  const roles = getStoredRole();
  const isLoggedIn = Boolean(getStoredToken() || getStoredUser() || roles);
  const isAdmin = roles === "admin";
  const pathname = location.pathname;
  const pathParts = pathname.split("/").filter(Boolean);
  const isHomePage = pathname === "/";
  const isSingleClassPage =
    pathParts.length === 1 &&
    !["auth", "dashboard", "add-class", "contact", "privacy-policy", "delete-account", "terms-of-service"].includes(pathParts[0]);
  const isSubjectPage =
    pathname.includes("/chapters") &&
    !pathname.includes("/add-chapters") &&
    !pathname.includes("/add-sections") &&
    !pathname.endsWith("/edit");
  const searchEnabled = isHomePage || isSingleClassPage || isSubjectPage;
  const searchPlaceholder = isHomePage
    ? "Search classes"
    : isSingleClassPage
      ? "Search subjects"
      : isSubjectPage
        ? "Search chapters"
        : "Search classes";

  useEffect(() => {
    setSearchValue(new URLSearchParams(location.search).get("q") || "");
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
        searchDebounceRef.current = null;
      }
    };
  }, [location.search]);

  const closeMenu = () => setIsMenuOpen(false);
  const goHome = () => {
    onHomeClick?.();
    navigate("/");
    closeMenu();
  };
  const handleSearchChange = (value) => {
    setSearchValue(value);

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    const searchPath = location.pathname;
    searchDebounceRef.current = setTimeout(() => {
      if (window.location.pathname !== searchPath) return;

      const nextParams = new URLSearchParams(window.location.search);
      if (value.trim()) nextParams.set("q", value);
      else nextParams.delete("q");
      setSearchParams(nextParams, { replace: true });
      searchDebounceRef.current = null;
    }, 350);
  };
  const openExternal = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
    closeMenu();
  };
  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout request failed:", error?.response?.data || error);
    } finally {
      clearAuthSession();
      navigate("/auth");
      closeMenu();
    }
  };
  const navItems = [
    { label: "News", icon: Newspaper, onClick: () => openExternal(newsUrl) },
    { label: "Blogs", icon: PenLine, onClick: () => openExternal(blogUrl) },
    // { label: "Test", icon: ClipboardCheck, disabled: true },
  ];

  const SearchInput = () => (
    <label className="relative block">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
      <input
        type="search"
        value={searchEnabled ? searchValue : ""}
        onChange={(event) => handleSearchChange(event.target.value)}
        placeholder={searchPlaceholder}
        disabled={!searchEnabled}
        className="w-full rounded-full border border-slate-300 bg-white py-3 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#199cf3] focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
      />
    </label>
  );
  // useEffect(() => {
  //   gsap.fromTo(".login", {
  //     scale: 1,
  //   },{
  //     scale:1.5,
  //     duration:5
  //   });
  // }, []);
  return (
    <nav className="sticky top-0 z-40 backdrop-blur md:border-[#0b2a63] md:bg-white/95 md:shadow-sm w-full">
      <div className="flex min-h-[4.8rem] items-center gap-3 rounded-[0.95rem] border border-white/80 bg-white/80 px-3 sm:px-3 md:bg-transparent lg:px-10">
        <button
          type="button"
          onClick={goHome}
          className="inline-flex shrink-0 items-center text-[#0b2a63] transition hover:opacity-80"
          aria-label="Go to ChaptrView home"
        >
          {/* <GraduationCap className="h-7 w-7 fill-current sm:h-8 sm:w-8 md:h-9 md:w-9" strokeWidth={1.8} /> */}
          <span className="text-xl font-semibold tracking-tight sm:text-2xl md:text-3xl">
            ChaptrView
          </span>
        </button>

        {/* <button
          type="button"
          onClick={goHome}
          className={`hidden rounded-full px-5 py-2.5 text-sm font-semibold transition md:inline-flex ${isHomePage ? "bg-gradient-to-r from-[#199cf3] to-[#0767e8] text-white shadow-sm" : "text-[#0b2a63] hover:bg-slate-100"}`}
        >
          Home
        </button> */}

        <div className="hidden min-w-0 max-w-xl flex-1 md:block">
          <SearchInput />
        </div>

        <div className="ml-auto hidden items-center divide-x md:flex">
          {navItems.map(({ label, icon: Icon, onClick, disabled }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              disabled={disabled}
              title={disabled ? "Coming soon" : label}
              className="inline-flex items-center gap-2 px-4 text-sm py-[1.65rem] font-semibold text-[#102b5c] hover:border-b-blue-400 border-b-2 border-transparent transition hover:text-[#0b78ed]"
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
              {label}
            </button>
          ))}
        </div>

        {isLoggedIn && isAdmin && (
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="hidden items-center gap-2 rounded-full border border-blue-200 px-4 py-2 text-sm font-semibold text-[#0b2a63] transition hover:bg-blue-50 xl:inline-flex"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>
        )}
        {isLoggedIn ? (
          <button
            type="button"
            onClick={logout}
            className="hidden items-center gap-2 rounded-full bg-[#0b2a63] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#071e48] md:inline-flex"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        ) : (
          <motion.div
            whileHover={{
              scale: 1.05,
            }}
            transition={{ duration: 0.1, ease: "easeInOut" }}
          >
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="hidden rounded-full !bg-blue-500 !px-6 !py-2.5 text-sm font-semibold !text-white login transition hover:!bg-white hover:!text-[#1486ff] md:inline-flex"
            >
              Login
            </button>
          </motion.div>
        )}
        <div className="min-w-0 flex-1 md:hidden">
          <SearchInput />
        </div>
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="inline-flex rounded-2xl bg-gradient-to-br from-[#219dff] to-[#0869eb] p-3 text-white shadow-md transition hover:brightness-105 md:hidden"
          aria-label={
            isMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {isMenuOpen && (
        <div className="mx-3 mb-3 rounded-[2rem] bg-white/75 px-2.5 backdrop-blur md:hidden">
          <div className="">
            {/* <button type="button" onClick={goHome} className="flex w-full items-center rounded-2xl bg-white/75 px-4 py-3 text-left text-sm font-semibold text-[#102b5c]">Home</button> */}
            {navItems.map(({ label, icon: Icon, onClick, disabled }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                disabled={disabled}
                className="flex w-full items-center gap-3 border-y-[0.1rem] bg-white/75 py-3 text-left text-sm font-semibold text-[#102b5c] transition hover:bg-white hover:text-[#0875ef]"
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </div>
          <div className=" border-t border-slate-200/70 pt-2">
            {isLoggedIn && isAdmin && (
              <button
                type="button"
                onClick={() => {
                  navigate("/dashboard");
                  closeMenu();
                }}
                className="mb-2 flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#102b5c]"
              >
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={
                isLoggedIn
                  ? logout
                  : () => {
                      navigate("/auth");
                      closeMenu();
                    }
              }
              className="!w-full !rounded-2xl !border-2 !border-[#1486ff] !bg-white !px-4 !py-3 !text-sm !font-semibold !text-[#1486ff] hover:!bg-[#1486ff] hover:!text-white"
            >
              {isLoggedIn ? "Logout" : "Login"}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

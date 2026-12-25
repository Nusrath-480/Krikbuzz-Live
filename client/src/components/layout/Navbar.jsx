import { useEffect, useState } from "react";

import {
  Activity,
  Home,
  Radio,
  Trophy,
  MessageCircle,
  Sparkles,
  Menu,
  X,
  LogIn,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";

const navigation = [
  {
    label: "Home",
    to: "/",
    icon: Home,
  },
  {
    label: "Live Match",
    to: "/match/demo",
    icon: Radio,
  },
  {
    label: "Leaderboard",
    to: "/match/demo#leaderboard",
    icon: Trophy,
  },
  {
    label: "Fan Zone",
    to: "/match/demo#chat",
    icon: MessageCircle,
  },
  {
    label: "Ask AI",
    to: "/match/demo#ask-match",
    icon: Sparkles,
  },
];

export default function Navbar() {
  const {
    user,
    loading,
    isAuthenticated,
    logout,
  } = useAuth();

  const location = useLocation();
const navigate = useNavigate();

const currentPath =
  location.pathname + location.hash;

const [menuState, setMenuState] = useState({
  locationKey: location.key,
  open: false,
});

 const menuOpen =
  menuState.locationKey === location.key &&
  menuState.open;

 const setMenuOpen = (value) => {
  setMenuState((previous) => {
    const currentlyOpen =
      previous.locationKey === location.key &&
      previous.open;

    return {
      locationKey: location.key,
      open:
        typeof value === "function"
          ? value(currentlyOpen)
          : value,
    };
  });
 };

  // Close mobile menu with Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);

        document
          .getElementById("mobile-menu-toggle")
          ?.focus();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();

    setMenuOpen(false);

    toast.success("Signed out successfully");

    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50
      bg-[#171923]/95 backdrop-blur-xl
      border-b border-[#414354]/50">

      <nav
        aria-label="Main navigation"
        className="max-w-[1450px] mx-auto
          px-4 md:px-8"
      >

        <div className="h-[76px] flex
          items-center justify-between gap-5">

          {/* Brand */}

          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center
              gap-3 shrink-0"
          >

            <div className="w-11 h-11 rounded-xl
              bg-[#B8A5D6]/15
              flex items-center justify-center
              border border-[#B8A5D6]/20">

              <Activity
                size={25}
                className="text-[#B8A5D6]"
              />

            </div>

            <div>

              <span className="page-title
                text-xl font-bold tracking-tight">

                Krikbuzz
                <span className="text-[#B8A5D6]">
                  .
                </span>

              </span>

              <p className="text-[9px]
                uppercase tracking-[2px]
                text-[#A5A4B2]">

                Live Cricket

              </p>

            </div>

          </Link>

          {/* Desktop navigation */}

          <div className="hidden xl:flex
            items-center gap-1">

            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                currentPath === item.to;

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={
                    active ? "page" : undefined
                  }
                  className={`flex items-center
                    gap-2 px-3 py-2.5 rounded-xl
                    text-sm font-medium transition
                    ${
                      active
                        ? "bg-[#B8A5D6]/10 text-[#B8A5D6]"
                        : "text-[#A5A4B2] hover:text-[#F0EDF4] hover:bg-white/5"
                    }`}
                >

                  <Icon size={16} />

                  {item.label}

                </Link>
              );
            })}

          </div>

          {/* Right-side controls */}

          <div className="flex items-center gap-3">

            {/* Demo badge */}

            <Link
              to="/match/demo"
              className="hidden md:flex
                items-center gap-2 rounded-full
                bg-[#A3BFA8]/10 px-3 py-2
                text-[10px] font-semibold
                text-[#A3BFA8]"
            >

              <Radio size={13} />

              LIVE DEMO

            </Link>

            {/* Desktop authentication */}

            <div className="hidden xl:flex
              items-center gap-3">

              {loading ? (

                <LoaderCircle
                  size={20}
                  className="animate-spin
                    text-[#B8A5D6]"
                  aria-label="Loading account"
                />

              ) : isAuthenticated ? (

                <>

                  <div className="flex
                    items-center gap-2">

                    <div className="w-10 h-10
                      rounded-xl bg-[#B8A5D6]/15
                      flex items-center
                      justify-center
                      text-[#B8A5D6]
                      font-semibold">

                      {user?.name
                        ?.charAt(0)
                        .toUpperCase() || "U"}

                    </div>

                    <div className="max-w-[100px]">

                      <p className="text-xs
                        font-semibold truncate">

                        {user?.name}

                      </p>

                      <p className="text-[10px]
                        capitalize text-[#A5A4B2]
                        mt-1">

                        {user?.role || "fan"}

                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Sign out"
                    title="Sign out"
                    className="p-2.5 rounded-xl
                      text-[#A5A4B2]
                      hover:bg-[#E5A5AE]/10
                      hover:text-[#E5A5AE]"
                  >

                    <LogOut size={18} />

                  </button>

                </>

              ) : (

                <Link
                  to="/login"
                  className="flex items-center
                    gap-2 bg-[#B8A5D6]
                    text-[#171923]
                    rounded-xl px-4 py-2.5
                    text-sm font-semibold
                    hover:bg-[#C8B9E0]"
                >

                  <LogIn size={16} />

                  Sign in

                </Link>

              )}

            </div>

            {/* Mobile menu button */}

            <button
              id="mobile-menu-toggle"
              type="button"
              onClick={() =>
                setMenuOpen((previous) => !previous)
              }
              aria-label={
                menuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="xl:hidden w-11 h-11
                rounded-xl bg-[#282C3B]
                flex items-center justify-center
                text-[#B8A5D6]
                hover:bg-[#414354]"
            >

              {menuOpen ? (

                <X size={23} />

              ) : (

                <Menu size={23} />

              )}

            </button>

          </div>

        </div>

        {/* Mobile navigation */}

        {menuOpen && (

          <div
            id="mobile-navigation"
            className="xl:hidden pb-5 pt-2
              max-h-[calc(100dvh-76px)]
              overflow-y-auto"
          >

            <div className="space-y-2">

              {navigation.map((item) => {
                const Icon = item.icon;

                const active =
                  currentPath === item.to;

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    aria-current={
                      active ? "page" : undefined
                    }
                    className={`flex items-center
                      gap-3 px-4 py-3.5
                      rounded-xl text-sm
                      font-medium transition
                      ${
                        active
                          ? "bg-[#B8A5D6]/10 text-[#B8A5D6]"
                          : "text-[#A5A4B2] hover:bg-white/5"
                      }`}
                  >

                    <Icon size={19} />

                    {item.label}

                  </Link>
                );
              })}

            </div>

            {/* Mobile authentication */}

            <div className="border-t
              border-[#414354]/50 mt-4 pt-4">

              {loading ? (

                <div
                  role="status"
                  className="flex items-center
                    gap-2 text-sm text-[#A5A4B2]"
                >

                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />

                  Loading account...

                </div>

              ) : isAuthenticated ? (

                <div className="flex items-center
                  justify-between gap-3">

                  <div className="flex items-center
                    gap-3 min-w-0">

                    <div className="w-11 h-11
                      shrink-0 rounded-xl
                      bg-[#B8A5D6]/15
                      flex items-center
                      justify-center
                      text-[#B8A5D6]
                      font-semibold">

                      {user?.name
                        ?.charAt(0)
                        .toUpperCase() || "U"}

                    </div>

                    <div className="min-w-0">

                      <p className="text-sm
                        font-semibold truncate">

                        {user?.name}

                      </p>

                      <p className="text-xs
                        text-[#A5A4B2]
                        capitalize mt-1">

                        {user?.role || "fan"}

                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center
                      gap-2 rounded-xl
                      bg-[#E5A5AE]/10
                      text-[#E5A5AE]
                      px-4 py-3 text-xs"
                  >

                    <LogOut size={16} />

                    Sign out

                  </button>

                </div>

              ) : (

                <div className="grid
                  grid-cols-2 gap-3">

                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="text-center
                      bg-[#B8A5D6]
                      text-[#171923]
                      rounded-xl px-4 py-3
                      text-sm font-semibold"
                  >

                    Sign in

                  </Link>

                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="text-center
                      border border-[#B8A5D6]/30
                      text-[#B8A5D6]
                      rounded-xl px-4 py-3
                      text-sm font-semibold"
                  >

                    Sign up

                  </Link>

                </div>

              )}

            </div>

          </div>

        )}

      </nav>

    </header>
  );
}
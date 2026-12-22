// src/components/Navbar.jsx
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

// Daftar menu disesuaikan persis dengan rute resmi di src/App.jsx
const NAV_ITEMS = [
  { label: "Dasbor", to: "/dashboard" },
  { label: "Transaksi", to: "/transaction" },
  { label: "Robo-Advisor", to: "/robo-adviser" },
];

function Navbar({ onLogout }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    setIsMenuOpen(false);

    if (onLogout) {
      onLogout();
      return;
    }

    // Disesuaikan dengan kunci localStorage pada Login.jsx, Kuesioner.jsx, & ProtectedRoute.jsx
    localStorage.removeItem("token");
    localStorage.removeItem("isOnboarded");
    navigate("/login");
  };

  return (
    <nav
      aria-label="Navigasi utama"
      className="w-full bg-white border-b border-gray-100 rounded-xl"
    >
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 md:px-8">
        {/* Sisi Kiri: Logo Brand */}
        <Link
          to="/dashboard"
          onClick={() => setIsMenuOpen(false)}
          className="text-2xl sm:text-3xl font-black text-black tracking-tighter uppercase whitespace-nowrap select-none"
        >
          FineFin
        </Link>

        {/* Sisi Tengah: Menu Utama Desktop (tampil mulai lebar md / >= 768px) */}
        <ul className="hidden md:flex items-center gap-6 lg:gap-8 text-base font-semibold">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap px-1 py-2 transition-colors ${
                    isActive
                      ? "text-black border-b-2 border-black"
                      : "text-gray-400 hover:text-black"
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Sisi Kanan: Tombol Log out Desktop */}
        <div className="hidden md:flex shrink-0">
          <button
            type="button"
            onClick={handleLogoutClick}
            className="h-10 rounded-full border border-black bg-white px-6 text-sm font-semibold uppercase text-black transition-colors duration-200 hover:bg-black hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            Log out
          </button>
        </div>

        {/* Tombol Hamburger Mobile (hanya tampil di bawah 768px) */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-black hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400"
        >
          {isMenuOpen ? (
            /* Ikon Silang (X) saat menu terbuka */
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            /* Ikon Hamburger (3 garis) saat menu tertutup */
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Dropdown Menu Mobile (muncul hanya saat isMenuOpen bernilai true) */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden border-t border-gray-100 px-4 pb-4 pt-2 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setIsMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-gray-100 text-black"
                    : "text-gray-500 hover:bg-gray-50 hover:text-black"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={handleLogoutClick}
            className="mt-2 w-full rounded-full border border-black bg-white py-2.5 text-sm font-semibold uppercase text-black transition-colors hover:bg-black hover:text-white"
          >
            Log out
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
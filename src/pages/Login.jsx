// src/pages/Login.jsx
import axiosInstance from "../utils/axiosInstance";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearUserSession } from '../utils/auth';
// ✅ IMPORT TOAST
import { toast } from "react-toastify";
import LoginImage from "../assets/images/login-register.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    // === VALIDASI FORM (SATPAM) ===
    if (!email.trim()) {
      toast.error("Email tidak boleh kosong!");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.warning("Format email tidak valid!");
      return;
    }

    if (!password) {
      toast.error("Kata sandi tidak boleh kosong!");
      return;
    }

    if (password.length < 8) {
      toast.warning("Kata sandi minimal 8 karakter!");
      return;
    }

    setIsLoading(true);

    try {
      // Tembak data ke backend tanpa perlu hardcode URL / config token
      const response = await axiosInstance.post("/api/auth/login", {
        email: email,
        password: password,
      });

      if (response.status === 200 || response.data.success) {
        clearUserSession();
        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
        }

        // 👇 TAMBAHAN BARU: Simpan status isOnboarded dari backend ke browser
        // (Pastikan BE mengirimkan data isOnboarded saat login sukses)
        const statusOnboard =
          response.data.user?.isOnboarded ?? response.data.isOnboarded;
        localStorage.setItem("isOnboarded", statusOnboard);

        // ✅ TOAST SUKSES
        toast.success("Login berhasil! Selamat datang.");
        setIsLoading(false);

        navigate("/dashboard");
      }
    } catch (error) {
      setIsLoading(false);

      // ✅ TOAST ERROR
      const errorMessage =
        error.response?.data?.message ||
        (error.response
          ? "Terjadi kesalahan pada server. Silakan coba lagi."
          : "Tidak dapat terhubung ke server. Periksa koneksi dan coba lagi.");
      toast.error(`Gagal Login: ${errorMessage}`);

      console.error("Error Login:", error);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-white text-black">
      {/* PANEL VISUAL: Banner atas di mobile, panel kiri penuh di desktop */}
      <div className="relative h-32 sm:h-40 w-full shrink-0 md:h-auto md:min-h-screen md:w-1/2 bg-gray-100 border-b md:border-b-0 md:border-r border-gray-200 overflow-hidden">
        <img
          src={LoginImage}
          alt="Visual FineFin"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/25 md:hidden flex items-end p-4">
          <span className="text-2xl font-black uppercase tracking-tighter text-white select-none">
            FineFin
          </span>
        </div>
      </div>

      {/* PANEL FORM */}
      <div className="w-full md:w-1/2 flex-1 flex flex-col justify-center px-6 py-10 sm:px-10 md:px-12 lg:px-20 xl:px-28 bg-white">
        <form
          onSubmit={handleLogin}
          noValidate
          className="w-full max-w-md mx-auto flex flex-col gap-5 sm:gap-6"
        >
          <div className="flex flex-col gap-1.5">
            <span className="hidden md:block text-sm font-black uppercase tracking-tight text-gray-400 select-none">
              FineFin
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black uppercase tracking-tight">
              MASUK
            </h1>
            <p className="text-sm sm:text-base text-gray-500">
              Kelola keuangan dan pantau arus kas Anda dengan lebih teratur.
            </p>
          </div>

          {/* INPUT EMAIL */}
          <fieldset className="fieldset w-full gap-1.5 p-0">
            <label
              htmlFor="login-email"
              className="fieldset-legend p-0 text-sm sm:text-base font-semibold text-black"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              placeholder="contoh@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input w-full h-12 sm:h-14 rounded-full border border-gray-300 bg-white px-5 text-base text-black placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10"
            />
          </fieldset>

          {/* INPUT KATA SANDI */}
          <fieldset className="fieldset w-full gap-1.5 p-0">
            <label
              htmlFor="login-password"
              className="fieldset-legend p-0 text-sm sm:text-base font-semibold text-black"
            >
              Kata Sandi
            </label>
            <div className="input w-full h-12 sm:h-14 rounded-full border border-gray-300 bg-white px-5 flex items-center gap-2 focus-within:border-black focus-within:outline-none focus-within:ring-2 focus-within:ring-black/10">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="grow min-w-0 bg-transparent text-base text-black placeholder:text-gray-400 border-none outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                }
                aria-pressed={showPassword}
                className="shrink-0 p-1 text-gray-500 hover:text-black transition-colors focus:outline-none focus:ring-2 focus:ring-black/20 rounded-full"
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3l18 18M10.584 10.587a2 2 0 102.828 2.826M9.363 5.365A9.466 9.466 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.97 9.97 0 01-4.132 5.411M6.228 6.228A9.969 9.969 0 002.458 12c1.274 4.057 5.064 7 9.542 7 1.61 0 3.13-.38 4.477-1.055"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.458 12C3.732 7.943 7.522 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.478 0-8.268-2.943-9.542-7z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                )}
              </button>
            </div>
          </fieldset>

          {/* TOMBOL AKSI */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 mt-2">
            <button
              type="button"
              onClick={() => navigate("/register")}
              disabled={isLoading}
              className="btn shadow-none w-full sm:flex-1 rounded-full min-h-12 py-3 sm:min-h-14 border border-black bg-white text-black hover:bg-gray-100 disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-400 text-sm sm:text-base font-semibold"
            >
              Belum punya akun? Daftar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn shadow-none w-full sm:flex-1 rounded-full min-h-12 py-3 sm:min-h-14 border-none bg-black text-white hover:bg-neutral-800 disabled:bg-neutral-700 disabled:text-neutral-300 text-sm sm:text-base font-semibold uppercase tracking-wide"
            >
              {isLoading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="loading loading-spinner loading-sm" />
                  Memproses...
                </span>
              ) : (
                "Masuk"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
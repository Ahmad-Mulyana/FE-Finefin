// src/pages/Register.jsx
import axiosInstance from "../utils/axiosInstance";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
// ✅ IMPORT TOAST
import { toast } from "react-toastify";
import RegisterImage from "../assets/images/login-register.jpg";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    // === VALIDASI FORM (SATPAM) ===
    if (!username.trim()) {
      toast.error("Username tidak boleh kosong!");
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

    if (password !== confirmPassword) {
      toast.error("Kata sandi dan konfirmasi kata sandi tidak cocok!");
      return;
    }

    setIsLoading(true);

    try {
      const response = await axiosInstance.post("/api/auth/register", {
        username: username,
        email: email,
        password: password,
      });

      if (response.status === 201 || response.data.success) {
        // ✅ TOAST SUKSES
        toast.success("Registrasi berhasil! Silakan login.");

        setIsLoading(false);
        navigate("/login");
      }
    } catch (error) {
      setIsLoading(false);

      // ✅ TOAST ERROR
      const errorMessage =
        error.response?.data?.message || "Terjadi kesalahan saat registrasi.";
      toast.error(`Gagal Daftar: ${errorMessage}`);

      console.error("Error Register:", error);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-white text-black">
      {/* PANEL VISUAL: Banner atas di mobile, panel kiri penuh di desktop */}
      <div className="relative h-32 sm:h-40 w-full shrink-0 md:h-auto md:min-h-screen md:w-1/2 bg-gray-100 border-b md:border-b-0 md:border-r border-gray-200 overflow-hidden">
        <img
          src={RegisterImage}
          alt="Visual FineFin"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/25 md:hidden flex items-end p-4">
          <span className="text-2xl font-black uppercase tracking-tighter text-white select-none">
            FineFin
          </span>
        </div>
      </div>

      {/* PANEL FORMULIR REGISTRASI */}
      <div className="w-full md:w-1/2 flex-1 flex flex-col justify-center px-6 py-10 sm:px-10 md:px-12 lg:px-20 xl:px-28 bg-white">
        <form
          onSubmit={handleRegister}
          noValidate
          className="w-full max-w-md mx-auto flex flex-col gap-4 sm:gap-5"
        >
          <div className="flex flex-col gap-1.5 mb-1">
            <span className="hidden md:block text-sm font-black uppercase tracking-tight text-gray-400 select-none">
              FineFin
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black uppercase tracking-tight">
              REGISTRASI
            </h1>
            <p className="text-sm sm:text-base text-gray-500">
              Buat akun baru untuk mulai mencatat keuangan pribadi Anda.
            </p>
          </div>

          {/* INPUT USERNAME */}
          <fieldset className="fieldset w-full gap-1.5 p-0">
            <label
              htmlFor="register-username"
              className="fieldset-legend p-0 text-sm sm:text-base font-semibold text-black"
            >
              Username
            </label>
            <input
              id="register-username"
              type="text"
              autoComplete="username"
              required
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input w-full h-12 sm:h-13 rounded-full border border-gray-300 bg-white px-5 text-base text-black placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10"
            />
          </fieldset>

          {/* INPUT EMAIL */}
          <fieldset className="fieldset w-full gap-1.5 p-0">
            <label
              htmlFor="register-email"
              className="fieldset-legend p-0 text-sm sm:text-base font-semibold text-black"
            >
              Email
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              required
              placeholder="contoh@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input w-full h-12 sm:h-13 rounded-full border border-gray-300 bg-white px-5 text-base text-black placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10"
            />
          </fieldset>

          {/* INPUT PASSWORD */}
          <fieldset className="fieldset w-full gap-1.5 p-0">
            <label
              htmlFor="register-password"
              className="fieldset-legend p-0 text-sm sm:text-base font-semibold text-black"
            >
              Kata Sandi Baru
            </label>
            <div className="input w-full h-12 sm:h-13 rounded-full border border-gray-300 bg-white px-5 flex items-center gap-2 focus-within:border-black focus-within:outline-none focus-within:ring-2 focus-within:ring-black/10">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                placeholder="Minimal 8 karakter"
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
            <p className="text-xs text-gray-500 pl-2">Minimal 8 karakter.</p>
          </fieldset>

          {/* INPUT KONFIRMASI PASSWORD */}
          <fieldset className="fieldset w-full gap-1.5 p-0">
            <label
              htmlFor="register-confirm-password"
              className="fieldset-legend p-0 text-sm sm:text-base font-semibold text-black"
            >
              Konfirmasi Kata Sandi
            </label>
            <div className="input w-full h-12 sm:h-13 rounded-full border border-gray-300 bg-white px-5 flex items-center gap-2 focus-within:border-black focus-within:outline-none focus-within:ring-2 focus-within:ring-black/10">
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                placeholder="Ulangi kata sandi"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="grow min-w-0 bg-transparent text-base text-black placeholder:text-gray-400 border-none outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Lihat konfirmasi kata sandi"
                }
                aria-pressed={showConfirmPassword}
                className="shrink-0 p-1 text-gray-500 hover:text-black transition-colors focus:outline-none focus:ring-2 focus:ring-black/20 rounded-full"
              >
                {showConfirmPassword ? (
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
              onClick={() => navigate("/login")}
              disabled={isLoading}
              className="btn shadow-none w-full sm:flex-1 rounded-full min-h-12 py-3 sm:min-h-14 border border-black bg-white text-black hover:bg-gray-100 disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-400 text-sm sm:text-base font-semibold"
            >
              Sudah punya akun? Masuk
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
                "Daftar"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
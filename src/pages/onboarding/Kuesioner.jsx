// src/pages/onboarding/Kuesioner.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// ✅ IMPORT TOAST (ToastContainer global sudah dipasang di src/main.jsx)
import { toast } from "react-toastify";

import StepIncome from "./components/StepIncome";
import StepPayday from "./components/StepPayday";
import StepExpenses from "./components/StepExpenses";
import StepYearlyExpense from "./components/StepYearlyExpense";
import StepTarget from "./components/StepTarget";
import StepDream from "./components/StepDream";
import StepRisk from "./components/StepRisk";
import axiosInstance from "../../utils/axiosInstance";

const TOTAL_STEPS = 7;

const Kuesioner = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    pemasukan: "",
    tanggalGajian: "",
    tagihanNama: "",
    tagihanNominal: "",
    cicilanNama: "",
    cicilanNominal: "",
    targetTabungan: "",
    impian: "",
    rencanaInvestasi: "",
    tujuanInvestasi: "",
    pengetahuanInvestasi: "",
    reaksiPasar: "",
    alokasiSurplus: "",
  });

  // ... (useEffect dan fungsi handleInputChange/cleanNumber tetap sama) ...
  useEffect(() => {
    const saved = localStorage.getItem("kuesioner");
    if (saved) {
      const data = JSON.parse(saved);
      setFormData(data.formData || {});
      setCurrentStep(data.currentStep || 1);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "kuesioner",
      JSON.stringify({ formData, currentStep }),
    );
  }, [formData, currentStep]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNumericInputChange = (field, value) => {
    const digitOnly = value.replace(/[^0-9]/g, "");
    const formatted = digitOnly.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    handleInputChange(field, formatted);
  };

  const handleTextOnlyInputChange = (field, value) => {
    const textOnly = value.replace(/[0-9]/g, "");
    handleInputChange(field, textOnly);
  };

  const cleanNumber = (val) => {
    if (!val) return 0;
    const sanitized = val.toString().replace(/[^0-9]/g, "");
    return sanitized ? parseInt(sanitized, 10) : 0;
  };

  const handleNext = (e) => {
    e.preventDefault();

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
    } else {
      setIsLoading(true);

      const finalPayload = {
        impian: formData.impian,
        financialProfile: {
          pemasukan: cleanNumber(formData.pemasukan),
          tanggalGajian: cleanNumber(formData.tanggalGajian),
          tagihan: {
            nama: formData.tagihanNama,
            nominal: cleanNumber(formData.tagihanNominal),
          },
          cicilan: formData.cicilanNama
            ? {
                nama: formData.cicilanNama,
                nominal: cleanNumber(formData.cicilanNominal),
              }
            : null,
          targetTabungan: cleanNumber(formData.targetTabungan),
        },
        riskProfile: [
          cleanNumber(formData.rencanaInvestasi),
          cleanNumber(formData.tujuanInvestasi),
          cleanNumber(formData.pengetahuanInvestasi),
          cleanNumber(formData.reaksiPasar),
          cleanNumber(formData.alokasiSurplus),
        ],
      };

      axiosInstance
        .post("/api/onboarding", finalPayload)
        .then((response) => {
          // ✅ GANTI ALERT JADI TOAST SUKSES
          toast.success(
            response.data.message || "Kuesioner berhasil disimpan!",
          );

          // 👇 PERBAIKAN: Ubah is_onboarded menjadi isOnboarded, dan set nilainya jadi 'true'
          if (response.data.token) {
            localStorage.setItem("token", response.data.token);
          }
          localStorage.setItem("isOnboarded", "true");
          localStorage.removeItem("kuesioner");

          setTimeout(() => navigate("/dashboard"), 2000);
        })
        .catch((error) => {
          // ✅ GANTI ALERT JADI TOAST ERROR
          const errorMessage =
            error.response?.data?.message || "Gagal menyimpan kuesioner.";
          toast.error(`Error: ${errorMessage}`);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const progressPercent = Math.round((currentStep / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen w-full bg-white text-black flex flex-col md:flex-row md:h-screen md:overflow-hidden">
      {/* PANEL KIRI / HEADER MOBILE */}
      <div className="w-full md:w-5/12 lg:w-1/2 shrink-0 flex flex-col justify-center gap-4 px-6 pt-8 pb-5 sm:px-10 md:px-10 lg:px-20 xl:px-28 border-b border-gray-100 md:border-b-0 md:border-r bg-white select-none">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-black uppercase tracking-tight text-gray-400">
            FineFin
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-extrabold text-black tracking-tight">
            Isi Kuesioner
          </h1>
          <p className="text-sm sm:text-base lg:text-xl font-medium text-gray-500">
            Tentukan jawaban sesuai pengalaman Anda.
          </p>
        </div>

        {/* INDIKATOR PROGRES LANGKAH */}
        <div className="w-full max-w-sm flex flex-col gap-2 pt-2">
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
            <span className="text-black">
              Langkah {currentStep} dari {TOTAL_STEPS}
            </span>
            <span className="text-gray-400 tabular-nums">
              {progressPercent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Progres pengisian kuesioner"
            aria-valuenow={currentStep}
            aria-valuemin={1}
            aria-valuemax={TOTAL_STEPS}
            className="h-2 w-full rounded-full bg-gray-100 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-black transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* PANEL KANAN: KONTEN STEP & TOMBOL NAVIGASI */}
      <div className="w-full md:w-7/12 lg:w-1/2 flex-1 md:h-full bg-white flex flex-col min-h-0">
        <form
          onSubmit={handleNext}
          className="w-full flex-1 flex flex-col min-h-0"
        >
          <div className="flex-1 md:overflow-y-auto px-6 sm:px-10 md:px-10 lg:px-16 xl:px-24 pt-8 pb-8">
            {/* Step components (1-7) tetap sama */}
            <div className="max-w-xl w-full mx-auto min-h-full flex flex-col justify-center gap-8">
              {currentStep === 1 && (
                <StepIncome
                  formData={formData}
                  handleNumericInputChange={handleNumericInputChange}
                />
              )}
              {currentStep === 2 && (
                <StepPayday
                  formData={formData}
                  handleInputChange={handleInputChange}
                />
              )}
              {currentStep === 3 && (
                <StepExpenses
                  formData={formData}
                  handleNumericInputChange={handleNumericInputChange}
                  handleTextOnlyInputChange={handleTextOnlyInputChange}
                />
              )}
              {currentStep === 4 && (
                <StepYearlyExpense
                  formData={formData}
                  handleNumericInputChange={handleNumericInputChange}
                  handleTextOnlyInputChange={handleTextOnlyInputChange}
                />
              )}
              {currentStep === 5 && (
                <StepTarget
                  formData={formData}
                  handleNumericInputChange={handleNumericInputChange}
                />
              )}
              {currentStep === 6 && (
                <StepDream
                  formData={formData}
                  handleNumericInputChange={handleNumericInputChange}
                  handleTextOnlyInputChange={handleTextOnlyInputChange}
                  handleInputChange={handleInputChange}
                />
              )}
              {currentStep === 7 && (
                <StepRisk
                  formData={formData}
                  handleInputChange={handleInputChange}
                />
              )}
            </div>
          </div>

          <div className="shrink-0 sticky bottom-0 md:static border-t border-gray-100 bg-white/95 backdrop-blur-xs px-6 sm:px-10 md:px-10 lg:px-16 xl:px-24 py-4 sm:py-5 z-20">
            <div className="max-w-xl w-full mx-auto flex flex-col-reverse sm:flex-row gap-3">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isLoading}
                  className="btn shadow-none flex-1 rounded-full h-12 sm:h-14 border border-black bg-white text-black hover:bg-gray-100 disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-400 text-sm sm:text-base font-semibold"
                >
                  Kembali
                </button>
              )}
              <button
                type="submit"
                disabled={isLoading}
                className="btn shadow-none flex-1 rounded-full h-12 sm:h-14 border-none bg-black text-white hover:bg-neutral-800 disabled:bg-neutral-700 disabled:text-neutral-300 text-sm sm:text-base font-semibold uppercase tracking-wide"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="loading loading-spinner loading-sm" />
                    Mengirim...
                  </span>
                ) : currentStep === TOTAL_STEPS ? (
                  "Kirim Kuesioner"
                ) : (
                  "Lanjut"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Kuesioner;
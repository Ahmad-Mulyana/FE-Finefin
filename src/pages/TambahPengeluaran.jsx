// src/pages/TambahPengeluaran.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";

const TambahPengeluaran = () => {
  const navigate = useNavigate();

  // 1. STATE FORM
  const [formData, setFormData] = useState({
    namaTransaksi: "",
    tipeTransaksi: "",
    nominal: "",
    kategori: "",
    metodePembayaran: "",
    tanggal: "",
  });

  // 2. STATE UNTUK TABEL
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // === STATE BARU UNTUK FITUR EDIT ===
  const [editId, setEditId] = useState(null);

  // 3. EFFECT UNTUK MENARIK DATA TRANSAKSI
  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      setFetchError("");
      const response = await axiosInstance.get("/api/transaction");
      setTransactions(response.data.data || []);
    } catch (error) {
      console.error("Gagal menarik data transaksi:", error);
      setFetchError("Gagal memuat riwayat transaksi. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    axiosInstance
      .get("/api/transaction")
      .then((response) => {
        if (!cancelled) {
          setTransactions(response.data.data || []);
        }
      })
      .catch((error) => {
        console.error("Gagal menarik data transaksi:", error);
        if (!cancelled) {
          setFetchError("Gagal memuat riwayat transaksi. Silakan coba lagi.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // FUNGSI UNTUK MENGHAPUS
  const handleDelete = async (_id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus transaksi ini?"))
      return;
    try {
      await axiosInstance.delete(`/api/transaction/${_id}`);
      setTransactions((prev) =>
        prev.filter((trx) => (trx._id || trx.id) !== _id),
      );
      toast.success("Transaksi berhasil dihapus!");
    } catch {
      toast.error("Gagal menghapus data.");
    }
  };

  // FUNGSI UNTUK KLIK EDIT
  const handleEditClick = (trx) => {
    setEditId(trx._id || trx.id);

    // Format nominal dengan titik saat masuk mode edit
    const formattedNominal = String(trx.nominal || "").replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ".",
    );

    setFormData({
      namaTransaksi: trx.namaTransaksi,
      tipeTransaksi: trx.tipeTransaksi,
      nominal: formattedNominal,
      kategori: trx.kategori,
      metodePembayaran: trx.metodePembayaran,
      tanggal: trx.tanggal ? trx.tanggal.split("T")[0] : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // RESET LOKAL SAAT BATAL EDIT (UX FORM)
  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({
      namaTransaksi: "",
      tipeTransaksi: "",
      nominal: "",
      kategori: "",
      metodePembayaran: "",
      tanggal: "",
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "nominal") {
      let cleanValue = value.replace(/[^0-9]/g, "");
      if (cleanValue.length > 1 && cleanValue.startsWith("0"))
        cleanValue = cleanValue.replace(/^0+/, "");
      const formattedValue = cleanValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      setFormData((prev) => ({ ...prev, [name]: formattedValue }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSimpan = async (e) => {
    e.preventDefault();

    // 1. BERSIHKAN NOMINAL
    const safeTotalTransaksi = String(formData.nominal || "");
    const rawNominal = safeTotalTransaksi.replace(/\./g, "");

    // 2. VALIDASI FORM KETAT
    if (!formData.namaTransaksi?.trim()) {
      toast.error("Nama transaksi tidak boleh kosong!");
      return;
    }
    if (!formData.tipeTransaksi) {
      toast.warning("Silakan pilih tipe transaksi!");
      return;
    }
    if (!rawNominal || parseInt(rawNominal, 10) <= 0) {
      toast.error("Total transaksi harus lebih dari 0!");
      return;
    }
    if (!formData.kategori) {
      toast.warning("Silakan pilih kategori!");
      return;
    }
    if (!formData.metodePembayaran) {
      toast.warning("Silakan pilih metode pembayaran!");
      return;
    }
    if (!formData.tanggal) {
      toast.warning("Silakan pilih tanggal!");
      return;
    }

    try {
      const dataPayload = {
        ...formData,
        nominal: parseInt(rawNominal, 10),
      };

      // 3. CEK MODE EDIT ATAU TAMBAH
      if (editId) {
        // --- PROSES UPDATE (EDIT) ---
        const response = await axiosInstance.put(
          `/api/transaction/${editId}`,
          dataPayload,
        );

        const updatedTransaction = response.data.data || {
          ...dataPayload,
          _id: editId,
        };

        setTransactions((prev) =>
          prev.map((trx) =>
            (trx._id || trx.id) === editId ? updatedTransaction : trx,
          ),
        );

        toast.success("Transaksi berhasil diperbarui!");
        setEditId(null);
      } else {
        // --- PROSES SIMPAN (TAMBAH BARU) ---
        const response = await axiosInstance.post(
          "/api/transaction",
          dataPayload,
        );

        const newTransaction = response.data.data || {
          _id: Date.now().toString(),
          ...dataPayload,
        };

        setTransactions((prev) => [...prev, newTransaction]);
        toast.success("Transaksi berhasil ditambahkan!");
      }

      // 4. KOSONGKAN FORM SETELAH SUKSES
      setFormData({
        namaTransaksi: "",
        tipeTransaksi: "",
        nominal: "",
        kategori: "",
        metodePembayaran: "",
        tanggal: "",
      });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Terjadi kesalahan server.";
      toast.error(`Gagal: ${errorMessage}`);
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-black font-sans flex flex-col items-center pb-20">
      {/* ================= HEADER ================= */}
      <div className="w-full max-w-5xl px-4 sm:px-6 pt-3">
        <Navbar />
      </div>

      {/* ================= KONTEN FORM ATAS ================= */}
      <div className="w-full max-w-5xl px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-black tracking-tight">
            {editId ? "Edit Transaksi" : "Tambahkan Transaksi"}
          </h1>
          <p className="text-sm sm:text-base text-gray-500">
            Catat pengeluaran dalam hitungan detik—dasbor Anda akan langsung
            diperbarui.
          </p>
        </div>

        {/* BANNER STATUS MODE EDIT */}
        {editId && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <span>
              Sedang mengedit transaksi. Simpan perubahan atau batalkan untuk
              kembali menambah data baru.
            </span>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-full border border-amber-300 bg-white px-3.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              Batal Edit
            </button>
          </div>
        )}

        <form
          onSubmit={handleSimpan}
          className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-8 shadow-xs flex flex-col gap-5 sm:gap-6 w-full"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* NAMA TRANSAKSI */}
            <fieldset className="fieldset w-full gap-1.5 p-0">
              <label
                htmlFor="trx-nama"
                className="fieldset-legend p-0 font-bold text-black text-sm"
              >
                Nama Transaksi
              </label>
              <input
                id="trx-nama"
                type="text"
                name="namaTransaksi"
                placeholder="Contoh: Beli Makan, Gaji Bulanan..."
                value={formData.namaTransaksi}
                onChange={handleInputChange}
                className="input w-full h-11 rounded-xl border border-gray-300 bg-white px-4 text-sm text-black placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10"
              />
              <p className="text-xs text-gray-500">
                Tuliskan deskripsi singkat.
              </p>
            </fieldset>

            {/* TIPE TRANSAKSI */}
            <fieldset className="fieldset w-full gap-1.5 p-0">
              <label
                htmlFor="trx-tipe"
                className="fieldset-legend p-0 font-bold text-black text-sm"
              >
                Tipe Transaksi
              </label>
              <select
                id="trx-tipe"
                name="tipeTransaksi"
                value={formData.tipeTransaksi}
                onChange={handleInputChange}
                className={`select w-full h-11 rounded-xl border border-gray-300 bg-white px-4 text-sm font-normal focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 ${
                  formData.tipeTransaksi === ""
                    ? "text-gray-400"
                    : "text-black"
                }`}
              >
                <option value="" disabled>
                  Pilih tipe transaksi...
                </option>
                <option value="Pengeluaran">💸 Pengeluaran</option>
                <option value="Pemasukan">💰 Pemasukan</option>
              </select>
              <p className="text-xs text-gray-500">
                Tentukan jenis arus kas.
              </p>
            </fieldset>

            {/* TOTAL TRANSAKSI */}
            <fieldset className="fieldset w-full gap-1.5 p-0">
              <label
                htmlFor="trx-nominal"
                className="fieldset-legend p-0 font-bold text-black text-sm"
              >
                Total Transaksi
              </label>
              <div className="input w-full h-11 rounded-xl border border-gray-300 bg-white px-4 flex items-center gap-2 focus-within:border-black focus-within:outline-none focus-within:ring-2 focus-within:ring-black/10">
                <span className="text-sm font-semibold text-gray-500 select-none">
                  Rp
                </span>
                <input
                  id="trx-nominal"
                  type="text"
                  inputMode="numeric"
                  name="nominal"
                  placeholder="0"
                  value={formData.nominal}
                  onChange={handleInputChange}
                  className="grow min-w-0 bg-transparent text-sm text-black placeholder:text-gray-400 tabular-nums border-none outline-none"
                />
              </div>
              <p className="text-xs text-gray-500">
                Angka akan diformat secara otomatis.
              </p>
            </fieldset>

            {/* KATEGORI */}
            <fieldset className="fieldset w-full gap-1.5 p-0">
              <label
                htmlFor="trx-kategori"
                className="fieldset-legend p-0 font-bold text-black text-sm"
              >
                Kategori
              </label>
              <select
                id="trx-kategori"
                name="kategori"
                value={formData.kategori}
                onChange={handleInputChange}
                className={`select w-full h-11 rounded-xl border border-gray-300 bg-white px-4 text-sm font-normal focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 ${
                  formData.kategori === "" ? "text-gray-400" : "text-black"
                }`}
              >
                <option value="" disabled>
                  Pilih kategori...
                </option>
                <option value="Makanan & Minuman">Makanan & Minuman</option>
                <option value="Transportasi & Bensin">
                  Transportasi & Bensin
                </option>
                <option value="Belanja Bulanan">Belanja Bulanan</option>
                <option value="Tagihan & Utilitas">
                  Tagihan & Utilitas (Listrik, Air)
                </option>
                <option value="Service Motor/Mobil">Service Kendaraan</option>
                <option value="Bayar Pajak">Bayar Pajak</option>
                <option value="Asuransi">Asuransi</option>
                <option value="DP / Cicilan Rumah">DP / Cicilan Rumah</option>
                <option value="Kesehatan & Skincare">
                  Kesehatan & Skincare
                </option>
                <option value="Hiburan & Rekreasi">Hiburan & Rekreasi</option>
                <option value="Gaji Utama">Gaji Utama (Pemasukan)</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>
              <p className="text-xs text-gray-500">Pilih yang paling sesuai.</p>
            </fieldset>

            {/* METODE PEMBAYARAN */}
            <fieldset className="fieldset w-full gap-1.5 p-0">
              <label
                htmlFor="trx-metode"
                className="fieldset-legend p-0 font-bold text-black text-sm"
              >
                Metode Pembayaran
              </label>
              <select
                id="trx-metode"
                name="metodePembayaran"
                value={formData.metodePembayaran}
                onChange={handleInputChange}
                className={`select w-full h-11 rounded-xl border border-gray-300 bg-white px-4 text-sm font-normal focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 ${
                  formData.metodePembayaran === ""
                    ? "text-gray-400"
                    : "text-black"
                }`}
              >
                <option value="" disabled>
                  Pilih metode pembayaran...
                </option>
                <option value="Kartu Kredit">Kartu Kredit</option>
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="Qris / E-Wallet">
                  QRIS / E-Wallet (GoPay/OVO/DANA)
                </option>
                <option value="Tunai">Tunai / Cash</option>
              </select>
              <p className="text-xs text-gray-500">
                Membantu meningkatkan akurasi pelaporan.
              </p>
            </fieldset>

            {/* TANGGAL */}
            <fieldset className="fieldset w-full gap-1.5 p-0">
              <label
                htmlFor="trx-tanggal"
                className="fieldset-legend p-0 font-bold text-black text-sm"
              >
                Tanggal
              </label>
              <input
                id="trx-tanggal"
                type="date"
                name="tanggal"
                value={formData.tanggal}
                onChange={handleInputChange}
                className={`input w-full h-11 rounded-xl border border-gray-300 bg-white px-4 text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 ${
                  formData.tanggal === "" ? "text-gray-400" : "text-black"
                }`}
              />
              <p className="text-xs text-gray-500">
                Hanya berlaku untuk tanggal mundur jika diperlukan.
              </p>
            </fieldset>
          </div>

          {/* TOMBOL AKSI FORM */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={
                editId ? handleCancelEdit : () => navigate("/dashboard")
              }
              className="btn shadow-none w-full sm:w-auto sm:min-w-36 rounded-full h-11 border border-black bg-white text-black hover:bg-gray-100 text-sm font-semibold"
            >
              {editId ? "Batal Edit" : "Kembali"}
            </button>
            <button
              type="submit"
              className="btn shadow-none w-full sm:w-auto sm:min-w-40 rounded-full h-11 border-none bg-black text-white hover:bg-neutral-800 text-sm font-semibold"
            >
              {editId ? "Perbarui Data" : "Simpan Data"}
            </button>
          </div>
        </form>
      </div>

      {/* ================= KONTEN RIWAYAT TRANSAKSI BAWAH ================= */}
      <div className="w-full max-w-5xl px-4 sm:px-6 flex flex-col gap-4 mt-2">
        <hr className="border-gray-100 mb-2" />
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-black">Riwayat Transaksi</h2>
          {!isLoading && !fetchError && transactions.length > 0 && (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 tabular-nums">
              {transactions.length} transaksi
            </span>
          )}
        </div>

        {isLoading ? (
          <LoadingState message="Memuat riwayat transaksi..." />
        ) : fetchError ? (
          <ErrorState message={fetchError} onRetry={fetchTransactions} />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="Belum ada transaksi"
            description="Isi formulir di atas untuk mencatat pemasukan atau pengeluaran pertamamu."
          />
        ) : (
          <>
            {/* Tampilan Tabel: Desktop (>= 768px) */}
            <div className="hidden md:block border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="table w-full text-black">
                  <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 text-xs uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="bg-transparent py-3.5 pl-6 whitespace-nowrap">
                        No
                      </th>
                      <th className="bg-transparent py-3.5 whitespace-nowrap">
                        Tanggal
                      </th>
                      <th className="bg-transparent py-3.5">Nama Transaksi</th>
                      <th className="bg-transparent py-3.5 whitespace-nowrap">
                        Tipe
                      </th>
                      <th className="bg-transparent py-3.5 text-right whitespace-nowrap">
                        Total
                      </th>
                      <th className="bg-transparent py-3.5 whitespace-nowrap">
                        Kategori
                      </th>
                      <th className="bg-transparent py-3.5 whitespace-nowrap">
                        Metode Pembayaran
                      </th>
                      <th className="bg-transparent py-3.5 text-center pr-6 whitespace-nowrap">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((trx, index) => (
                      <tr
                        key={trx._id || trx.id}
                        className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                      >
                        <td className="pl-6 tabular-nums text-gray-500">
                          {index + 1}
                        </td>
                        <td className="whitespace-nowrap tabular-nums text-gray-600">
                          {trx.tanggal
                            ? trx.tanggal
                                .substring(0, 10)
                                .split("-")
                                .reverse()
                                .join("/")
                            : "-"}
                        </td>
                        <td className="font-semibold text-black">
                          {trx.namaTransaksi}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              trx.tipeTransaksi === "Pemasukan"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {trx.tipeTransaksi}
                          </span>
                        </td>
                        <td
                          className={`text-right font-semibold whitespace-nowrap tabular-nums ${
                            trx.tipeTransaksi === "Pemasukan"
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                        >
                          {trx.tipeTransaksi === "Pemasukan" ? "+" : "-"}Rp{" "}
                          {Number(trx.nominal || 0).toLocaleString("id-ID")}
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                            {trx.kategori}
                          </span>
                        </td>
                        <td className="whitespace-nowrap text-gray-600">
                          {trx.metodePembayaran}
                        </td>
                        <td className="pr-6 py-3">
                          <div className="flex justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditClick(trx)}
                              name="update"
                              aria-label={`Edit transaksi ${trx.namaTransaksi}`}
                              className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-200"
                              title="Edit"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                              >
                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(trx._id || trx.id)}
                              aria-label={`Hapus transaksi ${trx.namaTransaksi}`}
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-200"
                              title="Hapus"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tampilan Kartu: Mobile (< 768px) */}
            <div className="md:hidden flex flex-col gap-3">
              {transactions.map((trx) => (
                <div
                  key={trx._id || trx.id}
                  className="border border-gray-200 rounded-2xl bg-white p-4 shadow-xs flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-black text-base leading-snug break-words">
                        {trx.namaTransaksi}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {trx.tanggal
                          ? trx.tanggal
                              .substring(0, 10)
                              .split("-")
                              .reverse()
                              .join("/")
                          : "-"}{" "}
                        • {trx.metodePembayaran}
                      </p>
                    </div>
                    <p
                      className={`font-bold text-sm whitespace-nowrap tabular-nums ${
                        trx.tipeTransaksi === "Pemasukan"
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {trx.tipeTransaksi === "Pemasukan" ? "+" : "-"}Rp{" "}
                      {Number(trx.nominal || 0).toLocaleString("id-ID")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-gray-100">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          trx.tipeTransaksi === "Pemasukan"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {trx.tipeTransaksi}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                        {trx.kategori}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditClick(trx)}
                        aria-label={`Edit transaksi ${trx.namaTransaksi}`}
                        className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(trx._id || trx.id)}
                        aria-label={`Hapus transaksi ${trx.namaTransaksi}`}
                        className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TambahPengeluaran;
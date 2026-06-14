import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Download, Upload, ClipboardCheck, Trash2, FolderOpen, HeartHandshake, Eye, Sparkles } from 'lucide-react';
import { FormData } from '../types';

interface PresetItem {
  id: string;
  name: string;
  createdAt: string;
  data: FormData;
}

interface PresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFormData: FormData;
  onApplyPreset: (data: FormData, presetName: string) => void;
  showToast: (msg: string, type: "success" | "warning" | "danger" | "info") => void;
}

// Base schema instance matching types.ts:FormData exactly to prevent compilation errors
const baseTemplateData: FormData = {
  framework: "AIDCA",
  productType: "Digital Product",
  objective: "Sales",
  awareness: "Problem Aware",
  targetAngle: "",
  targetAngleCustom: "",
  productName: "",
  headline: "",
  subheadline: "",
  desc: "",
  priceNormal: "",
  pricePromo: "",
  ctaPreset: "",
  ctaText: "",
  metaPixelId: "",
  googleAnalyticsId: "",
  backgroundColor: "",
  ctaUrl: "",
  heroMediaUrl: "",
  logoUrl: "",
  fbPixelId: "",
  ttPixelId: "",
  themeName: "Sales Page",
  designStyle: "Modern",
  purpose: "Jual Produk",
  category: "",
  categoryCustom: "",
  productImageUrl: "",
  posterImageUrl: "",
  testimonialImageUrl: "",
  frameworkMode: "double_damage",
  primaryColor: "#22c55e",
  secondaryColor: "#16a34a",
  
  highlightEnabled: false,
  highlightStyle: "Accent Color",
  highlightColorTheme: "Brand Color",
  highlightUsage: "Headline Only",
  highlightDensity: "Balanced",
  highlightScope: "Hero Only",
  
  animationEnabled: false,
  animFade: true,
  animSlide: true,
  animStagger: true,
  animSpeed: "Normal",
  animScale: true,
  animRotate: false,
  animEntrance: true,

  paletteEnabled: false,
  palettePrimary: "#10b981",
  paletteSecondary: "#047857",
  paletteTertiary: "#64748b",
  paletteAccent: "#f59e0b",

  fontPrimary: "'Inter', sans-serif",
  fontSecondary: "'Poppins', sans-serif",

  bgColorEnabled: false,
  bgPrimary: "#ffffff",
  bgSecondary: "#f8fafc",
  bgTertiary: "#f1f5f9",
  bgPrimaryRatio: 60,
  bgSecondaryRatio: 30,
  bgTertiaryRatio: 10,

  pricings: [],
  problems: [],
  benefits: [],
  bonuses: [],
  testimonials: [],
  faqs: [],
  testimonialsEnabled: true,
  faqsEnabled: true,
  pricingsEnabled: true,
  problemsEnabled: false,
  benefitsEnabled: true,
  bonusesEnabled: false,
  selectedBrains: ["balanced"],
  selectedTone: "Auto",
  copywriterPersona: "auto",
  productImages: [],
  testimonialImages: []
};

// Built-in starter templates for higher quality out-of-the-box experience
const defaultTemplatePresets = (nowSec: number): PresetItem[] => [
  {
    id: `template-digital-${nowSec}`,
    name: "📚 [Digital Ebook/Course] Master Copywriting Blueprint",
    createdAt: new Date().toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    data: {
      ...baseTemplateData,
      framework: "AUDCA",
      productType: "Digital Product",
      objective: "Sales",
      awareness: "Problem Aware",
      targetAngle: "Praktis & Teruji untuk Pemula",
      productName: "Master Copywriting Blueprint",
      headline: "Rahasia Menulis Copywriting yang Menghasilkan Ratusan Juta Rupiah Terbongkar!",
      subheadline: "Panduan praktis langkah-demi-langkah bagi internet marketer untuk menguasai seni persuasi tulisan tanpa pusing.",
      desc: "Ebook interaktif premium dengan studi kasus nyata tentang taktik jualan lewat kata-kata di Facebook Ads, Landing Page, dan WA marketing.",
      secondaryColor: "#059669",
      primaryColor: "#0284c7",
      ctaText: "Akses Sekarang Juga!",
      bgPrimary: "#F8FAFC",
      bgSecondary: "#FFFFFF",
      bgTertiary: "#F1F5F9",
      themeName: "emerald",
      designStyle: "Bold & Vibrant",
      fontPrimary: "Inter",
      fontSecondary: "Inter",
      problemsEnabled: true,
      problems: [
        { id: "p1", title: "Susah Jualan?", desc: "Sudah bayar iklan mahal-mahal tapi pengunjung landing page zonk tak ada konversi sama sekali." },
        { id: "p2", title: "Pusing Nulis Headline?", desc: "Menatap layar kosong berjam-jam bingung harus memulai dari mana untuk merayu calon pembeli." }
      ],
      benefitsEnabled: true,
      benefits: [
        { id: "b1", title: "100+ Template Headline Siap Pakai", desc: "Tinggal copas dan sesuaikan dengan produk Anda, langsung click-bait secara positif." },
        { id: "b2", title: "Psikologi Pembeli Terbongkar", desc: "Pahami kenapa orang membeli dan trigger emosional apa yang harus ditekan dalam tulisan." },
        { id: "b3", title: "Grup Belajar & Live Audit", desc: "Akses eksklusif berkonsultasi langsung dengan mentor ahli untuk meninjau landing page Anda." }
      ],
      bonusesEnabled: true,
      bonuses: [
        { id: "bn1", title: "Bonus #1: Cheat Sheet WA Magnet", desc: "Cara asyik chatting santai tapi menghasilkan closing bertubi-tubi." }
      ],
      pricingsEnabled: true,
      pricings: [
        { id: "pr1", name: "Paket Hemat-Belajar", originalPrice: "Rp 350.000", finalPrice: "Rp 149.000", features: ["Ebook Utama PDF", "Akses Komunitas Selamanya", "Update Materi Gratis"], buttonText: "Ambil Paket Hemat", buttonUrl: "#buy" }
      ],
      testimonialsEnabled: true,
      testimonials: [
        { id: "t1", name: "Pratama Yudha", image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80", text: "Gak nyangka materinya sedaging ini! Setelah praktek formula AIDA di halaman sales saya, tingkat konversi naik hampir 3 kali lipat!" }
      ],
      faqsEnabled: true,
      faqs: [
        { id: "fq1", question: "Apakah materi ini cocok untuk awam?", answer: "Sangat cocok! Blueprint ini ditulis dengan bahasa yang sederhana, bebas istilah teknis yang memusingkan." }
      ],
      selectedBrains: ["balanced"],
      selectedTone: "Persuasif",
      copywriterPersona: "direct_response",
    }
  },
  {
    id: `template-phys-${nowSec + 1}`,
    name: "👟 [Physical Product] ErgoComfort Orthopedic Pillow",
    createdAt: new Date().toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    data: {
      ...baseTemplateData,
      framework: "AIDCA",
      productType: "Retail Product",
      objective: "Brand Awareness",
      awareness: "Problem Aware",
      targetAngle: "Bebas Sakit Leher Saat Bangun Tidur",
      productName: "ErgoComfort Orthopedic Pillow",
      headline: "Bebas dari Nyeri Leher & Tidur Lebih Nyenyak Mulai Malam Ini!",
      subheadline: "Bantal ergonomis dengan teknologi memory foam Jepang premium yang menyesuaikan lekukan leher Anda secara sempurna.",
      desc: "Dirancang khusus bersama spesialis tulang belakang untuk meredakan titik tekanan berlebih saat tidur terlentang maupun menyamping.",
      secondaryColor: "#3b82f6",
      primaryColor: "#1d4ed8",
      ctaText: "Beli Sekarang & Rasakan Bedanya!",
      bgPrimary: "#F8FAFC",
      bgSecondary: "#FFFFFF",
      bgTertiary: "#F1F5F9",
      themeName: "blue",
      designStyle: "Minimalist Modern",
      fontPrimary: "Inter",
      fontSecondary: "Inter",
      problemsEnabled: true,
      problems: [
        { id: "p1", title: "Bangun Tidur Bukannya Segar Malah Pegal?", desc: "Bantal biasa yang terlalu keras atau kempes membuat otot leher tegang sepanjang malam." }
      ],
      benefitsEnabled: true,
      benefits: [
        { id: "b1", title: "Jepang Slow-Rebound Memory Foam", desc: "Mampu mendistribusikan beban kepala secara merata dan tidak mudah kempes bertahun-tahun." },
        { id: "b2", title: "Aliran Udara Dingin Breathable", desc: "Dilengkapi sarung anyaman bambu premium yang sejuk dipakai dan anti keringat malam." },
        { id: "b3", title: "Garansi Kepuasan 14 Hari", desc: "Tidur nyenyak atau uang Anda kembali seutuhnya tanpa ribet!" }
      ],
      bonusesEnabled: false,
      pricingsEnabled: true,
      pricings: [
        { id: "pr1", name: "Diskon Khusus Peluncuran", originalPrice: "Rp 599.000", finalPrice: "Rp 299.000", features: ["1x Bantal ErgoComfort", "1x Sarung Premium Bambu Suter", "Garansi Busah 3 Tahun", "Buku Saku Terapi Postur Tidur"], buttonText: "Double Diskon - Ambil Promo", buttonUrl: "#pesan" }
      ],
      testimonialsEnabled: true,
      testimonials: [
        { id: "t1", name: "Ibu Susi Rahayu", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80", text: "Biasanya tiap bangun tidur leher kaku bgt sampai migrain. Sejak pakai ErgoComfort tidur rasanya plong, lelap sampai pagi!" }
      ],
      faqsEnabled: true,
      faqs: [
        { id: "fq1", question: "Apakah bantal ini bisa dicuci?", answer: "Sarung bantal bambunya bisa dicuci menggunakan mesin. Namun untuk bagian core memory foam bagian dalam bantal dilarang dicuci (cukup diangin-anginkan saja)." }
      ],
      selectedBrains: ["balanced"],
      selectedTone: "Friendly",
      copywriterPersona: "ux_writer",
    }
  },
  {
    id: `template-saas-${nowSec + 2}`,
    name: "🚀 [Service / SaaS Offer] Saiba Automated CRM Systems",
    createdAt: new Date().toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    data: {
      ...baseTemplateData,
      framework: "PAS",
      productType: "Service / Agency",
      objective: "Lead Generation",
      awareness: "Problem Aware",
      targetAngle: "Otomatisasi Follow Up Sales WhatsApp",
      productName: "Saiba Automated CRM Systems",
      headline: "Otomatisasi Sistem Bisnis Anda Tanpa Perlu Rekrut Tim IT Mahal",
      subheadline: "Satu dashboard CRM cerdas untuk merapikan database pelanggan, followup otomatis, dan meningkatkan performa sales team.",
      desc: "Solusi otomatisasi penjualan bertenaga AI yang terhubung langsung dengan WhatsApp, Email, dan SMS marketing Anda.",
      secondaryColor: "#4f46e5",
      primaryColor: "#4338ca",
      ctaText: "Mulai Uji Coba Gratis 7 Hari",
      bgPrimary: "#F8FAFC",
      bgSecondary: "#FFFFFF",
      bgTertiary: "#F1F5F9",
      themeName: "indigo",
      designStyle: "Clean & Professional",
      fontPrimary: "Inter",
      fontSecondary: "Inter",
      problemsEnabled: true,
      problems: [
        { id: "p1", title: "Bayangkan Jika Leads Bertumpuk Tak Terurus?", desc: "Customer Service kewalahan membalas chat secara manual sehingga ribuan calon pembeli kabur ke kompetitor." }
      ],
      benefitsEnabled: true,
      benefits: [
        { id: "b1", title: "Follow-up Terjadwal Otomatis", desc: "Kirim pesan pengingat tagihan dan penawaran berulang secara personal tanpa repot broadcast manual." },
        { id: "b2", title: "Laporan Kinerja Agen Real-time", desc: "Ketahui performa closing CS mana yang paling loyal dan responsif lewat grafik statistik yang intuitif." },
        { id: "b3", title: "Integrasi Praktis 5 Menit", desc: "Hubungkan mudah ke tokomu di Tokopedia, Shopee, hingga website WordPress tanpa menyentuh baris kode." }
      ],
      bonusesEnabled: false,
      pricingsEnabled: true,
      pricings: [
        { id: "pr1", name: "Pro Plan - Monthly Access", originalPrice: "Rp 1.490.000", finalPrice: "Rp 499.000 / bln", features: ["Maksimal 10 Agen CS", "Kirim Unlimited Pesan WA & Email", "Akses Integrasi API", "Uji Coba 7 Hari"], buttonText: "Coba Gratis Sekarang", buttonUrl: "#register" }
      ],
      testimonialsEnabled: true,
      testimonials: [
        { id: "t1", name: "Doni Priyanto - Owner HijabMart", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80", text: "Sejak memakai otomasi dari Saiba CRM, respon chat kami turun di bawah 1 menit dan closing bulanan melonjak hingga 45%! Benar-benar game changer!" }
      ],
      faqsEnabled: true,
      faqs: [
        { id: "fq1", question: "Apakah aman bagi akun WhatsApp kami?", answer: "Sangat aman. Sistem kami mengadopsi algoritma jeda pengiriman (human-like delay action) tercanggih untuk mencegah risiko pemblokiran no WA Anda." }
      ],
      selectedBrains: ["balanced"],
      selectedTone: "Auto",
      copywriterPersona: "growth_hacker",
    }
  }
];

export const PresetsModal: React.FC<PresetsModalProps> = ({
  isOpen,
  onClose,
  currentFormData,
  onApplyPreset,
  showToast
}) => {
  const [presets, setPresets] = useState<PresetItem[]>([]);
  const [newPresetName, setNewPresetName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hydration of presets
  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem('saiba_presets');
      if (saved) {
        try {
          setPresets(JSON.parse(saved));
        } catch (e) {
          console.error('Error parsing presets:', e);
          const initial = defaultTemplatePresets(Date.now());
          setPresets(initial);
          localStorage.setItem('saiba_presets', JSON.stringify(initial));
        }
      } else {
        const initial = defaultTemplatePresets(Date.now());
        setPresets(initial);
        localStorage.setItem('saiba_presets', JSON.stringify(initial));
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const saveCurrentAsPreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) {
      showToast("Silakan ketik nama preset terlebih dahulu", "warning");
      return;
    }

    const newPreset: PresetItem = {
      id: `preset-${Date.now()}`,
      name: newPresetName.trim(),
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }),
      data: currentFormData
    };

    const updated = [newPreset, ...presets];
    setPresets(updated);
    localStorage.setItem('saiba_presets', JSON.stringify(updated));
    setNewPresetName('');
    showToast(`Preset "${newPreset.name}" berhasil disimpan!`, "success");
  };

  const applyPreset = (preset: PresetItem) => {
    if (confirm(`Apakah Anda ingin memuat template preset "${preset.name}"? Data pengisian saat ini akan ditimpa.`)) {
      onApplyPreset(preset.data, preset.name);
      onClose();
    }
  };

  const deletePreset = (presetId: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Apakah Anda serius ingin menghapus preset "${name}"?`)) {
      const updated = presets.filter(p => p.id !== presetId);
      setPresets(updated);
      localStorage.setItem('saiba_presets', JSON.stringify(updated));
      showToast(`Preset berhasil dihapus!`, "info");
    }
  };

  // Download all presets as a JSON file
  const handleDownloadPresets = () => {
    if (presets.length === 0) {
      showToast("Tidak ada preset yang bisa di-eksport", "warning");
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(presets, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `saiba-presets-${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("File presets berhasil di-download!", "success");
  };

  // Trigger file dialog
  const triggerImportClick = () => {
    fileInputRef.current?.click();
  };

  // Handle uploaded JSON presets file
  const handleImportPresets = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const importedData = JSON.parse(content);
        
        if (!Array.isArray(importedData)) {
          showToast("Format file JSON presets tidak valid (Harus berupa list/array)", "danger");
          return;
        }

        // Validate basic properties
        const isValid = importedData.every(item => item.id && item.name && item.data);
        if (!isValid) {
          showToast("Beberapa atau semua preset di file tidak memiliki format data Saiba yang benar", "danger");
          return;
        }

        if (confirm(`Ditemukan ${importedData.length} template preset di dalam file. Gandakan / Timpa presets yang ada sekarang? Klik OK untuk GABUNG, CANCEL untuk TIMPA SEMUA.`)) {
          // Merge presets
          const merged = [...importedData, ...presets];
          // Simple duplication filter based on id
          const uniqueMerged = merged.filter((v, i, a) => a.findIndex(t => (t.id === v.id)) === i);
          setPresets(uniqueMerged);
          localStorage.setItem('saiba_presets', JSON.stringify(uniqueMerged));
          showToast(`Berhasil mengimpor dan menggabungkan ${importedData.length} preset baru!`, "success");
        } else {
          // Replace presets entirely
          setPresets(importedData);
          localStorage.setItem('saiba_presets', JSON.stringify(importedData));
          showToast(`Berhasil mengganti presets saat ini dengan ${importedData.length} preset baru!`, "success");
        }
      } catch (err) {
        console.error('Failure opening JSON presets file:', err);
        showToast("Gagal membaca file JSON. Pastikan format file Anda benar.", "danger");
      }
    };
    reader.readAsText(file);
    // Reset file input value
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6 animate-fade-in text-slate-800">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/65 backdrop-blur-md" onClick={onClose} />
      
      {/* Container */}
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-white dark:bg-[#0c0f17] rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col animate-scale-up">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-[#0c0f17] z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-950/40">
              <FolderOpen size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                Templates & Presets Manager <Sparkles size={16} className="text-yellow-500 animate-pulse" />
              </h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">Simpan pengisian form & ganti project dengan super cepat</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 hover:text-slate-700 transition-all border border-slate-150 dark:border-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar bg-slate-50/50 dark:bg-[#070910]">
          
          {/* Top Form: Save New Preset */}
          <form onSubmit={saveCurrentAsPreset} className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 dark:from-emerald-950/10 dark:via-teal-950/10 dark:to-indigo-950/10 rounded-2xl border border-emerald-500/20 dark:border-emerald-500/10 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Save size={16} className="text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">Simpan Form Saat Ini Sebagai Preset Baru</h3>
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 bg-white dark:bg-slate-900 rounded-full border border-emerald-200 dark:border-emerald-900/50">Auto-save State</span>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Misal: Proyek Sepatu Anak Kulit, Kelas Bisnis F&B, dll..."
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-white dark:bg-slate-900 border-2 border-slate-250 dark:border-slate-850 text-slate-800 dark:text-white rounded-xl text-sm outline-none font-bold focus:border-emerald-500 transition-colors"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 font-black text-white rounded-xl text-xs sm:text-sm shadow-md shadow-emerald-500/10 flex items-center justify-center gap-1.5 shrink-0 transition-transform active:scale-95"
              >
                <Save size={15} />
                <span>Simpan Preset</span>
              </button>
            </div>
          </form>

          {/* Import / Export Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <span>🗂️ Daftar Template Tersimpan ({presets.length})</span>
            </span>
            <div className="flex items-center gap-2">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImportPresets} 
                accept=".json" 
                className="hidden" 
              />
              <button
                type="button"
                onClick={triggerImportClick}
                className="px-3.5 py-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl flex items-center gap-1.5 transition-colors"
                title="Unggah berkas presets JSON dari komputer Anda"
              >
                <Upload size={13} />
                <span>Upload Presets</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPresets}
                className="px-3.5 py-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl flex items-center gap-1.5 transition-colors"
                title="Unduh seluruh daftar presets ke berkas JSON"
              >
                <Download size={13} />
                <span>Download Presets</span>
              </button>
            </div>
          </div>

          {/* Preset Cards List */}
          {presets.length === 0 ? (
            <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-2 bg-white dark:bg-slate-900/40">
              <p className="text-sm font-bold text-slate-600 dark:text-slate-400">Belum ada presets buatan Anda yang tersimpan.</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Tulis nama untuk rancangan formula produk Anda di atas, klik simpan preset demi memudahkan salin-tempel!</p>
            </div>
          ) : (
            <div className="grid gap-3.5 max-h-[360px] overflow-y-auto pr-1">
              {presets.map((preset) => {
                const isTemplate = preset.id.startsWith('template-');
                return (
                  <div
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                    className="group p-4 bg-white dark:bg-slate-900 border-2 border-slate-200/90 dark:border-slate-800 rounded-2xl hover:border-indigo-500 dark:hover:border-indigo-800 flex items-center justify-between gap-4 cursor-pointer shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                  >
                    {isTemplate && (
                      <div className="absolute top-0 right-0 h-10 w-10 flex items-center justify-center pointer-events-none translate-x-2 -translate-y-2">
                        <div className="bg-yellow-500 text-white p-1 text-[8px] font-black rotate-45 transform w-16 text-center shadow-xs">DEFAULT</div>
                      </div>
                    )}
                    
                    <div className="flex-1 space-y-1 text-left min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                          {preset.name}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-semibold font-mono">
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[9px] uppercase">{preset.data.framework}</span>
                        <span>•</span>
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[9px]">{preset.data.productType}</span>
                        <span>•</span>
                        <span className="bg-slate-150 dark:bg-slate-850 px-1.5 py-0.5 rounded text-[9px] text-indigo-500">{preset.data.productName || preset.data.ctaText}</span>
                        <span>•</span>
                        <span className="text-[10px]">{preset.createdAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[10px] sm:text-xs font-black rounded-lg uppercase group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        Load Template
                      </div>
                      
                      {!isTemplate && (
                        <button
                          type="button"
                          onClick={(e) => deletePreset(preset.id, preset.name, e)}
                          className="p-1.5 text-slate-350 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                          title="Hapus Preset"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Informational Tip */}
          <div className="p-4 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-850 rounded-2xl flex items-start gap-3">
            <HeartHandshake className="text-emerald-500 shrink-0 mt-0.5" size={16} />
            <div className="space-y-1 text-left">
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Tips Optimasi Kerja:</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-bold">
                Anda dapat mengunduh seluruh preset yang Anda miliki sebagai file cadangan (file .json), lalu mengunggahnya kembali kapan saja di perangkat apa pun untuk melanjutkan pengerjaan sales page / landing page Anda secara instan tanpa kehilangan data sepeser pun.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

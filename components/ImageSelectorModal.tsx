import React, { useState, useEffect, useRef } from 'react';
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';
import { 
  Search, X, Image as ImageIcon, Check, Cloud, Lock, LogOut, 
  Upload, AlertTriangle, Sparkles, RefreshCw, Eye, HelpCircle 
} from 'lucide-react';

// Initialize Firebase App gracefully (prevents duplicate initializer bugs in HMR/reloads)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// Google Drive Scopes
const SCOPES = [
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.file'
];

interface ImageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  title?: string;
  initialQuery?: string;
}

interface UnsplashPhoto {
  id: string;
  urls: {
    regular: string;
    small: string;
    thumb: string;
  };
  alt_description: string;
  user: {
    name: string;
    username: string;
  };
}

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
}

// 🎯 Beautiful High-Resolution Industry Curated Presets
const PRESET_CATEGORIES: Record<string, { label: string; emoji: string; photos: { id: string; url: string; title: string }[] }> = {
  kopi: {
    label: "Kopi / Kafe",
    emoji: "☕",
    photos: [
      { id: "1", url: "https://images.unsplash.com/photo-1507133750040-4a8f57021571?q=80&w=800", title: "Latte Art Premium" },
      { id: "2", url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800", title: "Kopi Seduh V60" },
      { id: "3", url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800", title: "Biji Kopi roasted" },
    ]
  },
  skincare: {
    label: "Kecantikan / Skincare",
    emoji: "💖",
    photos: [
      { id: "4", url: "https://images.unsplash.com/photo-1608248597481-496100c8c836?q=80&w=800", title: "Serum Organik" },
      { id: "5", url: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?q=80&w=800", title: "Rangkaian Kosmetik" },
      { id: "6", url: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=800", title: "Sunscreen Alami" },
    ]
  },
  kesehatan: {
    label: "Suplemen / Sehat",
    emoji: "🌿",
    photos: [
      { id: "7", url: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?q=80&w=800", title: "Botol Kapsul Vitamin" },
      { id: "8", url: "https://images.unsplash.com/photo-1611070973770-b1a629af9d1d?q=80&w=800", title: "Herbal Organik" },
      { id: "9", url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800", title: "Gaya Hidup Olahraga" },
    ]
  },
  makanan: {
    label: "Kuliner / Makanan",
    emoji: "🍔",
    photos: [
      { id: "10", url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800", title: "Plating Gourmet" },
      { id: "11", url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800", title: "Salad Organik" },
      { id: "12", url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800", title: "Pizza Oven Kayu" },
    ]
  },
  belajar: {
    label: "Kursus / Edukasi",
    emoji: "🎓",
    photos: [
      { id: "13", url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800", title: "Belajar Online" },
      { id: "14", url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800", title: "Diskusi Produktif" },
      { id: "15", url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800", title: "Buku & Alat Tulis" },
    ]
  },
  teknologi: {
    label: "SaaS / Teknologi",
    emoji: "💻",
    photos: [
      { id: "16", url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800", title: "Laptop Programmer" },
      { id: "17", url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=800", title: "Mockup Desain UI" },
      { id: "18", url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800", title: "Grafik & Statistik" },
    ]
  },
  jasa: {
    label: "Bisnis / Jasa",
    emoji: "👔",
    photos: [
      { id: "19", url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=800", title: "Konsultasi Bisnis" },
      { id: "20", url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=800", title: "Layanan Pertukangan" },
      { id: "21", url: "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=800", title: "Rapat Rencana Marketing" },
    ]
  }
};

export function ImageSelectorModal({ isOpen, onClose, onSelect, title = "Pilih Gambar", initialQuery = "" }: ImageSelectorModalProps) {
  const [activeTab, setActiveTab] = useState<'unsplash' | 'drive'>('unsplash');
  
  // State Unsplash
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [unsplashPhotos, setUnsplashPhotos] = useState<UnsplashPhoto[]>([]);
  const [isLoadingUnsplash, setIsLoadingUnsplash] = useState(false);
  const [selectedUnsplashCategory, setSelectedUnsplashCategory] = useState<string>('kopi');
  const [unsplashError, setUnsplashError] = useState<string | null>(null);

  // State Google Drive (Firebase Auth)
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [isDriveLoading, setIsDriveLoading] = useState(false);
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [driveSearch, setDriveSearch] = useState('');
  const [driveError, setDriveError] = useState<string | null>(null);

  // Upload to Drive State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize Google Auth Status on Mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setDriveUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Perform Unsplash Search (via public keyless endpoint)
  const handleUnsplashSearch = async (queryToSearch: string) => {
    if (!queryToSearch.trim()) return;
    setIsLoadingUnsplash(true);
    setUnsplashError(null);
    try {
      const response = await fetch(`https://unsplash.com/napi/search/photos?query=${encodeURIComponent(queryToSearch)}&per_page=24`);
      if (!response.ok) {
        throw new Error("Gagal mengambil gambar dari Unsplash.");
      }
      const data = await response.json();
      if (data && data.results) {
        setUnsplashPhotos(data.results);
      } else {
        setUnsplashPhotos([]);
      }
    } catch (error: any) {
      console.error("Unsplash Search Error:", error);
      setUnsplashError("Kesalahan koneksi Unsplash. Anda masih bisa memakai gambar kurasi di bawah!");
    } finally {
      setIsLoadingUnsplash(false);
    }
  };

  // Perform search when keyword is typed or tab switches
  useEffect(() => {
    if (isOpen && searchQuery) {
      handleUnsplashSearch(searchQuery);
    }
  }, [isOpen]);

  // Google Sign In (Auth + Token Capture)
  const handleGoogleSignIn = async () => {
    setIsDriveLoading(true);
    setDriveError(null);
    try {
      const provider = new GoogleAuthProvider();
      SCOPES.forEach(scope => provider.addScope(scope));
      
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setDriveToken(credential.accessToken);
        setDriveUser(result.user);
        // Automatically fetch drive files
        fetchDriveFiles(credential.accessToken);
      } else {
        throw new Error("Tidak bisa menangkap access token Google Auth.");
      }
    } catch (error: any) {
      console.error("Sign In Error:", error);
      setDriveError(error.message || "Gagal masuk ke Google. Mohon coba lagi.");
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setDriveUser(null);
      setDriveToken(null);
      setDriveFiles([]);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  // Fetch Image Files from Google Drive
  const fetchDriveFiles = async (token: string) => {
    setIsDriveLoading(true);
    setDriveError(null);
    try {
      // Query to search for images (mimeType starts with image/) that are not in trash
      const q = encodeURIComponent("mimeType contains 'image/' and trashed = false");
      const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType)&pageSize=40`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, re-sign-in
          handleGoogleSignIn();
          return;
        }
        throw new Error("Gagal mengambil file terunggah dari Google Drive.");
      }
      
      const data = await response.json();
      if (data && data.files) {
        setDriveFiles(data.files);
      } else {
        setDriveFiles([]);
      }
    } catch (error: any) {
      console.error("Fetch Drive Files Error:", error);
      setDriveError(error.message || "Gagal menghubungkan berkas Google Drive.");
    } finally {
      setIsDriveLoading(false);
    }
  };

  // Handle uploading files directly from computer to user's Google Drive
  const handleUploadToDrive = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!driveToken) {
      alert("Silakan masuk dengan akun Google terlebih dahulu.");
      return;
    }

    setIsUploading(true);
    setUploadProgress("Memulai unggahan...");
    
    try {
      // 1. Buat metadata file di Google Drive
      setUploadProgress("Menyiapkan berkas di Drive...");
      const metadata = {
        name: file.name,
        mimeType: file.type
      };

      const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${driveToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metadata)
      });

      if (!createResponse.ok) {
        throw new Error("Gagal membuat metadata berkas Google Drive.");
      }

      const fileMetadata = await createResponse.json();
      const fileId = fileMetadata.id;

      // 2. Upload isi biner gambar
      setUploadProgress("Mengunggah konten gambar...");
      const uploadResponse = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${driveToken}`,
          'Content-Type': file.type,
        },
        body: file
      });

      if (!uploadResponse.ok) {
        throw new Error("Gagal mengunggah biner gambar ke Google Drive.");
      }

      // 3. Set permission ke public (agar tampil di landing page siapa saja)
      setUploadProgress("Menyetel hak akses berkas agar dapat diakses...");
      await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${driveToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: 'reader',
          type: 'anyone'
        })
      });

      setUploadProgress("Sinkronisasi Selesai!");
      
      // Select the newly uploaded file!
      const finalUrl = `https://lh3.googleusercontent.com/d/${fileId}`;
      onSelect(finalUrl);
      onClose();

    } catch (e: any) {
      console.error(e);
      alert("Unggah berkas gagal: " + e.message);
    } finally {
      setIsUploading(false);
      setUploadProgress("");
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Convert File ID to Display Google Usercontent Link
  const handleSelectDriveFile = async (fileId: string) => {
    setIsDriveLoading(true);
    try {
      // Ensure the file is public so anyone visiting the landing page can view it
      if (driveToken) {
        await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${driveToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            role: 'reader',
            type: 'anyone'
          })
        }).catch(err => console.warn("Failed to check public read perm: ", err));
      }

      const finalUrl = `https://lh3.googleusercontent.com/d/${fileId}`;
      onSelect(finalUrl);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsDriveLoading(false);
    }
  };

  if (!isOpen) return null;

  // Filter drive files by user search keystroke
  const filteredDriveFiles = driveFiles.filter(f => 
    f.name.toLowerCase().includes(driveSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in text-left">
      <div className="bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-850 rounded-3xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-xl text-emerald-600 dark:text-emerald-400">
              <ImageIcon size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 font-sans tracking-tight">
                {title}
              </h3>
              <p className="text-[10px] text-slate-550 dark:text-slate-400 font-bold leading-normal">
                Pilih atau cari foto berkualitas tinggi dari Unsplash atau hubungkan dari Google Drive pribadi Anda.
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-100 dark:border-slate-900 shrink-0 bg-slate-50/50 dark:bg-[#0c0c14]/40">
          <button
            type="button"
            onClick={() => setActiveTab('unsplash')}
            className={`flex-1 py-4.5 px-4 font-black text-xs sm:text-sm tracking-wide transition-all border-b-2 flex items-center justify-center gap-2 ${
              activeTab === 'unsplash' 
                ? 'border-emerald-500 text-emerald-600 bg-white dark:bg-slate-950' 
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles size={16} />
            <span>🔮 Cari Foto Stock (Unsplash)</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setActiveTab('drive');
              if (driveToken) {
                fetchDriveFiles(driveToken);
              }
            }}
            className={`flex-1 py-4.5 px-4 font-black text-xs sm:text-sm tracking-wide transition-all border-b-2 flex items-center justify-center gap-2 ${
              activeTab === 'drive' 
                ? 'border-emerald-500 text-emerald-600 bg-white dark:bg-slate-950' 
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Cloud size={16} />
            <span>📁 Google Drive Saya (Aktif)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar min-h-0 bg-slate-50/20 dark:bg-[#09090e]/20">
          
          {/* TAB 1: UNSPLASH */}
          {activeTab === 'unsplash' && (
            <div className="space-y-6">
              {/* Search Bar */}
              <form onSubmit={(e) => { e.preventDefault(); handleUnsplashSearch(searchQuery); }} className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-5 py-3.5 bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-800 rounded-2xl text-xs sm:text-sm outline-none focus:border-emerald-500 dark:focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold text-slate-900 dark:text-white"
                    placeholder="Contoh: kopi, skincare, gadget, herbal, pakaian..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoadingUnsplash}
                  className="px-6 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-black text-xs sm:text-sm rounded-2xl transition-all flex items-center gap-1.5 focus:ring-4 focus:ring-emerald-500/20 px-4 shadow-sm"
                >
                  {isLoadingUnsplash ? <RefreshCw size={16} className="animate-spin" /> : <Search size={16} />}
                  <span>Cari</span>
                </button>
              </form>

              {/* Presets Chips */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-black uppercase text-slate-550 dark:text-slate-400 flex items-center gap-1">
                  ⭐ Rekomendasi Kategori Bisnis Anda:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(PRESET_CATEGORIES).map((catKey) => (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => {
                        setSelectedUnsplashCategory(catKey);
                        setSearchQuery(PRESET_CATEGORIES[catKey].label);
                        handleUnsplashSearch(PRESET_CATEGORIES[catKey].label);
                      }}
                      className={`px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black transition-all flex items-center gap-1 ${
                        selectedUnsplashCategory === catKey
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-300/40'
                          : 'bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850'
                      }`}
                    >
                      <span>{PRESET_CATEGORIES[catKey].emoji}</span>
                      <span>{PRESET_CATEGORIES[catKey].label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Curated Presets Preview (Always available as safe offline fallback) */}
              {PRESET_CATEGORIES[selectedUnsplashCategory] && (
                <div className="space-y-2.5 pt-2 border-t border-dashed border-slate-200 dark:border-slate-850">
                  <div className="text-[11px] font-black uppercase text-slate-550 dark:text-slate-400">
                    🖼️ Gambar Terpilih untuk "{PRESET_CATEGORIES[selectedUnsplashCategory].label}":
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                    {PRESET_CATEGORIES[selectedUnsplashCategory].photos.map((p) => (
                      <div 
                        key={p.id}
                        onClick={() => { onSelect(p.url); onClose(); }}
                        className="group relative h-36 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-850 cursor-pointer bg-white aspect-video hover:border-emerald-500 shadow-sm transition-all"
                      >
                        <img 
                          src={p.url} 
                          alt={p.title} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex flex-col justify-end p-2.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          <span className="text-[10px] font-black text-white">{p.title}</span>
                          <span className="text-[8px] text-slate-350 mt-0.5">Klik untuk memilih</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dynamic Unsplash Search Grid */}
              <div className="space-y-3 pt-2.5 border-t border-slate-100 dark:border-slate-900">
                <div className="text-[11px] font-black uppercase text-slate-550 dark:text-slate-400">
                  ⚡ Hasil Pencarian Unsplash Interaktif ({unsplashPhotos.length} Ditemukan):
                </div>

                {unsplashError && (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-220 dark:border-amber-900/40 rounded-xl text-amber-800 dark:text-amber-400 text-xs font-bold">
                    ⚠️ {unsplashError}
                  </div>
                )}

                {isLoadingUnsplash ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-3">
                    <RefreshCw size={24} className="animate-spin text-emerald-600" />
                    <span className="text-xs text-slate-500 font-bold">Menghubungi Unsplash & memilah gambar...</span>
                  </div>
                ) : (
                  unsplashPhotos.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {unsplashPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          onClick={() => { onSelect(photo.urls.regular); onClose(); }}
                          className="group relative h-28 rounded-xl overflow-hidden border border-slate-150 dark:border-slate-850 cursor-pointer aspect-video bg-black/5 hover:border-emerald-500 transition-all shadow-sm"
                        >
                          <img
                            src={photo.urls.small}
                            alt={photo.alt_description || "Foto Stock"}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-slate-950/60 flex flex-col justify-end p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[8px] text-slate-300 font-bold truncate">Oleh: {photo.user.name}</span>
                            <span className="text-[9px] text-emerald-400 font-black flex items-center gap-1 mt-0.5">
                              <Check size={10} /> Pilih Gambar
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 border-2 border-dashed border-slate-150 dark:border-slate-850 rounded-2xl flex flex-col items-center text-center p-6 bg-white dark:bg-slate-950">
                      <ImageIcon size={32} className="text-slate-300 dark:text-slate-700 mb-2" />
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-bold leading-normal">
                        Ketik kata kunci di bar pencarian lalu klik <strong>"Cari"</strong> untuk memunculkan jutaan visual memukau!
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* TAB 2: GOOGLE DRIVE */}
          {activeTab === 'drive' && (
            <div className="space-y-6">
              
              {/* Not Logged In */}
              {!driveUser ? (
                <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-4 max-w-lg mx-auto bg-white dark:bg-slate-950">
                  <div className="w-14 h-14 bg-blue-50 dark:bg-blue-950/50 rounded-full flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">
                    <Cloud size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-slate-100">Hubungkan Akun Google Drive Anda</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed font-bold">
                      Dengan menghubungkan Google Drive, Anda dapat langsung memilih gambar yang tersimpan atau mengunggah gambar baru dari galeri komputer/handphone Anda ke Google Drive secara otomatis!
                    </p>
                  </div>

                  <div className="flex justify-center pt-2">
                    {/* Official standard theme Google button */}
                    <button 
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={isDriveLoading}
                      className="px-5 py-3 border border-slate-300 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-900 bg-white dark:bg-slate-950 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-black text-slate-700 dark:text-slate-200 transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-95 disabled:scale-100 disabled:opacity-50"
                    >
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                      </svg>
                      <span>Masuk dengan Akun Google</span>
                    </button>
                  </div>
                  
                  {isDriveLoading && (
                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-blue-500 font-bold">
                      <RefreshCw size={12} className="animate-spin" />
                      <span>Sedang membuka Google Sign In Pop-up...</span>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl text-[10px] text-slate-500 dark:text-slate-450 border border-slate-100 dark:border-slate-905">
                    <Lock size={12} className="text-emerald-500 shrink-0" />
                    <span>Dukungan Enkripsi Terproteksi OAuth2.0 Google Workspace. Informasi Pribadi Aman 🔒</span>
                  </div>
                </div>
              ) : (
                /* Google Drive Active Interface */
                <div className="space-y-6">
                  
                  {/* Connected Profile Bar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl">
                    <div className="flex items-center gap-3">
                      {driveUser.photoURL ? (
                        <img src={driveUser.photoURL} alt={driveUser.displayName || 'Akun'} className="w-10 h-10 rounded-full border border-slate-200" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center font-black text-emerald-800 text-sm">
                          {driveUser.displayName?.charAt(0) || 'U'}
                        </div>
                      )}
                      <div>
                        <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{driveUser.displayName}</span>
                          <span className="text-[8px] tracking-wide uppercase px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 font-extrabold border border-emerald-200/50">
                            Terhubung
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-bold">{driveUser.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                      <button
                        type="button"
                        onClick={() => fetchDriveFiles(driveToken || '')}
                        disabled={isDriveLoading}
                        className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-650 dark:text-slate-355 text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5"
                      >
                        <RefreshCw size={12} className={isDriveLoading ? "animate-spin" : ""} />
                        <span>Segarkan</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5 dark:bg-rose-950/20 dark:hover:bg-rose-950/40"
                      >
                        <LogOut size={12} />
                        <span>Keluar</span>
                      </button>
                    </div>
                  </div>

                  {/* DIRECT COMPUTER / PHONE UPLOAD ZIP-ZONE */}
                  <div className="p-5 border-2 border-dashed border-emerald-500/40 dark:border-emerald-500/30 rounded-2xl bg-emerald-500/[0.02] space-y-3.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <Upload size={16} className="text-emerald-500" />
                        <span>Upload File Baru & Sinkronisasi ke Landingpage</span>
                      </h4>
                      <span className="text-[9px] uppercase font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 px-1.5 py-0.5 rounded">
                        Auto Shareable 🚀
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold leading-normal">
                      Pilih foto produk / logo dari komputer atau HP Anda. Sistem akan mengunggahnya secara aman ke Google Drive Anda, mengatur hak akses 'Siapa Saja Dapat Melihat', dan mengaitkannya di landing page secara otomatis!
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleUploadToDrive}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="w-full sm:w-auto px-5 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-450 text-white font-black text-xs sm:text-sm rounded-xl cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.98] transition-all shadow-md shadow-emerald-600/10"
                      >
                        {isUploading ? <RefreshCw size={15} className="animate-spin" /> : <Upload size={15} />}
                        <span>{isUploading ? "Mengunggah..." : "Pilih & Upload Gambar dari Komputer/HP"}</span>
                      </button>
                      
                      {isUploading && (
                        <div className="text-[11px] text-emerald-600 font-extrabold animate-pulse">
                          ⏳ {uploadProgress}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GOOGLE DRIVE IMAGES LIST */}
                  <div className="space-y-3.5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-900 pt-4.5">
                      <div className="text-xs font-black text-slate-800 dark:text-slate-200">
                        📁 Daftar Gambar di Google Drive Anda ({driveFiles.length} Berkas):
                      </div>
                      <div className="relative w-full sm:w-60">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={driveSearch}
                          onChange={(e) => setDriveSearch(e.target.value)}
                          className="w-full pl-8.5 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-800 rounded-xl text-xs outline-none focus:border-emerald-500 transition-all font-bold text-slate-900 dark:text-white"
                          placeholder="Cari nama file di Drive..."
                        />
                      </div>
                    </div>

                    {driveError && (
                      <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl text-rose-800 dark:text-rose-450 text-xs font-bold">
                        ⚠️ {driveError}
                      </div>
                    )}

                    {isDriveLoading ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2">
                        <RefreshCw size={24} className="animate-spin text-emerald-650" />
                        <span className="text-xs text-slate-500 font-bold">Mengakses direktori Google Drive Anda...</span>
                      </div>
                    ) : (
                      filteredDriveFiles.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                          {filteredDriveFiles.map((file) => {
                            // Direct viewing Google photo URL through drive usercontent
                            const displayUrl = `https://lh3.googleusercontent.com/d/${file.id}`;
                            return (
                              <div
                                key={file.id}
                                onClick={() => handleSelectDriveFile(file.id)}
                                className="group relative border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950 rounded-xl overflow-hidden cursor-pointer hover:border-emerald-500 shadow-sm transition-all text-left flex flex-col justify-between"
                              >
                                {/* Thumbnail Frame */}
                                <div className="h-28 bg-slate-100 dark:bg-slate-900 flex items-center justify-center relative overflow-hidden aspect-video">
                                  <img
                                    src={displayUrl}
                                    alt={file.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    onError={(e) => {
                                      // Fallback on error (could be permission issues or bad format)
                                      (e.target as HTMLElement).style.display = 'none';
                                    }}
                                  />
                                  <div className="absolute inset-0 bg-slate-950/60 flex flex-col justify-end p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-[10px] text-emerald-400 font-black flex items-center gap-0.5">
                                      <Check size={12} fill="currentColor" /> Pilih Berkas
                                    </span>
                                  </div>
                                </div>
                                {/* Footer Info */}
                                <div className="p-2 border-t border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-[#0c0c14]/40 grow flex flex-col justify-center">
                                  <div className="text-[9px] font-black text-slate-800 dark:text-slate-200 truncate w-full" title={file.name}>
                                    {file.name}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-12 border-2 border-dashed border-slate-150 dark:border-slate-850 rounded-2xl flex flex-col items-center justify-center text-center p-6 bg-white dark:bg-slate-950">
                          <Cloud size={30} className="text-slate-355 mb-2" />
                          <p className="text-xs text-slate-550 dark:text-slate-400 font-bold max-w-sm">
                            Tidak ditemukan gambar di Google Drive Anda {driveSearch ? "yang cocok dengan kata kunci." : "saat ini. Coba upload gambar baru lewat kolom di atas!"}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Notes */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900/40 text-[10px] text-slate-500 dark:text-slate-450 flex items-center justify-between shrink-0">
          <span className="font-bold flex items-center gap-1">
            <Lock size={11} className="text-emerald-500" /> Web-hosted aman & mematuhi standar privasi GDPR.
          </span>
          <span className="text-slate-400 font-semibold font-mono">ImersPress v2.1</span>
        </div>

      </div>
    </div>
  );
}

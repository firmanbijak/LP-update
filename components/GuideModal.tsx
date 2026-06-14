import React from 'react';
import { X, Book, Zap, Wand2, Palette, Download, ShieldCheck, HelpCircle } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-scale-up">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
              <Book size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Panduan Lengkap Saiba Landing Builder</h2>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Mastering the Art of Instant Landing Page</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-10">
          
          {/* Welcome Section */}
          <section className="space-y-4">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-emerald-600">01.</span> Kenalan dengan Saiba 🚀
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Saiba Landing Builder adalah tools revolusioner berbasis <span className="font-bold text-emerald-600">Gemini Pro AI</span> yang dirancang khusus untuk para internet marketer mendesain halaman penawaran. Tools ini mampu membangun copywriting landing page lengkap mulai dari headline, benefit, hingga FAQs hanya dalam hitungan detik.
            </p>
          </section>

          {/* Core Features Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 group hover:border-emerald-200 transition-all">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <Wand2 size={24} />
              </div>
              <h4 className="font-bold text-slate-900 mb-2">AI Magic Builder</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Fitur paling powerful! Cukup masukkan ide produk atau prompt singkat di kolom AI Magic, klik <strong>"Generate Form"</strong>, dan biarkan AI mengisi seluruh variabel form (Nama, Benefits, Harga, dll) secara otomatis.
              </p>
            </div>

            <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 group hover:border-purple-200 transition-all">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-purple-600 mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <Zap size={24} />
              </div>
              <h4 className="font-bold text-slate-900 mb-2">Psychology Framework</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Gunakan <strong>Reptilian, Limbic, atau Neocortex Brain</strong> untuk menyesuaikan gaya penulisan ke target market Anda. Tersedia juga 19+ Pro Frameworks (AIDA, PAS, BAB, dll).
              </p>
            </div>

            <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 group hover:border-pink-200 transition-all">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-pink-600 mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <Palette size={24} />
              </div>
              <h4 className="font-bold text-slate-900 mb-2">Advanced Styling</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pilih dari 30+ Design Styles premium. Anda juga bisa mengatur skema warna background hingga 3 kombinasi warna (Advanced BG System) untuk hasil yang unik.
              </p>
            </div>

            <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 group hover:border-emerald-200 transition-all">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <Download size={24} />
              </div>
              <h4 className="font-bold text-slate-900 mb-2">One-Click Export</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hasil generate bisa langsung di-download sebagai file HTML offline atau di-copy kodenya untuk dimasukkan ke platform favorit Anda (WordPress, Elementor, dll).
              </p>
            </div>
          </section>

          {/* Step by Step */}
          <section className="space-y-6">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="text-emerald-600">02.</span> Langkah Penggunaan (Super Mudah) 🛠️
            </h3>
            <div className="space-y-4">
              <div className="flex gap-4 p-4 border-l-4 border-emerald-500 bg-slate-50 rounded-r-2xl">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0">1</div>
                <div>
                  <h5 className="font-bold text-slate-900 text-sm">Input Ide Produk</h5>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Tuliskan ide bisnis/produk Anda di kolom AI Magic Builder. Klik "Generate Form" agar semua field terisi otomatis. Anda juga bisa mengisinya manual jika lebih suka.</p>
                </div>
              </div>

              <div className="flex gap-4 p-4 border-l-4 border-emerald-500 bg-slate-50 rounded-r-2xl">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0">2</div>
                <div>
                  <h5 className="font-bold text-slate-900 text-sm">Review & Edit Data</h5>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Cek kembali Section 02 hingga Section 04. Pastikan Nama Produk, Harga, Benefit, dan FAQ sudah sesuai dengan keinginan Anda.</p>
                </div>
              </div>

              <div className="flex gap-4 p-4 border-l-4 border-emerald-500 bg-slate-50 rounded-r-2xl">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0">3</div>
                <div>
                  <h5 className="font-bold text-slate-900 text-sm">Konfigurasi Desain</h5>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Buka Advanced Mode di Section 01 untuk memilih tema dan design style. Sesuaikan warna background jika perlu.</p>
                </div>
              </div>

              <div className="flex gap-4 p-4 border-l-4 border-emerald-500 bg-slate-50 rounded-r-2xl">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0">4</div>
                <div>
                  <h5 className="font-bold text-slate-900 text-sm">Generate Landing Page!</h5>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Klik tombol besar "PROSES DATA & GENERATE LANDING PAGE" di bagian paling bawah. BOOM! Landing page Anda siap direview.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Pro Tips */}
          <section className="p-8 bg-emerald-600 rounded-[32px] text-white overflow-hidden relative">
            <HelpCircle size={100} className="absolute right-[-20px] bottom-[-20px] opacity-10 rotate-12" />
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Zap size={20} className="text-yellow-400 fill-yellow-400" /> Pro Tips: High Conversion
              </h3>
              <ul className="space-y-3 text-sm opacity-90 font-medium">
                <li className="flex items-start gap-2">• Jangan lupa isi <strong>"Target Market Segment"</strong> agar AI bisa menyesuaikan diksi kata dengan gaya bicara target Anda.</li>
                <li className="flex items-start gap-2">• Gunakan <strong>"Authority Logos"</strong> dan <strong>"Testimoni"</strong> untuk meningkatkan kepercayaan pengunjung.</li>
                <li className="flex items-start gap-2">• Manfaatkan fitur <strong>"Scarcity/Urgency"</strong> jika Anda melakukan promo terbatas.</li>
                <li className="flex items-start gap-2">• Selalu gunakan <strong>Main Headline</strong> yang bombastis dan langsung menjawab masalah konsumen.</li>
              </ul>
            </div>
          </section>

          {/* Footer Warning */}
          <div className="pt-8 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-emerald-600" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Authorized Member Access Saiba</p>
            </div>
            <button 
              onClick={onClose}
              className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all transform active:scale-95"
            >
              Saya Mengerti, Tutup Panduan
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default GuideModal;

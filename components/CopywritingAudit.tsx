import React, { useState, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Gauge, 
  Layers, 
  Target, 
  Eye, 
  Award,
  Zap,
  Copy
} from 'lucide-react';

interface CopywritingAuditProps {
  headline: string;
  desc: string;
  framework: string;
  productName?: string;
  onApplyFix?: (field: 'headline' | 'desc', newValue: string) => void;
}

export interface AuditItem {
  id: string;
  category: "Headline" | "Body" | "Framework" | "Offer";
  title: string;
  isPassed: boolean;
  severity: "error" | "warning" | "success";
  message: string;
  suggestion: string;
  example: string;
  whyItMatters: string;
}

export interface AuditResult {
  score: number;
  items: AuditItem[];
  level: "Lemah" | "Sedang" | "Kuat" | "Sangat Kuat";
  levelColor: string;
}

export const CopywritingAudit: React.FC<CopywritingAuditProps> = ({ headline, desc, framework, productName, onApplyFix }) => {
  const [filter, setFilter] = useState<'all' | 'failed' | 'passed'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // AI Fix states
  const [fixingId, setFixingId] = useState<string | null>(null);
  const [fixErrors, setFixErrors] = useState<{ [itemId: string]: string }>({});
  const [fixResults, setFixResults] = useState<{ 
    [itemId: string]: { 
      fixedText: string; 
      chosenFramework: string; 
      frameworkExplanation: string;
      improvementExplanation: string;
    } 
  }>({});

  // AI Headline Variations states
  const [variations, setVariations] = useState<Array<{
    headlineText: string;
    psychologicalTrigger: string;
    explanation: string;
  }>>([]);
  const [isLoadingVariations, setIsLoadingVariations] = useState(false);
  const [variationsError, setVariationsError] = useState("");
  const [showVariations, setShowVariations] = useState(false);

  const handleGenerateVariations = async () => {
    setIsLoadingVariations(true);
    setVariationsError("");
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key Gemini tidak ditemukan. Silakan lengkapi di panel Settings.");
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `
Anda adalah seorang Ahli Copywriting & Pakar Konversi Landing Page No.1 di Indonesia.
Tugas Anda adalah menghasilkan 3 variasi Judul Utama (Headline) yang jauh lebih persuasif, memikat, hipnotis, dan berkonversi tinggi untuk landing page produk kami.

KONTEKS PRODUK:
- Nama Produk: "${productName || "Produk Pilihan Anda"}"
- Deskripsi Produk: "${desc || "Solusi premium berkualitas tinggi."}"
- Judul Utama Saat Ini: "${headline || "(Belum ditulis)"}"
- Framework Copywriting Utama: "${framework}"

TUGAS ANDA:
Buatlah tepat 3 variasi headline baru yang super tajam dan tak tertolak dalam Bahasa Indonesia yang lugas, emosional, dan profesional berdasarkan data di atas. Setiap variasi wajib menggunakan atau diinspirasi oleh framework utama: "${framework}".
- Jika framework adalah PAS (Problem, Agitate, Solution): fokuskan variasi pada penekanan rasa sakit audiens terlebih dahulu lalu tawarkan produk sebagai oase penyelamat.
- Jika framework adalah BAB (Before, After, Bridge): fokuskan pada visualisasi kontras masa-kemarin yang sulit versus masa-depan impian yang indah berkat produk.
- Jika framework adalah AIDA / AIDCA: posisikan headline sebagai Hook/Atensi maut yang instan memicu minat hasrat.

Sertakan detail pemicu psikologis di setiap variasi (misal: "Fear of Missing Out (FOMO)", "Urgency", "Direct Benefit", "Curiosity/Rasa Ingin Tahu", "Social Proof", "Status/Ego Hook").
Berikan juga penjelasan singkat mengapa variasi tersebut sangat persuasif untuk produk bersangkutan.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              variations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    headlineText: { 
                      type: Type.STRING,
                      description: "Teks headline baru yang sangat persuasif & memikat."
                    },
                    psychologicalTrigger: { 
                      type: Type.STRING,
                      description: "Jenis pemicu psikasi persuasi yang diaktifkan (misal: FOMO, Urgency, Benefit, Curiosity, dll)."
                    },
                    explanation: { 
                      type: Type.STRING,
                      description: "Alasan psikologi copywriting di balik keefektifan variasi judul ini."
                    }
                  },
                  required: ["headlineText", "psychologicalTrigger", "explanation"]
                }
              }
            },
            required: ["variations"]
          }
        }
      });

      const jsonText = response.text || "";
      const parsed = JSON.parse(jsonText);

      if (parsed && Array.isArray(parsed.variations)) {
        setVariations(parsed.variations);
        setShowVariations(true);
      } else {
        throw new Error("Gagal memperoleh struktur variasi teks yang sesuai dari server.");
      }
    } catch (err: any) {
      console.error("Gagal menjalankan AI Headline Suggestions:", err);
      setVariationsError(err.message || "Gagal menghubungi modul AI. Silakan coba kembali.");
    } finally {
      setIsLoadingVariations(false);
    }
  };

  const handleAiFix = async (item: AuditItem) => {
    setFixingId(item.id);
    setFixErrors(prev => ({ ...prev, [item.id]: "" }));
    
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key Gemini tidak ditemukan. Silakan hubungi admin atau lengkapi di panel Settings.");
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const fieldLabel = item.category === "Headline" ? "Main Headline / Judul Utama" : "Deskripsi Copywriting";
      const userText = item.category === "Headline" ? headline : desc;

      const prompt = `
Anda adalah seorang Ahli Copywriting & Pakar Psikologi Persuasi No. 1 di Indonesia dengan spesialisasi konversi landing page tinggi.
Tugas Anda adalah mempercepat dan menyempurnakan tulisan promosi yang kurang optimal (gagal audit) menggunakan framework copywriting terbaik.

KONTEKS PRODUK:
- Nama Produk: ${productName || "Produk Terbaik Anda"}
- Framework Dasar Pembentuk Halaman: ${framework}

ASPEK YANG BERMASALAH (YANG GAGAL AUDIT):
- Nama Bagian: ${item.title}
- Flaw/Analisis Masalah: ${item.message}
- Rekomendasi Saran Perbaikan: ${item.suggestion}
- Contoh Ideal Sebagai Pembanding: ${item.example}

TULISAN ASLI SAAT INI (PADA BIDANG '${fieldLabel}'):
"""
${userText || "(Belum ditulis)"}
"""

TUGAS UTAMA ANDA:
1. Analisis masalah di atas, kaji dari sudut pandang berbagai framework copywriting spesifik (AIDA, AIDCA, PAS, BAB, FAB, QUEST, ACCA).
2. Tentukan 1 atau kombinasi framework terbaik yang paling tepat (misalnya: menggunakan PAS karena target audiens sangat sadar akan masalahnya, atau mendayagunakan BAB) guna melumat habis kelemahan dalam item audit "${item.title}".
3. Tulis ulang teks "${fieldLabel}" yang baru & dioptimalkan secara lengkap (bukan sekedar saran umum, tapi teks siap guna utuh).
   - JIKA kategori bagian ini adalah "Headline" (Judul): Teks baru harus berupa judul utama (headline) yang super tajam, menggelegar, emosional, ringkas, padat, dan menuntaskan flaws di atas (maksimum 1-2 baris).
   - JIKA kategori bagian ini adalah "Body" atau "Framework" atau "Offer": Teks baru harus berupa seluruh teks deskripsi detail penawaran yang lengkap, persuasif, mengalir lancar, menyisipkan urgensi emosional, dan instruksi penawaran terbaik.
4. Tulis penjelasan singkat mengapa framework terpilih tersebut paling efektif untuk menyelesaikan flaws ini, serta rincian apa saja yang Anda tingkatkan secara taktis. Pilihlah framework yang paling relevan dengan tipe flaw & arah dorongan pembeli.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fixedText: { 
                type: Type.STRING, 
                description: "Teks copywriting baru hasil rewrite dan perbaikan penuh secara utuh & siap pakai." 
              },
              chosenFramework: { 
                type: Type.STRING, 
                description: "Nama framework copywriting spesifik yang dipilih, misalnya: PAS, BAB, AIDA, FAB, dll." 
              },
              frameworkExplanation: { 
                type: Type.STRING, 
                description: "Penjelasan mengapa framework copywriting tersebut dipilih sebagai solusi paling efektif untuk flaw ini." 
              },
              improvementExplanation: { 
                type: Type.STRING, 
                description: "Keterangan taktis mengenai apa saja pemicu persuasi atau perbaikan yang baru saja disisipkan." 
              }
            },
            required: ["fixedText", "chosenFramework", "frameworkExplanation", "improvementExplanation"]
          }
        }
      });

      const jsonText = response.text || "";
      const parsed = JSON.parse(jsonText);

      if (parsed && parsed.fixedText) {
        setFixResults(prev => ({
          ...prev,
          [item.id]: {
            fixedText: parsed.fixedText,
            chosenFramework: parsed.chosenFramework || "Kombinasi Persuasi",
            frameworkExplanation: parsed.frameworkExplanation || "Menyesuaikan dengan pembagian emosi sasaran.",
            improvementExplanation: parsed.improvementExplanation || "Menajamkan kata pemicu psikologis dan kejelasan ajakan bertindak."
          }
        }));
      } else {
        throw new Error("Gagal memperoleh hasil perbaikan yang valid dari AI.");
      }

    } catch (err: any) {
      console.error("Gagal menjalankan AI Copywriting Repair:", err);
      setFixErrors(prev => ({
        ...prev,
        [item.id]: err.message || "Terjadi kesalahan saat memanggil AI. Silakan coba kembali."
      }));
    } finally {
      setFixingId(null);
    }
  };

  const auditResult = useMemo((): AuditResult => {
    const items: AuditItem[] = [];
    const lowerHeadline = headline.trim().toLowerCase();
    const lowerDesc = desc.trim().toLowerCase();

    // 1. HEADLINE CHECKS
    // Check 1.1: Headline Length
    const hlLength = headline.trim().length;
    if (hlLength === 0) {
      items.push({
        id: "hl_length",
        category: "Headline",
        title: "Panjang Judul Utama (Headline)",
        isPassed: false,
        severity: "error",
        message: "Headline masih kosong.",
        suggestion: "Tulis judul utama promosi yang menjanjikan solusi instan atau memantik rasa penasaran terdalam audiens.",
        whyItMatters: "Headline adalah elemen pertama (stop-scroll) yang menentukan apakah pengunjung akan tinggal atau pergi dalam 3 detik pertama.",
        example: '"Rahasia Sukses Jualan Online untuk Pemula Tanpa Harus Pintar IT!"'
      });
    } else if (hlLength < 22) {
      items.push({
        id: "hl_length",
        category: "Headline",
        title: "Panjang Judul Utama (Headline)",
        isPassed: false,
        severity: "warning",
        message: "Headline Anda terlalu singkat (kurang dari 5-6 kata).",
        suggestion: "Tambah kata penjelas keuntungan nyata atau sasar segmen spesifik agar headline lebih bernilai.",
        whyItMatters: "Headline yang terlalu singkat cenderung hambar dan gagal menjelaskan manfaat spesifik yang ditawarkan kepada audiens.",
        example: `Ubah dari "${headline}" menjadi "Temukan ${headline}: Solusi Terbaik Menuntaskan Masalah Anda Tanpa Ribet!"`
      });
    } else if (hlLength > 105) {
      items.push({
        id: "hl_length",
        category: "Headline",
        title: "Panjang Judul Utama (Headline)",
        isPassed: false,
        severity: "warning",
        message: "Headline terlalu panjang dan rumit (lebih dari 105 karakter).",
        suggestion: "Sederhanakan kalimatnya agar lebih fokus, pangkas kata yang berulang, atau pindahkan bagian detail ke Subheadline.",
        whyItMatters: "Headline yang terlalu panjang membuat audiens lelah membaca dan kehilangan pesan inti penawaran Anda.",
        example: '"Kuasai Rahasia Desain 3D dengan Ponsel Pintar Hanya dalam 7 Hari Menuju Banjir Orderan!"'
      });
    } else {
      items.push({
        id: "hl_length",
        category: "Headline",
        title: "Panjang Judul Utama (Headline)",
        isPassed: true,
        severity: "success",
        message: "Panjang headline ideal untuk memikat perhatian.",
        suggestion: "Mempertahankan kerapian kalimat ini. Fokus pertahankan janji manfaat utama Anda.",
        whyItMatters: "Panjang judul ideal berkisar antara 25-90 karakter agar mudah dipahami dalam sekali lirik.",
        example: `Headline saat ini "${headline}" sudah baik.`
      });
    }

    // Check 1.2: Headline Power Words
    const powerWords = [
      "rahasia", "bagaimana", "cara", "terbukti", "akhirnya", "bebas", "gratis", "diskon", 
      "mudah", "cepat", "praktis", "garansi", "sekarang", "bayangkan", "solusi", "omset", 
      "bisnis", "hemat", "untung", "otomatis", "bocoran", "tuntaskan", "pasti", "langsung"
    ];
    const foundPowerWords = powerWords.filter(word => lowerHeadline.includes(word));
    if (hlLength > 0 && foundPowerWords.length === 0) {
      items.push({
        id: "hl_power",
        category: "Headline",
        title: "Penggunaan Kata Pemicu Emosional (Power Words)",
        isPassed: false,
        severity: "warning",
        message: "Headline kurang memiliki kata pemicu emosi (Power Words) yang memikat.",
        suggestion: "Sisipkan minimal satu kata pemicu yang menonjol seperti 'Terbukti', 'Rahasia', 'Praktis', 'Akhirnya', atau 'Cara Mudah'.",
        whyItMatters: "Power words merangsang rasa ingin tahu kognitif dan meningkatkan rasio konversi klik secara signifikan.",
        example: '"Akhirnya Terbongkar! Cara Praktis Mengatur Keuangan Rumah Tangga Tanpa Saling Ribut."'
      });
    } else if (hlLength > 0) {
      items.push({
        id: "hl_power",
        category: "Headline",
        title: "Penggunaan Kata Pemicu Emosional (Power Words)",
        isPassed: true,
        severity: "success",
        message: `Bagus! Memakai kata penarik perhatian: "${foundPowerWords.join(', ')}".`,
        suggestion: "Teruskan pemanfaatan kata emosional ini untuk menjaga daya pikat penawaran.",
        whyItMatters: "Penggunaan kata hipnotis positif mempercepat audiens ditarik masuk ke dalam isi copywriting.",
        example: `Sempurna, kata "${foundPowerWords[0]}" sangat ampuh meningkatkan emosi pembaca.`
      });
    }

    // Check 1.3: Headline Hook (Numbers & Punctuation)
    const hasNumber = /\d+/.test(headline);
    const hasHookSymbol = /[\?!%\*]/.test(headline);
    if (hlLength > 0 && !hasNumber && !hasHookSymbol) {
      items.push({
        id: "hl_hook",
        category: "Headline",
        title: "Elemen Spesifik & Tanda Tanya / Seru (Hooking Elements)",
        isPassed: false,
        severity: "warning",
        message: "Tidak ditemukan angka penjelas, persentase, atau tanda baca penarik perhatian (? atau !).",
        suggestion: "Coba tambahkan angka realistik (misal: '3 Langkah', 'Satu-satunya', 'Hemat 40%') atau akhiri dengan tanda seru (!) untuk daya tekan.",
        whyItMatters: "Otak manusia memproses angka dan simbol visual lebih cepat dibanding sekumpulan teks tulisan abstrak saja.",
        example: '"Panduan Premium Menulis Copywriting yang Menghasilkan Penjualan Hanya dalam 3 Langkah!"'
      });
    } else if (hlLength > 0) {
      items.push({
        id: "hl_hook",
        category: "Headline",
        title: "Elemen Spesifik & Tanda Tanya / Seru (Hooking Elements)",
        isPassed: true,
        severity: "success",
        message: "Headline Anda sudah memiliki simbol pengait atau angka yang bernilai spesifik.",
        suggestion: "Bagus! Unsur angka atau simbol ini membuat penawaran terasa konkret.",
        whyItMatters: "Angka memberikan ekspektasi yang jelas kepada pembaca mengenai berapa banyak atau seberapa cepat manfaat diperoleh.",
        example: `Penerapan ini memastikan hook halaman Anda berdiri kuat.`
      });
    }

    // 2. BODY TEXT / DESCRIPTION & COPYWRITING CHECKS
    // Check 2.1: Description Length
    const descLength = desc.trim().length;
    if (descLength === 0) {
      items.push({
        id: "desc_length",
        category: "Body",
        title: "Kelengkapan Deskripsi & Alur Cerita",
        isPassed: false,
        severity: "error",
        message: "Deskripsi copywriting penunjang masih kosong.",
        suggestion: "Tuliskan deskripsi minimal 100-300 karakter untuk menjelaskan masalah, keunggulan, dan kegunaan produk.",
        whyItMatters: "Tanpa penjelasan yang detail dan mengalir, calon pembeli tidak akan mengerti apa yang didapatkan dan mengapa mereka harus peduli.",
        example: '"Menghadapi masalah [Spesifik]? Temukan solusi praktis kami yang dirancang untuk membantu Anda menyelesaikan [Masalah] secara instan tanpa ribet..."'
      });
    } else if (descLength < 120) {
      items.push({
        id: "desc_length",
        category: "Body",
        title: "Kelengkapan Deskripsi & Alur Cerita",
        isPassed: false,
        severity: "warning",
        message: "Deskripsi copywriting terlalu singkat (kurang dari 120 karakter).",
        suggestion: "Kembangkan penjelasan produk Anda. Tuliskan apa saja benefit utama bagi hidup mereka dan hilangkan keraguan mereka.",
        whyItMatters: "Deskripsi yang terlalu singkat seringkali tidak memiliki kedalaman emosional dan gagal membangun ketertarikan (Interest & Desire).",
        example: "Tambahkan bagian 'Mengapa memilih kami' atau urai 3 pilar solusi dari produk Anda."
      });
    } else {
      items.push({
        id: "desc_length",
        category: "Body",
        title: "Kelengkapan Deskripsi & Alur Cerita",
        isPassed: true,
        severity: "success",
        message: "Deskripsi berisi detail yang cukup mendalam.",
        suggestion: "Pertahankan keruntutan paragraf agar nyaman dibaca di layar smartphone.",
        whyItMatters: "Panjang deskripsi di atas 120 karakter memberi ruang yang proporsional untuk meyakinkan pembaca.",
        example: "Pastikan juga menggunakan baris pembatas (line break) agar teks tidak menjadi dinding kata yang melelahkan."
      });
    }

    // Check 2.2: Benefits over Features check (Outcome framing)
    const benefitKeywords = [
      "membantu anda", "sehingga anda", "agar bisa", "membuat anda", "hemat", "meningkatkan", 
      "bebas dari", "solusi praktis", "menunjang", "memudahkan", "aman dari", "tenang", "mempersingkat"
    ];
    const foundBenefitWords = benefitKeywords.filter(word => lowerDesc.includes(word));
    if (descLength > 0 && foundBenefitWords.length === 0) {
      items.push({
        id: "desc_benefit",
        category: "Body",
        title: "Orientasi Hasil / Manfaat (Feature vs Benefit)",
        isPassed: false,
        severity: "warning",
        message: "Copywriting cenderung berfokus pada fitur teknis produk, bukan benefit nyata bagi audiens.",
        suggestion: "Gunakan formula 'sehingga Anda bisa...' atau 'membantu Anda...' untuk menjelaskan apa hasil akhir yang mereka nikmati nyata.",
        whyItMatters: 'Calon pembeli tidak membeli "fitur bor", mereka membeli "lubang di dinding". Gambarkan hasil akhir yang menyenangkan setelah memakai produk.',
        example: 'Ubah "Aplikasi kami memiliki memori 10GB" menjadi "Membantu Anda mengamankan seluruh file penting tanpa takut memori penuh!"'
      });
    } else if (descLength > 0) {
      items.push({
        id: "desc_benefit",
        category: "Body",
        title: "Orientasi Hasil / Manfaat (Feature vs Benefit)",
        isPassed: true,
        severity: "success",
        message: `Bagus! Terdapat penekanan hasil emosional dengan kata: "${foundBenefitWords[0]}".`,
        suggestion: "Sempurna. Pastikan relevansi benefit ini benar-benar menyelesaikan mimpi terindah pembeli.",
        whyItMatters: "Copywriting yang kuat selalu menjawab pertanyaan pembeli: 'Lalu apa untungnya buat saya?'",
        example: `Frasa penjelas "${foundBenefitWords[0]}" membantu mengubah kelebihan teknis menjadi emosi instan.`
      });
    }

    // Check 2.3: Trust & Credibility Markers (Social Proof)
    const trustKeywords = [
      "testimoni", "ulasan", "review", "%", "orang", "pelanggan", "trusted", "terbukti", 
      "bukti", "alumni", "klien", "ahli", "spesialis", "rekomendasi", "amanah", "garansi"
    ];
    const foundTrustWords = trustKeywords.filter(word => lowerDesc.includes(word));
    if (descLength > 0 && foundTrustWords.length === 0) {
      items.push({
        id: "desc_trust",
        category: "Body",
        title: "Validasi Sosial & Kredibilitas (Social Proof / Trust)",
        isPassed: false,
        severity: "warning",
        message: "Kurang mendayagunakan validasi sosial atau faktor pembukti keaslian produk.",
        suggestion: "Tambahkan rincian ulasan, jaminan testimoni, sebutkan jumlah pembeli terdahulu, atau sertakan jaminan garansi.",
        whyItMatters: "Penonton cenderung meniru keputusan mayoritas. Kurangnya bukti sosial memicu ketakutan akan penipuan online.",
        example: '"Telah dipercaya oleh lebih dari 5,200+ pelaku usaha di Indonesia dengan rating kepuasan 4.9/5!"'
      });
    } else if (descLength > 0) {
      items.push({
        id: "desc_trust",
        category: "Body",
        title: "Validasi Sosial & Kredibilitas (Social Proof / Trust)",
        isPassed: true,
        severity: "success",
        message: "Teks copywriting Anda berisi elemen pembangun reputasi dan kepercayaan.",
        suggestion: "Pastikan menaruh testimoni berwajah nyata atau foto kepuasan di bagian tengah halaman.",
        whyItMatters: "Faktor sosial/bukti mematikan kecurigaan rasional sehingga proses transaksi meluncur tanpa halangan.",
        example: `Sangat menarik meningkatkan trust lewat pilar keaslian ini.`
      });
    }

    // 3. OFFER, SCARCITY & CALL TO ACTION (CTA) CHECKS
    // Check 3.1: Scarcity & Urgency
    const scarcityKeywords = [
      "terbatas", "hanya hari ini", "promo", "diskon", "sisa", "secepatnya", "sebelum", 
      "berakhir", "habis", "kuota", "slot", "cepat", "khusus", "malam ini", "persediaan"
    ];
    const foundScarcityWords = scarcityKeywords.filter(word => lowerDesc.includes(word) || lowerHeadline.includes(word));
    if (descLength > 0 && foundScarcityWords.length === 0) {
      items.push({
        id: "offer_scarcity",
        category: "Offer",
        title: "Pemicu Urgensi & Kelangkaan (Scarcity / FOMO)",
        isPassed: false,
        severity: "warning",
        message: "Tidak ada pemicu kelangkaan atau pembatasan penawaran (Urgency/FOMO).",
        suggestion: "Beri pembatasan waktu atau stok gratis yang menstimulasi kesegeraan beli, seperti 'Harga naik besok' atau 'Kuota diskon sisa 7 slot saja'.",
        whyItMatters: "Tanpa urgensi, pengunjung akan menunda pembelian untuk 'nanti saja'—yang biasanya berujung lupa selamanya.",
        example: '"Promo diskon 60% khusus pendaftar hari ini sebelum kuota sisa 15 slot ditutup!"'
      });
    } else if (descLength > 0) {
      items.push({
        id: "offer_scarcity",
        category: "Offer",
        title: "Pemicu Urgensi & Kelangkaan (Scarcity / FOMO)",
        isPassed: true,
        severity: "success",
        message: "Keren! Menargetkan FOMO audiens melalui batasan penyerahan penawaran.",
        suggestion: "Gunakan timer penghitung mundur (countdown) visual untuk melipatgandakan efek urgensi ini.",
        whyItMatters: "Rasa cemas kehilangan kesempatan (Loss Aversion) adalah salah satu pengaruh psikologi jual-beli paling kuat di dunia.",
        example: `Kombinasi kata kelangkaan ini memicu tindakan transaksi kilat.`
      });
    }

    // Check 3.2: Call to Action (CTA) Clarity
    const ctaKeywords = [
      "beli", "klik", "daftar", "sekarang", "pesan", "ambil", "hubungi", "tombol", "whatsapp"
    ];
    const foundCtaWords = ctaKeywords.filter(word => lowerDesc.includes(word) || lowerHeadline.includes(word));
    if (descLength > 0 && foundCtaWords.length === 0) {
      items.push({
        id: "offer_cta",
        category: "Offer",
        title: "Kejelasan Instruksi Tindakan (CTA Clarity)",
        isPassed: false,
        severity: "warning",
        message: "Instruksi pembelian di paragraf deskripsi kurang lugas atau tidak mengarahkan tindakan selanjutnya.",
        suggestion: "Sebutkan perintah klik secara eksplisit, misalnya: 'Pencet tombol BELI SEKARANG di bawah ini untuk mengamankan diskon Anda!'",
        whyItMatters: "Banyak konversi hilang karena audiens kebingungan tentang apa yang harus mereka lakukan selanjutnya setelah selesai membaca.",
        example: '"Klik tombol merah di bawah untuk klaim garansi produk gratis Anda secepatnya!"'
      });
    } else if (descLength > 0) {
      items.push({
        id: "offer_cta",
        category: "Offer",
        title: "Kejelasan Instruksi Tindakan (CTA Clarity)",
        isPassed: true,
        severity: "success",
        message: "Copywriting merujuk instruksi pemesanan dengan tindakan yang tegas.",
        suggestion: "Pastikan teks tombol CTA di landing page serasi dengan alur instruksi ini.",
        whyItMatters: "Kejelasan alur perintah melipatgandakan peluang audiens merampungkan formulir pendaftaran.",
        example: `Alinea instruksi CTA Anda membantu navigasi berpikir audiens.`
      });
    }

    // 4. FRAMEWORK-SPECIFIC SYNTAX CHECKS
    if (descLength > 0) {
      const activeFw = framework.toUpperCase();
      if (activeFw === 'PAS') {
        // PAS: Problem, Agitation, Solution
        const problemWords = ["pusing", "rugi", "bingung", "sulit", "frustrasi", "lelah", "repot", "mahal", "gagal", "kendala", "stres", "masalah", "lelah", "kapok"];
        const foundProb = problemWords.filter(word => lowerDesc.includes(word));
        const solutionWords = ["solusi", "menghadirkan", "membantu", "memudahkan", "solusinya", "memperkenalkan", "jawaban", "menawarkan"];
        const foundSol = solutionWords.filter(word => lowerDesc.includes(word));

        if (foundProb.length === 0) {
          items.push({
            id: "fw_pas_problem",
            category: "Framework",
            title: "Formula PAS: Penjabaran Problem (Masalah Utama)",
            isPassed: false,
            severity: "error",
            message: "Tidak terdeteksi penekanan kuat pada Problem emosional audiens.",
            suggestion: "Untuk formula PAS, Anda wajib meluangkan paragraf khusus di awal untuk menyoroti kerugian, friksi, atau penderitaan utama audiens.",
            whyItMatters: "Framework PAS bertumpu pada empati atas rasa sakit. Tanpa masalah yang tajam, solusi Anda tidak akan dianggap bernilai penting.",
            example: '"Apakah Anda pusing omset jualan terus anjlok padahal sudah bayar iklan ratusan ribu rupiah?"'
          });
        }
        if (foundSol.length === 0) {
          items.push({
            id: "fw_pas_solution",
            category: "Framework",
            title: "Formula PAS: Penawaran Solution (Solusi Sukses)",
            isPassed: false,
            severity: "error",
            message: "Jembatan Solusi (S) menuju produk kurang ditonjolkan secara eksplisit.",
            suggestion: "Tegaskan bahwa produk Anda hadir sebagai jawaban pamungkas penyejuk segala penderitaan di atas.",
            whyItMatters: "Audiens yang sudah dibuat gelisah (Agitated) membutuhkan tombol penyelamat instan melalui pengenalan produk Anda.",
            example: '"Tenang, ini dia solusi praktis kami untuk melipatgandakan penjualan tanpa modal ribet!"'
          });
        }
        if (foundProb.length > 0 && foundSol.length > 0) {
          items.push({
            id: "fw_pas_complete",
            category: "Framework",
            title: "Formula PAS: Kerangka Problem-Agitate-Solution",
            isPassed: true,
            severity: "success",
            message: "Keren! Alur Problem-Agitation-Solution terjalin harmonis di deskripsi.",
            suggestion: "Pastikan bagian Agitation (pengadukan emosi masalah) diberi sentuhan data atau kalimat retoris maut.",
            whyItMatters: "PAS adalah framework dengan tingkat konversi tertinggi untuk produk direct response.",
            example: `Kerangka tulisan saat ini mantap menyasar pain-point.`
          });
        }
      } else if (activeFw === 'BAB') {
        // BAB: Before, After, Bridge
        const beforeWords = ["sebelumnya", "saat ini", "biasanya", "terjebak", "selama ini", "pusing", "rugi", "biasa"];
        const foundBefore = beforeWords.filter(word => lowerDesc.includes(word));
        const afterWords = ["akhirnya", "bayangkan", "bebas", "sukses", "mudah", "nyaman", "aman", "tenang", "nikmati"];
        const foundAfter = afterWords.filter(word => lowerDesc.includes(word));
        const bridgeWords = ["memperkenalkan", "ini dia", "caranya", "rahasia", "membantu", "solusi", "temukan", "mempersembahkan", "hadir"];
        const foundBridge = bridgeWords.filter(word => lowerDesc.includes(word));

        if (foundBefore.length === 0) {
          items.push({
            id: "fw_bab_before",
            category: "Framework",
            title: "Formula BAB: Kondisi Sebelum (Before)",
            isPassed: false,
            severity: "warning",
            message: "Gambaran kegelapan status quo atau kendala awal pembeli (Before) kurang hidup.",
            suggestion: "Sebutkan bagaimana situasi biasa yang tidak efisien yang saat ini masih dialami audiens sebelum ada produk.",
            whyItMatters: "Tanpa memahami titik awal 'sebelum', pembeli tidak akan menghargai indahnya perubahan yang tawarkan.",
            example: '"Selama ini kita sering terjebak menghabiskan waktu berjam-jam sekedar mengedit template manual..."'
          });
        }
        if (foundAfter.length === 0) {
          items.push({
            id: "fw_bab_after",
            category: "Framework",
            title: "Formula BAB: Masa Depan Impian (After)",
            isPassed: false,
            severity: "warning",
            message: "Bumbu imajinasi transformasi menyenangkan (After) belum dieksplorasi.",
            suggestion: "Gunakan kalimat bermakna 'Bayangkan jika...' guna memicu hormon dopamin audiens membayangkan kemudahan setelah menggunakan produk Anda.",
            whyItMatters: "Orang membeli status transformasi. Anda harus menjelaskan kontras tajam langit dan bumi masa depan dibanding masa lalu penat.",
            example: '"Bayangkan, kini Anda bisa meluncurkan halaman pemasaran profesional dalam 5 menit sambil minum kopi!"'
          });
        }
        if (foundBefore.length > 0 && foundAfter.length > 0 && foundBridge.length > 0) {
          items.push({
            id: "fw_bab_complete",
            category: "Framework",
            title: "Formula BAB: Keselarasan Sebelum-Sesudah-Jembatan",
            isPassed: true,
            severity: "success",
            message: "Komplit! Konflik Before, surga After, dan Bridge produk tergambar tuntas.",
            suggestion: "Pertahankan transisi sebelum-sesudah ini agar menciptakan dorongan rasional kuat bagi pembaca.",
            whyItMatters: "Formula Sebelum-Sesudah adalah pola klasifikasi paling intuitif yang digemari otak manusia.",
            example: `Pengemasan janji transformasi ini sangat estetik.`
          });
        }
      } else {
        // AIDA / AIDCA etc
        const attentionWords = ["attention", "perhatian", "stop", "sadar", "pernahkah", "waspada"];
        const desireWords = ["desire", "ingin", "menginginkan", "impian", "raih", "capai", "bonus", "keunggulan", "puncak"];
        const convictionWords = ["garansi", "testimoni", "ulasan", "review", "terbukti", "keaslian", "faq"];
        const actionWords = ["beli", "klik", "daftar", "sekarang", "pesan"];

        const foundDesire = desireWords.filter(word => lowerDesc.includes(word));
        const foundConv = convictionWords.filter(word => lowerDesc.includes(word));
        const foundAct = actionWords.filter(word => lowerDesc.includes(word));

        if (foundDesire.length === 0) {
          items.push({
            id: "fw_aida_desire",
            category: "Framework",
            title: `Formula ${activeFw}: Pembangunan Hasrat (Desire)`,
            isPassed: false,
            severity: "warning",
            message: "Minim pembakar hasrat kepemilikan (Desire) perihal mimpi/keuntungan terdalam.",
            suggestion: "Sejajarkan hasrat pembeli dengan melukis manfaat superior, bonus khusus, atau poin keunikan produk.",
            whyItMatters: "Ketertarikan logis (Interest) harus dinaikkan temperaturnya menjadi hasrat emosional (Desire) agar mereka rela mengeluarkan uang.",
            example: '"Dapatkan kebebasan finansial sejati dan luangkan waktu lebih bersama keluarga tercinta..."'
          });
        }
        if (foundAct.length === 0) {
          items.push({
            id: "fw_aida_action",
            category: "Framework",
            title: `Formula ${activeFw}: Desakan Bertindak (Action)`,
            isPassed: false,
            severity: "error",
            message: "Desakan bertindak atau ajakan memesan (Action) kurang eksplisit di akhir.",
            suggestion: "Tambahkan pemicu aksi yang jelas dan segera sebelum penawaran tertutup.",
            whyItMatters: "Penjualan sering gagal tepat di garis finish karena ketiadaan rujukan perintah bertindak yang persuasif.",
            example: '"Daftar sekarang sebelum harga berlipat ganda tengah malam nanti!"'
          });
        }
        if (foundDesire.length > 0 && foundAct.length > 0) {
          items.push({
            id: "fw_aida_complete",
            category: "Framework",
            title: `Formula ${activeFw}: Alur Struktur Atensi ke Aksi`,
            isPassed: true,
            severity: "success",
            message: `Sempurna! Elemen penarik emosi bertahap AIDA tersusun rapi di formulir.`,
            suggestion: "Evaluasi kesinambungan judul dan kelogisan diskon agar audiens melaju mulus.",
            whyItMatters: "AIDA merupakan standar emas marketing yang menjaga atensi audiens tidak bocor di tengah jalan.",
            example: `Penerapan formula ini mengamankan psikologi kenyamanan membeli.`
          });
        }
      }
    }

    // 5. COMPUTE OVERALL PERSUASION SCORE
    // Calculate based on items passed vs failed, with different weightings
    const totalItems = items.length;
    const passedItems = items.filter(item => item.isPassed).length;
    
    // Weighted scoring calculation
    let totalWeight = 0;
    let earnedWeight = 0;
    
    items.forEach(item => {
      let weight = 10; // default warning weight
      if (item.id === 'hl_length' || item.id === 'desc_length') {
        weight = 20; // Critical structural metrics
      } else if (item.severity === 'error') {
        weight = 15;
      }
      
      totalWeight += weight;
      if (item.isPassed) {
        earnedWeight += weight;
      }
    });

    const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
    
    let level: "Lemah" | "Sedang" | "Kuat" | "Sangat Kuat" = "Lemah";
    let levelColor = "text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40";
    if (score >= 82) {
      level = "Sangat Kuat";
      levelColor = "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40";
    } else if (score >= 65) {
      level = "Kuat";
      levelColor = "text-teal-500 bg-teal-50 dark:bg-teal-950/20 border-teal-200 dark:border-teal-900/40";
    } else if (score >= 45) {
      level = "Sedang";
      levelColor = "text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40";
    }

    return {
      score,
      items,
      level,
      levelColor
    };
  }, [headline, desc, framework]);

  // Handle active filter logic
  const filteredItems = useMemo(() => {
    if (filter === 'passed') return auditResult.items.filter(item => item.isPassed);
    if (filter === 'failed') return auditResult.items.filter(item => !item.isPassed);
    return auditResult.items;
  }, [auditResult.items, filter]);

  // Toggle expanding an audit detail
  const handleToggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 rounded-[20px] p-4.5 sm:p-5 mt-4 text-left shadow-sm">
      
      {/* Header and circular/bar score dial */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-4.5 mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs leading-none">
              <Zap size={14} className="inline mr-0.5" /> Auto Diagnostic
            </span>
            <h4 id="copywriting-audit-header" className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1 mr-1">
              🔎 Copywriting Audit & Persuasi
            </h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold leading-relaxed">
            Menganalisis Headline & Deskripsi berdasarkan framework penawaran teruji <span className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded text-[10px] font-black uppercase font-mono">{framework}</span>.
          </p>
        </div>

        {/* Score Card Panel */}
        <div className="flex items-center gap-3 shrink-0 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-2 py-1.5 rounded-xl shadow-sm">
          <div className="text-right">
            <div className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Persuasion Score</div>
            <div className="flex items-center gap-1.5 justify-end">
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${auditResult.levelColor}`}>
                {auditResult.level}
              </span>
            </div>
          </div>
          <div className="relative flex items-center justify-center font-mono font-black text-lg text-slate-900 dark:text-white w-12 h-12 rounded-full border-4 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
            {/* Simple circular background progress color indicator */}
            <div className={`absolute inset-0 rounded-full border-4 ${
              auditResult.score >= 82 ? 'border-emerald-500' :
              auditResult.score >= 65 ? 'border-teal-500' :
              auditResult.score >= 45 ? 'border-amber-500' : 'border-rose-500'
            }`} style={{ clipPath: `polygon(0 0, 100% 0, 100% ${auditResult.score}%, 0 ${auditResult.score}%)`, opacity: 0.15 }} />
            {auditResult.score}
          </div>
        </div>
      </div>

      {/* Progress slider bar showing visually */}
      <div className="mb-4">
        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              auditResult.score >= 82 ? 'bg-emerald-500' :
              auditResult.score >= 65 ? 'bg-teal-500' :
              auditResult.score >= 45 ? 'bg-amber-500' : 'bg-rose-500'
            }`} 
            style={{ width: `${auditResult.score}%` }} 
          />
        </div>
      </div>

      {/* AI PERSUASION HEADLINE SUGGESTIONS PANEL */}
      <div className="mb-5 bg-emerald-500/5 dark:bg-emerald-950/20 border-2 border-emerald-500/15 rounded-2xl p-4 space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-emerald-500 animate-pulse" />
            <div>
              <h5 className="text-[12.5px] sm:text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                💡 Rekomendasi 3 Variasi Headline Baru ({framework})
              </h5>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                Pilih atau bandingkan ide-judul penawaran maut menggunakan data form Anda.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isLoadingVariations}
            onClick={handleGenerateVariations}
            className="text-[10.5px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-xl text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer shadow-sm select-none"
          >
            {isLoadingVariations ? (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                Dianalisis...
              </span>
            ) : variations.length > 0 ? (
              "Regenerasi Variasi"
            ) : (
              "Hasilkan 3 Variasi"
            )}
          </button>
        </div>

        {variationsError && (
          <div className="p-3 bg-rose-500/5 dark:bg-rose-950/25 border border-rose-500/20 rounded-xl text-[10.5px] text-rose-600 dark:text-rose-450 font-bold flex items-start gap-2">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <p className="leading-snug">{variationsError}</p>
          </div>
        )}

        {/* Variations Grid */}
        {variations.length > 0 && showVariations && (
          <div className="pt-1.5 grid grid-cols-1 md:grid-cols-3 gap-3 animate-in fade-in duration-300">
            {variations.map((v, idx) => (
              <div 
                key={idx}
                className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 hover:border-emerald-500/40 hover:shadow-md transition-all flex flex-col justify-between space-y-2.5 relative group"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-850 dark:text-emerald-400 text-[9px] font-mono font-black tracking-widest uppercase px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-900/30">
                      VAR {idx + 1}
                    </span>
                    <span className="text-[9px] text-teal-600 dark:text-teal-400 font-black tracking-wide max-w-[120px] truncate" title={v.psychologicalTrigger}>
                      🎯 {v.psychologicalTrigger}
                    </span>
                  </div>
                  <h6 className="text-[11.5px] sm:text-xs font-extrabold text-slate-850 dark:text-white leading-relaxed tracking-tight select-all font-sans">
                    "{v.headlineText}"
                  </h6>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                    {v.explanation}
                  </p>
                </div>
                <div className="flex gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/50">
                  {onApplyFix && (
                    <button
                      type="button"
                      onClick={() => {
                        onApplyFix('headline', v.headlineText);
                      }}
                      className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[9.5px] uppercase font-black tracking-wider transition-all cursor-pointer text-center select-none"
                    >
                      📥 Terapkan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(v.headlineText);
                      alert("Teks headline berhasil disalin ke clipboard!");
                    }}
                    className="p-1.5 bg-slate-100 dark:bg-slate-900/60 hover:bg-slate-150 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
                    title="Salin Teks"
                  >
                    <Copy size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filter Options */}
      <div className="flex gap-2 mb-3.5 flex-wrap">
        <button 
          type="button"
          onClick={() => setFilter('all')}
          className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black uppercase transition-all duration-250 cursor-pointer ${filter === 'all' ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-950 shadow-sm' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          Semual Audit ({auditResult.items.length})
        </button>
        <button 
          type="button"
          onClick={() => setFilter('failed')}
          className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black uppercase transition-all duration-250 cursor-pointer flex items-center gap-1 ${filter === 'failed' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-300 dark:border-amber-900/40 shadow-sm' : 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100'}`}
        >
          Perbaikan ({auditResult.items.filter(i => !i.isPassed).length})
        </button>
        <button 
          type="button"
          onClick={() => setFilter('passed')}
          className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black uppercase transition-all duration-250 cursor-pointer flex items-center gap-1 ${filter === 'passed' ? 'bg-emerald-150 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-300/60 dark:border-emerald-900/40 shadow-sm' : 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100'}`}
        >
          Lolos ({auditResult.items.filter(i => i.isPassed).length})
        </button>
      </div>

      {/* Render Audit list items */}
      <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1.5 custom-scrollbar">
        {filteredItems.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-450 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/20 font-bold">
            Tidak ada kecocokan hasil pemindaian filter ini.
          </div>
        ) : (
          filteredItems.map(item => {
            const isExpanded = expandedId === item.id;
            return (
              <div 
                key={item.id} 
                className={`border rounded-xl transition-all duration-200 bg-white dark:bg-slate-950/30 ${
                  isExpanded ? 'border-slate-400 shadow-md ring-2 ring-slate-100 dark:ring-slate-800/40' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700/80'
                }`}
              >
                {/* Collapsible header */}
                <div 
                  onClick={() => handleToggleExpand(item.id)}
                  className="p-3 flex items-start justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      {item.isPassed ? (
                        <CheckCircle2 size={16} className="text-emerald-500" />
                      ) : item.severity === 'error' ? (
                        <AlertTriangle size={16} className="text-rose-500 animate-pulse" />
                      ) : (
                        <AlertTriangle size={16} className="text-amber-500" />
                      )}
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded mr-1.5 inline-block">
                        {item.category}
                      </span>
                      <h5 className="text-[11.5px] sm:text-xs font-extrabold text-slate-850 dark:text-slate-250 inline-block leading-tight">
                        {item.title}
                      </h5>
                      <p className={`text-[10.5px] mt-1 font-semibold ${item.isPassed ? 'text-slate-550 dark:text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {item.message}
                      </p>
                    </div>
                  </div>
                  <div className="text-slate-400 dark:text-slate-555 shrink-0 ml-1">
                    {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </div>
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="px-4 pb-4.5 pt-1.5 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/10 text-[11px] sm:text-xs leading-relaxed text-slate-650 dark:text-slate-350 space-y-3">
                    <div>
                      <h6 className="font-extrabold text-slate-950 dark:text-white flex items-center gap-1 mb-1 text-[10.5px] sm:text-xs">
                        <Award size={13} className="text-emerald-500" /> Kenapa Ini Penting?
                      </h6>
                      <p className="text-slate-500 dark:text-slate-400 pl-4 border-l border-emerald-500/30">
                        {item.whyItMatters}
                      </p>
                    </div>
                    <div className="bg-amber-500/5 dark:bg-amber-500/2 border border-amber-500/10 p-2.5 rounded-lg">
                      <h6 className="font-extrabold text-amber-800 dark:text-amber-400 flex items-center gap-1 mb-1 text-[10.5px] sm:text-xs">
                        <HelpCircle size={13} /> Cara Memperbaiki:
                      </h6>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.suggestion}
                      </p>
                    </div>
                    <div className="bg-emerald-500/5 dark:bg-emerald-500/2 border border-emerald-500/10 p-2.5 rounded-lg">
                      <h6 className="font-extrabold text-emerald-800 dark:text-emerald-400 flex items-center gap-1 mb-1 text-[10.5px] sm:text-xs">
                        <Sparkles size={13} /> 💡 Contoh Kalimat Alternatif:
                      </h6>
                      <p className="italic font-mono text-[10px] sm:text-[11px] text-slate-850 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-1.5 rounded mt-1 select-all">
                        {item.example}
                      </p>
                    </div>

                    {/* AI PERSUASION REPAIR ENGINE */}
                    {!item.isPassed && (
                      <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800/60 mt-3 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] font-black text-slate-400 dark:text-slate-550 uppercase tracking-widest flex items-center gap-1">
                            <Sparkles size={11} className="text-emerald-500 animate-pulse" /> AI Persuasion Repair Engine
                          </span>
                        </div>

                        {/* If not fixed and not fixing: show trigger button */}
                        {fixingId !== item.id && !fixResults[item.id] && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAiFix(item);
                            }}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                          >
                            <Sparkles size={14} />
                            Perbaiki Otomatis (Analisis Berbagai Framework AI)
                          </button>
                        )}

                        {/* Loading state */}
                        {fixingId === item.id && (
                          <div className="p-3.5 bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex items-center gap-3 animate-pulse">
                            <div className="w-4.5 h-4.5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin shrink-0" />
                            <div>
                              <p className="text-emerald-800 dark:text-emerald-400 font-extrabold text-[10.5px] uppercase tracking-wider">AI Copywriting sedang bekerja...</p>
                              <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold mt-0.5">Membandingkan framework AIDA, PAS, BAB & menetapkan opsi terbaik.</p>
                            </div>
                          </div>
                        )}

                        {/* Error state */}
                        {fixErrors[item.id] && (
                          <div className="p-3 bg-rose-500/5 dark:bg-rose-950/20 border border-rose-500/15 rounded-xl text-[10px] text-rose-600 dark:text-rose-400 font-black flex items-start gap-2">
                            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                            <div>
                              <p>{fixErrors[item.id]}</p>
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleAiFix(item); }}
                                className="mt-1.5 text-[9.5px] uppercase tracking-wider underline hover:text-rose-500 cursor-pointer font-extrabold"
                              >
                                Coba Lagi
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Result found state */}
                        {fixResults[item.id] && (
                          <div className="p-4 bg-slate-100 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                            {/* Header details with selected framework */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-800/80 pb-2">
                              <div className="flex items-center gap-1.5">
                                <span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-850 dark:text-emerald-450 text-[9.5px] font-black px-2 py-0.5 rounded uppercase font-mono border border-emerald-200 dark:border-emerald-900/40">
                                  Framework Terpilih: {fixResults[item.id].chosenFramework}
                                </span>
                              </div>
                              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold">100% Bebas Pasif</span>
                            </div>

                            {/* Chosen rationale */}
                            <div className="space-y-1">
                              <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Alasan Pemilihan Framework:</span>
                              <p className="text-[10.5px] text-slate-600 dark:text-slate-350 font-bold leading-relaxed bg-white dark:bg-[#0c0c12] p-2 rounded-lg border border-slate-150 dark:border-slate-800/80 shadow-inner">
                                {fixResults[item.id].frameworkExplanation}
                              </p>
                            </div>

                            {/* Improvement explanations */}
                            <div className="space-y-1">
                              <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Rincian Modifikasi & Persuasi:</span>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed pl-1.5 border-l border-slate-300 dark:border-slate-700">
                                {fixResults[item.id].improvementExplanation}
                              </p>
                            </div>

                            {/* Adjusted Text view box */}
                            <div className="space-y-1">
                              <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Teks Copywriting Hasil Optimasi:</span>
                              <div className="relative group">
                                <textarea
                                  readOnly
                                  value={fixResults[item.id].fixedText}
                                  className="w-full font-mono text-[10px] sm:text-[11px] bg-slate-900/40 dark:bg-[#07070a] text-slate-800 dark:text-emerald-400 p-3 rounded-xl border border-slate-200 dark:border-emerald-950 shadow-inner resize-none h-24 overflow-y-auto leading-relaxed outline-none font-semibold"
                                />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard.writeText(fixResults[item.id].fixedText);
                                    alert("Teks berhasil disalin ke clipboard!");
                                  }}
                                  className="absolute top-2 right-2 p-1.5 bg-slate-800/85 hover:bg-slate-700/90 text-white rounded-lg transition-all"
                                  title="Salin Teks"
                                >
                                  <Copy size={12} />
                                </button>
                              </div>
                            </div>

                            {/* Sub-actions block */}
                            <div className="flex gap-2.5 pt-1.5">
                              {onApplyFix && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const fieldToUpdate = item.category === "Headline" ? "headline" : "desc";
                                    onApplyFix(fieldToUpdate, fixResults[item.id].fixedText);
                                    // Remove result or show applied state
                                    setFixResults(prev => {
                                      const next = { ...prev };
                                      delete next[item.id];
                                      return next;
                                    });
                                  }}
                                  className="flex-1 py-2 px-3 rounded-xl text-[10.5px] font-black uppercase text-white bg-emerald-600 hover:bg-emerald-500 shadow-md transition-all cursor-pointer text-center"
                                >
                                  📥 Terapkan ke Form
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFixResults(prev => {
                                    const next = { ...prev };
                                    delete next[item.id];
                                    return next;
                                  });
                                }}
                                className="py-2 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-150 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 text-[10.5px] font-black uppercase transition-all cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Guidelines Footer */}
      <div className="mt-4 p-2.5 bg-white dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800/80 rounded-xl flex items-center gap-2.5 text-[10px] text-slate-500 dark:text-slate-450 font-bold justify-center">
        <Layers size={13} className="text-slate-400 shrink-0" />
        <span>Audit realtime diperbarui otomatis saat Anda mengedit Headline & Deskripsi bidang formulir utama.</span>
      </div>
    </div>
  );
};

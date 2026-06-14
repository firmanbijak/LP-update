
import React, { useState, useEffect, useCallback, useMemo, useRef, ChangeEvent, FormEvent } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { 
  FormData, ToastMessage, TrustScoreResult, 
  PricingCard, BenefitItem, TestimonialItem, FaqItem 
} from './types';
import { 
  FRAMEWORKS, CTA_MAPPING, BAD_WORDS, 
  TARGET_MARKETS, AWARENESS_LEVELS, PURPOSES, 
  PRODUCT_TYPES, PRODUCT_CATEGORIES, THEMES, DESIGN_STYLES 
} from './constants';
import Spinner from './components/Spinner';
import { 
  Search, Wand2, RefreshCw, X, Plus, AlertTriangle, 
  ChevronDown, CheckCircle2, History, Copy, Download, Save,
  Settings, Play, Palette, Zap, Shield, Image as ImageIcon,
  Check, Monitor, Smartphone, Lock, Sparkles, HelpCircle,
  Sun, Moon, FolderOpen, CheckSquare, FileText, Printer, Upload
} from 'lucide-react';
import GuideModal from './components/GuideModal';
import { PresetsModal } from './components/PresetsModal';
import { ImageSelectorModal } from './components/ImageSelectorModal';
import { CopywritingAudit } from './components/CopywritingAudit';

const APP_PASSWORD = "jikasharedanremixdosabesar";

const FORM_TABS = [
  { id: 'ai' as const, label: '🔮 AI Magic', shortLabel: '🔮 AI Magic', desc: 'Bahan Brief & Otomatisasi AI' },
  { id: 'strategy' as const, label: '🎯 Strategi', shortLabel: '🎯 Strategi', desc: 'Framework & Audit Psikologi' },
  { id: 'details' as const, label: '📝 Detail Produk', shortLabel: '📝 Detail', desc: 'Nama, Harga, WA & Gambar Utama' },
  { id: 'design' as const, label: '🎨 Tema & Tampilan', shortLabel: '🎨 Tampilan', desc: 'Palet Warna, Font & Gaya' },
  { id: 'modules' as const, label: '🧩 Modul Tambahan', shortLabel: '🧩 Modul', desc: 'Review Masalah, Testimoni, FAQ' },
  { id: 'integrations' as const, label: '⚙️ Teknis & HTML', shortLabel: '⚙️ Teknis', desc: 'Piksel Pelacakan & Ekspor' }
];

const initialFormData: FormData = {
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
  ctaUrlWhatsappNumber: "",
  ctaUrlWhatsappText: "",
  ctaBgColor: "#22c55e",
  ctaTextColor: "#ffffff",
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

  // Advanced Background System
  bgColorEnabled: false,
  bgPrimary: "#ffffff",
  bgSecondary: "#f8fafc",
  bgTertiary: "#f1f5f9",
  bgPrimaryRatio: 60,
  bgSecondaryRatio: 30,
  bgTertiaryRatio: 10,

  pricings: [{ id: Date.now().toString(), name: "Standard", originalPrice: "", finalPrice: "", features: [""], buttonText: "Beli Sekarang", buttonUrl: "" }],
  benefits: [{ id: Date.now().toString(), title: "", desc: "" }],
  testimonials: [{ id: Date.now().toString(), name: "", image: "", text: "" }],
  faqs: [{ id: Date.now().toString(), question: "", answer: "" }],
  problems: [{ id: Date.now().toString() + "-p", title: "Masalah Utama", desc: "Deskripsikan masalah yang dihadapi audiens..." }],
  bonuses: [{ id: Date.now().toString() + "-b", title: "Bonus Eksklusif", desc: "Berikan nilai tambah agar penawaran sulit ditolak..." }],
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
  testimonialImages: [],

  // Custom Lead Form System Default Values
  leadFormEnabled: false,
  leadFormTitle: "Formulir Pendaftaran & Pemesanan",
  leadFormSubtitle: "Silakan lengkapi formulir di bawah ini. Data Anda aman bersama kami.",
  leadFormButtonText: "KIRIM DATA SEKARANG",
  leadFormSuccessMessage: "Berhasil dikirim! Terima kasih telah mempercayai kami, tim CS akan segera menghubungi Anda.",
  leadFormSubmitAction: "success_message",
  leadFormWhatsappNumber: "6281234567890",
  leadFormWhatsappTextPrefix: "Halo Kak, saya ingin mendaftar/memesan produk ini dengan detail data sebagai berikut:",
  leadFormRedirectUrl: "https://",
  leadFormFields: [
    {
      id: "lf-1",
      label: "Nama Lengkap",
      placeholder: "Ketik nama lengkap Anda di sini...",
      fieldKey: "nama_lengkap",
      fieldType: "text",
      required: true,
      showIn: ["profil", "registrasi"]
    },
    {
      id: "lf-2",
      label: "Nomor WhatsApp",
      placeholder: "Contoh: 081234567890",
      fieldKey: "whatsapp",
      fieldType: "number",
      required: true,
      showIn: ["profil", "registrasi"]
    }
  ],
};

const TONE_OPTIONS = [
  { val: "Formal", detail: "Bahasa rapi, profesional. Cocok: corporate, B2B.", emoji: "👔" },
  { val: "Santai / Casual", detail: "Kayak ngobrol. Cocok: UMKM, personal brand.", emoji: "☕" },
  { val: "Edukatif", detail: "Ngajar + jelasin. Cocok: course, tools.", emoji: "🎓" },
  { val: "Persuasif", detail: "Fokus jualan. Cocok: sales page.", emoji: "📢" },
  { val: "Storytelling", detail: "Narasi / cerita. Cocok: brand, journey.", emoji: "📖" },
  { val: "Friendly", detail: "Ramah, ringan. Cocok: audience umum.", emoji: "🤝" },
  { val: "Gen Z / Kekinian", detail: "Gaul, santai banget. Cocok: target muda.", emoji: "✨" },
  { val: "Luxury / Premium", detail: "Elegan, eksklusif. Cocok: produk mahal.", emoji: "💎" },
  { val: "Motivational", detail: "Semangat, inspiratif. Cocok: coaching.", emoji: "🔥" },
  { val: "Auto", detail: "AI pilih terbaik.", emoji: "🪄", badge: "Recommended" },
];

const PERSONA_OPTIONS = [
  { val: "auto", label: "Auto (AI Choice)", desc: "AI otomatis memilih spesialis copywriter terbaik berdasarkan karakteristik produk.", emoji: "🪄" },
  { val: "direct_response", label: "Direct Response", desc: "Fokus closing cepat. Gaya tulisan tajam, to-the-point, menyodok pain point & mendesak aksi instan.", emoji: "🎯" },
  { val: "sales_psychology", label: "Sales Psychology", desc: "Fokus memengaruhi keputusan. Memicu bias kognitif, validasi sosial, kelangkaan, & timbal-balik.", emoji: "🧠" },
  { val: "network_marketing", label: "Network Marketing", desc: "Fokus rekrutmen/kemitraan. Menyorot kebebasan finansial, pasif income, & kesuksesan bersama.", emoji: "🤝" },
  { val: "health_marketing", label: "Health Specialist", desc: "Fokus manfaat kesehatan & edukasi medis ramah. Sampaikan kredibilitas ilmiah tanpa melanggar aturan.", emoji: "🏥" },
  { val: "storytelling", label: "Storytelling Expert", desc: "Fokus kisah & emosi. Merajut perjalanan jatuh-bangun tokoh utama hingga bertransformasi berkat produk.", emoji: "📖" },
  { val: "brand_strategist", label: "Brand Strategist", desc: "Membangun kepercayaan jangka panjang. Narasi elegan, berwibawa, & mengedepankan integritas mutlak.", emoji: "💎" },
  { val: "growth_hacker", label: "Growth Hacker", desc: "Fokus viralitas & akuisisi kilat. Eksploitasi rasa penasaran, tren modern, FOMO ekstrem & skalabilitas.", emoji: "🚀" },
  { val: "community_builder", label: "Community Builder", desc: "Fokus membangun rasa memiliki, keloyalan member, keakraban grup, & interaksi eksklusif.", emoji: "👥" },
  { val: "ux_writer", label: "UX Writer", desc: "Simpel, jernih & fungsional. Membimbing audiens dengan ketulusan hati, empati, tanpa bumbu pemasaran berlebih.", emoji: "💡" }
];

export const getContrastColor = (hexColor: string): string => {
  const hex = (hexColor || "#22c55e").replace("#", "");
  if (hex.length < 6) return "#ffffff";
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return (yiq >= 128) ? "#000000" : "#ffffff";
};

const calculateTrustScore = (text: string): TrustScoreResult => {
  if (!text || !text.trim()) {
    return { status: "neutral", message: "Menunggu input...", detail: "", isSafe: false };
  }
  const lowerText = text.toLowerCase();
  const found = BAD_WORDS.filter(word => lowerText.includes(word));
  const score = Math.max(0, 100 - (found.length * 20));
  if (score >= 80) return { status: "success", message: `Aman (${score}/100)`, detail: "Deskripsi terlihat relatif aman.", isSafe: true };
  if (score >= 50) return { status: "warning", message: `Waspada (${score}/100)`, detail: `Ada kata sensitif: "${found.slice(0, 3).join(", ")}".`, isSafe: true };
  return { status: "danger", message: `Berisiko (${score}/100)`, detail: `Kata sensitif terdeteksi: "${found.slice(0, 5).join(", ")}".`, isSafe: false };
};

const extractTextFromPdfBuffer = (buffer: ArrayBuffer): string => {
  try {
    const arr = new Uint8Array(buffer);
    let binaryStr = "";
    const chunkSize = 8192;
    for (let i = 0; i < arr.length; i += chunkSize) {
      const subarr = arr.subarray(i, i + chunkSize);
      binaryStr += String.fromCharCode.apply(null, Array.from(subarr));
    }
    
    // Attempt standard PDF text parsing by matching (text strings)
    const matches = binaryStr.match(/\(([^)]+)\)/g);
    if (matches && matches.length > 0) {
      const readableLines = matches
        .map(m => m.slice(1, -1))
        .map(str => str.replace(/\\([()])/g, '$1').replace(/\\r/g, '\n').replace(/\\n/g, '\n'))
        .filter(str => {
          const clean = str.replace(/[^a-zA-Z0-9\s]/g, '');
          return clean.length > 3 && /[a-zA-Z]/.test(clean);
        });
        
      if (readableLines.length > 5) {
        return Array.from(new Set(readableLines)).slice(0, 300).join(' ');
      }
    }
    
    // Printable characters fallback
    const words = binaryStr.match(/[a-zA-Z0-9\s\.\,\-\_]{5,100}/g);
    if (words && words.length > 10) {
      return Array.from(new Set(words)).slice(0, 300).join(' ');
    }
  } catch (e) {
    console.warn("Failed extracting plain text from PDF:", e);
  }
  return "";
};

const parseHtmlToFormData = (html: string): { data: Partial<FormData>; isMetadata: boolean; detailMessage: string } => {
  const data: Partial<FormData> = {};

  // 1. Try JSON metadata block first (extremely robust pattern-matching matching single/double quotes, alternate attribute ordering, and spacing)
  let jsonStringMatch = "";

  // Regex A: Matches tags with any property ordering as long as id is "saiba-builder-metadata"
  const robustScriptRegex = /<script\s+[^>]*id=["']saiba-builder-metadata["'][^>]*>([\s\S]*?)<\/script>/i;
  const scriptMatch = html.match(robustScriptRegex);
  if (scriptMatch) {
    jsonStringMatch = scriptMatch[1].trim();
  }

  // Regex B: Fallback comment tracker
  if (!jsonStringMatch) {
    const commentRegex = /<!--\s*SAIBA_BUILDER_METADATA_START\s*-->([\s\S]*?)<!--\s*SAIBA_BUILDER_METADATA_END\s*-->/i;
    const commentMatch = html.match(commentRegex);
    if (commentMatch) {
      let content = commentMatch[1].trim();
      const innerScript = content.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
      if (innerScript) {
        jsonStringMatch = innerScript[1].trim();
      } else {
        jsonStringMatch = content;
      }
    }
  }

  if (jsonStringMatch) {
    try {
      // Decode HTML entities (e.g. &quot;, &amp;) that might have been processed by browser/minifiers
      let decodedJson = jsonStringMatch
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&#39;/g, "'")
        .replace(/&apos;/g, "'");

      const parsed = JSON.parse(decodedJson);
      if (parsed && typeof parsed === 'object') {
        if (parsed.productName !== undefined) {
          // Verify repeating blocks have valid arrays
          const safeParsed: Partial<FormData> = { ...parsed };
          if (!Array.isArray(safeParsed.pricings)) delete safeParsed.pricings;
          if (!Array.isArray(safeParsed.problems)) delete safeParsed.problems;
          if (!Array.isArray(safeParsed.benefits)) delete safeParsed.benefits;
          if (!Array.isArray(safeParsed.bonuses)) delete safeParsed.bonuses;
          if (!Array.isArray(safeParsed.testimonials)) delete safeParsed.testimonials;
          if (!Array.isArray(safeParsed.faqs)) delete safeParsed.faqs;
          if (!Array.isArray(safeParsed.leadFormFields)) delete safeParsed.leadFormFields;

          return {
            data: safeParsed,
            isMetadata: true,
            detailMessage: `Berhasil memulihkan formulir lengkap dari metadata template (${parsed.productName || 'Tanpa Nama'}). Semua data, modul harga, FAQ, dan setingan pixels terisi presisi!`
          };
        }
      }
    } catch (e) {
      console.warn("Failed parsing JSON metadata block:", e);
    }
  }

  // 2. Heuristic fallback parsers for normal HTML files (even legacy or external output)
  let fieldsFound: string[] = [];
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // title -> productName
    const title = doc.querySelector('title');
    if (title && title.textContent) {
      data.productName = title.textContent.trim();
      fieldsFound.push("Nama Produk");
    }

    // first h1 -> headline
    const h1 = doc.querySelector('h1');
    if (h1 && h1.textContent) {
      data.headline = h1.textContent.trim();
      fieldsFound.push("Headline Utama");
    }

    // first h2 -> subheadline
    const h2 = doc.querySelector('h2');
    if (h2 && h2.textContent) {
      data.subheadline = h2.textContent.trim();
      fieldsFound.push("Subheadline");
    }

    // select paragraphs for desc
    const paras = Array.from(doc.querySelectorAll('p'));
    const longParas = paras.filter(p => (p.textContent || '').trim().length > 40);
    if (longParas.length > 0) {
      data.desc = longParas.map(p => p.textContent?.trim()).slice(0, 3).join('\n\n');
      fieldsFound.push("Deskripsi Produk");
    }

    // select image elements
    const imgs = Array.from(doc.querySelectorAll('img'));
    
    // find logo
    const logoImg = imgs.find(img => {
      const src = img.src || '';
      const cls = img.className || '';
      const id = img.id || '';
      return src.toLowerCase().includes('logo') || cls.toLowerCase().includes('logo') || id.toLowerCase().includes('logo');
    });
    if (logoImg) {
      data.logoUrl = logoImg.src;
      fieldsFound.push("Logo");
    }

    // non logo images
    const displayImgs = imgs.filter(img => img !== logoImg && img.src && !img.src.includes('data:image'));
    if (displayImgs.length > 0) {
      data.productImageUrl = displayImgs[0].src;
      fieldsFound.push("Gambar Utama");
    }
    if (displayImgs.length > 1) {
      data.posterImageUrl = displayImgs[1].src;
      fieldsFound.push("Gambar Poster");
    }
    if (displayImgs.length > 2) {
      data.testimonialImageUrl = displayImgs[2].src;
      fieldsFound.push("Gambar Testimoni");
    }

    // find anchors (CTA links)
    const anchors = Array.from(doc.querySelectorAll('a'));
    
    // search for buttons/links that look like checkout buttons
    const ctaKeywords = ['beli', 'order', 'checkout', 'sekarang', 'whatsapp', 'pesan', 'ambil', 'dapatkan', 'wa.me', 'hubungi'];
    const ctaAnchors = anchors.filter(a => {
      const text = (a.textContent || '').toLowerCase();
      const href = (a.getAttribute('href') || '').toLowerCase();
      return ctaKeywords.some(kw => text.includes(kw) || href.includes(kw));
    });

    if (ctaAnchors.length > 0) {
      data.ctaUrl = ctaAnchors[0].getAttribute('href') || '';
      data.ctaText = ctaAnchors[0].textContent?.trim() || '';
      fieldsFound.push("Tautan / Link CTA");
    } else if (anchors.length > 0) {
      // fallback to first non-empty link
      const firstRealLink = anchors.find(a => {
        const h = a.getAttribute('href');
        return h && !h.startsWith('#') && h !== '/' && h !== '';
      });
      if (firstRealLink) {
        data.ctaUrl = firstRealLink.getAttribute('href') || '';
        data.ctaText = firstRealLink.textContent?.trim() || '';
        fieldsFound.push("Tautan / Link Utama");
      }
    }

    const sections = Array.from(doc.querySelectorAll('section, div[class*="py-"], div[class*="my-"]'));

    // Problems (often in red warning blocks, or containing keywords like "frustasi", "sulit", "rugi")
    const wordsForProblems = ['masalah', 'sulit', 'rugi', 'pusing', 'capek', 'lelah', 'stres', 'bingung', 'kendala', 'hambatan', 'mengapa'];
    const detectedProblems: any[] = [];
    sections.forEach(sec => {
      const text = (sec.textContent || '').toLowerCase();
      if (wordsForProblems.some(w => text.includes(w)) && text.length < 1200) {
        const listItems = Array.from(sec.querySelectorAll('li, p, h3, h4'));
        listItems.forEach(item => {
          const itemText = (item.textContent || '').trim();
          if (itemText.length > 20 && itemText.length < 200 && detectedProblems.length < 4) {
            detectedProblems.push({
              id: Date.now().toString() + '-prob-' + Math.random().toString(36).substring(2, 6),
              title: itemText.split(':')[0] || "Problem",
              desc: itemText.split(':')[1]?.trim() || itemText
            });
          }
        });
      }
    });
    if (detectedProblems.length > 0) {
      data.problems = detectedProblems;
      data.problemsEnabled = true;
      fieldsFound.push(`Review Masalah (${detectedProblems.length} poin)`);
    }

    // Benefits (Kelebihan, Manfaat, Benefit, Solusi)
    const wordsForBenefits = ['benefit', 'manfaat', 'kelebihan', 'fitur', 'solusi', 'fitur unggulan', 'kenapa kita', 'mengapa memilih'];
    const detectedBenefits: any[] = [];
    sections.forEach(sec => {
      const text = (sec.textContent || '').toLowerCase();
      if (wordsForBenefits.some(w => text.includes(w)) && text.length < 1500) {
        const listItems = Array.from(sec.querySelectorAll('li, div[class*="p-"], h4'));
        listItems.forEach(item => {
          const itemText = (item.textContent || '').trim();
          if (itemText.length > 15 && itemText.length < 250 && detectedBenefits.length < 4) {
            const titlePart = itemText.split(':')[0] || "Benefit";
            const descPart = itemText.split(':')[1]?.trim() || itemText;
            detectedBenefits.push({
              id: Date.now().toString() + '-ben-' + Math.random().toString(36).substring(2, 6),
              title: titlePart.slice(0, 40),
              desc: descPart
            });
          }
        });
      }
    });
    if (detectedBenefits.length > 0) {
      data.benefits = detectedBenefits;
      data.benefitsEnabled = true;
      fieldsFound.push(`Review Manfaat (${detectedBenefits.length} poin)`);
    }

    // Pricings (Pricing packages, look for Rp / finalPrice structure)
    const detectedPricings: any[] = [];
    const pricingCards = Array.from(doc.querySelectorAll('[class*="pricing"], [class*="price"], [class*="paket"], [id*="pricing"], [id*="price"]'));
    pricingCards.forEach(card => {
      const cardText = card.textContent || '';
      const rpMatch = cardText.match(/Rp\s*?(\d[\d\.,]*)/i);
      if (rpMatch && detectedPricings.length < 3) {
        const priceVal = rpMatch[0].trim();
        const titleEl = card.querySelector('h3, h4, [class*="title"]') || card.querySelector('h2');
        const title = titleEl ? titleEl.textContent?.trim() : "Paket Pilihan";
        const features: string[] = [];
        card.querySelectorAll('li').forEach(li => {
          if (li.textContent) features.push(li.textContent.trim());
        });
        detectedPricings.push({
          id: Date.now().toString() + '-prc-' + Math.random().toString(36).substring(2, 6),
          name: title || "Paket",
          originalPrice: priceVal,
          finalPrice: priceVal,
          features: features.length > 0 ? features : ["Fitur Utama & Akses Penuh"],
          buttonText: "Beli Sekarang",
          buttonUrl: data.ctaUrl || ""
        });
      }
    });
    if (detectedPricings.length > 0) {
      data.pricings = detectedPricings;
      data.pricingsEnabled = true;
      fieldsFound.push(`Review Paket Harga (${detectedPricings.length} paket)`);
    }

    // Testimonials
    const detectedTestimonials: any[] = [];
    const testiElements = Array.from(doc.querySelectorAll('[class*="testimonial"], [class*="testi"], [id*="testimonial"], blockquote'));
    testiElements.forEach(item => {
      const text = (item.textContent || '').trim();
      if (text.length > 25 && text.length < 400 && detectedTestimonials.length < 3) {
        const nameEl = item.querySelector('strong, h4, span[class*="name"]') || item;
        const name = (nameEl.textContent || 'Pelanggan').trim();
        detectedTestimonials.push({
          id: Date.now().toString() + '-testi-' + Math.random().toString(36).substring(2, 6),
          name: name.slice(0, 40) !== text.slice(0, 40) ? name.slice(0, 30) : "Pelanggan Setia",
          image: "",
          text: text.replace(name, '').trim() || text
        });
      }
    });
    if (detectedTestimonials.length > 0) {
      data.testimonials = detectedTestimonials;
      data.testimonialsEnabled = true;
      fieldsFound.push(`Review Testimoni (${detectedTestimonials.length} ulasan)`);
    }

    // Bonuses
    const detectedBonuses: any[] = [];
    const bonusElements = Array.from(doc.querySelectorAll('[class*="bonus"], [id*="bonus"]'));
    bonusElements.forEach(item => {
      const text = (item.textContent || '').trim();
      if (text.length > 25 && text.length < 400 && detectedBonuses.length < 3) {
        const titleEl = item.querySelector('h3, h4, h5, [class*="title"]') || item;
        const title = (titleEl.textContent || 'Bonus Spesial').trim();
        detectedBonuses.push({
          id: Date.now().toString() + '-bonus-' + Math.random().toString(36).substring(2, 6),
          title: title.slice(0, 40) !== text.slice(0, 40) ? title.slice(0, 50) : "Bonus Eksklusif Tambahan",
          desc: text.replace(title, '').trim() || text
        });
      }
    });
    if (detectedBonuses.length > 0) {
      data.bonuses = detectedBonuses;
      data.bonusesEnabled = true;
      fieldsFound.push(`Review Bonus (${detectedBonuses.length} bonus)`);
    }

    // FAQs (accordions/details)
    const faqLists: any[] = [];
    const faqElements = Array.from(doc.querySelectorAll('details, [class*="faq"], [id*="faq"]'));
    faqElements.forEach(el => {
      if (el.tagName === 'DETAILS') {
        const summary = el.querySelector('summary');
        const content = el.textContent?.replace(summary?.textContent || '', '') || '';
        if (summary && summary.textContent && faqLists.length < 5) {
          faqLists.push({
            id: Date.now().toString() + '-faq-' + Math.random().toString(36).substring(2, 6),
            question: summary.textContent.trim(),
            answer: content.trim()
          });
        }
      }
    });
    if (faqLists.length > 0) {
      data.faqs = faqLists;
      data.faqsEnabled = true;
      fieldsFound.push(`FAQ (${faqLists.length} poin)`);
    }

  } catch (err) {
    console.warn("Error running heuristic fallback extraction on imported HTML:", err);
  }

  const detailLabel = fieldsFound.length > 0 
    ? `Ditemukan: ${fieldsFound.join(', ')}.` 
    : 'Tidak dapat menemukan data spesifik dengan penafsiran otomatis.';

  return {
    data,
    isMetadata: false,
    detailMessage: `Berhasil memetakan kode HTML! Menggunakan kecocokan otomatis (heuristics). ${detailLabel}`
  };
};

const PreviewIframe = React.memo(({ srcDoc }: { srcDoc: string }) => {
  return (
    <iframe 
      srcDoc={srcDoc} 
      title="Generated Preview" 
      className="w-full h-full border-none" 
    />
  );
});
PreviewIframe.displayName = 'PreviewIframe';

const App: React.FC = () => {
  const [formData, setFormData] = useState<FormData>(() => {
    const saved = localStorage.getItem("saibaBuilderData") || localStorage.getItem("imersBuilderData");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...initialFormData, ...parsed };
        }
      } catch (e) {
        console.error("Gagal membaca saved formData:", e);
      }
    }
    return initialFormData;
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem("saiba_theme");
    return savedTheme === "dark" || (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("saiba_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("saiba_theme", "light");
    }
  }, [isDarkMode]);

  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isLoading, setIsLoading] = useState(false);
  const [isAutoTagging, setIsAutoTagging] = useState(false);
  const [isGeneratingPalette, setIsGeneratingPalette] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isApplyingEdit, setIsApplyingEdit] = useState(false);
  const [marketSearch, setMarketSearch] = useState('');
  const [isMarketOpen, setIsMarketOpen] = useState(false);
  const [isPurposeOpen, setIsPurposeOpen] = useState(false);
  const [aiPromptInput, setAiPromptInput] = useState('');
  const [aiBriefImage, setAiBriefImage] = useState<{ mimeType: string; data: string; preview: string } | null>(null);
  const [aiBriefPdf, setAiBriefPdf] = useState<{ name: string; size: string; textContent: string } | null>(null);
  
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {}
  });

  const triggerConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };
  
  // Instant Data Multi-sources (URLs and extra images)
  const [instantUrls, setInstantUrls] = useState<{ id: string; url: string; type: 'website' | 'medsos' | 'other'; title: string; content?: string; isScraping?: boolean }[]>([]);
  const [extraBriefImages, setExtraBriefImages] = useState<{ id: string; name: string; mimeType: string; data: string; preview: string }[]>([]);
  const [importHtmlInput, setImportHtmlInput] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileText, setUploadedFileText] = useState('');
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    const auth = localStorage.getItem("saiba_authenticated") || localStorage.getItem("imers_authenticated");
    return auth === "true";
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const [activeFormTab, setActiveFormTab] = useState<'ai' | 'strategy' | 'details' | 'design' | 'modules' | 'integrations'>('ai');
  const [isCopywritingConfigOpen, setIsCopywritingConfigOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [disableLiveEditInDownload, setDisableLiveEditInDownload] = useState(false);
  const [isLiveEditing, setIsLiveEditing] = useState(false);

  const [htmlOutput, setHtmlOutput] = useState<string>(() => {
    return localStorage.getItem("saibaBuilderHtml") || "";
  });
  const [iframeSrcDoc, setIframeSrcDoc] = useState<string>(() => {
    return localStorage.getItem("saibaBuilderHtml") || "";
  });
  const [draftTimestamp, setDraftTimestamp] = useState('');

  // Image Selector States
  const [imageSelectorOpen, setImageSelectorOpen] = useState(false);
  const [imageSelectorTarget, setImageSelectorTarget] = useState<{
    type: 'logoUrl' | 'productImageUrl' | 'posterImageUrl' | 'testimonialImageUrl' | 'productImages' | 'testimonialImages';
    index?: number;
  } | null>(null);
  const [imageSelectorTitle, setImageSelectorTitle] = useState('Pilih Gambar');
  const [imageSelectorQuery, setImageSelectorQuery] = useState('');

  const openImagePicker = (
    type: 'logoUrl' | 'productImageUrl' | 'posterImageUrl' | 'testimonialImageUrl' | 'productImages' | 'testimonialImages',
    title: string,
    index?: number,
    optQuery?: string
  ) => {
    setImageSelectorTarget({ type, index });
    setImageSelectorTitle(title);
    setImageSelectorQuery(optQuery || formData.productName || '');
    setImageSelectorOpen(true);
  };

  const handleImageSelect = (url: string) => {
    if (!imageSelectorTarget) return;
    const { type, index } = imageSelectorTarget;

    if (type === 'productImages' && typeof index === 'number') {
      setFormData(prev => {
        const updated = [...prev.productImages];
        if (updated[index]) {
          updated[index] = { ...updated[index], sourceLink: url };
        }
        return { ...prev, productImages: updated };
      });
    } else if (type === 'testimonialImages' && typeof index === 'number') {
      setFormData(prev => {
        const updated = [...prev.testimonialImages];
        if (updated[index]) {
          updated[index] = { ...updated[index], sourceLink: url };
        }
        return { ...prev, testimonialImages: updated };
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [type as any]: url
      }));
    }
    showToast("Gambar berhasil ditautkan!", "success");
  };

  const updateMasterHtml = (html: string, isFromIframe = false) => {
    setHtmlOutput(html);
    if (!isFromIframe) {
      setIframeSrcDoc(html);
    }
  };

  // Local helper states for Instant Data Sources (URLs)
  const [newUrlInput, setNewUrlInput] = useState('');
  const [newUrlType, setNewUrlType] = useState<'website' | 'medsos' | 'other'>('website');
  const [newUrlDesc, setNewUrlDesc] = useState('');
  const [newUrlManualContent, setNewUrlManualContent] = useState('');
  const [isUrlPanelOpen, setIsUrlPanelOpen] = useState(false);
  const [activeEditingUrlId, setActiveEditingUrlId] = useState<string | null>(null);

  const addInstantUrl = () => {
    if (!newUrlInput.trim()) {
      showToast("Harap masukkan link URL terlebih dahulu!", "warning");
      return;
    }
    
    if (!newUrlInput.startsWith('http://') && !newUrlInput.startsWith('https://')) {
      showToast("Format URL tidak valid. Harap gunakan http:// atau https://", "warning");
      return;
    }

    const newId = Math.random().toString(36).substring(2, 9);
    const newSource = {
      id: newId,
      url: newUrlInput.trim(),
      type: newUrlType,
      title: newUrlDesc.trim() || new URL(newUrlInput.trim()).hostname || "Link Referensi",
      content: newUrlManualContent.trim()
    };

    setInstantUrls(prev => [...prev, newSource]);
    showToast("Sumber URL referensi berhasil ditambahkan!", "success");
    
    // Reset inputs
    setNewUrlInput('');
    setNewUrlDesc('');
    setNewUrlManualContent('');
    setIsUrlPanelOpen(false);
  };

  const removeInstantUrl = (id: string) => {
    setInstantUrls(prev => prev.filter(item => item.id !== id));
    showToast("Sumber URL berhasil dihapus.", "info");
  };

  const triggerScrapeUrl = async (id: string, url: string) => {
    setInstantUrls(prev => prev.map(item => item.id === id ? { ...item, isScraping: true } : item));
    showToast("Mulai melakukan scraping/ekstraksi teks halaman...", "info");
    
    try {
      const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
      if (!response.ok) throw new Error("Gagal mengunduh halaman dari proxy");
      
      const data = await response.json();
      const html = data.contents;
      
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      doc.querySelectorAll('script, style, svg, iframe, nav, footer, header, noscript').forEach(el => el.remove());
      
      const title = doc.querySelector('title')?.textContent?.trim() || doc.querySelector('h1')?.textContent?.trim() || '';
      const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
      
      const bodyText = doc.body?.innerText || doc.body?.textContent || "";
      const cleanText = bodyText
        .replace(/\s+/g, ' ')
        .substring(0, 3500)
        .trim();
         
      setInstantUrls(prev => prev.map(item => {
        if (item.id === id) {
          return {
            ...item,
            title: title || item.title || new URL(url).hostname,
            content: (desc ? `Deskripsi Site: ${desc}\n\n` : '') + cleanText,
            isScraping: false
          };
        }
        return item;
      }));
      
      showToast("✓ Sukses melakukan ekstraksi konten web otomatis!", "success");
    } catch (err) {
      console.error("Scraping error:", err);
      setInstantUrls(prev => prev.map(item => item.id === id ? { ...item, isScraping: false } : item));
      showToast("Auto-scrape terhambat CORS. Harap tempel caption/teks manual.", "warning");
    }
  };

  const handleAddExtraBriefImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    Array.from(files).forEach((file: any) => {
      if (!file.type.startsWith('image/')) {
        showToast(`Format file "${file.name}" tidak didukung.`, "error");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast(`File "${file.name}" terlalu besar (Maks 5MB).`, "warning");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const resultStr = event.target?.result as string;
        const base64Data = resultStr.split(',')[1];
        setExtraBriefImages(prev => [
          ...prev, 
          {
            id: Math.random().toString(36).substring(2, 9),
            name: file.name,
            mimeType: file.type,
            data: base64Data,
            preview: resultStr
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
    showToast("Gambar referensi ditambahkan!", "success");
  };

  const handleSaveDraft = () => {
    try {
      const draftData = {
        formData,
        htmlOutput,
        aiPromptInput,
        aiBriefPdf,
        instantUrls,
        extraBriefImages,
        timestamp: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
      };
      localStorage.setItem('saiba_manual_draft', JSON.stringify(draftData));
      setDraftTimestamp(draftData.timestamp);
      showToast("Draft berhasil disimpan secara aman!", "success");
    } catch (e) {
      console.error(e);
      showToast("Gagal menyimpan draft secara lokal.", "error");
    }
  };

  const handleLoadDraft = () => {
    try {
      const manualDraft = localStorage.getItem('saiba_manual_draft');
      const autoDraft = localStorage.getItem('saiba_autosave_draft');
      const draftStr = manualDraft || autoDraft;
      if (!draftStr) {
        showToast("Tidak ditemukan data draft sebelumnya.", "warning");
        return;
      }
      const draft = JSON.parse(draftStr);
      if (draft.formData) {
        setFormData(draft.formData);
      }
      if (draft.htmlOutput !== undefined) {
        updateMasterHtml(draft.htmlOutput);
      }
      if (draft.aiPromptInput !== undefined) {
        setAiPromptInput(draft.aiPromptInput);
      }
      if (draft.aiBriefPdf !== undefined) {
        setAiBriefPdf(draft.aiBriefPdf);
      }
      if (draft.instantUrls !== undefined) {
        setInstantUrls(draft.instantUrls);
      }
      if (draft.extraBriefImages !== undefined) {
        setExtraBriefImages(draft.extraBriefImages);
      }
      showToast("Draft berhasil dimuat sepenuhnya!", "success");
    } catch (e) {
      console.error(e);
      showToast("Gagal memuat draft.", "error");
    }
  };

  // Check for saved draft on mount
  useEffect(() => {
    const manualDraft = localStorage.getItem('saiba_manual_draft');
    const autoDraft = localStorage.getItem('saiba_autosave_draft');
    if (manualDraft) {
      try {
        const parsed = JSON.parse(manualDraft);
        if (parsed.timestamp) setDraftTimestamp(parsed.timestamp);
        if (parsed.instantUrls) setInstantUrls(parsed.instantUrls);
        if (parsed.extraBriefImages) setExtraBriefImages(parsed.extraBriefImages);
      } catch (e) {}
    } else if (autoDraft) {
      try {
        const parsed = JSON.parse(autoDraft);
        if (parsed.timestamp) setDraftTimestamp(parsed.timestamp + " (Autosave)");
        if (parsed.instantUrls) setInstantUrls(parsed.instantUrls);
        if (parsed.extraBriefImages) setExtraBriefImages(parsed.extraBriefImages);
      } catch (e) {}
    }
  }, []);

  // Soft auto-save draft every 15 seconds if changes occurred
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.productName || formData.headline || htmlOutput) {
        try {
          const draftData = {
            formData,
            htmlOutput,
            aiPromptInput,
            aiBriefPdf,
            instantUrls,
            extraBriefImages,
            timestamp: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
          };
          localStorage.setItem('saiba_autosave_draft', JSON.stringify(draftData));
        } catch (e) {
          console.warn("Autosave draft failed", e);
        }
      }
    }, 15000);
    return () => clearTimeout(timer);
  }, [formData, htmlOutput, aiPromptInput, aiBriefPdf, instantUrls, extraBriefImages]);

  // State and structures for the Copywriting Checklist and URL Trackers
  const lastFormUrlsRef = useRef({
    ctaUrl: "",
    logoUrl: "",
    productImageUrl: "",
    posterImageUrl: "",
    testimonialImageUrl: "",
    heroMediaUrl: "",
    pricings: [] as { id: string; url: string }[]
  });
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const frameworkChecklists: Record<string, string[]> = {
    'PAS': [
      "Mengidentifikasi minimal 2 penderitaan pelanggan secara spesifik (Problem).",
      "Mengagitasi rasa nyeri tersebut dengan menggambarkan skenario terpahit jika tak ditolong (Agitate).",
      "Memosisikan produk/landing page Anda sebagai satu-satunya penawar rasa sakit tersebut (Solve).",
      "Memastikan transisi antara agitasi masalah ke solusi terasa logis dan instan."
    ],
    'AIDA': [
      "Headline utama langsung mengunci klik dan perhatian dalam 3 detik pertama (Attention).",
      "Mengutarakan fakta menarik atau statistik mengejutkan untuk menjaga ketertarikan (Interest).",
      "Menciptakan hasrat beli menggebu lewat ilustrasi kenikmatan hidup pasca-beli (Desire).",
      "Tombol penawaran penutup diletakkan secara strategis dengan ajakan bertindak yang kuat (Action)."
    ],
    'AIDCA': [
      "Headline mencuri perhatian dalam seketika dengan hook yang memikat (Attention).",
      "Menyajikan manfaat konkret, bukan sekadar list fitur rumit (Interest).",
      "Gambaran visual transformasi hidup sebelum vs sesudah membeli produk (Desire).",
      "Menyertakan testimoni tepercaya, logos sertifikat, garansi resmi, atau studi kasus nyata (Conviction).",
      "Tombol transaksi/CTA diletakkan di tempat mencolok dengan warna kontras (Action)."
    ],
    'QUEST': [
      "Menyaring pembaca agar yang merasa relevan saja yang lanjut membaca (Qualify).",
      "Menggunakan bahasa yang seakan Anda berbisik akrab di telinga mereka (Understand).",
      "Mengedukasi audiens tentang latar belakang terciptanya solusi Anda (Educate).",
      "Merangsang hasrat beli dengan membisikkan bonus istimewa (Stimulate).",
      "Melakukan peralihan / transisi manis menuju petunjuk cara order (Transition)."
    ],
    'SB7': [
      "Menjadikan Pembeli (bukan produk kita) sebagai lakon utama dalam cerita (Karakter).",
      "Mendefinisikan masalah eksternal, kesulitan internal, dan kemarahan filosofis mereka (Masalah).",
      "Memperkenalkan brand Anda sebagai mentor bijak yang memegang peta solusi (Pemandu/Guide).",
      "Memberikan 3 langkah praktis agar pembeli tidak kebingungan bertindak (Rencana/Plan).",
      "Memberikan seruan membeli langsung dan seruan pemanasan secara terpisah (Tindakan).",
      "Menjabarkan kerugian besar jika mereka menolak bertransaksi (Mencegah Kegagalan).",
      "Melukiskan kesuksesan mutlak masa depan setelah memakai produk Anda (Mencapai Sukses)."
    ],
    'BAB': [
      "Melukiskan realitas peluh dan air mata sasaran pasar Anda saat ini (Before).",
      "Memperlihatkan keajaiban mimpi indah berupa kesuksesan tanpa batas (After).",
      "Menunjukkan dengan bangga bagaimana produk ini menyatukan kedua kondisi (Bridge)."
    ],
    '4P': [
      "Menjanjikan garansi kepuasan terbesar dengan kata pembuka nan dramatis (Promise).",
      "Meminta audiens memejamkan mata membayangkan hari-hari indah penawaran Anda (Picture).",
      "Memperlihatkan bukti pendukung seperti demonstrasi video atau screenshot kepuasan (Proof).",
      "Mendorong sasaran untuk menekan tombol order dengan penawaran detik terakhir (Push)."
    ],
    'JTBD': [
      "Menjawab pertanyaan mendasar 'Tugas hidup apa yang sedang ingin diselesaikan audiens Anda?'.",
      "Menjelaskan kemudahan fungsional, kepuasan sosial, dan ketenangan batin ketika tugas selesai.",
      "Meredakan keraguan mereka berpindah ke produk Anda dengan diskon/garansi tebal.",
      "Menekankan efisiensi waktu atau kepraktisan luar biasa yang akan didapat."
    ]
  };

  const personaChecklists: Record<string, string[]> = {
    'direct_response': [
      "Gunakan penulisan yang blak-blakan, to-the-point, dan berorientasi hasil instan.",
      "Adanya jaminan pembalik risiko (risk-reversal) seperti Garansi 30 Hari Tanpa Syarat.",
      "Mencantumkan pemicu kelangkaan yang nyata (kuota terbatas / diskon waktu terbatas)."
    ],
    'sales_psychology': [
      "Memanfaatkan prinsip psikologi 'Reciprocity' (timbal balik: berikan tips gratis dulu).",
      "Menyusun perbandingan harga jangkar (Anchoring) di mana harga promo terlihat sangat murah.",
      "Mengantisipasi dan menjawab keberatan harga ('Tapi kan ini mahal...') di dalam halaman copy."
    ],
    'storytelling': [
      "Memulai dengan anekdot seru atau kisah kegagalan pribadi yang relevan (Hero's Journey).",
      "Gunakan kata-kata penjelas yang mengandalkan indra (terbayang, terdengar, terasa, tercium).",
      "Menghadirkan antagonis (musuh bersama) seperti 'kemiskinan', 'inflasi', atau 'jerawat'."
    ],
    'brand_strategist': [
      "Memakai bahasa yang penuh martabat, elegan, rapi, dan mencerminkan otoritas tinggi brand.",
      "Menonjolkan visi mulia jangka panjang perusahaan, bukan sekadar cari cuan instan.",
      "Menjanjikan jaminan kualitas estetika visual dan pengemasan premium."
    ],
    'growth_hacker': [
      "Menyambungkan bahasa anak muda gaul serta bahasa kekinian/viral yang ramah komunitas.",
      "Memasukkan insentif ekstra jika pembeli mereferensikan produk ini ke dua kerabatnya.",
      "Fokus pada keajaiban hasil instan 'One-Click setup' atau 'Instan 1-Menit'."
    ],
    'community_builder': [
      "Memakai sapaan kedaerahan atau panggilan keakraban khusus bagi loyalis/rekan sejawat.",
      "Menawarkan tiket akses grup komunitas khusus pembeli untuk saling dukung.",
      "Membingkai pembelian sebagai kontribusi menyukseskan aksi kemানুsiaan bersama."
    ],
    'ux_writer': [
      "Meringkas kalimat panjang menjadi ultra-singkat, jernih, dan anti-ambigu.",
      "Menghindari jargon hiperbola pemasaran kosmetik yang lebay (Sempurna, Spektakuler, No. 1 Dunia).",
      "Tombol pendaftaran atau transaksi menggunakan kata kerja aktif fungsional (Daftar Sekarang)."
    ]
  };

  const getActiveChecklist = useCallback(() => {
    const fw = formData.framework || 'PAS';
    const fwList = frameworkChecklists[fw] || [
      "Tulis Headline penawaran yang memukau audiens.",
      "Fokuskan struktur kalimat pada pemenuhan impian pembeli.",
      "Tampilkan nilai manfaat utama secara gamblang.",
      "Gunakan ajakan bertindak (CTA) penutup yang tegas."
    ];
    
    const pers = formData.copywriterPersona || 'auto';
    const persList = personaChecklists[pers] || [
      "Menyesuaikan diksi bahasa agar pas dengan audiens sasaran.",
      "Menyusun tata kalimat yang kaya empati dan kredibilitas.",
      "Menyediakan elemen penunjang kepercayaan pembeli."
    ];
    
    return {
      frameworkTitle: fw,
      frameworkItems: fwList,
      personaTitle: pers === 'auto' ? 'Automated' : pers,
      personaItems: persList
    };
  }, [formData.framework, formData.copywriterPersona]);

  // Synchronise live editor edits from iframe back to the parent React state
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data) return;

      if (event.data.type === 'SAIBA_LIVE_EDIT_TOGGLED') {
        setIsLiveEditing(!!event.data.active);
      }

      if (event.data.type === 'SAIBA_NAVIGATE_LINK') {
        showToast("Tautan Pratinjau: Link dialihkan ke tab baru agar tidak merusak pratinjau.", "info");
      }

      if (event.data.type === 'SAIBA_IFRAME_READY') {
        if (event.source) {
          (event.source as Window).postMessage({
            type: 'SAIBA_SET_LIVE_EDIT',
            active: isLiveEditing
          }, '*');
        }
      }

      if (event.data.type === 'SAIBA_HTML_UPDATED') {
        updateMasterHtml(event.data.html, true);
        
        // Extract updated text content for form validation & synchronisation
        try {
          const parser = new DOMParser();
          const doc = parser.parseFromString(event.data.html, 'text/html');
          const h1 = doc.querySelector('h1');
          const h2 = doc.querySelector('h2');
          
          setFormData(prev => {
            const next = { ...prev };
            if (h1 && h1.textContent && h1.textContent.trim() !== prev.headline) {
              next.headline = h1.textContent.trim();
            }
            if (h2 && h2.textContent && h2.textContent.trim() !== prev.subheadline) {
              next.subheadline = h2.textContent.trim();
            }
            
            // Sync updated images and links back to formData
            if (event.data.imageSrc && event.data.oldImageSrc) {
              if (prev.logoUrl === event.data.oldImageSrc) {
                next.logoUrl = event.data.imageSrc;
              }
              if (prev.productImageUrl === event.data.oldImageSrc) {
                next.productImageUrl = event.data.imageSrc;
              }
              if (prev.posterImageUrl === event.data.oldImageSrc) {
                next.posterImageUrl = event.data.imageSrc;
              }
              if (prev.testimonialImageUrl === event.data.oldImageSrc) {
                next.testimonialImageUrl = event.data.imageSrc;
              }
            }
            if (event.data.linkHref && event.data.oldLinkHref) {
              if (prev.ctaUrl === event.data.oldLinkHref) {
                next.ctaUrl = event.data.linkHref;
              }
              next.pricings = prev.pricings.map(p => {
                if (p.buttonUrl === event.data.oldLinkHref) {
                  return { ...p, buttonUrl: event.data.linkHref };
                }
                return p;
              });
            }
            return next;
          });
        } catch (e) {
          console.warn("Could not sync live elements to formData", e);
        }
        
        // Also keep our lastFormUrlsRef updated if they changed anything inline in the Live Editor
        if (event.data.imageSrc && event.data.oldImageSrc) {
          if (lastFormUrlsRef.current.logoUrl === event.data.oldImageSrc) {
            lastFormUrlsRef.current.logoUrl = event.data.imageSrc;
          }
          if (lastFormUrlsRef.current.productImageUrl === event.data.oldImageSrc) {
            lastFormUrlsRef.current.productImageUrl = event.data.imageSrc;
          }
          if (lastFormUrlsRef.current.posterImageUrl === event.data.oldImageSrc) {
            lastFormUrlsRef.current.posterImageUrl = event.data.imageSrc;
          }
          if (lastFormUrlsRef.current.testimonialImageUrl === event.data.oldImageSrc) {
            lastFormUrlsRef.current.testimonialImageUrl = event.data.imageSrc;
          }
        }
        if (event.data.linkHref && event.data.oldLinkHref) {
          if (lastFormUrlsRef.current.ctaUrl === event.data.oldLinkHref) {
            lastFormUrlsRef.current.ctaUrl = event.data.linkHref;
          }
          lastFormUrlsRef.current.pricings.forEach(lp => {
            if (lp.url === event.data.oldLinkHref) {
              lp.url = event.data.linkHref;
            }
          });
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isLiveEditing]);

  // Dynamic sync of Form URLs into the generated HTML output
  useEffect(() => {
    if (!htmlOutput) return;
    
    let updatedHtml = htmlOutput;
    let hasChanges = false;

    const checkAndReplace = (oldUrl: string, newUrl: string) => {
      if (oldUrl && newUrl && oldUrl !== newUrl) {
        // Escape regex characters
        const escaped = oldUrl.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(escaped, 'g');
        if (updatedHtml.match(regex)) {
          updatedHtml = updatedHtml.replace(regex, newUrl);
          hasChanges = true;
          return true;
        }
      }
      return false;
    };

    // Sync top-level URLs
    if (checkAndReplace(lastFormUrlsRef.current.ctaUrl, formData.ctaUrl)) {
      lastFormUrlsRef.current.ctaUrl = formData.ctaUrl;
    }
    if (checkAndReplace(lastFormUrlsRef.current.logoUrl, formData.logoUrl)) {
      lastFormUrlsRef.current.logoUrl = formData.logoUrl;
    }
    if (checkAndReplace(lastFormUrlsRef.current.productImageUrl, formData.productImageUrl || "")) {
      lastFormUrlsRef.current.productImageUrl = formData.productImageUrl || "";
    }
    if (checkAndReplace(lastFormUrlsRef.current.posterImageUrl, formData.posterImageUrl || "")) {
      lastFormUrlsRef.current.posterImageUrl = formData.posterImageUrl || "";
    }
    if (checkAndReplace(lastFormUrlsRef.current.testimonialImageUrl, formData.testimonialImageUrl || "")) {
      lastFormUrlsRef.current.testimonialImageUrl = formData.testimonialImageUrl || "";
    }
    if (checkAndReplace(lastFormUrlsRef.current.heroMediaUrl, formData.heroMediaUrl || "")) {
      lastFormUrlsRef.current.heroMediaUrl = formData.heroMediaUrl || "";
    }

    // Sync pricing URLs
    formData.pricings.forEach((p) => {
      const lastPricing = lastFormUrlsRef.current.pricings.find(lp => lp.id === p.id);
      if (lastPricing) {
        if (checkAndReplace(lastPricing.url, p.buttonUrl)) {
          lastPricing.url = p.buttonUrl;
        }
      } else {
        lastFormUrlsRef.current.pricings.push({ id: p.id, url: p.buttonUrl });
      }
    });

    if (hasChanges) {
      updateMasterHtml(updatedHtml);
    }
  }, [
    formData.ctaUrl, 
    formData.logoUrl, 
    formData.productImageUrl, 
    formData.posterImageUrl, 
    formData.testimonialImageUrl, 
    formData.heroMediaUrl,
    JSON.stringify(formData.pricings.map(p => ({ id: p.id, url: p.buttonUrl }))),
    htmlOutput
  ]);

  // Hydration on mount
  useEffect(() => {
    // Both isAuthorized and formData are now loaded synchronously during initial state creation to prevent any first-mount state-wiping race conditions.
  }, []);

  useEffect(() => {
    localStorage.setItem("saibaBuilderData", JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    localStorage.setItem("saibaBuilderHtml", htmlOutput);
  }, [htmlOutput]);

  const handleAuth = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput === APP_PASSWORD) {
      setIsAuthorized(true);
      localStorage.setItem("saiba_authenticated", "true");
      showToast("Access Granted. Welcome Member!", "success");
    } else {
      setAuthError(true);
      setTimeout(() => setAuthError(false), 2000);
      showToast("Invalid Password!", "error");
    }
  };

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  const handleApplyPreset = (presetData: FormData, presetName: string) => {
    setFormData(presetData);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      };
      if (name === 'ctaBgColor') {
        next.ctaTextColor = getContrastColor(value);
      }
      return next;
    });
  };

  const handleWhatsappNumberChange = (val: string) => {
    const waNum = val.trim() || '[whatsapp]';
    const waTxt = (formData.ctaUrlWhatsappText || '').trim();
    const computedUrl = waTxt 
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(waTxt)}` 
      : `https://wa.me/${waNum}`;
    setFormData(prev => ({
      ...prev,
      ctaUrlWhatsappNumber: val,
      ctaUrl: computedUrl
    }));
  };

  const handleWhatsappTextChange = (val: string) => {
    const waNum = (formData.ctaUrlWhatsappNumber || '').trim() || '[whatsapp]';
    const waTxt = val;
    const computedUrl = waTxt.trim()
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(waTxt.trim())}` 
      : `https://wa.me/${waNum}`;
    setFormData(prev => ({
      ...prev,
      ctaUrlWhatsappText: val,
      ctaUrl: computedUrl
    }));
  };

  const handleRepeatableChange = (index: number, field: string, value: any, type: 'pricings' | 'benefits' | 'testimonials' | 'faqs' | 'problems' | 'bonuses') => {
    setFormData(prev => {
      const list = [...prev[type]] as any[];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, [type]: list };
    });
  };

  const handlePricingFeatureChange = (pricingIndex: number, featureIndex: number, value: string) => {
    setFormData(prev => {
      const pricings = [...prev.pricings];
      const features = [...pricings[pricingIndex].features];
      features[featureIndex] = value;
      pricings[pricingIndex] = { ...pricings[pricingIndex], features };
      return { ...prev, pricings };
    });
  };

  const addPricingFeature = (pricingIndex: number) => {
    setFormData(prev => {
      const pricings = [...prev.pricings];
      pricings[pricingIndex] = { 
        ...pricings[pricingIndex], 
        features: [...pricings[pricingIndex].features, ""] 
      };
      return { ...prev, pricings };
    });
  };

  const removePricingFeature = (pricingIndex: number, featureIndex: number) => {
    setFormData(prev => {
      const pricings = [...prev.pricings];
      const features = [...pricings[pricingIndex].features];
      features.splice(featureIndex, 1);
      pricings[pricingIndex] = { ...pricings[pricingIndex], features };
      return { ...prev, pricings };
    });
  };

  const addItem = (type: 'pricings' | 'benefits' | 'testimonials' | 'faqs' | 'problems' | 'bonuses') => {
    const newItem = { id: Date.now().toString() };
    if (type === 'pricings') Object.assign(newItem, { name: "", originalPrice: "", finalPrice: "", features: [""], buttonText: "Beli Sekarang", buttonUrl: "" });
    if (type === 'benefits' || type === 'problems' || type === 'bonuses') Object.assign(newItem, { title: "", desc: "" });
    if (type === 'testimonials') Object.assign(newItem, { name: "", image: "", text: "" });
    if (type === 'faqs') Object.assign(newItem, { question: "", answer: "" });
    
    setFormData(prev => ({ ...prev, [type]: [...prev[type], newItem] }));
  };

  const removeItem = (index: number, type: 'pricings' | 'benefits' | 'testimonials' | 'faqs' | 'problems' | 'bonuses') => {
    setFormData(prev => {
      const list = [...prev[type]];
      list.splice(index, 1);
      return { ...prev, [type]: list };
    });
  };

  const addProductImage = () => {
    setFormData(prev => ({
      ...prev,
      productImages: [
        ...(prev.productImages || []),
        { id: Date.now(), sourceLink: "", placement: "" }
      ]
    }));
  };

  const addLeadField = () => {
    const newField = {
      id: "lf-" + Date.now(),
      label: "Custom Field",
      placeholder: "Ketik di sini...",
      fieldKey: "custom_field_" + ((formData.leadFormFields?.length || 0) + 1),
      fieldType: "text" as const,
      required: false,
      options: [],
      showIn: ["profil", "registrasi"]
    };
    setFormData(prev => ({
      ...prev,
      leadFormFields: [...(prev.leadFormFields || []), newField]
    }));
  };

  const removeLeadField = (index: number) => {
    setFormData(prev => {
      const list = [...(prev.leadFormFields || [])];
      list.splice(index, 1);
      return { ...prev, leadFormFields: list };
    });
  };

  const updateLeadField = (index: number, field: string, value: any) => {
    setFormData(prev => {
      const list = [...(prev.leadFormFields || [])];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, leadFormFields: list };
    });
  };

  const handleProductImageChange = (index: number, field: 'sourceLink' | 'placement', value: string) => {
    setFormData(prev => {
      const list = [...(prev.productImages || [])];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, productImages: list };
    });
  };

  const removeProductImage = (index: number) => {
    setFormData(prev => {
      const list = [...(prev.productImages || [])];
      list.splice(index, 1);
      return { ...prev, productImages: list };
    });
  };

  const handleUploadMultipleProductImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    let loadedCount = 0;
    const validFiles = Array.from(files).filter((file: any) => file.type.startsWith('image/'));

    if (validFiles.length === 0) {
      showToast("Tidak ada file gambar valid yang dipilih.", "warning");
      return;
    }

    validFiles.forEach((file: any, index) => {
      if (file.size > 8 * 1024 * 1024) {
        showToast(`File "${file.name}" terlalu besar (Max 8MB), dilewati.`, "warning");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const resultStr = event.target?.result as string;
        
        setFormData(prev => {
          const prevList = prev.productImages || [];
          return {
            ...prev,
            productImages: [
              ...prevList,
              {
                id: Date.now() + index * 1000 + Math.floor(Math.random() * 100),
                sourceLink: resultStr,
                placement: ""
              }
            ]
          };
        });
        
        loadedCount++;
        if (loadedCount === validFiles.length) {
          showToast(`Berhasil menambahkan ${loadedCount} foto produk baru!`, "success");
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAiAutoTag = async () => {
    if (!formData.productImages || formData.productImages.length === 0) {
      showToast("Tolong tambahkan minimal satu baris Foto Produk Tambahan terlebih dahulu!", "warning");
      return;
    }
    
    if (!formData.productName && !formData.desc) {
      showToast("Harap isi Nama Produk dan Deskripsi terlebih dahulu agar AI memahami konteks produk!", "warning");
      return;
    }

    setIsAutoTagging(true);
    try {
      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const copyDetails = {
        productName: formData.productName || "",
        headline: formData.headline || "",
        subheadline: formData.subheadline || "",
        desc: formData.desc || "",
        benefits: (formData.benefits || []).map(b => `${b.title}: ${b.desc}`).join("; "),
        problems: (formData.problems || []).map(p => `${p.title}: ${p.desc}`).join("; "),
        bonuses: (formData.bonuses || []).map(b => `${b.title}: ${b.desc}`).join("; ")
      };

      const prompt = `Anda adalah seorang expert dalam CRO (Conversion Rate Optimization) dan Landing Page Design.
Tugas Anda adalah menyarankan keterangan lokasi penempatan atau fungsi foto produk tambahan (placement) yang paling tepat dan relevan berdasarkan salinan/copywriting dari landing page produk berikut.

[PRODUK]
Nama: ${copyDetails.productName}
Headline: ${copyDetails.headline}
Subheadline: ${copyDetails.subheadline}
Deskripsi: ${copyDetails.desc}
Benefit Utama: ${copyDetails.benefits}
Masalah: ${copyDetails.problems}
Bonus: ${copyDetails.bonuses}

Daftar foto tambahan saat ini berjumlah ${formData.productImages.length} foto. Berikan saran penempatan (placement) yang spesifik untuk ke-${formData.productImages.length} baris foto tersebut berdasarkan konteks copywriting di atas.

Contoh saran penempatan yang bagus (dalam Bahasa Indonesia, singkat, padat, max 8 kata):
- "Zoom detail bahan serat premium anti kusut"
- "Galeri foto varian warna Slate Grey"
- "Ilustrasi fitur hemat daya 50% di bagian fitur"
- "Foto bonus tas kulit eksklusif di section bonus"
- "Screenshot isi kemasan box saat unboxing"

Sediakan saran penempatan untuk masing-masing index foto dari 0 sampai ${formData.productImages.length - 1} dalam format JSON array.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              suggestions: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    index: { type: "INTEGER" },
                    placement: { type: "STRING" }
                  },
                  required: ["index", "placement"]
                }
              }
            },
            required: ["suggestions"]
          }
        }
      });

      const resultText = response.text || '';
      const parsed = JSON.parse(resultText);

      if (parsed && Array.isArray(parsed.suggestions)) {
        setFormData(prev => {
          const list = [...(prev.productImages || [])];
          parsed.suggestions.forEach((item: { index: number; placement: string }) => {
            if (typeof item.index === 'number' && item.index >= 0 && item.index < list.length) {
              list[item.index] = {
                ...list[item.index],
                placement: item.placement || ""
              };
            }
          });
          return { ...prev, productImages: list };
        });
        showToast("Auto-tagging sukses! Lokasi penempatan gambar berhasil diperbarui.", "success");
      } else {
        throw new Error("Invalid format received");
      }
    } catch (err) {
      console.error(err);
      showToast("Auto-tagging gagal. Silakan coba beberapa saat lagi.", "error");
    } finally {
      setIsAutoTagging(false);
    }
  };

  const handleGeneratePalette = async () => {
    if (!formData.productName && !formData.desc) {
      showToast("Harap isi Nama Produk dan Deskripsi terlebih dahulu agar AI memahami konteks produk!", "warning");
      return;
    }

    setIsGeneratingPalette(true);
    try {
      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const prompt = `Anda adalah seorang expert dalam UI/UX Design dan Marketing Psychology.
Tugas Anda adalah menyarankan palet warna (Primary, Secondary, Accent, dan sebuah warna netral/Tertiary) yang paling tepat, bernilai konversi tinggi, menarik, dan sesuai dengan teori psikologi warna untuk produk berikut.

[PRODUK]
Nama Produk: ${formData.productName || "Produk Eksklusif"}
Deskripsi Produk: ${formData.desc || ""}

Harap berikan kombinasi warna yang harmonis dalam format hex (termasuk karakter #). Berikan juga alasan psikologi penentuan warna tersebut (rationale/alasan singkat, max 15 kata dalam Bahasa Indonesia).

Model warna yang disarankan:
- Primary Color: Warna dominan produk (biasanya digunakan untuk tombol utama, header penting).
- Secondary Color: Warna pendukung (untuk tombol sekunder, border, background section alternatif).
- Tertiary Color: Warna dasar netral lembut (misalnya warna abu-abu kebiruan lembut, krem muda, dll).
- Accent Color: Warna penarik perhatian (untuk highlight, lencana diskon, badge, icon penting).

Berikan hasil dalam format JSON yang valid berdasarkan schema yang diminta.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              primaryColor: { type: "STRING", description: "Format Hex, e.g. #22c55e" },
              secondaryColor: { type: "STRING", description: "Format Hex, e.g. #0f766e" },
              tertiaryColor: { type: "STRING", description: "Format Hex, e.g. #64748b" },
              accentColor: { type: "STRING", description: "Format Hex, e.g. #f59e0b" },
              rationale: { type: "STRING", description: "Alasan psikologi singkat, max 15 kata" }
            },
            required: ["primaryColor", "secondaryColor", "tertiaryColor", "accentColor", "rationale"]
          }
        }
      });

      const resultText = response.text || '';
      const parsed = JSON.parse(resultText);

      if (parsed && parsed.primaryColor && parsed.secondaryColor && parsed.accentColor) {
        setFormData(prev => ({
          ...prev,
          primaryColor: parsed.primaryColor,
          secondaryColor: parsed.secondaryColor,
          palettePrimary: parsed.primaryColor,
          paletteSecondary: parsed.secondaryColor,
          paletteTertiary: parsed.tertiaryColor || "#64748b",
          paletteAccent: parsed.accentColor,
          paletteEnabled: true
        }));
        showToast(`Palet Berhasil Dibuat! ${parsed.rationale || ""}`, "success");
      } else {
        throw new Error("Invalid format received");
      }
    } catch (err) {
      console.error(err);
      showToast("Gagal menyusun palet warna otomatis.", "error");
    } finally {
      setIsGeneratingPalette(false);
    }
  };

  const addTestimonialImage = () => {
    setFormData(prev => ({
      ...prev,
      testimonialImages: [
        ...(prev.testimonialImages || []),
        { id: Date.now(), sourceLink: "", caption: "" }
      ]
    }));
  };

  const handleTestimonialImageChange = (index: number, field: 'sourceLink' | 'caption', value: string) => {
    setFormData(prev => {
      const list = [...(prev.testimonialImages || [])];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, testimonialImages: list };
    });
  };

  const removeTestimonialImage = (index: number) => {
    setFormData(prev => {
      const list = [...(prev.testimonialImages || [])];
      list.splice(index, 1);
      return { ...prev, testimonialImages: list };
    });
  };

  const trustScoreResult = useMemo(() => calculateTrustScore(formData.desc), [formData.desc]);

  const getBrainPrompt = (brains: string[]) => {
    if (brains.length === 0) return "";
    let rules = "";
    if (brains.includes("hardsell")) {
      rules += `
[STRATEGI HARD SELL - HIGH URGENCY & DIRECT]:
- Fokus pada Kecepatan & Reaksi Instan: Gunakan hook yang "mengganggu pola" (pattern interrupt). Fokus pendek (3-5 detik pertama penentu).
- Trigger Takut & Ancaman: Gunakan FOMO, takut rugi, takut ketinggalan. Sensitif terhadap kerugian (loss aversion).
- Efisiensi & Hemat Energi: Tekankan kemudahan, hasil instan, shortcut, dan benci keribetan (anti-proses panjang).
- Karakteristik Teks: Kata-kata sederhana, kalimat pendek, sangat reaktif, fokus pada "Pain" & Urgensi tinggi.
`;
    }
    if (brains.includes("emotional")) {
      rules += `
[STRATEGI EMOTIONAL - EMOTION & CONNECTION]:
- Emosi Inti (Core Drivers): Gunakan Harapan, Cemas, Frustrasi, Marah, dan Senang sebagai bahan bakar utama.
- Intensitas & Dramatisasi: Hal kecil buat terasa besar. Gunakan konflik > penjelasan. Emosi negatif lebih persuasif.
- Koneksi Sosial & Empati: Gunakan storytelling yang membuat pembaca merasa diterima dan dimengerti. Fokus pada "Bonding".
- Karakteristik Teks: Storytelling/Narasi, nada empatik, penggunaan "What if..." yang kuat, fokus pada makna dan perjalanan (journey).
`;
    }
    if (brains.includes("professional")) {
      rules += `
[STRATEGI PROFESSIONAL - LOGIC & RATIONALIZATION]:
- Logika & Analisis: Sajikan data, fakta, dan alasan jelas. Analisa untung-rugi yang sistematis.
- Rasionalisasi Keputusan: Berikan pembenaran logis agar pembaca merasa "mutusin dengan benar" (Justifikasi setelah emosi terpancing).
- Struktur & Mekanisme: Jelaskan "cara kerja" atau sistem secara step-by-step. Hilangkan ambiguitas.
- Karakteristik Teks: Penjelasan sistematis, highlight fitur transparan, nada profesional, terstruktur, berbasis data.
`;
    }
    if (brains.includes("balanced")) {
      rules += `
[STRATEGI BALANCED - PERFECT SYNERGY]:
- Gabungkan emosi, logika fakta, dan dorongan urgensi tinggi untuk hasil konversi paling aman dan optimal.
- Atur seimbang: mulailah dengan Hook Emosional (30%), berikan Pembuktian Logis (50%), lalu dorong dengan Urgensi Penutupan (20%).
- Karakteristik Teks: Mengalir alami antara ramah, meyakinkan, profesional, dan persuasif tingkat tinggi.
`;
    }

    const combinationInstruction = brains.length > 1 ? `
URUTAN EKSEKUSI (CRITICAL):
Gabungkan gaya terpilih dengan mulus agar narasi penawaran mengalir dari menarik perhatian (Hook), membangun keinginan mendalam, merasionalkan harga, hingga menggerakkan tindakan cepat (Call to Action).` : "";

    return `\nPSIKOLOGI COPYWRITING (Copywriting Style Master Map):
${rules}${combinationInstruction}`;
  };

  const getTonePrompt = (tone: string) => {
    if (tone === "Auto") return "- Gunakan gaya bahasa (tone) yang paling sesuai dengan jenis produk and target audiens secara cerdas.";
    return `- Gunakan gaya bahasa (tone): ${tone}.`;
  };

  const getPersonaPrompt = (persona: string) => {
    switch (persona) {
      case "auto":
        return `
- ADOPSI PERSONAKU SEBAGAI: Auto Persona (Sistem AI Paling Sesuai).
- PEDOMAN GAYA: Silakan analisis karakteristik produk, target pembeli/audiens, dan tujuan promosi di atas secara seksama. Kemudian, pilihlah spesialis copywriter yang paling relevan (misalnya Direct Response, Storytelling, UX, Growth Hacker, atau Brand Strategist) untuk diadaptasi. Salurkan gaya, kepribadian, serta pendekatan penulisan spesialis tersebut dengan maksimal untuk mengonversi audiens menjadi pelanggan setia.`;
      case "direct_response":
        return `
- ADOPSI PERSONAKU SEBAGAI: Direct Response Copywriting Expert.
- PEDOMAN GAYA: Fokus utama Anda adalah konversi instan dan closing cepat. Gunakan kalimat penawaran yang sangat to-the-point, berorientasi hasil konkrit, berani, tajam membongkar ketakutan/keinginan terdalam audiens (pain points & desires), serta mendikte tindakan dengan sangat tegas dan mendesak (strong call-to-actions, scarcity, urgency).`;
      case "sales_psychology":
        return `
- ADOPSI PERSONAKU SEBAGAI: Sales Psychology Expert.
- PEDOMAN GAYA: Fokus utama Anda adalah memengaruhi keputusan pembelian audiens secara halus namun mendalam. Manfaatkan pemicu psikologis seperti bukti sosial (social proof), prinsip kelangkaan (scarcity), timbal balik (reciprocity), rasa penasaran (curiosity), dan bias kognitif. Struktur pesan harus menggiring logika pembeli agar merasa bahwa menolak penawaran ini adalah keputusan yang kurang tepat dan merugi.`;
      case "network_marketing":
        return `
- ADOPSI PERSONAKU SEBAGAI: Network Marketing Recruiter.
- PEDOMAN GAYA: Fokus utama Anda adalah rekrutmen reseller, agen bisnis, mitra, atau anggota baru. Tekankan visi kebebasan waktu, kemandirian finansial, pendapatan pasif (passive income), pendampingan intensif dibimbing sampai bisa, sistem kerja tim yang kuat, serta kisah sukses masa depan bersama yang berskala besar.`;
      case "health_marketing":
        return `
- ADOPSI PERSONAKU SEBAGAI: Health Marketing Specialist.
- PEDOMAN GAYA: Fokus utama Anda adalah menyoroti manfaat nyata bagi kesehatan, nilai higienis, serta edukasi publik yang ramah sekaligus kredibel. Hubungkan produk dengan kesejahteraan fisik/mental (wellness) pembeli, gunakan penjelasan fungsional tubuh yang sederhana, namun hindari klaim berlebihan demi menjaga reputasi etis penulisan.`;
      case "storytelling":
        return `
- ADOPSI PERSONAKU SEBAGAI: Storytelling & Hook Expert.
- PEDOMAN GAYA: Fokus utama Anda adalah kisah dan emosi terdalam. Awali dan bangun penawaran dengan jalinan cerita emosional yang mengikat (perjalanan jatuh bangun, rintangan berat, titik balik penemuan solusi lewat produk ini, dan hasil akhir yang membahagiakan). Tekankan visualisasi emosi agar pembeli merasakan perjuangan dan memproyeksikan kesuksesan yang sama pada diri mereka.`;
      case "brand_strategist":
        return `
- ADOPSI PERSONAKU SEBAGAI: Brand Strategist.
- PEDOMAN GAYA: Fokus utama Anda adalah membangun kepercayaan jangka panjang, kredibilitas, dan loyalitas brand (trust & authority). Gunakan gaya bahasa yang elegan, rapi, berwibawa, bermartabat, berkelas, serta tekankan integritas, konsistensi kualitas, ulasan terverifikasi, dan komitmen layanan terbaik.`;
      case "growth_hacker":
        return `
- ADOPSI PERSONAKU SEBAGAI: Growth Hacker & Viral Marketer.
- PEDOMAN GAYA: Fokus utama Anda adalah viralitas, efisiensi ekstrim, dan akuisisi kilat. Gunakan kata-kata yang interaktif, menantang audiens untuk berbagi (social sharing), tekankan tren terkini yang sedang viral, manfaatkan penawaran terbatas ekstrim (FOMO), dan tawarkan bonus gratis yang luar biasa menarik.`;
      case "community_builder":
        return `
- ADOPSI PERSONAKU SEBAGAI: Community Builder & Loyalty Specialist.
- PEDOMAN GAYA: Fokus utama Anda adalah membangun rasa memiliki (sense of belonging), komunitas eksklusif, serta loyalitas jangka panjang. Gunakan panggilan khusus untuk komunitas pembeli/pengguna, tekankan kebersamaan, benefit eksklusif anggota, forum saling berbagi, networking, dan ruang bertumbuh bersama.`;
      case "ux_writer":
        return `
- ADOPSI PERSONAKU SEBAGAI: UX Copywriter & Product Writer.
- PEDOMAN GAYA: Tulis konten yang sangat jernih, berbobot, langsung pada inti manfaat, bebas dari omong kosong/janji manis yang berlebih ("no hype/no-nonsense"). Penjelasan penawaran terasa membimbing, penuh empati, ramah, dan menenangkan hati audiens.`;
      default:
        return "";
    }
  };

  const getSampleHeadline = (brains: string[]) => {
    if (brains.length === 0) return "Silakan pilih gaya...";
    if (brains.includes("balanced")) {
      return "Solusi Terbaik & Teruji: Tingkatkan Produktivitas Anda dengan Cara yang Terbukti Efektif!";
    }
    if (brains.includes("hardsell")) {
      return "DAFTAR SEKARANG JUGA! Diskon 50% Hanya Berlaku Hari Ini Sebelum Harga Naik!";
    }
    if (brains.includes("emotional")) {
      return "Akhirnya, Anda Bisa Menikmati Tidur Nyenyak Tanpa Beban Finansial yang Terus Menghantui.";
    }
    if (brains.includes("professional")) {
      return "Hasil Riset & Analisis Data: Mengapa Sistem Cerdas Ini Mampu Menghemat Waktu Kerja Anda Hingga 40%.";
    }
    return "Meningkatkan Konversi dengan Pendekatan Psikologi Copywriting Terbaik.";
  };

  const buildFinalPrompt = (customContext?: string) => {
    const f = formData;
    const pricingStr = f.pricingsEnabled ? f.pricings.map(p => `- ${p.name}: ${p.finalPrice} (Ori: ${p.originalPrice}), Fits: ${p.features.join('|')}`).join('\n') : "DON'T INCLUDE PRICING SECTION";
    const problemsStr = f.problemsEnabled ? f.problems.map(b => `- ${b.title}: ${b.desc}`).join('\n') : "DON'T INCLUDE PROBLEMS SECTION";
    const benefitsStr = f.benefitsEnabled ? f.benefits.map(b => `- ${b.title}: ${b.desc}`).join('\n') : "DON'T INCLUDE BENEFITS SECTION";
    const bonusesStr = f.bonusesEnabled ? f.bonuses.map(b => `- ${b.title}: ${b.desc}`).join('\n') : "DON'T INCLUDE BONUSES SECTION";
    const testimonialsStr = f.testimonialsEnabled ? f.testimonials.map(t => `- ${t.name}: ${t.text}`).join('\n') : "DON'T INCLUDE TESTIMONIALS SECTION";
    const faqsStr = f.faqsEnabled ? f.faqs.map(q => `- Q: ${q.question} | A: ${q.answer}`).join('\n') : "DON'T INCLUDE FAQ SECTION";
    
    // Custom Lead Form Instruction construction
    const leadFormStr = f.leadFormEnabled
      ? `YA, WAJIB BUAT DAN TAMPILKAN SEBUAH FORMULIR LEAD CAPTURE / PEMESANAN AKTIF (MODUL FORMULIR LEAD) secara eksklusif:
         - Judul Form: "${f.leadFormTitle}"
         - Subjudul Form: "${f.leadFormSubtitle}"
         - Teks Tombol Form: "${f.leadFormButtonText}"
         - Tipe Aksi Submit: "${f.leadFormSubmitAction || 'success_message'}" (bisa berupa 'success_message', 'whatsapp', atau 'redirect')
         - Pesan Sukses / Alert Form: "${f.leadFormSuccessMessage}"
         - WhatsApp Penerima (jika tipe aksi = whatsapp): "${f.leadFormWhatsappNumber || ''}"
         - Teks Pembuka WhatsApp (jika tipe aksi = whatsapp): "${f.leadFormWhatsappTextPrefix || ''}"
         - URL Redirect (jika tipe aksi = redirect): "${f.leadFormRedirectUrl || ''}"
         - Daftar Isian / Fields Form yang Harus Digenerate:
         ${(f.leadFormFields || []).map((field) => {
           let desc = `  * Field Key: "${field.fieldKey}" | Label = "${field.label}" | Type = "${field.fieldType}" | Placeholder = "${field.placeholder}" | Required = "${field.required ? 'Ya' : 'Tidak'}"`;
           if (field.fieldType === 'select' && field.options && field.options.length > 0) {
             desc += ` | Pilihan Options: [${field.options.join(', ')}]`;
           }
           return desc;
         }).join('\n')}
         
         * PENTING: Tampilkan form ini di bagian akhir penawaran, di sebuah boks/card khusus yang berdesain premium, bersih, aman, profesional, dan menawan, menggunakan visual palette yang serasi.
         Tulis kode JavaScript kustom di dalam tag <script> untuk menangani event submit form ini:
         1. Lakukan validasi input jika ada isian wajib yang kosong.
         2. Saat form disubmit, ubah teks tombol kirim menjadi animasi loading spinner (misal: "Mengirim Data...") dan matikan tombolnya.
         3. Jalankan aksi sesuai Tipe Aksi Submit:
            - Jika tipe aksi = "success_message": Tampilkan card konfirmasi sukses yang cantik berupa visual lencana centang hijau dan teks sukses: "${f.leadFormSuccessMessage}". Sembunyikan isian form.
            - Jika tipe aksi = "whatsapp": Kumpulkan semua input dari isian form, susun menjadi format teks bergaya Indonesia yang rapi dan mudah dibaca (setiap field diawali cetak tebal kata kunci *Label*: Nilai), gabungkan dengan Teks Pembuka WhatsApp di paling atas, encode teks tersebut, lalu buka tab baru WhatsApp menggunakan URL "https://api.whatsapp.com/send?phone=${f.leadFormWhatsappNumber || ''}&text=..." atau "https://wa.me/...". Setelah itu, tampilkan card sukses berisi teks sukses "${f.leadFormSuccessMessage}" di halaman penawaran.
            - Jika tipe aksi = "redirect": Arahkan pengunjung ke URL redirect kustom: "${f.leadFormRedirectUrl || ''}" setelah jeda waktu singkat (e.g. 1-2 detik) sambil memperlihatkan loader dan teks sukses.`
      : "JANGAN SERTAKAN FORMULIR LEAD (LEAD FORM ENABLED = FALSE)";
    
    const modeInstruction = f.frameworkMode === "kilat"
      ? "MODE PENULISAN: Mode Kilat & To-The-Point (High Damage - sangat punchy, langsung ke kegunaan utama, menggunakan kata-kata yang mendobrak langsung ke benefit/keunggulan produk tanpa basa-basi)."
      : f.frameworkMode === "hipnotis"
      ? "MODE PENULISAN: Mode Hipnotis & Edukatif (Deep Persuasion - mendidik prospek dengan empati yang sangat dekat terhadap rasa sakit/pain points konsumen, memberikan analogi kuat yang memicu keinginan membeli secara emosional)."
      : "MODE PENULISAN: Kombinasi Sempurna Mode Kilat & Hipnotis (Double Damage Synergy - Saling melengkapi dan menguatkan tujuan: to the point tapi penuh persuasi, hook yang punchy & tajam namun memiliki fondasi edukasi yang kokoh sehingga menghasilkan daya konversi tertinggi).";

    let finalDesc = f.desc;
    if (instantUrls && instantUrls.length > 0) {
      finalDesc += `\n\n[SUMBER TAUTAN DATA REFERENSI UTAMA]:\n` + instantUrls.map((u, i) => `#${i+1} [Tipe: ${u.type.toUpperCase()}] (${u.url}) "${u.title || ''}"`).join('\n');
    }

    return `ANDA ADALAH EXPERT CREATIVE COPYWRITER & UI/UX MARKETER. Bangun sebuah Landing Page 1-kolom yang HIGH-CONVERTING.
    
${modeInstruction}

${getBrainPrompt(f.selectedBrains)}
${getTonePrompt(f.selectedTone)}
${f.copywriterPersona ? getPersonaPrompt(f.copywriterPersona) : ''}

KONTEKS PRODUK:
- Nama: ${f.productName}
- Headline: ${f.headline}
- Subheadline: ${f.subheadline}
- Deskripsi: ${finalDesc}
- Tipe: ${f.productType}
- Tujuan: ${f.purpose}
- Target: ${f.targetAngle}
- Awareness: ${f.awareness}

ASSET GAMBAR PENDUKUNG (TAMPILKAN SECARA PROFESIONAL):
${f.productImageUrl ? `- URL Gambar Produk Utama: ${f.productImageUrl} (Tampilkan di area detail penawaran / bagian fitur utama dengan dibumbui teks-teks penguat keunggulan / garansi keaslian di sekitarnya)` : ''}
${f.productImages && f.productImages.length > 0 ? `- Daftar Foto & Gambar Produk Tambahan:\n${f.productImages.map((img, idx) => `  * Foto Tambahan #${idx + 1}: ${img.sourceLink} | Keterangan/Fungsi Gambar: ${img.placement} (TOLONG LETAKKAN foto produk/keterangan penjelas tambahan ini secara estetik bergantian di bagian detail fitur, spesifikasi produk, galeri varian, atau rincian tambahan, lengkap dengan teks penjelas/caption yang serasi)`).join('\n')}` : ''}
${f.posterImageUrl ? `- URL Gambar Poster / Flyer Pendukung: ${f.posterImageUrl} (Tampilkan sebagai infografis pendukung promosi di bagian tengah layout secara proporsional dan responsif)` : ''}
${f.testimonialImageUrl ? `- URL Gambar Testimoni Visual: ${f.testimonialImageUrl} (Tampilkan sebagai bukti testimonial utama berupa screenshot / foto kepuasan konsumen di samping testimoni teks)` : ''}
${f.testimonialImages && f.testimonialImages.length > 0 ? `- Daftar Gambar Bukti Testimoni Tambahan:\n${f.testimonialImages.map((img, idx) => `  * Bukti Testimoni #${idx + 1}: ${img.sourceLink} | Keterangan/Caption: ${img.caption} (Tolong tampilkan gambar bukti screenshot / chat kepuasan pelanggan ini secara rapi dalam grid testimonial, bento social-proof, atau karosel testimoni)`).join('\n')}` : ''}

USER BRANDING:
- Primary Color: ${f.paletteEnabled ? f.palettePrimary : f.primaryColor}
- Secondary Color: ${f.paletteEnabled ? f.paletteSecondary : f.secondaryColor}
- Background Strategy: ${f.bgColorEnabled ? `COMBINED (P:${f.bgPrimary} ${f.bgPrimaryRatio}%, S:${f.bgSecondary} ${f.bgSecondaryRatio}%, T:${f.bgTertiary} ${f.bgTertiaryRatio}%)` : (f.backgroundColor || "#ffffff")}
- Primary Font: ${f.fontPrimary}
- Secondary Font: ${f.fontSecondary}
- Custom CTA Button Background Color: ${f.ctaBgColor || f.primaryColor || "#22c55e"} (SANGAT WAJIB diterapkan pada background seluruh tombol CTA/pembelian utama, tombol paket harga, dan tombol submit form)
- Custom CTA Button Text Color: ${f.ctaTextColor || "#ffffff"} (SANGAT WAJIB digunakan sebagai warna teks pada seluruh tombol CTA tersebut untuk memastikan keterbacaan kontras yang tinggi & memenuhi standar aksesibilitas WCAG AA)
${f.paletteEnabled ? `- Tertiary Color: ${f.paletteTertiary}\n- Accent Color: ${f.paletteAccent}` : ''}

STRATEGI:
- Framework: ${f.framework}
- Theme: ${f.themeName}
- Design Style: ${f.designStyle}

KONTEN SECTIONS:
- Problems (The Pain): ${problemsStr}
- Benefits (The Solution): ${benefitsStr}
- Bonuses (The Value Stack): ${bonusesStr}
- Pricing: ${pricingStr}
- Testimonials: ${testimonialsStr}
- FAQs: ${faqsStr}
- Media Hero: ${f.heroMediaUrl}
- CTA: ${f.ctaText || f.ctaPreset} (${f.ctaUrl})
- Lead Form / Formulir Kustom: ${leadFormStr}

${f.highlightEnabled ? `HIGHLIGHT SYSTEM: ${f.highlightStyle} (${f.highlightColorTheme}), Scope: ${f.highlightScope}` : ''}
${f.animationEnabled ? `ANIMATIONS: Fade=${f.animFade}, Slide=${f.animSlide}, Hover=${f.animHover}` : ''}

PERSYARATAN RESPONSIF (CRITICAL RESPONSIVENESS):
1. WAJIB PENUH RESPONSIF: Gunakan utilitas Tailwind CSS responsive design (seperti md:grid-cols-2, lg:grid-cols-3, px-4 md:px-8, lg:px-12) secara profesional agar seluruh elemen tersusun sempurna pada semua lebar layar.
2. RESPONSIVE TYPOGRAPHY: Sesuaikan ukuran font teks secara dinamis berdasarkan lebar viewport. Gunakan class dinamis seperti text-3xl sm:text-4xl md:text-5xl lg:text-6xl untuk headlines kursor utama, agar tidak meluber di layar mobile dan tetap memukau di desktop.
3. FLUID LAYOUT & SCALING: Terapkan batas max-width yang bijak (seperti mx-auto max-w-7xl atau max-w-4xl) untuk container bagian tengah agar konten tidak terdistorsi di layar desktop ultralebar.
4. INTEGRITAS CSS MEDIA QUERIES: Tambahkan block <style> kustom di dalam output HTML Anda dan sertakan media queries untuk mengoverride/menyempurnakan layout, line-height, margin, dan padding pada breakpoint handphone (max-width: 640px), tablet (max-width: 1024px), dan monitor desktop (min-width: 1025px) bila diperlukan.

OUTPUT: KODE HTML LENGKAP dengan Tailwind CSS via CDN. Modern, clean, fully responsive across all physical devices, and interactive.`;
  };

  const injectLiveEditor = (html: string) => {
    const metadataString = JSON.stringify(formData);
    const metadataHtml = `
<!-- SAIBA_BUILDER_METADATA_START -->
<script id="saiba-builder-metadata" type="application/json">${metadataString}</script>
<!-- SAIBA_BUILDER_METADATA_END -->
`;

    const editorScript = `
    <!-- START_LIVE_EDITOR -->
    <!-- Saiba Ultra-Compact Live Editor Engine -->
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&family=Inter:wght@400;700&family=Montserrat:wght@400;700&family=Playfair+Display:wght@400;700&family=Roboto:wght@400;700&display=swap" rel="stylesheet">
    <style>
      #saiba-admin-tool, #saiba-admin-tool * {
        pointer-events: auto !important;
      }
      #toggle-edit:hover {
        opacity: 0.95 !important;
        transform: translateY(-1px) !important;
        box-shadow: 0 6px 16px rgba(79, 70, 229, 0.4) !important;
      }
      #toggle-edit:active {
        transform: translateY(1px) !important;
      }
      body.saiba-editing-active *:not(#saiba-admin-tool):not(#saiba-admin-tool *) {
        pointer-events: auto !important;
        user-select: text !important;
      }
      body.saiba-editing-active img, body.saiba-editing-active a {
        pointer-events: auto !important;
      }
      @keyframes saibaPulse {
        0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
        70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(34, 197, 94, 0); }
        100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
      }
      #toggle-indicator {
        animation: saibaPulse 2s infinite;
      }
    </style>
    
    <div id="saiba-admin-tool" style="position:fixed;bottom:16px;left:16px;z-index:999999;display:flex;flex-direction:column;gap:6px;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important;pointer-events:auto !important;align-items:flex-start;">
      
      <!-- Tiny Launcher Toggle Button -->
      <button id="toggle-edit" style="background:#4f46e5;color:white;border:none;padding:6px 14px;border-radius:20px;font-weight:bold;font-size:11px;cursor:pointer;box-shadow:0 4px 12px rgba(79, 70, 229, 0.3);pointer-events:auto !important;transition: all 0.2s;display:flex;align-items:center;gap:6px;white-space:nowrap;">
        <span style="display:inline-block;width:8px;height:8px;background:#22c55e;border-radius:50%;" id="toggle-indicator"></span> 
        <span>✨ Edit Halaman</span>
      </button>

      <!-- Advanced Ultra-Compact Toolbar -->
      <div id="editor-toolbar" style="display:none;background:rgba(255, 255, 255, 0.96);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:10px;border-radius:12px;box-shadow:0 10px 25px rgba(0,0,0,0.15);border:1px solid #e2e8f0;flex-direction:column;gap:6px;width:260px;max-width:90vw;transition:all 0.2s ease-in-out;">
        
        <!-- Header Section -->
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #f1f5f9;padding-bottom:4px;margin-bottom:2px;width:100%;">
          <span style="font-size:10px;font-weight:800;color:#1e293b;letter-spacing:0.5px;text-transform:uppercase;display:flex;align-items:center;gap:4px;">
            ✏️ Live Editor
          </span>
          <div style="display:flex;align-items:center;gap:4px;">
            <button id="btn-minimize" style="background:#f1f5f9;border:none;border-radius:4px;padding:2px 6px;font-size:9px;font-weight:bold;cursor:pointer;color:#64748b;display:flex;align-items:center;justify-content:center;" title="Kecilkan / Besarkan Toolbar">➖</button>
            <button id="btn-disable-edit" style="background:#fee2e2;border:none;border-radius:4px;padding:2px 6px;font-size:9px;font-weight:bold;cursor:pointer;color:#dc2626;display:flex;align-items:center;justify-content:center;" title="Matikan mode edit">🛑 Selesai</button>
          </div>
        </div>

        <!-- Element Selection Status -->
        <div id="editor-selection-status" style="font-size:10px;font-weight:bold;color:#4f46e5;line-height:1.3;width:100%;word-wrap:break-word;">💡 Klik teks atau gambar untuk menyunting.</div>

        <!-- Collapsible Content Wrapper -->
        <div id="toolbar-content" style="display:flex;flex-direction:column;gap:6px;width:100%;">
          
          <!-- Text Specific Controls -->
          <div id="text-editor-controls" style="display:flex;flex-direction:column;gap:6px;width:100%;">
            
            <!-- Compact Grid: Target & Font -->
            <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6px;">
              <div style="display:flex;flex-direction:column;gap:2px;">
                 <label style="font-size:8px;font-weight:800;color:#64748b;text-transform:uppercase;">Sasaran</label>
                 <select id="edit-target" style="font-size:10px;padding:4px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#1e293b;outline:none;cursor:pointer;">
                    <option value="text">Teks Terpilih</option>
                    <option value="element">Seluruh Elemen</option>
                 </select>
              </div>

              <div style="display:flex;flex-direction:column;gap:2px;">
                 <label style="font-size:8px;font-weight:800;color:#64748b;text-transform:uppercase;">Font Family</label>
                 <select id="font-family" style="font-size:10px;padding:4px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#1e293b;outline:none;cursor:pointer;">
                    <option value="'Inter', sans-serif">Inter</option>
                    <option value="'Poppins', sans-serif">Poppins</option>
                    <option value="'Montserrat', sans-serif">Montserrat</option>
                    <option value="'Roboto', sans-serif">Roboto</option>
                    <option value="'Playfair Display', serif">Playfair</option>
                 </select>
              </div>
            </div>

            <!-- Compact Grid: Color Mode & Font Size -->
            <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:6px;">
              <div style="display:flex;flex-direction:column;gap:2px;">
                 <label style="font-size:8px;font-weight:800;color:#64748b;text-transform:uppercase;">Metode Warna</label>
                 <select id="color-mode" style="font-size:10px;padding:4px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#1e293b;outline:none;cursor:pointer;">
                    <option value="solid">📍 Warna Solid</option>
                    <option value="gradient">🌈 Gradasi</option>
                 </select>
              </div>

              <div style="display:flex;flex-direction:column;gap:2px;">
                 <label style="font-size:8px;font-weight:800;color:#64748b;text-transform:uppercase;">Ukuran Teks</label>
                 <select id="font-size" style="font-size:10px;padding:4px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#1e293b;outline:none;cursor:pointer;">
                    <option value="12px">12 px</option>
                    <option value="14px">14 px</option>
                    <option value="16px">16 px</option>
                    <option value="18px">18 px</option>
                    <option value="20px">20 px</option>
                    <option value="24px">24 px</option>
                    <option value="32px">32 px</option>
                    <option value="40px">40 px</option>
                    <option value="48px">48 px</option>
                    <option value="64px">64 px</option>
                 </select>
              </div>
            </div>

            <!-- Compact Color Pickers -->
            <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;padding:4px 8px;border-radius:6px;border:1px solid #e2e8f0;">
              <div id="solid-controls" style="display:flex;align-items:center;gap:6px;width:100%;">
                 <span style="font-size:9px;font-weight:700;color:#475569;">Pilih Warna:</span>
                 <input type="color" id="text-color" style="border:none;width:20px;height:20px;cursor:pointer;padding:0;background:none;border-radius:50%;box-shadow:0 0 4px rgba(0,0,0,0.2);">
              </div>

              <div id="gradient-controls" style="display:none;align-items:center;justify-content:space-between;width:100%;gap:6px;">
                 <div style="display:flex;align-items:center;gap:4px;">
                    <span style="font-size:8px;font-weight:800;color:#64748b;">START</span>
                    <input type="color" id="grad-start" value="#4f46e5" style="border:none;width:18px;height:18px;cursor:pointer;padding:0;background:none;border-radius:50%;box-shadow:0 0 4px rgba(0,0,0,0.2);">
                 </div>
                 <div style="display:flex;align-items:center;gap:4px;">
                    <span style="font-size:8px;font-weight:800;color:#64748b;">END</span>
                    <input type="color" id="grad-end" value="#ec4899" style="border:none;width:18px;height:18px;cursor:pointer;padding:0;background:none;border-radius:50%;box-shadow:0 0 4px rgba(0,0,0,0.2);">
                 </div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:4px;">
               <button id="apply-style" style="background:#10b981;color:white;border:none;padding:5px 8px;border-radius:6px;font-size:9px;font-weight:bold;cursor:pointer;text-shadow:0 1px 1px rgba(0,0,0,0.1);transition:all 0.1s;">Terapkan Style</button>
               <button id="reset-style" type="button" style="background:#64748b;color:white;border:none;padding:5px 8px;border-radius:6px;font-size:9px;font-weight:bold;cursor:pointer;transition:all 0.1s;" title="Format Default">Reset Font</button>
            </div>

          </div>
          
          <!-- Image Specific Controls -->
          <div id="image-editor-controls" style="display:none;flex-direction:column;gap:4px;width:100%;border-top:1px dashed #cbd5e1;padding-top:4px;">
            <div style="display:flex;flex-direction:column;gap:2px;width:100%;">
               <label style="font-size:8px;font-weight:800;color:#10b981;text-transform:uppercase;">🖼️ URL Sumber Gambar (src)</label>
               <input type="text" id="image-src-url" placeholder="https://..." style="font-size:10px;padding:5px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;width:100%;outline:none;">
            </div>
            <!-- Real-time Image Preview Thumbnail -->
            <div id="image-preview-container" style="display:flex;align-items:center;gap:8px;padding:4px;border:1px solid #e2e8f0;border-radius:6px;background:#f8fafc;margin-top:2px;">
               <div style="width:36px;height:36px;border-radius:4px;background:#e2e8f0;overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid #cbd5e1;">
                 <img id="image-preview-thumb" src="" style="width:100%;height:100%;object-fit:cover;display:none;" />
                 <span id="image-preview-placeholder" style="font-size:12px;color:#94a3b8;">🖼️</span>
               </div>
               <div style="display:flex;flex-direction:column;gap:1px;overflow:hidden;">
                 <span style="font-size:8px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.3px;">Pratinjau Gambar</span>
                 <span id="image-preview-status" style="font-size:9px;font-weight:bold;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Menunggu URL...</span>
               </div>
            </div>
            <button id="apply-image-src" style="background:#10b981;color:white;border:none;padding:6px;border-radius:6px;font-size:9px;font-weight:bold;cursor:pointer;width:100%;">Ganti Gambar</button>
          </div>

          <!-- Link/CTA Specific Controls -->
          <div id="link-editor-controls" style="display:none;flex-direction:column;gap:4px;width:100%;border-top:1px dashed #cbd5e1;padding-top:4px;">
            <div style="display:flex;flex-direction:column;gap:2px;width:100%;">
               <label style="font-size:8px;font-weight:800;color:#3b82f6;text-transform:uppercase;">🔗 URL Tautan Link (href)</label>
               <input type="text" id="link-href-url" placeholder="https://..." style="font-size:10px;padding:5px;border-radius:6px;border:1px solid #cbd5e1;background:#f8fafc;width:100%;outline:none;">
            </div>
            <button id="apply-link-href" style="background:#3b82f6;color:white;border:none;padding:6px;border-radius:6px;font-size:9px;font-weight:bold;cursor:pointer;width:100%;">Ganti Tautan Link</button>
          </div>

        </div>
      </div>
    </div>

    <script>
      (function() {
        let isEditing = ${isLiveEditing ? 'true' : 'false'};
        try {
          const stored = sessionStorage.getItem('saiba_live_editing');
          if (stored !== null) {
            isEditing = stored === 'true';
          }
        } catch(e) {
          console.warn("Storage restricted", e);
        }
        let selectedElement = null;
        let isToolbarMinimized = false;
        
        const toggleBtn = document.getElementById('toggle-edit');
        const toolbar = document.getElementById('editor-toolbar');
        const toolbarContent = document.getElementById('toolbar-content');
        const minimizeBtn = document.getElementById('btn-minimize');
        
        const applyBtn = document.getElementById('apply-style');
        const resetBtn = document.getElementById('reset-style');
        const applyImageBtn = document.getElementById('apply-image-src');
        const selectionStatus = document.getElementById('editor-selection-status');
        
        const textControls = document.getElementById('text-editor-controls');
        const imageControls = document.getElementById('image-editor-controls');
        const linkControls = document.getElementById('link-editor-controls');
        
        const textColor = document.getElementById('text-color');
        const gradStart = document.getElementById('grad-start');
        const gradEnd = document.getElementById('grad-end');
        const colorMode = document.getElementById('color-mode');
        const editTarget = document.getElementById('edit-target');
        const fontFamily = document.getElementById('font-family');
        const fontSize = document.getElementById('font-size');
        const imageSrcInput = document.getElementById('image-src-url');
        const linkHrefInput = document.getElementById('link-href-url');
        const applyLinkBtn = document.getElementById('apply-link-href');
        
        const solidControls = document.getElementById('solid-controls');
        const gradientControls = document.getElementById('gradient-controls');

        // Real-time Image Preview Elements & Logic
        const imagePreviewThumb = document.getElementById('image-preview-thumb');
        const imagePreviewPlaceholder = document.getElementById('image-preview-placeholder');
        const imagePreviewStatus = document.getElementById('image-preview-status');

        function updateImagePreview(url) {
          if (!imagePreviewThumb || !imagePreviewStatus || !imagePreviewPlaceholder) return;
          
          const trimmed = (url || '').trim();
          if (!trimmed) {
            imagePreviewThumb.style.display = 'none';
            imagePreviewPlaceholder.style.display = 'block';
            imagePreviewStatus.textContent = 'Menunggu URL...';
            imagePreviewStatus.style.color = '#64748b';
            return;
          }
          
          imagePreviewStatus.textContent = 'Memeriksa...';
          imagePreviewStatus.style.color = '#eab308';
          imagePreviewThumb.src = trimmed;
        }

        if (imagePreviewThumb) {
          imagePreviewThumb.onload = () => {
            imagePreviewThumb.style.display = 'block';
            if (imagePreviewPlaceholder) imagePreviewPlaceholder.style.display = 'none';
            if (imagePreviewStatus) {
              imagePreviewStatus.textContent = '✓ URL Valid';
              imagePreviewStatus.style.color = '#059669';
            }
          };
          
          imagePreviewThumb.onerror = () => {
            imagePreviewThumb.style.display = 'none';
            if (imagePreviewPlaceholder) imagePreviewPlaceholder.style.display = 'block';
            if (imagePreviewStatus) {
              imagePreviewStatus.textContent = '⚠ URL Tidak Valid';
              imagePreviewStatus.style.color = '#dc2626';
            }
          };
        }

        if (imageSrcInput) {
          imageSrcInput.addEventListener('input', () => {
            updateImagePreview(imageSrcInput.value);
          });
          imageSrcInput.addEventListener('change', () => {
            updateImagePreview(imageSrcInput.value);
          });
          imageSrcInput.addEventListener('paste', () => {
            setTimeout(() => {
              updateImagePreview(imageSrcInput.value);
            }, 50);
          });
        }

        function updateEditModeUI() {
          if (!toggleBtn || !toolbar) return;
          
          if (isEditing) {
            toggleBtn.style.display = 'none';
            toolbar.style.display = 'flex';
            document.body.classList.add('saiba-editing-active');
            document.body.style.cursor = 'crosshair';
          } else {
            toggleBtn.style.display = 'flex';
            toolbar.style.display = 'none';
            document.body.classList.remove('saiba-editing-active');
            document.body.style.cursor = 'default';
            
            if (selectedElement) {
              selectedElement.style.outline = 'none';
              selectedElement.style.boxShadow = '';
              selectedElement.style.outlineOffset = '';
            }
            selectedElement = null;
            document.querySelectorAll('[contenteditable]').forEach(el => {
              el.contentEditable = "false";
              el.removeAttribute('contenteditable');
              el.style.outline = 'none';
            });
            if (selectionStatus) selectionStatus.textContent = '💡 Klik teks atau gambar untuk menyunting.';
            if (imageControls) imageControls.style.display = 'none';
            if (linkControls) linkControls.style.display = 'none';
            if (textControls) textControls.style.display = 'flex';
          }
        }

        // Apply visual state initially
        updateEditModeUI();

        // Control toolbar minimization
        if (minimizeBtn && toolbar && toolbarContent) {
          minimizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            isToolbarMinimized = !isToolbarMinimized;
            if (isToolbarMinimized) {
              toolbarContent.style.display = 'none';
              minimizeBtn.textContent = '➕';
              toolbar.style.width = '180px';
              toolbar.style.padding = '6px';
            } else {
              toolbarContent.style.display = 'flex';
              minimizeBtn.textContent = '➖';
              toolbar.style.width = '260px';
              toolbar.style.padding = '10px';
            }
          });
        }

        function syncToParent(ext = {}) {
          const docHtml = document.documentElement.outerHTML;
          const fullHtml = '<!DOCTYPE html>\\n' + docHtml;
          try {
            window.parent.postMessage({
              type: 'SAIBA_HTML_UPDATED',
              html: fullHtml,
              ...ext
            }, '*');
          } catch(e) {
            console.error(e);
          }
        }

        function showToolbarStatus(msg, isSuccess = true) {
          if (!selectionStatus) return;
          selectionStatus.textContent = (isSuccess ? '✅ ' : '❌ ') + msg;
          selectionStatus.style.color = isSuccess ? '#059669' : '#dc2626';
          setTimeout(() => {
            if (isEditing) {
              if (selectedElement) {
                if (selectedElement.tagName === 'IMG') {
                  selectionStatus.textContent = '🖼️ Gambar Terpilih! Edit tautan URL gambar atau link di bawah.';
                  selectionStatus.style.color = '#10b981';
                } else {
                  selectionStatus.textContent = '📝 Elemen Teks Terpilih. Edit langsung kalimatnya!';
                  selectionStatus.style.color = '#4f46e5';
                }
              } else {
                selectionStatus.textContent = '💡 Klik teks atau gambar untuk menyunting.';
                selectionStatus.style.color = '#4f46e5';
              }
            }
          }, 3000);
        }

        if (colorMode && solidControls && gradientControls) {
          colorMode.addEventListener('change', () => {
            solidControls.style.display = colorMode.value === 'solid' ? 'flex' : 'none';
            gradientControls.style.display = colorMode.value === 'gradient' ? 'flex' : 'none';
          });
        }

        // Setup capture-phase delegation for starting live edit
        document.addEventListener('click', (e) => {
          const targetToggleBtn = e.target.closest('#toggle-edit') || e.target.closest('#btn-disable-edit');
          if (targetToggleBtn) {
            e.preventDefault();
            e.stopPropagation();
            
            isEditing = !isEditing;
            try {
              sessionStorage.setItem('saiba_live_editing', isEditing ? 'true' : 'false');
            } catch(err) {
              console.warn("Storage restricted", err);
            }
            
            updateEditModeUI();
            
            try {
              window.parent.postMessage({
                type: 'SAIBA_LIVE_EDIT_TOGGLED',
                active: isEditing
              }, '*');
            } catch(err) {}
          }
        }, true);

        document.addEventListener('touchstart', (e) => {
          const targetToggleBtn = e.target.closest('#toggle-edit') || e.target.closest('#btn-disable-edit');
          if (targetToggleBtn) {
            e.preventDefault();
            e.stopPropagation();
            
            isEditing = !isEditing;
            try {
              sessionStorage.setItem('saiba_live_editing', isEditing ? 'true' : 'false');
            } catch(err) {
              console.warn("Storage restricted", err);
            }
            
            updateEditModeUI();
            
            try {
              window.parent.postMessage({
                type: 'SAIBA_LIVE_EDIT_TOGGLED',
                active: isEditing
              }, '*');
            } catch(err) {}
          }
        }, { passive: false, capture: true });

        window.addEventListener('message', (event) => {
          if (!event.data) return;
          if (event.data.type === 'SAIBA_SET_LIVE_EDIT') {
            isEditing = !!event.data.active;
            try {
              sessionStorage.setItem('saiba_live_editing', isEditing ? 'true' : 'false');
            } catch(e) {}
            updateEditModeUI();
          }
        });

        // Inform parent iframe is ready
        try {
          window.parent.postMessage({ type: 'SAIBA_IFRAME_READY' }, '*');
        } catch(e) {}

        // Hover events for active highlights
        document.addEventListener('mouseover', (e) => {
          if(!isEditing) return;
          if(e.target.closest('#saiba-admin-tool')) return;
          
          e.target.style.cursor = 'pointer';
          if (e.target.tagName === 'IMG') {
            e.target.style.outline = '4px dashed #10b981';
            e.target.style.outlineOffset = '2px';
            e.target.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.4)';
          } else {
            e.target.style.outline = '2px dashed #4f46e5';
            e.target.style.outlineOffset = '1px';
          }
        });

        document.addEventListener('mouseout', (e) => {
          if(!isEditing) return;
          if(e.target.closest('#saiba-admin-tool')) return;
          if(selectedElement === e.target) return;
          
          e.target.style.outline = '';
          e.target.style.boxShadow = '';
          e.target.style.outlineOffset = '';
        });

        document.addEventListener('click', (e) => {
          if(!isEditing) return;
          if(e.target.closest('#saiba-admin-tool')) return;
          
          if (selectedElement && (e.target === selectedElement || selectedElement.contains(e.target))) {
            if (selectedElement.contentEditable === "true") {
              return;
            }
          }
          
          e.preventDefault();
          e.stopPropagation();
          
          if (selectedElement) {
            selectedElement.style.outline = '';
            selectedElement.style.boxShadow = '';
            selectedElement.style.outlineOffset = '';
            selectedElement.contentEditable = "false";
            selectedElement.removeAttribute('contenteditable');
          }
          
          selectedElement = e.target;
          
          // Check for link / button URLs nearby
          const closestAnchor = selectedElement.closest('a') || (selectedElement.tagName === 'A' ? selectedElement : null);
          if (closestAnchor) {
            linkControls.style.display = 'flex';
            linkHrefInput.value = closestAnchor.getAttribute('href') || '';
          } else {
            linkControls.style.display = 'none';
          }
          
          if (selectedElement.tagName === 'IMG') {
            selectedElement.style.outline = '4px solid #10b981';
            selectedElement.style.outlineOffset = '2px';
            
            textControls.style.display = 'none';
            imageControls.style.display = 'flex';
            imageSrcInput.value = selectedElement.src || '';
            if (typeof updateImagePreview === 'function') {
              updateImagePreview(selectedElement.src || '');
            }
            selectionStatus.textContent = '🖼️ Gambar Terpilih! Edit sumber gambar atau link di bawah.';
            selectionStatus.style.color = '#10b981';
          } else {
            selectedElement.style.outline = '3px solid #4f46e5';
            selectedElement.style.outlineOffset = '2px';
            
            textControls.style.display = 'flex';
            imageControls.style.display = 'none';
            selectionStatus.textContent = '📝 Elemen Teks Terpilih. Edit langsung kalimatnya!';
            selectionStatus.style.color = '#4f46e5';
            
            const style = window.getComputedStyle(selectedElement);
            textColor.value = rgbToHex(style.color);
            
            selectedElement.contentEditable = "true";
            selectedElement.focus();
          }
        }, true);

        document.addEventListener('blur', (e) => {
          if (!isEditing) return;
          if (e.target.hasAttribute('contenteditable')) {
            syncToParent();
          }
        }, true);

        document.addEventListener('input', (e) => {
          if (!isEditing) return;
          if (e.target.hasAttribute('contenteditable')) {
            syncToParent();
          }
        }, true);

        function rgbToHex(rgb) {
          if(!rgb || rgb === 'transparent') return '#000000';
          const res = rgb.match(/\\d+/g);
          if(!res) return '#000000';
          const r = parseInt(res[0]);
          const g = parseInt(res[1]);
          const b = parseInt(res[2]);
          return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
        }

        if (applyImageBtn) {
          applyImageBtn.addEventListener('click', () => {
            if (selectedElement && selectedElement.tagName === 'IMG') {
              const oldSrc = selectedElement.src;
              selectedElement.src = imageSrcInput.value;
              showToolbarStatus('URL gambar diperbarui!');
              syncToParent({
                imageSrc: imageSrcInput.value,
                oldImageSrc: oldSrc
              });
            }
          });
        }

        if (applyLinkBtn) {
          applyLinkBtn.addEventListener('click', () => {
            const closestAnchor = selectedElement ? (selectedElement.closest('a') || (selectedElement.tagName === 'A' ? selectedElement : null)) : null;
            if (closestAnchor) {
              const oldHref = closestAnchor.getAttribute('href') || '';
              closestAnchor.setAttribute('href', linkHrefInput.value);
              showToolbarStatus('Tautan URL link diperbarui!');
              syncToParent({
                linkHref: linkHrefInput.value,
                oldLinkHref: oldHref
              });
            }
          });
        }

        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            if (selectedElement) {
              selectedElement.style.color = '';
              selectedElement.style.fontFamily = '';
              selectedElement.style.fontSize = '';
              selectedElement.style.backgroundImage = '';
              selectedElement.style.backgroundClip = '';
              selectedElement.style.webkitBackgroundClip = '';
              selectedElement.style.webkitTextFillColor = '';
              selectedElement.style.display = '';
              selectedElement.style.backgroundColor = '';
              selectedElement.style.outline = '';
              selectedElement.style.boxShadow = '';
              showToolbarStatus('Format dipulihkan!');
              syncToParent();
            }
          });
        }

        if (applyBtn) {
          applyBtn.addEventListener('click', () => {
            const selection = window.getSelection();
            const targetType = editTarget.value;

            if (targetType === 'text' && selection && selection.toString().length > 0) {
               const range = selection.getRangeAt(0);
               const span = document.createElement('span');
               
               if (colorMode.value === 'solid') {
                  span.style.color = textColor.value;
               } else {
                  span.style.backgroundImage = 'linear-gradient(to right, ' + gradStart.value + ', ' + gradEnd.value + ')';
                  span.style.webkitBackgroundClip = 'text';
                  span.style.webkitTextFillColor = 'transparent';
                  span.style.display = 'inline-block';
               }
               
               span.style.fontFamily = fontFamily.value;
               span.style.fontSize = fontSize.value;
               range.surroundContents(span);
               showToolbarStatus('Style diaplikasikan ke teks terpilih!');
               syncToParent();
            } else if(selectedElement) {
               if (targetType === 'element') {
                  if (colorMode.value === 'solid') {
                     selectedElement.style.backgroundColor = textColor.value;
                     selectedElement.style.backgroundImage = 'none';
                  } else {
                     selectedElement.style.backgroundImage = 'linear-gradient(to bottom right, ' + gradStart.value + ', ' + gradEnd.value + ')';
                     selectedElement.style.backgroundClip = 'initial';
                     selectedElement.style.webkitBackgroundClip = 'initial';
                     selectedElement.style.webkitTextFillColor = 'initial';
                  }
               } else {
                  if (colorMode.value === 'solid') {
                     selectedElement.style.color = textColor.value;
                     selectedElement.style.backgroundImage = 'none';
                     selectedElement.style.webkitBackgroundClip = 'initial';
                     selectedElement.style.webkitTextFillColor = 'initial';
                  } else {
                     selectedElement.style.backgroundImage = 'linear-gradient(to right, ' + gradStart.value + ', ' + gradEnd.value + ')';
                     selectedElement.style.webkitBackgroundClip = 'text';
                     selectedElement.style.webkitTextFillColor = 'transparent';
                     selectedElement.style.display = 'inline-block';
                  }
               }
               selectedElement.style.fontFamily = fontFamily.value;
               selectedElement.style.fontSize = fontSize.value;
               showToolbarStatus('Style diaplikasikan!');
               syncToParent();
            }
          });
        }

        // Intercept normal links during preview
        document.addEventListener('click', (e) => {
          const anchor = e.target.closest('a');
          if (anchor) {
            if (!isEditing) {
              const href = anchor.getAttribute('href');
              if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
                e.preventDefault();
                e.stopPropagation();
                try {
                  window.parent.postMessage({ type: 'SAIBA_NAVIGATE_LINK', url: href }, '*');
                } catch(err){}
                window.open(href, '_blank');
              }
            }
          }
        }, true);
      })();
    </script>
    <!-- END_LIVE_EDITOR -->
    `;

    const lowercaseHtml = html.toLowerCase();
    const bodyTagIndex = lowercaseHtml.lastIndexOf('</body>');
    const integratedContent = `${metadataHtml}\n${editorScript}`;

    if (bodyTagIndex !== -1) {
      const beforeBody = html.substring(0, bodyTagIndex);
      const originalBodyTag = html.substring(bodyTagIndex, bodyTagIndex + 7);
      const afterBody = html.substring(bodyTagIndex + 7);
      return `${beforeBody}\n${integratedContent}\n${originalBodyTag}${afterBody}`;
    } else {
      return `${html}\n${integratedContent}`;
    }
  };

  const handleGenerate = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!formData.productName || !formData.desc) {
      showToast("Tolong lengkapi nama dan deskripsi produk.", "error");
      return;
    }
    setIsLoading(true);
    updateMasterHtml('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = buildFinalPrompt();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });
      let result = response.text || '';
      if (result.includes('<!DOCTYPE html>')) {
        result = result.substring(result.indexOf('<!DOCTYPE html>'), result.lastIndexOf('</html>') + 7);
      }
      
      // Inject Live Editor
      const enhancedHtml = injectLiveEditor(result);
      updateMasterHtml(enhancedHtml);

      lastFormUrlsRef.current = {
        ctaUrl: formData.ctaUrl || "",
        logoUrl: formData.logoUrl || "",
        productImageUrl: formData.productImageUrl || "",
        posterImageUrl: formData.posterImageUrl || "",
        testimonialImageUrl: formData.testimonialImageUrl || "",
        heroMediaUrl: formData.heroMediaUrl || "",
        pricings: formData.pricings.map(p => ({ id: p.id, url: p.buttonUrl || "" }))
      };
      
      showToast("Success! Landing page generated with Live Editor.", "success");
    } catch (e) {
      showToast("Generation failed.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAiMagic = async () => {
    if (!aiPromptInput.trim() && !aiBriefImage && !aiBriefPdf && instantUrls.length === 0 && extraBriefImages.length === 0) {
      showToast("Harap isi deskripsi, tautkan URL, atau unggah gambar/PDF materi terlebih dahulu!", "warning");
      return;
    }
    if (formData.selectedBrains.length === 0) {
      showToast("Silakan pilih minimal satu Gaya Copywriting terlebih dahulu!", "warning");
      return;
    }
    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      let finalIdea = aiPromptInput;
      
      if (aiBriefPdf) {
        finalIdea += `\n\n[INFORMASI TAMBAHAN DOKUMEN REFERENSI PDF "${aiBriefPdf.name}"]:\n${aiBriefPdf.textContent}`;
      }
      
      // Tambah Sumber Data Instan (URL Website / Sosmed & Caption / Flyer / Carousel)
      if (instantUrls && instantUrls.length > 0) {
        finalIdea += `\n\n[SUMBER DATA INSTAN TAMBAHAN (URL & SOSIAL MEDIA)]:\n`;
        instantUrls.forEach((src, idx) => {
          finalIdea += `Sumber #${idx + 1} [Tipe: ${src.type.toUpperCase()}] Link: ${src.url}\n`;
          finalIdea += `Judul/Asal: ${src.title || 'Tanpa Judul'}\n`;
          if (src.content) {
            finalIdea += `Konten / Caption / Materi Gambar Poster / Carousel / Transkrip Flyer:\n"""\n${src.content}\n"""\n`;
          } else {
            finalIdea += `(Minta AI memetakan referensi penawaran dari tautan ini)\n`;
          }
          finalIdea += `\n`;
        });
      }

      const magicPrompt = `
      Goal: Fill the landing page builder form data based on this idea and multi-source data: "${finalIdea}".
      
      Instructions:
      1. Analyze the product idea/materials and generate high-converting Indonesian copywriting.
      ${getBrainPrompt(formData.selectedBrains)}
      ${getTonePrompt(formData.selectedTone)}
      ${formData.copywriterPersona ? getPersonaPrompt(formData.copywriterPersona) : ''}
      2. Return ONLY a valid JSON object.
      3. Use these exact keys: productName, headline, subheadline, desc, productType, purpose, awareness, framework, themeName, designStyle, pricings, problems, benefits, bonuses, testimonials, faqs, bgPrimary, bgSecondary, bgTertiary, primaryColor, secondaryColor, fontPrimary, fontSecondary.
      
      Data structure rules:
      - productName: string
      - headline: string (powerful hook)
      - subheadline: string (supporting clear value proposition)
      - desc: string (detailed copywriting)
      - bgPrimary: hex color string (main BG)
      - bgSecondary: hex color string (accent BG)
      - bgTertiary: hex color string (section BG)
      - primaryColor: hex color string
      - secondaryColor: hex color string
      - fontPrimary: choice of ["'Inter', sans-serif", "'Poppins', sans-serif", "'Montserrat', sans-serif", "'Roboto', sans-serif", "'Playfair Display', serif"]
      - fontSecondary: choice of ["'Inter', sans-serif", "'Poppins', sans-serif", "'Montserrat', sans-serif", "'Roboto', sans-serif", "'Playfair Display', serif"]
      - productType: choice of [Digital Product, Physical Product, Service, Event, Membership, Other]
      - pricings: array of { id: string, name: string, originalPrice: string, finalPrice: string, features: string[], buttonText: string, buttonUrl: string }
      - problems: array of { id: string, title: string, desc: string }
      - benefits: array of { id: string, title: string, desc: string }
      - bonuses: array of { id: string, title: string, desc: string }
      - testimonials: array of { id: string, name: string, image: string, text: string }
      - faqs: array of { id: string, question: string, answer: string }
      
      Language: Indonesian.
      Strictly JSON only, no other text.`;

      let contentsInput: any = magicPrompt;
      const imageParts: any[] = [];
      
      if (aiBriefImage) {
        imageParts.push({
          inlineData: {
            mimeType: aiBriefImage.mimeType,
            data: aiBriefImage.data,
          }
        });
      }
      
      if (extraBriefImages && extraBriefImages.length > 0) {
        extraBriefImages.forEach(img => {
          imageParts.push({
            inlineData: {
              mimeType: img.mimeType,
              data: img.data,
            }
          });
        });
      }

      if (imageParts.length > 0) {
        contentsInput = {
          parts: [
            ...imageParts,
            {
              text: `${magicPrompt}\n\nNote: Mohon analisis ${imageParts.length} gambar produk, mockup, brosur flyer, poster promosi, atau slide carousel instagram terlampir ini untuk merangkum branding, warna dominan, keunikan produk, serta meracik copywriting dalam skema warna landing page yang Anda sarankan!`
            }
          ]
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contentsInput,
      });

      let result = response.text || '';
      
      // Better JSON extraction
      const start = result.indexOf('{');
      const end = result.lastIndexOf('}');
      if (start === -1 || end === -1) throw new Error("Invalid AI response format");
      
      const jsonStr = result.substring(start, end + 1);
      const jsonObj = JSON.parse(jsonStr);
      
      // Ensure IDs are strings and unique
      if (jsonObj.pricings) jsonObj.pricings = jsonObj.pricings.map((p: any) => ({ ...p, id: Math.random().toString(36).substr(2, 9) }));
      if (jsonObj.problems) jsonObj.problems = jsonObj.problems.map((b: any) => ({ ...b, id: Math.random().toString(36).substr(2, 9) }));
      if (jsonObj.benefits) jsonObj.benefits = jsonObj.benefits.map((b: any) => ({ ...b, id: Math.random().toString(36).substr(2, 9) }));
      if (jsonObj.bonuses) jsonObj.bonuses = jsonObj.bonuses.map((b: any) => ({ ...b, id: Math.random().toString(36).substr(2, 9) }));
      if (jsonObj.testimonials) jsonObj.testimonials = jsonObj.testimonials.map((t: any) => ({ ...t, id: Math.random().toString(36).substr(2, 9) }));
      if (jsonObj.faqs) jsonObj.faqs = jsonObj.faqs.map((q: any) => ({ ...q, id: Math.random().toString(36).substr(2, 9) }));

      setFormData(prev => ({ 
        ...prev, 
        ...jsonObj,
        // Make sure we enable the sections the AI just filled
        pricingsEnabled: !!jsonObj.pricings && jsonObj.pricings.length > 0,
        problemsEnabled: !!jsonObj.problems && jsonObj.problems.length > 0,
        benefitsEnabled: !!jsonObj.benefits && jsonObj.benefits.length > 0,
        bonusesEnabled: !!jsonObj.bonuses && jsonObj.bonuses.length > 0,
        testimonialsEnabled: !!jsonObj.testimonials && jsonObj.testimonials.length > 0,
        faqsEnabled: !!jsonObj.faqs && jsonObj.faqs.length > 0,
      }));
      
      showToast("AI suggestion applied! Form filled automatically.", "success");
    } catch (e) {
      console.error("AI Magic error:", e);
      showToast("AI Magic failed. Try a different idea.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportHtml = () => {
    if (!importHtmlInput) {
      alert("⚠️ Gagal mengimpor: Input HTML kosong. Harap tempel kode HTML sebelum mengklik tombol.");
      showToast("Gagal mengimpor: Input HTML kosong.", "error");
      return;
    }
    
    try {
      const { data: parsed, isMetadata, detailMessage } = parseHtmlToFormData(importHtmlInput);
      const newForm = { ...formData, ...parsed };
      setFormData(newForm);

      if (parsed.desc || parsed.productName) {
        setAiPromptInput(`Nama Produk: ${parsed.productName || ''}\nHeadline: ${parsed.headline || ''}\nDeskripsi: ${parsed.desc || ''}`);
      }

      lastFormUrlsRef.current = {
        ctaUrl: newForm.ctaUrl || "",
        logoUrl: newForm.logoUrl || "",
        productImageUrl: newForm.productImageUrl || "",
        posterImageUrl: newForm.posterImageUrl || "",
        testimonialImageUrl: newForm.testimonialImageUrl || "",
        heroMediaUrl: newForm.heroMediaUrl || "",
        pricings: (newForm.pricings || []).map((p: any) => ({ id: p.id, url: p.buttonUrl || "" }))
      };

      let finalHtml = importHtmlInput;
      if (!importHtmlInput.includes('START_LIVE_EDITOR')) {
        finalHtml = injectLiveEditor(importHtmlInput);
      }

      updateMasterHtml(finalHtml);
      showToast(detailMessage, isMetadata ? "success" : "info");
      alert("✅ BERHASIL IMPORT KODE HTML!\n\n" + detailMessage + "\n\nSekarang Anda dapat mengedit isinya langsung di formulir kiri atau pratinjau kanan.");
      setImportHtmlInput('');
    } catch (e: any) {
      console.error("Error importing HTML:", e);
      showToast("Gagal mengimpor HTML: " + e.message, "error");
      alert("❌ GAGAL IMPORT KODE HTML!\n\nAda kendala saat mengolah file: " + e.message);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      alert("⚠️ Gagal mengunggah: Tidak ada file yang dipilih.");
      return;
    }
    
    const file_name = file.name;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        if (!content || !content.trim()) {
          throw new Error("Konten file kosong atau rusak.");
        }
        
        setUploadedFileName(file_name);
        setUploadedFileText(content);
        setImportHtmlInput(content); // Also load into the textarea helper
        showToast("File HTML berhasil dimuat! Silakan klik tombol 'SINKRONKAN FILE HTML KE FORMULIR' di bawah.", "success");
        alert(`📄 FILE BERHASIL DIMUAT!\n\nNama file: "${file_name}"\n\nUntuk memproses isi file dan mengisi seluruh formulir di atas, silakan klik tombol "SINKRONKAN FILE HTML KE FORMULIR" berwarna emas di bagian bawah.`);
      } catch (err: any) {
        console.error("Error loading file content:", err);
        showToast("Gagal memproses file: " + err.message, "error");
        alert("❌ GAGAL MEMUAT FILE!\n\nAda kendala saat membaca file: " + err.message);
      }
    };
    
    reader.onerror = () => {
      showToast("Gagal membaca file template.", "error");
      alert("❌ GAGAL MEMBACA FILE!\n\nSistem gagal membaca file dari penyimpanan lokal Anda.");
    };
    
    reader.readAsText(file);
  };

  const handleSyncUploadedFile = () => {
    const contentToSync = uploadedFileText || importHtmlInput;
    if (!contentToSync || !contentToSync.trim()) {
      alert("⚠️ Gagal: Belum ada file HTML yang diunggah / kode HTML yang dipaste. Silakan unggah file atau isi textarea terlebih dahulu.");
      return;
    }
    
    try {
      const { data: parsed, isMetadata, detailMessage } = parseHtmlToFormData(contentToSync);
      const newForm = { ...formData, ...parsed };
      setFormData(newForm);

      if (parsed.desc || parsed.productName) {
        setAiPromptInput(`Nama Produk: ${parsed.productName || ''}\nHeadline: ${parsed.headline || ''}\nDeskripsi: ${parsed.desc || ''}`);
      }

      lastFormUrlsRef.current = {
        ctaUrl: newForm.ctaUrl || "",
        logoUrl: newForm.logoUrl || "",
        productImageUrl: newForm.productImageUrl || "",
        posterImageUrl: newForm.posterImageUrl || "",
        testimonialImageUrl: newForm.testimonialImageUrl || "",
        heroMediaUrl: newForm.heroMediaUrl || "",
        pricings: (newForm.pricings || []).map((p: any) => ({ id: p.id, url: p.buttonUrl || "" }))
      };

      let finalHtml = contentToSync;
      if (!contentToSync.includes('START_LIVE_EDITOR')) {
        finalHtml = injectLiveEditor(contentToSync);
      }

      updateMasterHtml(finalHtml);
      showToast(detailMessage, isMetadata ? "success" : "info");
      alert("✅ SINKRONISASI BERHASIL!\n\n" + detailMessage + "\n\nSeluruh formulir di sebelah kiri dan pratinjau interaktif di sebelah kanan telah disinkronkan sepenuhnya.");
      setUploadedFileText('');
      setUploadedFileName('');
    } catch (e: any) {
      console.error("Error syncing HTML content:", e);
      showToast("Gagal sinkronisasi: " + e.message, "error");
      alert("❌ GAGAL SINKRONISASI!\n\nProses sinkronisasi terhenti karena format HTML tidak kompatibel: " + e.message);
    }
  };

  const handleDownload = () => {
    setShowDownloadModal(true);
  };

  const executeDownload = () => {
    let finalHtml = htmlOutput;
    if (disableLiveEditInDownload) {
      const regex = /<!-- START_LIVE_EDITOR -->[\s\S]*?<!-- END_LIVE_EDITOR -->/g;
      finalHtml = htmlOutput.replace(regex, '');
    }
    const blob = new Blob([finalHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.productName || 'landing-page'}.html`;
    a.click();
    URL.revokeObjectURL(url);
    setShowDownloadModal(false);
    showToast("File HTML berhasil diunduh!", "success");
  };

  const handleExportPDF = () => {
    if (!htmlOutput) {
      showToast("Pratinjau kosong, silakan perbarui preview terlebih dahulu.", "error");
      return;
    }
    
    let cleanHtml = htmlOutput;
    cleanHtml = cleanHtml.replace(/<!-- START_LIVE_EDITOR -->[\s\S]*?<!-- END_LIVE_EDITOR -->/gi, "");
    cleanHtml = cleanHtml.replace(/<div id="saiba-live-editor-panel"[\s\S]*?<\/div>/gi, "");
    
    const printSnippet = `
      <style>
        * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        @media print {
          body {
            background-color: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #saiba-live-editor-panel, .live-edit-outline, .live-edit-selected {
            display: none !important;
            border: none !important;
            outline: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
        }
      </style>
    `;
    
    if (cleanHtml.includes('</head>')) {
      cleanHtml = cleanHtml.replace('</head>', `${printSnippet}</head>`);
    } else {
      cleanHtml = printSnippet + cleanHtml;
    }
    
    try {
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        showToast("Popup terblokir! Izinkan popup untuk mengunduh PDF.", "error");
        alert("⚠️ POPUP TERBLOKIR!\\n\\nSilakan izinkan popup pada peramban Anda untuk mengekspor pratinjau landing page menjadi file PDF.");
        return;
      }
      
      printWindow.document.open();
      printWindow.document.write(cleanHtml);
      printWindow.document.close();
      
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
        }, 1200);
      };
      
      showToast("Menyiapkan dokumen referensi PDF...", "success");
    } catch (e: any) {
      console.error(e);
      showToast("Gagal memproses cetak PDF", "error");
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden flex-col relative">
      
      {/* Guide Modal UI */}
      <GuideModal 
        isOpen={showGuide} 
        onClose={() => setShowGuide(false)} 
      />

      {/* Custom Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[10000] p-3 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[20px] max-w-[290px] sm:max-w-sm w-full p-4 sm:p-5 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200 text-slate-800 dark:text-slate-100">
            <div className="w-10 h-10 bg-rose-50 dark:bg-rose-950/30 text-rose-500 rounded-full flex items-center justify-center mb-3 shrink-0">
              <AlertTriangle size={20} />
            </div>
            <h3 className="font-bold text-sm sm:text-base mb-1.5 text-slate-900 dark:text-white leading-tight">{confirmModal.title}</h3>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-450 mb-4 leading-relaxed">{confirmModal.message}</p>
            <div className="flex gap-2 w-full">
              <button 
                type="button"
                onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                className="flex-1 py-2 px-3 sm:py-2.5 sm:px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[10px] sm:text-xs font-bold cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button 
                type="button"
                onClick={confirmModal.onConfirm}
                className="flex-1 py-2 px-3 sm:py-2.5 sm:px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[10px] sm:text-xs font-black shadow-md shadow-rose-600/10 hover:shadow-rose-700/20 cursor-pointer transition-all"
              >
                Yakin, Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Presets Modal UI */}
      <PresetsModal
        isOpen={showPresets}
        onClose={() => setShowPresets(false)}
        currentFormData={formData}
        onApplyPreset={handleApplyPreset}
        showToast={showToast}
      />

      {/* Image Selector / Media Hub Modal */}
      <ImageSelectorModal
        isOpen={imageSelectorOpen}
        onClose={() => setImageSelectorOpen(false)}
        onSelect={handleImageSelect}
        title={imageSelectorTitle}
        initialQuery={imageSelectorQuery}
      />

      {/* Download / Export Options Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center z-[9999] p-4 animate-fade-in" id="download-settings-modal">
          <div className="pro-card w-full max-w-md bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 rounded-[24px] overflow-hidden shadow-2xl flex flex-col transition-colors max-h-[95vh]">
            {/* Header */}
            <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shrink-0">
                  <Download size={18} />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-slate-100 uppercase tracking-tight">Opsi Unduh File HTML</h3>
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Pilih Format & Kebersihan Kode</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowDownloadModal(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors bg-slate-100 dark:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-5 space-y-4 text-left overflow-y-auto flex-1 custom-scrollbar">
              <div className="space-y-1 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/55">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">KONFIGURASI LIVE EDIT TOOL</label>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                  Sertakan tombol <span className="text-emerald-600 font-black">"Live Edit"</span> (editor visual) di dalam file HTML yang diunduh?
                </p>
              </div>

              {/* Selection Options */}
              <div className="space-y-2">
                <div 
                  onClick={() => setDisableLiveEditInDownload(false)}
                  className={`p-3.5 border-2 rounded-2xl cursor-pointer transition-all flex items-center gap-3.5 ${!disableLiveEditInDownload ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 ring-4 ring-emerald-500/5' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'}`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${!disableLiveEditInDownload ? 'bg-emerald-600 border-emerald-600' : 'border-slate-400'}`}>
                    {!disableLiveEditInDownload && <Check size={8} className="text-white font-bold" />}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-snug">Sertakan Tombol Live Edit (Rekomendasi)</h4>
                  </div>
                </div>

                <div 
                  onClick={() => setDisableLiveEditInDownload(true)}
                  className={`p-3.5 border-2 rounded-2xl cursor-pointer transition-all flex items-center gap-3.5 ${disableLiveEditInDownload ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 ring-4 ring-emerald-500/5' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'}`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${disableLiveEditInDownload ? 'bg-emerald-600 border-emerald-600' : 'border-slate-400'}`}>
                    {disableLiveEditInDownload && <Check size={8} className="text-white font-bold" />}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-snug">Matikan & Buang Tombol Live Edit (Bersih)</h4>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-5 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row-reverse sm:items-center justify-start sm:justify-end gap-2 shrink-0">
              <button 
                type="button"
                onClick={executeDownload}
                className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 text-white text-xs sm:text-sm font-extrabold rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/10 active:scale-95"
              >
                <Download size={14} />
                <span>Unduh File HTML Sekarang</span>
              </button>
              <button 
                type="button"
                onClick={() => { setShowDownloadModal(false); handleExportPDF(); }}
                className="w-full sm:w-auto px-4 py-2.5 bg-rose-600 text-white text-xs sm:text-sm font-extrabold rounded-xl hover:bg-rose-700 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-rose-600/10 active:scale-95"
              >
                <Printer size={14} />
                <span>Simpan PDF Referensi</span>
              </button>
              <button 
                type="button"
                onClick={() => setShowDownloadModal(false)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors border border-slate-200 dark:border-slate-800 rounded-xl"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navbar UI */}
      <nav className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-3 sm:px-6 z-50 shrink-0 transition-colors text-slate-900 dark:text-slate-100">
        <div className="flex items-center gap-1.5 sm:gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold cursor-pointer shrink-0" onClick={() => setShowGuide(true)} title="Klik untuk Panduan font-mono">SB</div>
          <span className="font-semibold text-base sm:text-lg tracking-tight hidden sm:inline">Saiba Landing Builder 🚀</span>
          {draftTimestamp && (
            <button 
              type="button"
              onClick={handleLoadDraft}
              className="flex items-center gap-1 px-2 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all hover:bg-amber-100 dark:hover:bg-amber-900/40"
              title={`Disimpan terakhir: ${draftTimestamp}. Klik untuk memuat.`}
            >
              <History size={11} />
              <span className="hidden sm:inline">Muat Draft</span>
              <span className="sm:hidden">Draft</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <button 
            type="button"
            onClick={handleSaveDraft}
            className="flex items-center gap-1 px-1.5 py-1.5 sm:px-3 sm:py-2 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest hover:bg-amber-600 hover:text-white transition-all shadow-sm cursor-pointer"
            title="Simpan Draft"
          >
            <Save size={13} />
            <span className="hidden sm:inline">Simpan Draft</span>
          </button>

          <button 
            type="button"
            onClick={() => setShowPresets(true)}
            className="flex items-center gap-1 px-1.5 py-1.5 sm:px-3 sm:py-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all border border-indigo-100 dark:border-indigo-900/50 shadow-sm cursor-pointer"
            title="Templates & Presets"
          >
            <FolderOpen size={13} />
            <span className="hidden sm:inline">Templates</span>
          </button>

          <button 
            type="button"
            onClick={() => setShowGuide(true)}
            className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all border border-emerald-100 dark:border-emerald-900/50 shadow-sm cursor-pointer"
          >
            <HelpCircle size={14} /> Panduan Lengkap
          </button>

          <button 
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center shadow-sm cursor-pointer"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun size={13} className="text-yellow-400" /> : <Moon size={13} />}
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-0.5 hidden md:block"></div>
          {htmlOutput && (
            <div className="flex gap-1 sm:gap-2 animate-fade-in shrink-0">
              <button onClick={() => document.getElementById('main-content')?.scrollTo({ top: document.getElementById('main-content')?.scrollHeight, behavior: 'smooth' })} className="px-2 py-1.5 text-[10px] sm:text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all bg-white dark:bg-slate-900">Preview</button>
              <button onClick={handleDownload} className="px-2 py-1.5 bg-emerald-600 text-white text-[10px] sm:text-xs font-bold rounded-lg hover:bg-emerald-700 shadow-sm transition-all flex items-center gap-1">
                <Download size={11} /> Export
              </button>
            </div>
          )}
            <button 
              onClick={() => { 
                triggerConfirm(
                  "Reset Seluruh Data",
                  "Apakah Anda yakin ingin menghapus seluruh isian formulir, hasil render landing page, draf otomatis, draf manual, dan gambar kustom Anda untuk memulai halaman baru dari awal? Tindakan ini tidak bisa dibatalkan.",
                  () => {
                    const theme = localStorage.getItem("saiba_theme");
                    const authSaiba = localStorage.getItem("saiba_authenticated");
                    const authImers = localStorage.getItem("imers_authenticated");
                    
                    localStorage.clear();
                    
                    if (theme) localStorage.setItem("saiba_theme", theme);
                    if (authSaiba) localStorage.setItem("saiba_authenticated", authSaiba);
                    if (authImers) localStorage.setItem("imers_authenticated", authImers);
                    
                    window.location.reload();
                  }
                );
              }} 
              className="flex items-center gap-1 px-1.5 py-1.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-250 dark:border-rose-900/40 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wider hover:bg-rose-600 hover:text-white transition-all shadow-sm cursor-pointer"
              title="Reset semua isian formulir"
              id="reset-form-navbar-btn"
            >
             <RefreshCw size={11} />
             <span className="hidden sm:inline">Reset Form</span>
           </button>
        </div>
      </nav>

      <main id="main-content" className="flex-1 overflow-y-auto py-1.5 px-3 sm:py-2.5 sm:px-6 custom-scrollbar bg-slate-50 dark:bg-[#090d16] transition-colors">
        <div className="max-w-4xl mx-auto space-y-2 sm:space-y-3">
          
          <div className="text-center bg-white dark:bg-[#0c0c10] border border-slate-200 dark:border-slate-800 rounded-xl py-1.5 px-3 sm:py-2 sm:px-4 shadow-sm">
            <h1 className="text-base sm:text-lg font-extrabold mb-0.5 tracking-tight text-slate-900 dark:text-slate-100">
              Turn your idea into a <span className="text-emerald-600 font-bold">landing page</span> — instantly
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-[10px] sm:text-xs font-semibold">Built smarter with <span className="text-emerald-600 font-bold">Saiba Builder</span></p>
          </div>

          {/* Compact Tabbed Navigation Wizard */}
          <div className="bg-white dark:bg-[#0c0c10] border border-slate-200 dark:border-slate-800 p-1.5 sm:p-2 rounded-xl shadow-sm sticky top-0 z-40 bg-opacity-95 dark:bg-opacity-95 backdrop-blur-md transition-all">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center px-1">
                <span className="text-[8px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                  SABIBA BUILDER PROGRESS
                </span>
                <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-tight">
                  Langkah {FORM_TABS.findIndex(t => t.id === activeFormTab) + 1} dari {FORM_TABS.length}
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${((FORM_TABS.findIndex(t => t.id === activeFormTab) + 1) / FORM_TABS.length) * 100}%` }}
                />
              </div>
              
              {/* 6 Grid items: 2 rows of 3 columns on mobile, 1 row of 6 columns on desktop */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 pt-0.5 px-0.5">
                {FORM_TABS.map((tab) => {
                  const isSelected = activeFormTab === tab.id;
                  return (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => {
                        setActiveFormTab(tab.id);
                        document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-lg text-[10px] sm:text-xs transition-all duration-200 active:scale-95 border-2 text-center h-full min-h-[44px] ${isSelected ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border-emerald-600 shadow-md shadow-emerald-600/10' : 'bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 border-slate-100 dark:border-slate-800'}`}
                    >
                      <span className="font-extrabold tracking-tight leading-tight">{tab.shortLabel}</span>
                      <span className={`text-[8px] font-bold uppercase tracking-wider mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>{tab.id === 'ai' ? 'Auto-Fill' : 'Isi Form'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section: AI Magic Builder */}
          {activeFormTab === 'ai' && (
            <div className="pro-card p-4 sm:p-6 bg-emerald-50/10 border-emerald-100/30 relative group animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-105">
                  <Wand2 size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 leading-tight">AI Magic Builder</h3>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Instant Data Fill & Sourcing Hub</span>
                </div>
              </div>

              {/* FIRST CONTAINER: ACUAN & LANDASAN COPYWRITING (BLUEPRINT) */}
              <div className="p-4 sm:p-5 bg-slate-50 dark:bg-[#09090d]/60 border border-slate-200/65 dark:border-slate-800 rounded-2.5xl mb-4 text-left shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-slate-850 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
                    🎯 ACUAN UTAMA: Landasan & Strategi Copywriting (Blueprint)
                  </span>
                  <span className="text-[8px] uppercase font-black bg-emerald-105 dark:bg-emerald-950 text-emerald-805 dark:text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-300/30">
                    Acuan Awal
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mb-4 leading-normal">
                  Pilih formula psikologi, spesialisasi, dan kepribadian bahasa di bawah sebelum AI merancang halaman penawaran Anda.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-left">
                  {/* Select 1: Framework Copywriting (Moved from Step 2 to Step 1 Acuan Awal!) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      📋 1. Model Framework
                    </label>
                    <select
                      value={formData.framework}
                      onChange={(e) => setFormData(p => ({ ...p, framework: e.target.value }))}
                      className="bg-white dark:bg-[#0c0c12] border border-slate-200/60 dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-850 dark:text-slate-205 cursor-pointer outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-bold"
                    >
                      {Object.keys(FRAMEWORKS).map((f) => (
                        <option key={f} value={f}>
                          {f} ({FRAMEWORKS[f].description.slice(0, 30)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select 2: Gaya Copywriting (Style) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      ⚡ 2. Gaya Copywriting
                    </label>
                    <select
                      value={formData.selectedBrains[0] || 'balanced'}
                      onChange={(e) => setFormData(p => ({ ...p, selectedBrains: [e.target.value] }))}
                      className="bg-white dark:bg-[#0c0c12] border border-slate-200/60 dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-850 dark:text-slate-205 cursor-pointer outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-bold"
                    >
                      <option value="balanced">🔥 Balanced</option>
                      <option value="hardsell">⚡ Hard Sell</option>
                      <option value="emotional">💖 Emotional</option>
                      <option value="professional">📊 Professional</option>
                    </select>
                  </div>

                  {/* Select 3: Gaya Bahasa (Tone) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      🗣️ 3. Gaya Bahasa (Tone)
                    </label>
                    <select
                      value={formData.selectedTone}
                      onChange={(e) => setFormData(p => ({ ...p, selectedTone: e.target.value }))}
                      className="bg-white dark:bg-[#0c0c12] border border-slate-200/60 dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-850 dark:text-slate-205 cursor-pointer outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-bold"
                    >
                      {TONE_OPTIONS.map((t) => (
                        <option key={t.val} value={t.val}>
                          {t.emoji} {t.val}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select 4: Spesialis AI (Persona) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      🧠 4. Spesialis Persona
                    </label>
                    <select
                      value={formData.copywriterPersona}
                      onChange={(e) => setFormData(p => ({ ...p, copywriterPersona: e.target.value }))}
                      className="bg-white dark:bg-[#0c0c12] border border-slate-200/60 dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-850 dark:text-slate-205 cursor-pointer outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all font-bold"
                    >
                      {PERSONA_OPTIONS.map((per) => (
                        <option key={per.val} value={per.val}>
                          {per.emoji} {per.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Subinfo Line of Chosen Framework & Persona */}
                <div className="mt-3.5 pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-450 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>ℹ️ <strong>Formula:</strong> {FRAMEWORKS[formData.framework]?.description || "Acuan Penulisan"}</span>
                  <span className="hidden sm:inline">|</span>
                  <span>🕵️‍♂️ <strong>Spesialis:</strong> {PERSONA_OPTIONS.find(p => p.val === formData.copywriterPersona)?.desc || "Otomatisasi"}</span>
                </div>
              </div>

              {/* SECOND CONTAINER: MAIN PROMPT INPUT AREA */}
              <div className="p-5 bg-gradient-to-br from-amber-500/15 via-yellow-500/10 to-transparent dark:from-amber-500/10 dark:via-yellow-500/5 dark:to-transparent border-[3px] border-amber-400 dark:border-amber-500/50 rounded-2.5xl flex flex-col gap-3 shadow-xl">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-amber-200/50 dark:border-amber-900/50 pb-2.5">
                  <span className="text-xs sm:text-xs font-black uppercase tracking-wider text-amber-800 bg-amber-100 dark:text-amber-300 dark:bg-amber-950 px-3 py-1.5 rounded-lg flex items-center gap-2 border border-amber-300/40">
                    🚀 KOLOM UTAMA: Deskripsi & Ide Produk Anda
                  </span>
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md">
                    ✨ AI Otomatis Merumuskan yang Terbaik Jika Dikosongkan
                  </span>
                </div>
                
                <textarea 
                  value={aiPromptInput}
                  onChange={(e) => setAiPromptInput(e.target.value)}
                  rows={4}
                  placeholder="Berikan deskripsi detail produk Anda di sini...&#10;&#10;Contoh:&#10;Nama: CryptoPro Academy&#10;Tipe: Kursus video online mentoring crypto selama 30 hari untuk pemula yang ingin belajar membaca chart candlestick dari nol."
                  className="w-full px-4 py-3 bg-white dark:bg-[#0c0c10] border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all resize-y custom-scrollbar text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500" 
                />

                {/* PUSAT BAHAN KONTEN & MULTI-DATA (INSTANT DATA HUB) */}
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-3.5 text-left">
                  <div className="flex flex-col gap-1 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <span className="text-xs font-black flex items-center gap-1.5 text-amber-750 dark:text-amber-405">
                      🔗 HUB MULTI-SUMBER DATA (BAHAN SALINAN)
                    </span>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Tambahkan tautan website/kompetitor, caption/postingan sosial media (IG, FB, TikTok, dll) atau upload materi gambar promosi (carousel/poster). AI mumpuni membaca semuanya sekaligus!
                    </p>
                  </div>

                  {/* List of Added URLs */}
                  {instantUrls.length > 0 && (
                    <div className="space-y-2">
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tautan Referensi Terhubung ({instantUrls.length})</h5>
                      <div className="grid gap-2">
                        {instantUrls.map((item, idx) => (
                          <div 
                            key={item.id}
                            className="bg-white dark:bg-[#0c0c10] border border-slate-100 dark:border-slate-800 p-3 rounded-xl flex flex-col gap-2 relative shadow-sm text-left"
                          >
                            <div className="flex items-start justify-between gap-2 flex-wrap sm:flex-nowrap">
                              <div className="flex items-center gap-2">
                                <span className="text-xs">
                                  {item.type === 'website' ? '🌐' : item.type === 'medsos' ? '📱' : '📁'}
                                </span>
                                <span className="text-[10px] font-black uppercase bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300">
                                  {item.type}
                                </span>
                                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate max-w-[150px] sm:max-w-[250px]" title={item.title}>
                                  {item.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
                                <button
                                  type="button"
                                  onClick={() => triggerScrapeUrl(item.id, item.url)}
                                  disabled={item.isScraping}
                                  className="text-[10px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-2 py-1 rounded font-bold cursor-pointer transition-all flex items-center gap-1 border-none"
                                >
                                  {item.isScraping ? (
                                    <>
                                      <span className="animate-spin inline-block w-2.5 h-2.5 border border-amber-600 border-t-transparent rounded-full" />
                                      <span>Scraping...</span>
                                    </>
                                  ) : (
                                    <>⚡ Ambil Teks</>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveEditingUrlId(activeEditingUrlId === item.id ? null : item.id)}
                                  className="text-[10px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded font-bold cursor-pointer border-none"
                                >
                                  {activeEditingUrlId === item.id ? 'Tutup' : '📝 Detail'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeInstantUrl(item.id)}
                                  className="text-[10px] text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-1.5 py-1 rounded cursor-pointer font-bold border-none"
                                >
                                  ❌ Hapus
                                </button>
                              </div>
                            </div>

                            <div className="text-[9px] text-slate-400 dark:text-slate-500 font-mono truncate select-all">
                              {item.url}
                            </div>

                            {/* Editable Manual Content / Scraped text */}
                            {(activeEditingUrlId === item.id || item.content) && (
                              <div className="mt-1 flex flex-col gap-1 border-t border-dashed border-slate-100 dark:border-slate-800 pt-2 animate-fade-in text-left">
                                <label className="text-[9px] font-bold text-slate-400 uppercase">
                                  Konten Teks / Caption / Transkrip Flyer ({item.content?.length || 0} karakter)
                                </label>
                                <textarea
                                  value={item.content || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setInstantUrls(prev => prev.map(u => u.id === item.id ? { ...u, content: val } : u));
                                  }}
                                  rows={3}
                                  placeholder="Metode penulisan / info dari postingan sosial media atau teks promosi..."
                                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-1 focus:ring-amber-500 text-slate-700 dark:text-slate-200 resize-y"
                                />
                                <p className="text-[8px] text-slate-400 leading-normal">
                                  Anda dapat langsung menempel teks caption atau teks flyer promosi Anda secara bebas di atas!
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Form to Add New URL Source */}
                  {isUrlPanelOpen ? (
                    <div className="bg-white dark:bg-[#0c0c10] border-2 border-amber-500/20 p-4 rounded-xl flex flex-col gap-3 animate-fade-in relative text-left">
                      <button 
                        type="button" 
                        onClick={() => setIsUrlPanelOpen(false)}
                        className="absolute top-2.5 right-2.5 text-slate-400 hover:text-slate-600 bg-transparent cursor-pointer border-none text-sm font-bold"
                      >
                        ✕
                      </button>
                      <h6 className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                        Tambah Link Referensi Instan (Website / Sosmed)
                      </h6>

                      <div className="grid gap-2 text-left">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase">Alamat URL website/postingan</label>
                          <input
                            type="url"
                            placeholder="https://www.instagram.com/p/... atau https://kompetitor.co/produk"
                            value={newUrlInput}
                            onChange={(e) => setNewUrlInput(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-left">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-bold text-slate-500 uppercase">Tipe Sumber</label>
                            <select
                              value={newUrlType}
                              onChange={(e) => setNewUrlType(e.target.value as any)}
                              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
                            >
                              <option value="website">🌐 Website (Landing/Kompetitor)</option>
                              <option value="medsos">📱 Media Sosial (Caption/Postingan)</option>
                              <option value="other">📁 Lainnya</option>
                            </select>
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-bold text-slate-500 uppercase">Label / Nama (Opsional)</label>
                            <input
                              type="text"
                              placeholder="Contoh: Postingan TikTok Jualan"
                              value={newUrlDesc}
                              onChange={(e) => setNewUrlDesc(e.target.value)}
                              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 text-left">
                          <div className="flex items-center justify-between">
                            <label className="text-[9px] font-bold text-slate-500 uppercase">Isi Konten / Caption / Salinan Brosur (Opsional)</label>
                            <span className="text-[8px] bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold uppercase">Sangat Recomended</span>
                          </div>
                          <textarea
                            placeholder="Salin/tempel materi caption produk, transkrip video reels, atau detail brosur di sini untuk jaminan akurasi tinggi..."
                            value={newUrlManualContent}
                            onChange={(e) => setNewUrlManualContent(e.target.value)}
                            rows={3}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-200 resize-y"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button 
                          type="button" 
                          onClick={() => setIsUrlPanelOpen(false)}
                          className="px-3 py-1.5 text-xs font-bold text-slate-500 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg cursor-pointer border-none"
                        >
                          Batal
                        </button>
                        <button 
                          type="button" 
                          onClick={addInstantUrl}
                          className="px-4 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-lg cursor-pointer flex items-center gap-1.5 shadow-sm border-none"
                        >
                          <span>➕ Tambah Sumber</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsUrlPanelOpen(true)}
                      className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white rounded-xl cursor-pointer text-xs font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all border-none outline-none"
                    >
                      <span>➕ Tautkan Sumber Link Website / Media Sosial</span>
                    </button>
                  )}

                  {/* Multi-Image uploading */}
                  <div className="border-t border-dashed border-slate-250 dark:border-slate-800 pt-3 text-left">
                    <div className="flex flex-col gap-1 mb-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-705 dark:text-slate-300">
                          🖼️ Tambah Gambar Tambahan (Multi-Gambar, Flyer, Slide Sosmed) ({extraBriefImages.length})
                        </span>
                        <span className="text-[8px] uppercase font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded">Carousel/Poster</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <input 
                          type="file" 
                          id="ai-brief-extra-images" 
                          accept="image/*"
                          multiple
                          onChange={handleAddExtraBriefImages}
                          className="hidden"
                        />
                        <label 
                          htmlFor="ai-brief-extra-images"
                          className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-slate-300 border-dashed hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-700 rounded-xl cursor-pointer text-xs font-bold select-none transition-all text-slate-700 dark:text-slate-300"
                        >
                          <ImageIcon size={12} />
                          <span>Pilih Visual Sosmed</span>
                        </label>
                      </div>

                      {extraBriefImages.map((img) => (
                        <div key={img.id} className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-1.5 rounded-lg shadow-sm animate-fade-in relative group">
                          <img 
                            src={img.preview} 
                            alt="visual carousel material element" 
                            className="w-10 h-10 object-cover rounded border border-slate-100"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex flex-col text-left max-w-[80px]">
                            <span className="text-[8px] font-bold text-slate-700 dark:text-slate-300 truncate" title={img.name}>{img.name}</span>
                            <button 
                              type="button" 
                              onClick={() => {
                                setExtraBriefImages(prev => prev.filter(item => item.id !== img.id));
                                showToast("Materi visual dihapus.", "info");
                              }}
                              className="text-[8px] text-rose-500 hover:text-rose-600 font-bold block cursor-pointer text-left bg-transparent border-none mt-0.5"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Single Image & PDF Attachment Box */}
                <div className="grid md:grid-cols-2 gap-3.5 text-left">
                  {/* Single Image */}
                  <div className="flex flex-col gap-2 bg-emerald-50/20 dark:bg-emerald-950/10 p-3.5 rounded-xl border border-dashed border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-50/30 transition-all text-left">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      📷 Dokumen Gambar Penawaran (Logo / Box / Mockup)
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <input 
                        type="file" 
                        id="ai-brief-image-upload" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (!file.type.startsWith('image/')) {
                            showToast("Format file tidak didukung. Harap pilih gambar.", "error");
                            return;
                          }
                          if (file.size > 5 * 1024 * 1024) {
                            showToast("Ukuran gambar terlalu besar (Maks 5MB).", "warning");
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const resultStr = event.target?.result as string;
                            const base64Data = resultStr.split(',')[1];
                            setAiBriefImage({
                              mimeType: file.type,
                              data: base64Data,
                              preview: resultStr
                            });
                            showToast("Gambar terlampir!", "success");
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                      <label 
                        htmlFor="ai-brief-image-upload"
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer text-xs font-bold shadow-sm select-none transition-all border-none"
                      >
                        <ImageIcon size={12} />
                        <span>{aiBriefImage ? 'Ganti' : 'Pilih Gambar'}</span>
                      </label>

                      {aiBriefImage && (
                        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-950 p-1 rounded-lg shadow-sm animate-fade-in relative text-left">
                          <img 
                            src={aiBriefImage.preview} 
                            alt="Brief attachment preview" 
                            className="w-7 h-7 object-cover rounded border border-slate-100"
                            referrerPolicy="no-referrer"
                          />
                          <button 
                            type="button" 
                            onClick={() => {
                              setAiBriefImage(null);
                              showToast("Satu gambar deskripsi dihapus.", "info");
                            }}
                            className="text-[8px] text-rose-500 hover:text-rose-600 font-bold block cursor-pointer bg-transparent border-none px-1"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* PDF Upload */}
                  <div className="flex flex-col gap-2 bg-blue-50/20 dark:bg-blue-950/10 p-3.5 rounded-xl border border-dashed border-blue-200 dark:border-blue-800/80 hover:bg-blue-50/30 transition-all text-left">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      📄 Dokumen File PDF / Buku Putih Materi Produk
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <input 
                        type="file" 
                        id="ai-brief-pdf-upload" 
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
                            showToast("Format file tidak didukung. Harap pilih dokumen PDF.", "error");
                            return;
                          }
                          if (file.size > 8 * 1024 * 1024) {
                            showToast("Ukuran PDF terlalu besar (Maks 8MB).", "warning");
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const buffer = event.target?.result as ArrayBuffer;
                            const extractedText = extractTextFromPdfBuffer(buffer);
                            
                            setAiBriefPdf({
                              name: file.name,
                              size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
                              textContent: extractedText || `Dokumen PDF berisi ${file.name} referensi desain.`
                            });
                            showToast("Dokumen PDF berhasil ditautkan!", "success");
                            alert(`✅ DOKUMEN PDF BERHASIL DITAUTKAN!\n\nNama file: "${file.name}"\n\nTeks deskripsi referensi dari PDF Anda telah berhasil dimuat.`);
                          };
                          reader.readAsArrayBuffer(file);
                        }}
                        className="hidden"
                      />
                      <label 
                        htmlFor="ai-brief-pdf-upload"
                        className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl cursor-pointer text-xs font-bold shadow-sm select-none transition-all border-none"
                      >
                        <FileText size={12} />
                        <span>{aiBriefPdf ? 'Ganti' : 'Pilih PDF'}</span>
                      </label>

                      {aiBriefPdf && (
                        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-blue-100 dark:border-blue-950 p-1.5 rounded-lg shadow-sm animate-fade-in text-left">
                          <span className="text-xs">📄</span>
                          <span className="text-[8px] font-bold text-slate-700 dark:text-slate-300 truncate max-w-[80px]" title={aiBriefPdf.name}>{aiBriefPdf.name}</span>
                          <button 
                            type="button" 
                            onClick={() => {
                              setAiBriefPdf(null);
                              showToast("Dokumen PDF dihapus.", "info");
                            }}
                            className="text-[8px] text-rose-500 hover:text-rose-600 font-bold block cursor-pointer bg-transparent border-none px-1"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECOND CONTAINER: COLLAPSIBLE ADVANCED COPYWRITING CONFIG */}
              <div className="mt-4 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-all shadow-md">
                <button
                  type="button"
                  onClick={() => setIsCopywritingConfigOpen(!isCopywritingConfigOpen)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all bg-transparent border-none cursor-pointer outline-none select-none"
                >
                  <div className="flex flex-col gap-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                        ⚙️ KUSTOMISASI: Gaya, Nada Bahasa & Persona AI
                      </span>
                      <span className="text-[8px] uppercase font-black bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-450 px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700">
                        Opsional
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span className="text-[9px] font-bold px-2 py-0.5 bg-emerald-100/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 rounded-md">
                        Style: {formData.selectedBrains.map(b => b.toUpperCase()).join(', ')}
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 bg-blue-100/60 dark:bg-blue-950/30 text-blue-800 dark:text-blue-400 rounded-md">
                        Nada/Tone: {formData.selectedTone}
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 bg-purple-100/60 dark:bg-purple-950/30 text-purple-800 dark:text-purple-400 rounded-md">
                        Persona AI: {PERSONA_OPTIONS.find(p => p.val === formData.copywriterPersona)?.label || formData.copywriterPersona || "Default"}
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-slate-450 hover:text-emerald-600 transition-colors">
                      {isCopywritingConfigOpen ? 'Sembunyikan' : 'Kustomisasi'}
                    </span>
                    <ChevronDown size={14} className={`transition-transform duration-200 ${isCopywritingConfigOpen ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {isCopywritingConfigOpen && (
                  <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0c0c10]/30 flex flex-col gap-5 animate-fade-in text-left">
                    {/* Copywriting Style Choices */}
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Gaya Copywriting (Copywriting Style)</h4>
                        <p className="text-[10px] text-slate-550 dark:text-slate-400">Pilih bagaimana cara halaman penawaran berkomunikasi langsung kepada pembeli</p>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {[
                          { value: 'hardsell', icon: '⚡', title: 'Hard Sell', desc: 'Direct, fokus urgensi cepat & diskon penutup.', tooltip: 'Langsung & agresif mengejar konversi', color: 'emerald' },
                          { value: 'emotional', icon: '💖', title: 'Emotional', desc: 'Storytelling personal, memicu simpati hangat pembeli.', tooltip: 'Membangun kedekatan dan hubungan batin', color: 'pink' },
                          { value: 'professional', icon: '📊', title: 'Professional', desc: 'Rapi, logis, menyajikan fakta & data terstruktur.', tooltip: 'Sangat cocok untuk produk bernilai tinggi atau B2B', color: 'blue' },
                          { value: 'balanced', icon: '🔥', title: 'Balanced', desc: 'Sinergi penuh emosional, fakta rasional, & urgensi hardsell.', tooltip: 'Formulasi seimbang serbaguna', color: 'orange' }
                        ].map((styleItem) => {
                          const isSelected = formData.selectedBrains.includes(styleItem.value);
                          return (
                            <div 
                              key={styleItem.value}
                              title={styleItem.tooltip}
                              onClick={() => {
                                setFormData(prev => {
                                  const current = [...prev.selectedBrains];
                                  const index = current.indexOf(styleItem.value);
                                  if (index > -1) {
                                    return { ...prev, selectedBrains: current.filter(b => b !== styleItem.value) };
                                  } else {
                                    return { ...prev, selectedBrains: [...current, styleItem.value] };
                                  }
                                });
                              }}
                              className={`p-3 rounded-xl border-2 transition-all cursor-pointer relative group flex flex-col gap-1 ${isSelected ? `border-emerald-600 bg-emerald-50/30 shadow-md` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c0c12]/60 hover:bg-white dark:hover:bg-[#0c0c12]'}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xl">{styleItem.icon}</span>
                                <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300'}`}>
                                  {isSelected && <Check size={7} className="text-white" />}
                                </div>
                              </div>
                              <h5 className="font-bold text-slate-800 dark:text-slate-200 text-[11px] mt-1.5">{styleItem.title}</h5>
                              <p className="text-[9px] text-slate-400 dark:text-slate-550 leading-tight flex-1">{styleItem.desc}</p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Live Suggestion Preview */}
                      <div className="p-3 bg-white/40 dark:bg-black/20 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col gap-1 text-left">
                        <div className="flex items-center gap-1.5">
                          <Play size={10} className="text-emerald-600 fill-emerald-600" />
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Arus Refrensi Visual Headline</span>
                        </div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 italic">" {getSampleHeadline(formData.selectedBrains)} "</p>
                      </div>
                    </div>

                    {/* Copywriting Tone Options */}
                    <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col gap-2.5 text-left animate-fade-in">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Gaya Bahasa Copywriting (Tone Selection)</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Pilih nada suara dan kepribadian bahasa dari landing page Anda</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-left">
                        {TONE_OPTIONS.map((tone) => (
                          <div 
                            key={tone.val}
                            onClick={() => setFormData(p => ({ ...p, selectedTone: tone.val }))}
                            className={`p-2.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-1 relative overflow-hidden ${formData.selectedTone === tone.val ? 'border-emerald-600 bg-emerald-50/30' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c0c12]/60 hover:bg-white dark:hover:bg-[#0c0c12]'}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-base">{tone.emoji}</span>
                              {tone.badge && (
                                <span className="text-[6px] font-black uppercase px-1 bg-emerald-600 text-white rounded">{tone.badge}</span>
                              )}
                            </div>
                            <h5 className="font-bold text-[10px] text-slate-800 dark:text-slate-200 truncate mt-1">{tone.val}</h5>
                            <p className="text-[8px] text-slate-400 dark:text-slate-500 line-clamp-2 leading-tight">{tone.detail}</p>
                            {formData.selectedTone === tone.val && (
                              <div className="absolute -bottom-1 -right-1 text-emerald-600 opacity-20">
                                 <Check size={20} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Copywriter Persona Options */}
                    <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col gap-2.5 text-left animate-fade-in">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">Spesialis Penulisan AI (Copywriter Persona)</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Pilih spesialisasi ekspertise AI dalam merancang landing page ini</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 text-left">
                        {PERSONA_OPTIONS.map((per) => (
                          <div 
                            key={per.val}
                            onClick={() => setFormData(p => ({ ...p, copywriterPersona: per.val }))}
                            className={`p-2.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-1 relative overflow-hidden ${formData.copywriterPersona === per.val ? 'border-emerald-600 bg-emerald-50/30' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c0c12]/60 hover:bg-white dark:hover:bg-[#0c0c12]'}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-base">{per.emoji}</span>
                            </div>
                            <h5 className="font-bold text-[10px] text-slate-800 dark:text-slate-200 line-clamp-1 mt-1">{per.label}</h5>
                            <p className="text-[8px] text-slate-400 dark:text-slate-550 line-clamp-2 leading-tight">{per.desc}</p>
                            {formData.copywriterPersona === per.val && (
                              <div className="absolute -bottom-1 -right-1 text-emerald-600 opacity-20">
                                 <Check size={20} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ACTION CALLOUT FOR AUTO-FILL GENERATOR */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 bg-white/60 dark:bg-[#0c0c10]/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60">
                <p className="text-[11px] text-slate-500 max-w-lg leading-relaxed text-left">
                  💡 <strong>Fungsi Ajaib:</strong> Saiba akan otomatis menganalisis brief produk & materi di atas, merumuskan psikologi penawaran terbaik, lalu mengisi seluruh formulir landing page Anda secara komplit!
                </p>
                <button 
                  onClick={handleAiMagic} 
                  disabled={isLoading} 
                  className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm disabled:opacity-50 shrink-0 border-none cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Spinner />
                      <span>Sedang Merumuskan...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Isi Form Otomatis</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-6 pb-12">
            
            {activeFormTab === 'strategy' && (
              <div className="space-y-6 animate-fade-in">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white px-1">Saiba <span className="text-emerald-600">Landing Builder</span> 🚀</h1>
                
                {/* Tombol Sinkronisasi Cepat (Form ➔ Preview) */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-800 dark:to-teal-700 text-white rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3 border border-emerald-400/20">
                  <div className="space-y-0.5 text-left w-full sm:w-auto">
                    <span className="text-[9px] font-black uppercase text-emerald-200 tracking-wider bg-emerald-700/60 px-2 py-0.5 rounded-md">Sinkronisasi</span>
                    <h4 className="text-xs font-black text-white">Perbarui preview setelah ubah isi form?</h4>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => handleGenerate()} 
                    disabled={isLoading}
                    className="w-full sm:w-auto px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-800 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer border-none"
                  >
                    {isLoading ? <Spinner /> : <RefreshCw size={12} className="animate-spin-slow" />}
                    <span>SINKRONKAN</span>
                  </button>
                </div>

              <div className="pro-card p-0 overflow-hidden border-2 border-slate-100 transition-all duration-300">
                <div 
                  onClick={() => setIsAdvancedMode(!isAdvancedMode)}
                  className="px-8 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between cursor-pointer group"
                >
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <Zap size={14} className="text-emerald-400" /> SECTION 01: Strategy & Framework
                  </h3>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                       <span className={`text-[10px] font-black uppercase transition-all ${isAdvancedMode ? 'text-emerald-400' : 'text-slate-500'}`}>Advanced Mode</span>
                       <div className={`w-8 h-4 rounded-full relative transition-all ${isAdvancedMode ? 'bg-emerald-600' : 'bg-slate-700'}`}>
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isAdvancedMode ? 'right-0.5' : 'left-0.5'}`} />
                       </div>
                    </div>
                    <ChevronDown size={16} className={`text-slate-500 transition-transform duration-300 ${isAdvancedMode ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {isAdvancedMode ? (
                  <div className="p-8 space-y-10 animate-fade-in">
                    
                    {/* 1.1 Product Type (Grid Layout) */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 border-l-4 border-emerald-600 rounded-r-lg">
                        <label className="text-[11px] font-black uppercase tracking-widest text-slate-700">1.1 Tipe Produk Utama</label>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {PRODUCT_TYPES.map(type => (
                          <div 
                            key={type.val} 
                            onClick={() => setFormData(p => ({ ...p, productType: type.val }))}
                            className={`p-4 border border-slate-100 rounded-xl cursor-pointer transition-all hover:bg-slate-50 flex flex-col gap-2 ${formData.productType === type.val ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/10' : 'bg-white'}`}
                          >
                            <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md self-start ${type.color || 'bg-slate-100 text-slate-600'}`}>
                              {type.badge}
                            </span>
                            <div>
                              <h4 className="font-bold text-xs text-slate-800">{type.val}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{type.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Sub-Category (Dynamic Based on Product Type) */}
                      {formData.productType && PRODUCT_CATEGORIES[formData.productType] && (
                        <div className="space-y-4 pt-2 animate-fade-in">
                          <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                            <label className="text-[11px] font-black uppercase tracking-widest text-blue-700">Pilih Kategori {formData.productType}</label>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {PRODUCT_CATEGORIES[formData.productType].map(cat => (
                              <button 
                                key={cat} 
                                type="button" 
                                onClick={() => setFormData(p => ({ ...p, category: cat }))}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all ${formData.category === cat ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-500 border-slate-100 hover:border-emerald-400'}`}
                              >
                                {cat}
                              </button>
                            ))}
                            <button 
                              type="button" 
                              onClick={() => setFormData(p => ({ ...p, category: "Lainnya" }))}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all ${formData.category === "Lainnya" ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-500 border-slate-100 hover:border-emerald-400'}`}
                            >
                              Lainnya / Custom
                            </button>
                          </div>

                          {/* Custom Category Input */}
                          {formData.category === "Lainnya" && (
                            <div className="mt-3 animate-slide-up">
                              <input 
                                name="categoryCustom"
                                value={formData.categoryCustom}
                                onChange={handleInputChange}
                                placeholder="Input kategori produk manual di sini..."
                                className="w-full px-4 py-2 text-xs bg-white border border-emerald-200 rounded-lg outline-none focus:ring-2 ring-emerald-500/10 placeholder:text-slate-300"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-6">
                      {/* 1.2 Purpose (Super Lengkap 35+) */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg">
                          <label className="text-[11px] font-black uppercase tracking-widest text-emerald-700">1.2 Tujuan Landing Page (35+ Options)</label>
                        </div>
                        <select name="purpose" value={formData.purpose} onChange={handleInputChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none appearance-none cursor-pointer">
                          {Object.entries(PURPOSES).map(([group, opts]) => (
                            <optgroup key={group} label={group}>
                              {opts.map(o => <option key={o} value={o}>{o}</option>)}
                            </optgroup>
                          ))}
                        </select>

                        {/* Quick Pick (Top 10) */}
                        <div className="flex flex-wrap gap-2 mt-2">
                           {["Jual Produk", "Lead Generation / Kumpul Leads", "Sales Course", "Product Showcase", "SaaS Product Page", "Webinar Opt-in", "Booking / Appointment", "Waiting List Page", "Early Access Waitlist", "Branding / Awareness"].map(q => (
                             <button 
                               key={q} 
                               type="button" 
                               onClick={() => setFormData(p => ({ ...p, purpose: q }))}
                               className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all ${formData.purpose === q ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400'}`}
                             >
                               {q}
                             </button>
                           ))}
                        </div>
                      </div>

                      {/* 1.3 Framework (19 Pro Frameworks) */}
                      <div className="space-y-4 pt-2">
                        <div className="flex items-center gap-3 px-4 py-2 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
                          <label className="text-[13px] font-black uppercase tracking-widest text-amber-800">1.3 Framework Copywriting (19 Pro Frameworks)</label>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                           {Object.keys(FRAMEWORKS).map(f => (
                             <div 
                               key={f}
                               onClick={() => setFormData(p => ({ ...p, framework: f }))}
                               className={`p-3.5 border rounded-xl cursor-pointer transition-all ${formData.framework === f ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/15' : 'bg-white border-slate-200 hover:bg-slate-50'}`}
                             >
                               <h4 className={`text-xs font-black px-2 py-0.5 rounded-md w-fit mb-1.5 ${FRAMEWORKS[f].color}`}>
                                 {f}
                               </h4>
                               <p className="text-[11px] font-bold text-slate-700 line-clamp-1">{FRAMEWORKS[f].description}</p>
                             </div>
                           ))}
                        </div>
                      </div>

                      {/* 1.3.1 Pilihan Mode Copywriting - 2 Mode Synergy */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg">
                          <label className="text-[13px] font-black uppercase tracking-widest text-emerald-800">1.3.1 Sinergi Mode Copywriting (Meningkatkan Damage Konversi)</label>
                        </div>
                        <p className="text-xs md:text-sm text-slate-800 font-bold leading-normal">
                          Pilih gaya damage penulisan untuk framework Anda. Mode yang Anda pilih akan berkolaborasi secara otomatis agar konten saling menguatkan, to-the-point, dan menusuk emosi pembeli:
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            {
                              mode: 'kilat',
                              title: 'Mode Kilat & To-The-Point',
                              sub: 'High Damage & Singkat',
                              desc: 'Sangat punchy, langsung menusuk ke inti benefit produk tanpa basa-basi berbelit. Sangat disukai oleh audiens modern yang ingin hemat waktu.',
                              icon: '⚡',
                              color: 'border-amber-500 bg-amber-50/10'
                            },
                            {
                              mode: 'hipnotis',
                              title: 'Mode Hipnotis & Edukatif',
                              sub: 'Deep Persuasion & Emosional',
                              desc: 'Mendidik prospek secara mendalam, menyentuh titik frustrasi (pain points) terbesar mereka, lalu membimbing mereka membayangkan hasil akhir.',
                              icon: '🔮',
                              color: 'border-indigo-500 bg-indigo-50/10'
                            },
                            {
                              mode: 'double_damage',
                              title: 'Sinergi Gabungan (Double Damage)',
                              sub: 'Korelasi Sempurna & Saling Menguatkan',
                              desc: 'REKOMENDASI: Memadukan kecepatan Mode Kilat di bagian visual/headers utama, dilapisi persuasi detail Mode Hipnotis di sela-sela deskripsi produk.',
                              icon: '💥',
                              color: 'border-emerald-500 bg-emerald-50/10'
                            }
                          ].map(item => {
                            const isSel = (formData.frameworkMode || 'double_damage') === item.mode;
                            return (
                              <div
                                key={item.mode}
                                onClick={() => setFormData(p => ({ ...p, frameworkMode: item.mode }))}
                                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all relative flex flex-col gap-2 shadow-sm ${isSel ? 'border-emerald-600 bg-emerald-50/40 ring-4 ring-emerald-500/10' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span className="text-3xl">{item.icon}</span>
                                    <div>
                                      <h4 className="font-extrabold text-sm text-slate-900 leading-tight">{item.title}</h4>
                                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-wide">{item.sub}</span>
                                    </div>
                                  </div>
                                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSel ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300'}`}>
                                    {isSel && <Check size={10} className="text-white font-bold" />}
                                  </div>
                                </div>
                                <p className="text-xs text-slate-700 leading-relaxed font-semibold mt-2">
                                  {item.desc}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* 1.4 Tema Landing Page (25+ Pro Themes) */}
                      <div className="space-y-4 pt-4">
                        <div className="flex items-center gap-3 px-4 py-2 bg-cyan-50 border-l-4 border-cyan-500 rounded-r-lg">
                          <label className="text-[11px] font-black uppercase tracking-widest text-cyan-700">1.4 Tema Landing Page (25+ Pro Themes)</label>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                           {THEMES.map(theme => (
                             <div 
                               key={theme.val}
                               onClick={() => setFormData(p => ({ ...p, themeName: theme.val }))}
                               className={`p-4 border rounded-2xl cursor-pointer transition-all group relative overflow-hidden ${formData.themeName === theme.val ? 'border-emerald-500 bg-emerald-50/30' : 'bg-white border-slate-100 hover:border-emerald-200 hover:bg-slate-50'}`}
                             >
                               <div className={`mb-3 inline-block px-2 py-0.5 rounded-md text-[9px] font-bold tracking-wider ${theme.color}`}>
                                 {theme.badge}
                               </div>
                               <h4 className="text-[13px] font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{theme.val}</h4>
                               <p className="text-[10px] text-slate-400 mt-1">{theme.detail}</p>
                               
                               {formData.themeName === theme.val && (
                                 <div className="absolute top-2 right-2 text-emerald-600">
                                   <CheckCircle2 size={16} />
                                 </div>
                               )}
                             </div>
                           ))}
                        </div>
                      </div>
                      </div>

                    {/* 1.5 Awareness Level */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center gap-3 px-4 py-2 bg-rose-50 border-l-4 border-rose-500 rounded-r-lg">
                        <label className="text-[11px] font-black uppercase tracking-widest text-rose-700">1.5 Target Awareness Level</label>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {AWARENESS_LEVELS.map(lvl => (
                          <div 
                            key={lvl.val} 
                            onClick={() => setFormData(p => ({ ...p, awareness: lvl.val }))}
                            className={`awareness-item p-3 text-center transition-all ${formData.awareness === lvl.val ? 'selected' : ''}`}
                          >
                            <span className={`awareness-badge block mx-auto w-fit mb-1 ${lvl.color || 'bg-rose-50 text-rose-600'}`}>{lvl.badge}</span>
                            <div className="text-[10px] font-bold truncate">{lvl.val}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 1.6 Design Style (30 Pro Styles) */}
                    <div className="space-y-4 pt-2">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-2 bg-violet-50 border-l-4 border-violet-500 rounded-r-lg mb-4">
                        <label className="text-[11px] font-black uppercase tracking-widest text-violet-700">1.6 Design Style (30 Pro Styles)</label>
                        <div className="flex flex-wrap gap-2 items-center">
                          <span className="text-[10px] font-bold text-slate-400">Quick Pick (10 Style Terbaik):</span>
                          {[
                            { label: "Modern", val: "Modern" },
                            { label: "SaaS", val: "SaaS Style" },
                            { label: "Startup", val: "Startup Style" },
                            { label: "Minimal", val: "Minimal" },
                            { label: "Dark Mode", val: "Dark Mode" },
                            { label: "Apple", val: "Apple Style" },
                            { label: "Bento Grid", val: "Bento Grid" },
                            { label: "Framer", val: "Framer Style" },
                            { label: "Premium", val: "Premium" },
                                         ].map(qp => (
                            <button 
                              key={qp.val}
                              type="button"
                              onClick={() => setFormData(p => ({ ...p, designStyle: qp.val }))}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all ${formData.designStyle === qp.val ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400'}`}
                            >
                              {qp.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {DESIGN_STYLES.map(style => (
                          <div 
                            key={style.val}
                            onClick={() => setFormData(p => ({ ...p, designStyle: style.val }))}
                            className={`p-4 border rounded-2xl cursor-pointer transition-all group relative overflow-hidden ${formData.designStyle === style.val ? 'border-emerald-500 bg-emerald-50/30' : 'bg-white border-slate-100 hover:border-emerald-200 hover:bg-slate-50'}`}
                          >
                            <div className={`mb-3 inline-block px-2 py-0.5 rounded-md text-[9px] font-bold tracking-wider ${style.color}`}>
                              {style.badge}
                            </div>
                            <h4 className="text-[13px] font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{style.val}</h4>
                            <p className="text-[10px] text-slate-400 mt-1">{style.detail}</p>
                            
                            {formData.designStyle === style.val && (
                              <div className="absolute top-2 right-2 text-emerald-600">
                                <CheckCircle2 size={16} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 bg-slate-50 relative flex flex-col items-center justify-center group overflow-hidden min-h-[180px] border-t border-slate-100">
                    {/* Decorative Colorful Elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                    
                    <div className="flex flex-col items-center gap-4 text-center z-10 animate-fade-in">
                      <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 via-teal-500 to-green-500 rounded-2xl flex items-center justify-center text-white mb-2 shadow-[0_10px_30px_-5px_rgba(16,185,129,0.4)] rotate-3">
                        <Sparkles size={28} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">AI Optimized Strategy</p>
                        <h4 className="text-sm md:text-base font-black italic tracking-tight">
                          <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 bg-clip-text text-transparent">
                            "Gak perlu pusing strateginya, biarkan Saiba yang mengatur semua."
                          </span>
                        </h4>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setIsAdvancedMode(true)}
                        className="mt-4 px-8 py-3 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-emerald-600 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-500/10 transition-all active:scale-95 flex items-center gap-2"
                      >
                        Adjust Manually <Zap size={10} className="fill-emerald-500 text-emerald-500" />
                      </button>
                    </div>
                    
                    {/* Background Tech Watermark */}
                    <div className="absolute left-[-10px] top-1/2 -translate-y-1/2 opacity-[0.02] scale-[2] pointer-events-none group-hover:scale-[2.2] group-hover:rotate-6 transition-transform duration-700 underline">
                       <Zap size={120} />
                    </div>
                  </div>
                )}
              </div>

          {/* Copywriting Checklist Audit Module */}
          {(() => {
            const { frameworkTitle, frameworkItems, personaTitle, personaItems } = getActiveChecklist();
            const totalChecklistItems = frameworkItems.length + personaItems.length;
            const checkedCount = Object.keys(checkedItems).filter(k => {
              const isCurrentFw = k.startsWith(`${frameworkTitle}_fw_`);
              const isCurrentPers = k.startsWith(`${personaTitle}_pers_`);
              return checkedItems[k] && (isCurrentFw || isCurrentPers);
            }).length;
            const scorePercent = totalChecklistItems > 0 ? Math.round((checkedCount / totalChecklistItems) * 100) : 0;

            return (
              <div className="pro-card p-0 overflow-hidden animate-slide-up border-2 border-emerald-500/20 shadow-lg shadow-emerald-50/50" style={{ animationDelay: '0.05s' }}>
                <div className="px-8 py-5 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/30">
                      <CheckSquare size={20} className="text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
                        💡 Saiba Copywriting Audit Checklist
                      </h3>
                      <span className="text-[10px] text-slate-400 font-bold uppercase mt-0.5 tracking-tight block">Audit copywriting Anda dengan standar framework & persona sebelum digenerate</span>
                    </div>
                  </div>
                  
                  {/* Score Progress Circle/Bar */}
                  <div className="flex items-center gap-4 bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-700 self-start md:self-auto">
                    <div className="flex flex-col text-right">
                      <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Audit Readiness</span>
                      <span className="text-xs font-black text-emerald-400">{scorePercent}% Ready</span>
                    </div>
                    <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                        style={{ width: `${scorePercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  <p className="text-xs text-slate-500 italic">
                    Berikut adalah rekomendasi praktik terbaik (best practices) berdasarkan pilihan <strong>Framework {formData.framework || 'PAS'}</strong> dan <strong>Persona {personaTitle}</strong> Anda. Centang poin di bawah satu-persatu setelah Anda mengaudit teks penawaran Anda:
                  </p>

                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Framework Checklist Column */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-3">
                          <span className="px-2 py-0.5 text-[9px] bg-emerald-100 text-emerald-700 rounded-md">Framework</span>
                          Standar {formData.framework || 'PAS'}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {frameworkItems.map((item, idx) => {
                          const itemKey = `${frameworkTitle}_fw_${idx}`;
                          const isChecked = !!checkedItems[itemKey];
                          return (
                            <div 
                              key={itemKey}
                              onClick={() => {
                                setCheckedItems(prev => ({
                                  ...prev,
                                  [itemKey]: !prev[itemKey]
                                }));
                              }}
                              className={`p-3.5 border rounded-2xl cursor-pointer transition-all flex items-start gap-3 select-none ${
                                isChecked 
                                  ? 'bg-emerald-50/40 border-emerald-300 text-slate-700 shadow-sm' 
                                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-350 hover:bg-slate-50/30'
                              }`}
                            >
                              <div className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                                isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                              }`}>
                                {isChecked && <Check size={11} strokeWidth={4} />}
                              </div>
                              <span className="text-[11px] font-bold leading-normal">{item}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Persona Checklist Column */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-3">
                          <span className="px-2 py-0.5 text-[9px] bg-indigo-100 text-indigo-700 rounded-md">Persona</span>
                          Style {personaTitle}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {personaItems.map((item, idx) => {
                          const itemKey = `${personaTitle}_pers_${idx}`;
                          const isChecked = !!checkedItems[itemKey];
                          return (
                            <div 
                              key={itemKey}
                              onClick={() => {
                                setCheckedItems(prev => ({
                                  ...prev,
                                  [itemKey]: !prev[itemKey]
                                }));
                              }}
                              className={`p-3.5 border rounded-2xl cursor-pointer transition-all flex items-start gap-3 select-none ${
                                isChecked 
                                  ? 'bg-indigo-50/30 border-indigo-300 text-slate-700 shadow-sm' 
                                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-350 hover:bg-slate-50/30'
                              }`}
                            >
                              <div className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                                isChecked ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                              }`}>
                                {isChecked && <Check size={11} strokeWidth={4} />}
                              </div>
                              <span className="text-[11px] font-bold leading-normal">{item}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-5 justify-between items-center">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...checkedItems };
                          frameworkItems.forEach((_, idx) => { next[`${frameworkTitle}_fw_${idx}`] = true; });
                          personaItems.forEach((_, idx) => { next[`${personaTitle}_pers_${idx}`] = true; });
                          setCheckedItems(next);
                          showToast("Checklist dicentang semua!", "success");
                        }}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98]"
                      >
                        Centang Semua
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...checkedItems };
                          frameworkItems.forEach((_, idx) => { next[`${frameworkTitle}_fw_${idx}`] = false; });
                          personaItems.forEach((_, idx) => { next[`${personaTitle}_pers_${idx}`] = false; });
                          setCheckedItems(next);
                          showToast("Checklist dikosongkan!", "info");
                        }}
                        className="px-4 py-2 bg-slate-50 hover:bg-red-50 hover:text-red-600 text-slate-400 hover:border-red-200 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] border border-dashed border-slate-200"
                      >
                        Kosongkan
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      🎯 {checkedCount} dr {totalChecklistItems} diperiksa
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
          </div>
          )}

          {activeFormTab === 'details' && (
            <div className="space-y-6 animate-fade-in">
              {/* Section 2: Core Details */}
              <div className="pro-card p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <div className="px-8 py-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
                  <Shield size={16} className="text-emerald-400" /> SECTION 02: Essential Details & Media Assets (Data Utama & Asset Gambar)
                </h3>
              </div>
              <div className="p-8 space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1">Nama Brand / Produk Utama</label>
                  <input name="productName" value={formData.productName} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base font-extrabold outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors" placeholder="Contoh: Saiba Pro" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1">Link URL Logo Brand (Opsional)</label>
                  <div className="flex gap-2">
                    <input name="logoUrl" value={formData.logoUrl} onChange={handleInputChange} className="flex-1 px-5 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors" placeholder="https://..." />
                    <button
                      type="button"
                      onClick={() => openImagePicker('logoUrl', 'Pilih Logo Brand')}
                      className="px-4.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-slate-300 dark:border-slate-755 font-black text-xs sm:text-sm rounded-2xl transition-all text-slate-850 dark:text-slate-200 flex items-center gap-1.5 focus:ring-4 focus:ring-emerald-500/10 cursor-pointer shadow-sm shrink-0"
                    >
                      <ImageIcon size={15} />
                      <span className="hidden sm:inline">Pilih Media</span>
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1 text-emerald-600">Main Headline / Judul Utama (The Hook)</label>
                  <input name="headline" value={formData.headline} onChange={handleInputChange} className="w-full px-5 py-4 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base font-extrabold outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors" placeholder="Gunakan judul halaman penawaran yang sangat mematikan dan bikin audiens stop-scroll..." />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1 text-slate-700 dark:text-slate-300">Subheadline / Penjelas Judul (The Bridge)</label>
                  <textarea name="subheadline" value={formData.subheadline} onChange={handleInputChange} className="w-full px-5 py-3 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base font-semibold outline-none h-24 resize-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors" placeholder="Jelaskan lebih detail tentang nilai atau solusi luar biasa dari apa yang sedang Anda tawarkan..." />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1">Deskripsi & Teks Copywriting Produk (The Bio)</label>
                    <div className={`text-xs font-extrabold px-3 py-1 rounded-full ${trustScoreResult.status === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      Indikator Kata Sensitif: {trustScoreResult.message}
                    </div>
                  </div>
                  <textarea name="desc" value={formData.desc} onChange={handleInputChange} className="w-full px-5 py-4 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base font-semibold outline-none h-44 resize-y custom-scrollbar focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors" placeholder="Tulis atau paste teks copywriting penawaran penunjang Anda di sini..." />
                </div>

                 {/* Real-time automated Copywriting Audit Tool */}
                 <div className="md:col-span-2">
                   <CopywritingAudit 
                     headline={formData.headline} 
                     desc={formData.desc} 
                     framework={formData.framework} 
                     productName={formData.productName}
                     onApplyFix={(field, newValue) => {
                       setFormData(prev => ({
                         ...prev,
                         [field]: newValue
                       }));
                       showToast(`Berhasil menerapkan perbaikan AI pada ${field === 'headline' ? 'Headline' : 'Deskripsi'}!`, "success");
                     }}
                   />
                 </div>

                {/* New Requirements: URL inputs for Specific Product Images and Media assets with explicit age 40+ friendly instructions */}
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1 text-emerald-600">1. URL Link Gambar Produk Utama</label>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block font-bold leading-relaxed">
                     💡 <strong>Konten Penguat:</strong> Link URL ini akan dipajang dengan penekanan visual di sekitar detail penawaran utama, didampingi badge keaslian, fitur utama, atau garansi unik.
                  </span>
                  <div className="flex gap-3 items-center">
                    {formData.productImageUrl && formData.productImageUrl.includes('http') && (
                      <div className="w-16 h-16 rounded-xl border-2 border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 bg-white">
                        <img src={formData.productImageUrl} referrerPolicy="no-referrer" alt="Pratinjau Utama" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                      </div>
                    )}
                    <div className="flex flex-1 gap-2">
                      <input name="productImageUrl" value={formData.productImageUrl || ""} onChange={handleInputChange} className="flex-1 px-5 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-755 text-slate-900 dark:text-white rounded-2xl text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors font-mono" placeholder="Ketik atau paste URL gambar produk di sini..." />
                      <button
                        type="button"
                        onClick={() => openImagePicker('productImageUrl', 'Pilih Gambar Produk Utama')}
                        className="px-4.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-slate-300 dark:border-slate-755 font-black text-xs sm:text-sm rounded-2xl transition-all text-slate-850 dark:text-slate-200 flex items-center gap-1.5 focus:ring-4 focus:ring-emerald-500/10 cursor-pointer shadow-sm shrink-0"
                      >
                        <ImageIcon size={15} />
                        <span className="hidden sm:inline">Pilih Media</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* DYNAMIC MULTI-PRODUCT IMAGES LIST BUILDER */}
                <div className="md:col-span-2 p-6 bg-slate-50 dark:bg-slate-900/60 border-2 border-slate-200 dark:border-slate-800 rounded-3xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <label className="text-sm md:text-base font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                        📸 Daftar Foto / Gambar Produk Tambahan (Bisa Lebih dari 1)
                      </label>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-bold leading-relaxed mt-1">
                        Punya banyak gambar/foto produk? Tambahkan foto detail bahan, variasi warna, fungsi, atau kemasan box eksklusif produk Anda agar AI menyusunnya menjadi galeri yang rapi dan memikat!
                      </p>
                    </div>
                     <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleAiAutoTag}
                        disabled={isAutoTagging}
                        className="px-4 py-3 text-xs font-black text-indigo-700 dark:text-indigo-300 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 border-2 border-indigo-200 dark:border-indigo-800/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-sm shrink-0 cursor-pointer"
                        title="Isi otomatis keterangan lokasi / fungsi foto berdasarkan copywriting landing page"
                      >
                        {isAutoTagging ? (
                          <>
                            <RefreshCw size={14} className="animate-spin text-indigo-500" />
                            <span>Menganalisis...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={14} className="text-indigo-500 fill-indigo-500/20" />
                            <span>AI Auto-Tag</span>
                          </>
                        )}
                      </button>

                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        id="product-images-batch-upload"
                        onChange={handleUploadMultipleProductImages}
                        className="hidden"
                      />
                      <label
                        htmlFor="product-images-batch-upload"
                        className="px-4 py-3 text-xs font-black text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 border-2 border-emerald-200 dark:border-emerald-800/80 rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-sm shrink-0 cursor-pointer"
                        title="Upload beberapa file gambar sekaligus dari komputer Anda"
                      >
                        <Upload size={14} className="text-emerald-500" />
                        <span>Upload Banyak Gambar</span>
                      </label>

                      <button
                        type="button"
                        onClick={addProductImage}
                        className="px-5 py-3 text-xs font-black text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10 shrink-0 cursor-pointer"
                      >
                        <Plus size={16} />
                        <span>Tambah URL Foto</span>
                      </button>
                    </div>
                  </div>

                  {(!formData.productImages || formData.productImages.length === 0) ? (
                    <div className="p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center bg-white dark:bg-slate-900/40">
                      <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold leading-relaxed">
                        Belum ada foto produk tambahan yang dimasukkan. Jika Anda memiliki lebih dari satu foto, klik tombol <strong>"Tambah URL Foto"</strong> di atas.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {formData.productImages.map((img, idx) => (
                        <div key={img.id || idx} className="p-4 bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center shadow-sm hover:border-indigo-400 dark:hover:border-indigo-800 transition-colors">
                          
                          {/* Live Thumbnail Preview */}
                          <div className="w-16 h-16 rounded-xl bg-slate-150 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                            {img.sourceLink && img.sourceLink.includes('http') ? (
                              <img src={img.sourceLink} referrerPolicy="no-referrer" alt={`Pratinjau Tambahan ${idx + 1}`} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                            ) : (
                              <ImageIcon size={24} className="text-slate-400" />
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            <div className="space-y-1">
                              <span className="text-xs font-black text-slate-900 dark:text-slate-200">LINK URL FOTO PRODUK #{idx + 1}</span>
                              <div className="flex gap-1.5 animate-fade-in">
                                <input
                                  type="text"
                                  value={img.sourceLink}
                                  onChange={(e) => handleProductImageChange(idx, 'sourceLink', e.target.value)}
                                  className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-xl text-xs sm:text-sm outline-none focus:border-indigo-600 font-mono font-bold"
                                  placeholder="Paste URL gambar produk tambahan di sini..."
                                />
                                <button
                                  type="button"
                                  onClick={() => openImagePicker('productImages', `Pilih Gambar Tambahan #${idx + 1}`, idx)}
                                  className="px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-slate-300 dark:border-slate-755 rounded-xl transition-all text-slate-850 dark:text-slate-200 flex items-center justify-center cursor-pointer shadow-sm shrink-0"
                                  title="Pilih dari Unsplash atau Drive"
                                >
                                  <ImageIcon size={14} />
                                </button>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <span className="text-xs font-black text-slate-900 dark:text-slate-200 flex items-center gap-1">
                                KETERANGAN LOKASI / FUNGSI FOTO
                              </span>
                              <input
                                type="text"
                                value={img.placement}
                                onChange={(e) => handleProductImageChange(idx, 'placement', e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-xl text-xs sm:text-sm outline-none focus:border-indigo-600 font-bold"
                                placeholder="Contoh: Detail bahan premium, Tampilan varian hitam, Zoom kemasan, dll."
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeProductImage(idx)}
                            className="p-3 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/25 rounded-2xl transition-colors font-bold self-end md:self-center bg-rose-50/50 dark:bg-transparent"
                            title="Hapus foto ini"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1 text-blue-600">2. URL Link Gambar Poster / Flyer Pendukung</label>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block font-bold leading-relaxed">
                     💡 <strong>Materi Promo:</strong> Bagus untuk menaruh infografis benefit, brosur cetak digital, booklet promo, flyer penawaran yang memperjelas keunggulan produk.
                  </span>
                  <div className="flex gap-2">
                    <input name="posterImageUrl" value={formData.posterImageUrl || ""} onChange={handleInputChange} className="flex-1 px-5 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors font-mono" placeholder="Ketik atau paste URL gambar poster / brosur di sini..." />
                    <button
                      type="button"
                      onClick={() => openImagePicker('posterImageUrl', 'Pilih Gambar Poster / Flyer')}
                      className="px-4.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-slate-300 dark:border-slate-755 font-black text-xs sm:text-sm rounded-2xl transition-all text-slate-850 dark:text-slate-200 flex items-center gap-1.5 focus:ring-4 focus:ring-emerald-500/10 cursor-pointer shadow-sm shrink-0"
                    >
                      <ImageIcon size={15} />
                      <span className="hidden sm:inline">Pilih Media</span>
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1 text-purple-600">3. URL Link Gambar Testimoni Kepuasan Utama (Satu Gambar)</label>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block font-bold leading-relaxed">
                     💡 <strong>Bukti Sosial Utama:</strong> Menampilkan bukti capture screenshot chat kepuasan WhatsApp, review bintang 5, foto sebelum & sesudah, atau bukti transfer kepuasan pelanggan secara visual.
                  </span>
                  <div className="flex gap-2">
                    <input name="testimonialImageUrl" value={formData.testimonialImageUrl || ""} onChange={handleInputChange} className="flex-1 px-5 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors font-mono" placeholder="Ketik atau paste URL gambar bukti testimonial di sini..." />
                    <button
                      type="button"
                      onClick={() => openImagePicker('testimonialImageUrl', 'Pilih Gambar Bukti Testimoni WhatsApp / Review')}
                      className="px-4.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-slate-300 dark:border-slate-755 font-black text-xs sm:text-sm rounded-2xl transition-all text-slate-850 dark:text-slate-200 flex items-center gap-1.5 focus:ring-4 focus:ring-emerald-500/10 cursor-pointer shadow-sm shrink-0"
                    >
                      <ImageIcon size={15} />
                      <span className="hidden sm:inline">Pilih Media</span>
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2 p-6 bg-slate-50 dark:bg-slate-900/60 border-2 border-slate-200 dark:border-slate-800 rounded-3xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <label className="text-sm md:text-base font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-purple-600 dark:text-purple-400">
                        📸 Daftar Bukti Gambar / Screenshot Testimoni Tambahan (Bisa Lebih dari 1)
                      </label>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-bold leading-relaxed mt-1">
                        Punya banyak bukti screenshot chat WhatsApp, review bintang 5, atau foto kepuasan konsumen? Tambahkan gambar di sini agar AI menampilkannya secara rapi di landing page!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addTestimonialImage}
                      className="px-5 py-3 text-xs font-black text-white bg-purple-600 hover:bg-purple-700 active:scale-95 rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/10 shrink-0"
                    >
                      <Plus size={16} />
                      <span>Tambah Gambar Testimoni</span>
                    </button>
                  </div>

                  {(!formData.testimonialImages || formData.testimonialImages.length === 0) ? (
                    <div className="p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center bg-white dark:bg-slate-900/40">
                      <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-bold leading-relaxed">
                        Belum ada gambar testimoni tambahan yang dimasukkan. Jika Anda memiliki lebih dari satu gambar testi, klik tombol <strong>"Tambah Gambar Testimoni"</strong> di atas.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {formData.testimonialImages.map((img, idx) => (
                        <div key={img.id || idx} className="p-4 bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center shadow-sm hover:border-purple-400 dark:hover:border-purple-800 transition-colors">
                          
                          {/* Live Thumbnail Preview */}
                          <div className="w-16 h-16 rounded-xl bg-slate-150 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                            {img.sourceLink && img.sourceLink.includes('http') ? (
                              <img src={img.sourceLink} referrerPolicy="no-referrer" alt={`Pratinjau Testi ${idx + 1}`} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                            ) : (
                              <ImageIcon size={24} className="text-slate-400" />
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            <div className="space-y-1">
                              <span className="text-xs font-black text-slate-900 dark:text-slate-200">LINK URL GAMBAR TESTIMONI #{idx + 1}</span>
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={img.sourceLink}
                                  onChange={(e) => handleTestimonialImageChange(idx, 'sourceLink', e.target.value)}
                                  className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-755 text-slate-900 dark:text-white rounded-xl text-xs sm:text-sm outline-none focus:border-purple-700 font-mono font-bold"
                                  placeholder="Paste URL gambar review/screenshot chat di sini..."
                                />
                                <button
                                  type="button"
                                  onClick={() => openImagePicker('testimonialImages', `Pilih Gambar Testimoni #${idx + 1}`, idx)}
                                  className="px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-slate-300 dark:border-slate-755 rounded-xl transition-all text-slate-850 dark:text-slate-200 flex items-center justify-center cursor-pointer shadow-sm shrink-0"
                                  title="Pilih dari Unsplash atau Drive"
                                >
                                  <ImageIcon size={14} />
                                </button>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <span className="text-xs font-black text-slate-900 dark:text-slate-200 flex items-center gap-1">
                                KETERANGAN / CAPTION GAMBAR
                              </span>
                              <input
                                type="text"
                                value={img.caption}
                                onChange={(e) => handleTestimonialImageChange(idx, 'caption', e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-755 text-slate-900 dark:text-white rounded-xl text-xs sm:text-sm outline-none focus:border-purple-700 font-bold"
                                placeholder="Contoh: Chat WA dari Ibu Susi, Screenshot omset member, dll."
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeTestimonialImage(idx)}
                            className="p-3 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/25 rounded-2xl transition-colors font-bold self-end md:self-center bg-rose-50/50 dark:bg-transparent"
                            title="Hapus gambar ini"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                   <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1">Hero Backdrop URL Link (Gambar/Video Tambahan)</label>
                   <input name="heroMediaUrl" value={formData.heroMediaUrl} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors font-mono" placeholder="Ketik atau paste URL link video Youtube atau gambar utama..." />
                </div>
                <div className="space-y-2">
                   <label className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1 text-emerald-600">Link URL Tombol Order WA / CTA Tujuan</label>
                   <span className="text-xs text-slate-400 block font-bold">Contoh: https://wa.me/628123xxx</span>
                   <input name="ctaUrl" value={formData.ctaUrl} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-750 text-slate-900 dark:text-white rounded-2xl text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-colors font-mono" placeholder="https://wa.me/..." />
                </div>

                {/* Fasilitas Input Tambahan WhatsApp */}
                <div className="bg-slate-100 dark:bg-slate-900/60 p-5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs font-black uppercase text-slate-700 dark:text-slate-300 tracking-wider">Konfigurator Link WhatsApp Terpadu</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Nomor WhatsApp (WA)</label>
                      <input 
                        type="text"
                        name="ctaUrlWhatsappNumber"
                        value={formData.ctaUrlWhatsappNumber || ''} 
                        onChange={(e) => handleWhatsappNumberChange(e.target.value)} 
                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:border-emerald-500 transition-colors"
                        placeholder="Default: [whatsapp]"
                      />
                      <p className="text-[10px] text-slate-400">Jika dikompres/dikosongkan, memakai <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded text-emerald-600 font-mono font-bold">[whatsapp]</code></p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Gaya Pesan Redaksional (Auto-Text)</label>
                      <input 
                        type="text"
                        name="ctaUrlWhatsappText"
                        value={formData.ctaUrlWhatsappText || ''} 
                        onChange={(e) => handleWhatsappTextChange(e.target.value)} 
                        className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:border-emerald-500 transition-colors"
                        placeholder="Contoh: Halo Admin, saya mau pesan..."
                      />
                      <p className="text-[10px] text-slate-400">Pesan bawaan otomatis terisi saat pembeli mengklik.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
          )}

          {activeFormTab === 'design' && (
            <div className="space-y-6 animate-fade-in">
              {/* Section 3: Visual Identity (Appearance) */}
              <div className="pro-card p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="px-8 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-[11px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                  <Palette size={14} className="text-emerald-400" /> SECTION 03: Appearance & Theme
                </h3>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400">Primary</span>
                    <input type="color" name="primaryColor" value={formData.primaryColor} onChange={handleInputChange} className="w-6 h-6 rounded border-none bg-transparent cursor-pointer" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400">Secondary</span>
                    <input type="color" name="secondaryColor" value={formData.secondaryColor} onChange={handleInputChange} className="w-6 h-6 rounded border-none bg-transparent cursor-pointer" />
                  </div>
                </div>
              </div>
              <div className="p-8 space-y-10">

              {/* 3.1 Advanced Enhancement Systems */}
              <div className="grid md:grid-cols-2 gap-8 pt-4">
                {/* Highlight System */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-bold text-slate-900">5 Field Highlight System</h4>
                      <p className="text-[10px] text-slate-400 font-medium italic">Sistem penekanan visual Headline & CTA</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, highlightEnabled: !p.highlightEnabled }))}
                      className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 ${formData.highlightEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${formData.highlightEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                      <span className={`absolute inset-0 flex items-center justify-center pointer-events-none text-[8px] font-black ${formData.highlightEnabled ? 'text-white translate-x-[-8px]' : 'text-slate-400 translate-x-[8px]'}`}>
                        {formData.highlightEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                  
                  <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl">
                    <p className="text-[10px] leading-relaxed text-amber-800 font-medium">
                      <span className="font-bold">HINT:</span> Gunakan sistem ini untuk memberikan penekanan visual pada teks penting (Headline, Keywords, CTA). Ini membantu AI menentukan di mana efek gradasi, glow, atau bold kustom harus disematkan agar desain terlihat lebih dinamis dan terfokus pada konversi.
                    </p>
                  </div>

                  {formData.highlightEnabled && (
                    <div className="grid grid-cols-2 gap-3 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                      {[
                        { label: 'Style', name: 'highlightStyle', options: ['Accent Color', 'Gradient Text', 'Glow Effect', 'Soft Underline', 'Bold Badge'] },
                        { label: 'Color', name: 'highlightColorTheme', options: ['Brand Color', 'High Contrast', 'Neon Vibe', 'Soft Pastel', 'Monochrome'] },
                        { label: 'Usage', name: 'highlightUsage', options: ['Headline Only', 'Headline & CTA', 'All Keywords', 'Strategic Only', 'Minimalist'] },
                        { label: 'Density', name: 'highlightDensity', options: ['Subtle', 'Balanced', 'Aggressive', 'Dynamic', 'Fixed'] },
                        { label: 'Scope', name: 'highlightScope', options: ['Hero Only', 'Section Headers', 'Full Page', 'Interactive Only', 'Mobile Optimized'] }
                      ].map(field => (
                        <div key={field.name} className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase">{field.label}</label>
                          <select 
                            name={field.name} 
                            value={(formData as any)[field.name]} 
                            onChange={handleInputChange}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold outline-none focus:border-emerald-500"
                          >
                            {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Animation System */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-bold text-slate-900">6 Animasi Core</h4>
                      <p className="text-[10px] text-slate-400 font-medium italic">Gaya pergerakan elemen & transisi section</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, animationEnabled: !p.animationEnabled }))}
                      className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 ${formData.animationEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${formData.animationEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                      <span className={`absolute inset-0 flex items-center justify-center pointer-events-none text-[8px] font-black ${formData.animationEnabled ? 'text-white translate-x-[-8px]' : 'text-slate-400 translate-x-[8px]'}`}>
                        {formData.animationEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                    <p className="text-[10px] leading-relaxed text-emerald-800 font-medium">
                      <span className="font-bold">HINT:</span> Atur gaya pergerakan elemen antar section. Hindari penggunaan animasi berlebih; gunakan sistem ini agar AI memberikan transisi yang halus namun tetap performant (ringan) di sisi browser.
                    </p>
                  </div>

                  {formData.animationEnabled && (
                    <div className="grid grid-cols-2 gap-3 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="space-y-2 col-span-2 flex flex-wrap gap-3">
                        {[
                          { label: 'Fade In', name: 'animFade' },
                          { label: 'Slide Up', name: 'animSlide' },
                          { label: 'Stagger', name: 'animStagger' },
                          { label: 'Scale UP', name: 'animScale' },
                          { label: 'Tilt/Rotate', name: 'animRotate' },
                          { label: 'Bounce In', name: 'animEntrance' }
                        ].map(anim => (
                          <div 
                            key={anim.name} 
                            onClick={() => setFormData(p => ({ ...p, [anim.name]: !(formData as any)[anim.name] }))}
                            className="flex items-center gap-2 cursor-pointer group"
                          >
                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${(formData as any)[anim.name] ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-slate-300'}`}>
                              {(formData as any)[anim.name] && <Check size={10} className="text-white" />}
                            </div>
                            <span className="text-[10px] font-bold text-slate-600 group-hover:text-emerald-600">{anim.label}</span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-1 col-span-2">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Animation Speed</label>
                        <div className="flex gap-2">
                          {['Slow', 'Normal', 'Fast', 'Hyper'].map(speed => (
                            <button 
                              key={speed}
                              type="button"
                              onClick={() => setFormData(p => ({ ...p, animSpeed: speed }))}
                              className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border transition-all ${formData.animSpeed === speed ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400'}`}
                            >
                              {speed}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Advanced Background System */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-bold text-slate-900">Advanced BG System</h4>
                      <p className="text-[10px] text-slate-400 font-medium italic">Kombinasi 3 warna background & ratio</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, bgColorEnabled: !p.bgColorEnabled }))}
                      className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 ${formData.bgColorEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${formData.bgColorEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                      <span className={`absolute inset-0 flex items-center justify-center pointer-events-none text-[8px] font-black ${formData.bgColorEnabled ? 'text-white translate-x-[-8px]' : 'text-slate-400 translate-x-[8px]'}`}>
                        {formData.bgColorEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  {formData.bgColorEnabled && (
                    <div className="p-4 bg-emerald-50/30 border border-emerald-100 rounded-2xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { label: 'BG Primary', name: 'bgPrimary', ratio: 'bgPrimaryRatio' },
                          { label: 'BG Secondary', name: 'bgSecondary', ratio: 'bgSecondaryRatio' },
                          { label: 'BG Tertiary', name: 'bgTertiary', ratio: 'bgTertiaryRatio' }
                        ].map(bg => (
                          <div key={bg.name} className="space-y-2 flex flex-col items-center">
                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter whitespace-nowrap">{bg.label}</label>
                            <input type="color" name={bg.name} value={(formData as any)[bg.name]} onChange={handleInputChange} className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent" />
                            <div className="w-full space-y-1">
                              <div className="flex justify-between text-[8px] font-black text-emerald-600">
                                <span>RATIO</span>
                                <span>{(formData as any)[bg.ratio]}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                name={bg.ratio} 
                                value={(formData as any)[bg.ratio]} 
                                onChange={(e) => setFormData(p => ({ ...p, [bg.ratio]: parseInt(e.target.value) }))}
                                className="w-full h-1 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-[9px] text-slate-400 italic text-center leading-tight">
                        AI akan mencampurkan warna ini berdasarkan rasio untuk menciptakan kedalaman visual pada setiap section.
                      </p>
                    </div>
                  )}
                  {!formData.bgColorEnabled && (
                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                      <p className="text-[10px] text-slate-400 italic">Sistem Background Lanjutan non-aktif. Menggunakan warna dasar putih/bersih secara default.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* 3.2 Custom Color Palette */}
              <div className="pt-8 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Custom Color Palette (Optional)</h4>
                    <p className="text-[10px] text-slate-400 font-medium italic">Gunakan palet warna kustom untuk kontrol penuh visual</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleGeneratePalette}
                      disabled={isGeneratingPalette}
                      className="px-3.5 py-1.5 text-[10px] font-black text-indigo-700 dark:text-indigo-300 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 border-2 border-indigo-100 dark:border-indigo-900/85 rounded-xl transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      title="AI menyusun palet warna yang memikat & tinggi konversi berdasarkan informasi produk Anda"
                    >
                      {isGeneratingPalette ? (
                        <>
                          <RefreshCw size={11} className="animate-spin text-indigo-500" />
                          <span>Menganalisis...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={11} className="text-indigo-500 fill-indigo-500/20 animate-pulse" />
                          <span>AI Generate Palette</span>
                        </>
                      )}
                    </button>

                    <button 
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, paletteEnabled: !p.paletteEnabled }))}
                      className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 ${formData.paletteEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${formData.paletteEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                      <span className={`absolute inset-0 flex items-center justify-center pointer-events-none text-[8px] font-black ${formData.paletteEnabled ? 'text-white translate-x-[-8px]' : 'text-slate-400 translate-x-[8px]'}`}>
                        {formData.paletteEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                </div>

                {formData.paletteEnabled && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    {[
                      { label: 'Primary', name: 'palettePrimary' },
                      { label: 'Secondary', name: 'paletteSecondary' },
                      { label: 'Tertiary', name: 'paletteTertiary' },
                      { label: 'Accent', name: 'paletteAccent' }
                    ].map(color => (
                      <div key={color.name} className="flex flex-col items-center gap-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{color.label}</label>
                        <div className="relative group">
                          <input 
                            type="color" 
                            name={color.name} 
                            value={(formData as any)[color.name]} 
                            onChange={handleInputChange}
                            className="w-16 h-16 rounded-2xl border-none bg-transparent cursor-pointer relative z-10"
                          />
                          <div className="absolute inset-0 rounded-2xl shadow-xl opacity-20 group-hover:opacity-40 transition-opacity" style={{ backgroundColor: (formData as any)[color.name] }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3.3 Custom CTA Button Styling & Accessibility Contrast */}
              <div className="pt-8 border-t border-slate-200/80 dark:border-slate-800">
                <div className="space-y-1.5 mb-6">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                    <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-mono">3.3</span>
                    CTA Button Styling & Accessibility Contrast 🛎️
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                    Custom warna tombol ajakan bertindak (CTA). Sistem akan otomatis menganalisis dan menetapkan warna teks (Hitam/Putih) dengan tingkat kontras tertinggi sesuai standardisasi aksesibilitas WCAG AA agar terbaca sempurna oleh semua pengguna.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-center bg-slate-50/50 dark:bg-slate-950/25 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/60 shadow-inner">
                  {/* Color inputs */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
                        🎨 Warna Tombol CTA (Background)
                      </label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="color" 
                          name="ctaBgColor" 
                          value={formData.ctaBgColor || "#22c55e"} 
                          onChange={handleInputChange}
                          className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer bg-transparent"
                        />
                        <div>
                          <input 
                            type="text" 
                            name="ctaBgColor" 
                            value={formData.ctaBgColor || "#22c55e"} 
                            onChange={handleInputChange}
                            className="bg-white dark:bg-[#0c0c12] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 dark:text-slate-150 font-mono font-bold w-28 uppercase placeholder-slate-400 outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all shadow-sm"
                          />
                          <p className="text-[9px] text-slate-400 mt-1 font-semibold">Tentukan warna background tombol CTA.</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1.5">
                        👁️ Warna Teks Kontras Otomatis (Contrast Text)
                      </label>
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-4 h-4 rounded-full border border-slate-250 dark:border-slate-800" 
                          style={{ backgroundColor: formData.ctaTextColor || "#ffffff" }} 
                        />
                        <span className="text-xs font-mono font-bold uppercase text-slate-800 dark:text-slate-200">
                          {formData.ctaTextColor || "#ffffff"}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md font-black bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30 uppercase tracking-wide">
                          WCAG AA Approved
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-400 mt-1 font-semibold leading-relaxed">
                        Warna teks ini dikunci secara otomatis agar tombol penawaran aman dibaca untuk kenyamanan retina pengguna.
                      </p>
                    </div>
                  </div>

                  {/* Responsive Button Preview */}
                  <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-250/60 dark:border-slate-800/80 rounded-2xl bg-white dark:bg-[#08080c] min-h-[140px] text-center shadow-sm">
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider mb-2.5 block">Preview Tombol Penawaran</span>
                    
                    <button
                      type="button"
                      className="px-6 py-3 rounded-xl font-black text-xs transition-all shadow-md flex items-center justify-center gap-2 select-none pointer-events-none w-full max-w-[240px] scale-95 duration-250"
                      style={{ 
                        backgroundColor: formData.ctaBgColor || "#22c55e", 
                        color: formData.ctaTextColor || "#ffffff",
                        boxShadow: `0 4px 14px 0 ${(formData.ctaBgColor || "#22c55e") + "40"}`
                      }}
                    >
                      <span className="truncate">{formData.ctaText || formData.ctaPreset || "Beli Sekarang Juga"}</span>
                      <span className="text-xs opacity-80 shrink-0">➔</span>
                    </button>
                    
                    <span className="text-[9px] text-slate-400/80 dark:text-slate-500 font-bold mt-3 leading-tight block">
                      Kontras rasio & teks tombol akan diterapkan di landing page.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
          )}

          {activeFormTab === 'modules' && (
            <div className="space-y-6 animate-fade-in">
              {/* Section 4: Modules (Repeatable Cards) */}
              <div className="space-y-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <div className="grid lg:grid-cols-2 gap-10">
                {/* Problems Module */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Section Masalah (Problem)</h3>
                      <button 
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, problemsEnabled: !p.problemsEnabled }))}
                        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-all duration-300 ${formData.problemsEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-all duration-300 ${formData.problemsEnabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    {formData.problemsEnabled && (
                      <button type="button" onClick={() => addItem('problems')} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 uppercase">
                        <Plus size={10} /> Tambah Masalah
                      </button>
                    )}
                  </div>
                  {formData.problemsEnabled && (
                    <div className="grid gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      {formData.problems.map((b, i) => (
                      <div key={b.id} className="pro-card p-4 space-y-2 relative group border-slate-200">
                        <div className="flex gap-2">
                           <input value={b.title} onChange={(e) => handleRepeatableChange(i, 'title', e.target.value, 'problems')} className="flex-1 text-xs font-bold outline-none" placeholder="Problem Title (e.g. Capek bayar bulanan?)" />
                           <button type="button" onClick={() => removeItem(i, 'problems')} className="text-slate-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                        </div>
                        <textarea value={b.desc} onChange={(e) => handleRepeatableChange(i, 'desc', e.target.value, 'problems')} className="w-full text-[10px] text-slate-400 bg-transparent outline-none h-12" placeholder="Jelaskan rasa sakit yang mereka alami..." />
                      </div>
                    ))}
                  </div>
                  )}
                  {!formData.problemsEnabled && (
                    <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Section Tersembunyi</div>
                  )}
                </div>

                {/* Benefits Module */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Fitur & Benefit (Solusi)</h3>
                      <button 
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, benefitsEnabled: !p.benefitsEnabled }))}
                        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-all duration-300 ${formData.benefitsEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-all duration-300 ${formData.benefitsEnabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    {formData.benefitsEnabled && (
                      <button type="button" onClick={() => addItem('benefits')} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 uppercase">
                        <Plus size={10} /> Tambah Benefit
                      </button>
                    )}
                  </div>
                  {formData.benefitsEnabled && (
                    <div className="grid gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      {formData.benefits.map((b, i) => (
                      <div key={b.id} className="pro-card p-4 space-y-2 relative group border-slate-200">
                        <div className="flex gap-2">
                           <input value={b.title} onChange={(e) => handleRepeatableChange(i, 'title', e.target.value, 'benefits')} className="flex-1 text-xs font-bold outline-none" placeholder="Feature Title" />
                           <button type="button" onClick={() => removeItem(i, 'benefits')} className="text-slate-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                        </div>
                        <textarea value={b.desc} onChange={(e) => handleRepeatableChange(i, 'desc', e.target.value, 'benefits')} className="w-full text-[10px] text-slate-400 bg-transparent outline-none h-12" placeholder="Feature Description..." />
                      </div>
                    ))}
                  </div>
                  )}
                  {!formData.benefitsEnabled && (
                    <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Section Tersembunyi</div>
                  )}
                </div>

                {/* Pricing Module */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Kartu Harga (Dinamis)</h3>
                      <button 
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, pricingsEnabled: !p.pricingsEnabled }))}
                        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-all duration-300 ${formData.pricingsEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-all duration-300 ${formData.pricingsEnabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    {formData.pricingsEnabled && (
                      <div className="flex items-center gap-3">
                        <button 
                          type="button" 
                          onClick={() => {
                            triggerConfirm(
                              "Reset Pricing",
                              "Apakah Anda yakin ingin mengembalikan daftar paket harga (Pricing) ke pengaturan bawaan default?",
                              () => {
                                setFormData(p => ({
                                  ...p,
                                  pricings: [{ id: Date.now().toString(), name: "Standard", originalPrice: "", finalPrice: "", features: [""], buttonText: "Beli Sekarang", buttonUrl: "" }]
                                }));
                              }
                            );
                          }}
                          className="text-[10px] font-bold text-slate-400 hover:text-rose-600 transition-colors flex items-center gap-1 uppercase"
                          title="Reset list Pricing ke default"
                        >
                          <RefreshCw size={10} /> Reset ke Default
                        </button>
                        <span className="text-slate-300 text-[10px]">|</span>
                        <button type="button" onClick={() => addItem('pricings')} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 uppercase">
                          <Plus size={10} /> Tambah Kartu
                        </button>
                      </div>
                    )}
                  </div>
                  {formData.pricingsEnabled && (
                    <div className="grid gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      {formData.pricings.map((p, i) => (
                      <div key={p.id} className="pro-card p-4 space-y-4 relative group border-slate-200">
                        <div className="flex gap-2">
                           <input value={p.name} onChange={(e) => handleRepeatableChange(i, 'name', e.target.value, 'pricings')} className="flex-1 text-xs font-bold outline-none" placeholder="Plan Name" />
                           <button type="button" onClick={() => removeItem(i, 'pricings')} className="text-slate-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                           <input value={p.finalPrice} onChange={(e) => handleRepeatableChange(i, 'finalPrice', e.target.value, 'pricings')} className="px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[10px] outline-none" placeholder="Final Price" />
                           <input value={p.originalPrice} onChange={(e) => handleRepeatableChange(i, 'originalPrice', e.target.value, 'pricings')} className="px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[10px] outline-none" placeholder="Original Price" />
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center px-1">
                            <label className="text-[9px] font-bold text-slate-400 uppercase">Checklist Features</label>
                            <button type="button" onClick={() => addPricingFeature(i)} className="text-[9px] font-bold text-emerald-500">+ Add</button>
                          </div>
                          <div className="space-y-1.5">
                            {p.features.map((feature, fi) => (
                              <div key={fi} className="flex gap-2 items-center bg-slate-50/50 p-1.5 rounded-lg border border-slate-100">
                                <Check size={10} className="text-emerald-500 shrink-0" />
                                <input 
                                  value={feature} 
                                  onChange={(e) => handlePricingFeatureChange(i, fi, e.target.value)} 
                                  className="flex-1 bg-transparent text-[10px] outline-none" 
                                  placeholder="Feature description..." 
                                />
                                <button type="button" onClick={() => removePricingFeature(i, fi)} className="text-slate-300 hover:text-red-500"><X size={10} /></button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                           <div className="space-y-1">
                             <label className="text-[9px] font-bold text-slate-400 uppercase px-1">Button Text</label>
                             <input value={p.buttonText} onChange={(e) => handleRepeatableChange(i, 'buttonText', e.target.value, 'pricings')} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[10px] outline-none" placeholder="Buy Now" />
                           </div>
                           <div className="space-y-1">
                             <label className="text-[9px] font-bold text-slate-400 uppercase px-1">Button URL</label>
                             <input value={p.buttonUrl} onChange={(e) => handleRepeatableChange(i, 'buttonUrl', e.target.value, 'pricings')} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[10px] outline-none" placeholder="https://..." />
                           </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                  {!formData.pricingsEnabled && (
                    <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Section Tersembunyi</div>
                  )}
                </div>

                {/* Bonus Module */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Bonus Khusus (Value Stack)</h3>
                      <button 
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, bonusesEnabled: !p.bonusesEnabled }))}
                        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-all duration-300 ${formData.bonusesEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-all duration-300 ${formData.bonusesEnabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    {formData.bonusesEnabled && (
                      <button type="button" onClick={() => addItem('bonuses')} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 uppercase">
                        <Plus size={10} /> Tambah Bonus
                      </button>
                    )}
                  </div>
                  {formData.bonusesEnabled && (
                    <div className="grid gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      {formData.bonuses.map((b, i) => (
                      <div key={b.id} className="pro-card p-4 space-y-2 relative group border-slate-200">
                        <div className="flex gap-2">
                           <input value={b.title} onChange={(e) => handleRepeatableChange(i, 'title', e.target.value, 'bonuses')} className="flex-1 text-xs font-bold outline-none" placeholder="Bonus Title" />
                           <button type="button" onClick={() => removeItem(i, 'bonuses')} className="text-slate-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                        </div>
                        <textarea value={b.desc} onChange={(e) => handleRepeatableChange(i, 'desc', e.target.value, 'bonuses')} className="w-full text-[10px] text-slate-400 bg-transparent outline-none h-12" placeholder="Bonus Description..." />
                      </div>
                    ))}
                  </div>
                  )}
                  {!formData.bonusesEnabled && (
                    <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Section Tersembunyi</div>
                  )}
                </div>
              </div>

              {/* Advanced Modules Row */}
              <div className="grid lg:grid-cols-2 gap-10 border-t border-slate-100 pt-10">
                {/* Testimonials Module */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-700">Testimonials</h3>
                      <button 
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, testimonialsEnabled: !p.testimonialsEnabled }))}
                        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-all duration-300 ${formData.testimonialsEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-all duration-300 ${formData.testimonialsEnabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    {formData.testimonialsEnabled && (
                      <div className="flex items-center gap-3">
                        <button 
                          type="button" 
                          onClick={() => {
                            triggerConfirm(
                              "Reset Testimonial",
                              "Apakah Anda yakin ingin mengembalikan daftar Testimonial ke pengaturan bawaan default?",
                              () => {
                                setFormData(p => ({
                                  ...p,
                                  testimonials: [{ id: Date.now().toString(), name: "", image: "", text: "" }]
                                }));
                              }
                            );
                          }}
                          className="text-[10px] font-bold text-slate-400 hover:text-rose-600 transition-colors flex items-center gap-1 uppercase"
                          title="Reset list Testimonial ke default"
                        >
                          <RefreshCw size={10} /> Reset ke Default
                        </button>
                        <span className="text-slate-300 text-[10px]">|</span>
                        <button type="button" onClick={() => addItem('testimonials')} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 uppercase">
                          <Plus size={10} /> Tambah Testi
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {formData.testimonialsEnabled && (
                    <div className="grid gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      {formData.testimonials.map((t, i) => (
                        <div key={t.id} className="pro-card p-4 space-y-3 relative group border-slate-200">
                           <div className="flex gap-2">
                              <input value={t.name} onChange={(e) => handleRepeatableChange(i, 'name', e.target.value, 'testimonials')} className="flex-1 text-[10px] font-bold outline-none" placeholder="Customer Name" />
                              <button type="button" onClick={() => removeItem(i, 'testimonials')} className="text-slate-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                           </div>
                           <textarea value={t.text} onChange={(e) => handleRepeatableChange(i, 'text', e.target.value, 'testimonials')} className="w-full text-[10px] text-slate-400 bg-transparent outline-none h-16" placeholder="Testimonial text..." />
                        </div>
                      ))}
                    </div>
                  )}
                  {!formData.testimonialsEnabled && (
                    <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Section Tersembunyi</div>
                  )}
                </div>

                {/* FAQ Module */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-700">FAQ Section</h3>
                      <button 
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, faqsEnabled: !p.faqsEnabled }))}
                        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-all duration-300 ${formData.faqsEnabled ? 'bg-emerald-600' : 'bg-slate-200'}`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-all duration-300 ${formData.faqsEnabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    {formData.faqsEnabled && (
                      <div className="flex items-center gap-3">
                        <button 
                          type="button" 
                          onClick={() => {
                            triggerConfirm(
                              "Reset FAQ",
                              "Apakah Anda yakin ingin mengembalikan daftar FAQ ke pengaturan bawaan default?",
                              () => {
                                setFormData(p => ({
                                  ...p,
                                  faqs: [{ id: Date.now().toString(), question: "", answer: "" }]
                                }));
                              }
                            );
                          }}
                          className="text-[10px] font-bold text-slate-400 hover:text-rose-600 transition-colors flex items-center gap-1 uppercase"
                          title="Reset FAQ ke default"
                        >
                          <RefreshCw size={10} /> Reset ke Default
                        </button>
                        <span className="text-slate-300 text-[10px]">|</span>
                        <button type="button" onClick={() => addItem('faqs')} className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 uppercase">
                          <Plus size={10} /> Tambah FAQ
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {formData.faqsEnabled && (
                    <div className="grid gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      {formData.faqs.map((q, i) => (
                        <div key={q.id} className="pro-card p-4 space-y-3 relative group border-slate-200">
                           <div className="flex gap-2">
                              <input value={q.question} onChange={(e) => handleRepeatableChange(i, 'question', e.target.value, 'faqs')} className="flex-1 text-[10px] font-bold outline-none text-slate-700" placeholder="Question?" />
                              <button type="button" onClick={() => removeItem(i, 'faqs')} className="text-slate-300 hover:text-red-500 transition-colors"><X size={14} /></button>
                           </div>
                           <textarea value={q.answer} onChange={(e) => handleRepeatableChange(i, 'answer', e.target.value, 'faqs')} className="w-full text-[10px] text-slate-400 bg-transparent outline-none h-16" placeholder="Answer..." />
                        </div>
                      ))}
                    </div>
                  )}
                  {!formData.faqsEnabled && (
                    <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Section Tersembunyi</div>
                  )}
                </div>
              </div>

              {/* Custom Lead Form Module */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-slate-900/40 p-6 md:p-8 space-y-6 mt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg text-indigo-600 dark:text-indigo-400">
                        <CheckSquare size={16} />
                      </span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">Modul Formulir Lead Kustom (LP Form)</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium max-w-xl leading-relaxed">
                      Aktifkan form pendaftaran atau pemesanan kustom di landing page Anda agar pengunjung dapat langsung menginput data secara online.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mr-1">Status Form:</span>
                    <button 
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, leadFormEnabled: !p.leadFormEnabled }))}
                      className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 ${formData.leadFormEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                      id="lead-form-toggle-btn"
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${formData.leadFormEnabled ? 'translate-x-[26px]' : 'translate-x-0.5'}`} />
                      <span className={`absolute inset-0 flex items-center justify-center pointer-events-none text-[8px] font-black ${formData.leadFormEnabled ? 'text-white translate-x-[-8px]' : 'text-slate-400 dark:text-slate-500 translate-x-[8px]'}`}>
                        {formData.leadFormEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                </div>

                {formData.leadFormEnabled ? (
                  <div className="space-y-6 animate-in fade-in slide-in-from-top-3 duration-300">
                    {/* Form Header Info Settings */}
                    <div className="grid md:grid-cols-2 gap-5 bg-slate-50/50 dark:bg-slate-950/20 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1">
                            <span>Judul Formulir</span>
                          </label>
                          <input 
                            type="text" 
                            value={formData.leadFormTitle || ''} 
                            onChange={(e) => setFormData(prev => ({ ...prev, leadFormTitle: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                            placeholder="Isi judul form kustom Anda..."
                            id="lead-form-title-input"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Keterangan / Subjudul Formulir
                          </label>
                          <input 
                            type="text" 
                            value={formData.leadFormSubtitle || ''} 
                            onChange={(e) => setFormData(prev => ({ ...prev, leadFormSubtitle: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                            placeholder="Ketik deskripsi singkat di bawah judul form..."
                            id="lead-form-subtitle-input"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Teks Tombol Kirim Form
                          </label>
                          <input 
                            type="text" 
                            value={formData.leadFormButtonText || ''} 
                            onChange={(e) => setFormData(prev => ({ ...prev, leadFormButtonText: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                            placeholder="Contoh: DAFTAR SEGERA!"
                            id="lead-form-button-text-input"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Pesan Sukses Setelah Submit Form
                          </label>
                          <textarea 
                            value={formData.leadFormSuccessMessage || ''} 
                            onChange={(e) => setFormData(prev => ({ ...prev, leadFormSuccessMessage: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100 h-[64px] resize-none"
                            placeholder="Kalimat yang akan muncul begitu pengunjung berhasil mengirimkan data..."
                            id="lead-form-success-text"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit Action Settings */}
                    <div className="bg-indigo-50/20 dark:bg-slate-950/30 p-5 rounded-2xl border border-indigo-100/50 dark:border-slate-800 space-y-4">
                      <div className="space-y-0.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
                          Aksi Setelah Formulir Dikirim
                        </label>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Tentukan apa yang terjadi pada browser pengunjung saat mereka mengklik tombol kirim data.</p>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, leadFormSubmitAction: 'success_message' }))}
                          className={`px-3 py-2.5 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                            formData.leadFormSubmitAction === 'success_message' || !formData.leadFormSubmitAction
                              ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 text-indigo-950 dark:text-white ring-2 ring-indigo-500/10'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-450 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-[11px] font-black uppercase tracking-tight">Hanya Pesan Sukses</span>
                          <span className="text-[9px] font-medium leading-tight opacity-80">Tampilkan pesan sukses tanpa pindah halaman ganti popup.</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, leadFormSubmitAction: 'whatsapp' }))}
                          className={`px-3 py-2.5 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                            formData.leadFormSubmitAction === 'whatsapp'
                              ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 text-indigo-950 dark:text-white ring-2 ring-indigo-500/10'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-450 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-[11px] font-black uppercase tracking-tight">Kirim ke WhatsApp (CTWA)</span>
                          <span className="text-[9px] font-medium leading-tight opacity-80">Kirim teks rapi berisi semua isian form langsung ke nomor WA Anda.</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, leadFormSubmitAction: 'redirect' }))}
                          className={`px-3 py-2.5 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                            formData.leadFormSubmitAction === 'redirect'
                              ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 text-indigo-950 dark:text-white ring-2 ring-indigo-500/10'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-450 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-[11px] font-black uppercase tracking-tight">Redirect ke URL Kustom</span>
                          <span className="text-[9px] font-medium leading-tight opacity-80">Buka halaman atau link kustom (e.g. Thank You page Anda).</span>
                        </button>
                      </div>

                      {/* Contingent Input Fields */}
                      {formData.leadFormSubmitAction === 'whatsapp' && (
                        <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-indigo-100/30 dark:border-slate-800 animate-in fade-in slide-in-from-top-1 duration-200">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Nomor Penerima WhatsApp CS (Gunakan Kode Negara)
                            </label>
                            <input
                              type="text"
                              value={formData.leadFormWhatsappNumber || ''}
                              onChange={(e) => setFormData(prev => ({ ...prev, leadFormWhatsappNumber: e.target.value }))}
                              className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                              placeholder="Contoh: 6281234567890"
                              id="lead-form-wa-number"
                            />
                            <p className="text-[9px] text-slate-400 dark:text-slate-500 italic">Format wajib dimulai angka kode negara tanpa spasi/karakter +, misal: 6281xxx</p>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Keterangan Teks Awal Template WhatsApp
                            </label>
                            <input
                              type="text"
                              value={formData.leadFormWhatsappTextPrefix || ''}
                              onChange={(e) => setFormData(prev => ({ ...prev, leadFormWhatsappTextPrefix: e.target.value }))}
                              className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                              placeholder="Contoh: Halo Kak, saya tertarik mendaftar dengan detail berikut:"
                              id="lead-form-wa-prefix"
                            />
                            <p className="text-[9px] text-slate-400 dark:text-slate-500 italic">Teks ini akan diletakkan di sebelum daftar isian form kustom.</p>
                          </div>
                        </div>
                      )}

                      {formData.leadFormSubmitAction === 'redirect' && (
                        <div className="pt-3 border-t border-indigo-100/30 dark:border-slate-800 animate-in fade-in slide-in-from-top-1 duration-200 space-y-1.5">
                          <label className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Masukan Link URL Redirect Tujuan
                          </label>
                          <input
                            type="text"
                            value={formData.leadFormRedirectUrl || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, leadFormRedirectUrl: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 outline-none text-slate-700 dark:text-slate-300"
                            placeholder="https://tujuan-halaman-terimakasih.com/sukses"
                            id="lead-form-redirect-url"
                          />
                        </div>
                      )}
                    </div>

                    {/* Manage Input Fields list */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <h5 className="text-[11px] font-black uppercase tracking-wider text-slate-900 dark:text-slate-100">Konfigurasi Isian Form ({formData.leadFormFields?.length || 0})</h5>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500">Sesuaikan label input, placeholder keterangan, tipe input, serta validasi isian.</p>
                        </div>
                        
                        <button
                          type="button"
                          onClick={addLeadField}
                          className="px-3 py-1.5 text-[10px] font-black text-indigo-700 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-300 dark:bg-indigo-950/60 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800/80 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-sm uppercase tracking-wider animate-pulse"
                          id="add-lead-field-button"
                        >
                          <Plus size={12} className="text-indigo-500" />
                          <span>tambah isian form</span>
                        </button>
                      </div>

                      {/* List of Fields */}
                      <div className="space-y-4">
                        {(!formData.leadFormFields || formData.leadFormFields.length === 0) ? (
                          <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-[10px] font-black text-slate-400 dark:text-slate-500 tracking-wider">
                            Belum ada kolom isian form. Klik tombol "+ Tambah Isian Form" di atas.
                          </div>
                        ) : (
                          <div className="overflow-hidden border border-slate-100 dark:border-slate-800/40 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800/80">
                            {formData.leadFormFields.map((field, idx) => (
                              <div key={field.id} className="p-5 bg-white dark:bg-slate-955 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-all space-y-4">
                                {/* Row 1: Label, Key, Field Type */}
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
                                  <div className="sm:col-span-4 space-y-1">
                                    <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Nama Label Isian</label>
                                    <input 
                                      type="text" 
                                      value={field.label}
                                      onChange={(e) => updateLeadField(idx, 'label', e.target.value)}
                                      className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none text-slate-800 dark:text-slate-100"
                                      placeholder="Misal: Nomor Handphone"
                                      id={`lead-field-label-${idx}`}
                                    />
                                  </div>

                                  <div className="sm:col-span-3 space-y-1">
                                    <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Field Key (Auto Slug)</label>
                                    <input 
                                      type="text" 
                                      value={field.fieldKey}
                                      onChange={(e) => updateLeadField(idx, 'fieldKey', e.target.value)}
                                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg outline-none text-slate-700 dark:text-slate-300"
                                      placeholder="Misal: no_hp"
                                      id={`lead-field-key-${idx}`}
                                    />
                                  </div>

                                  <div className="sm:col-span-3 space-y-1">
                                    <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Tipe Input</label>
                                    <select 
                                      value={field.fieldType}
                                      onChange={(e) => updateLeadField(idx, 'fieldType', e.target.value)}
                                      className="w-full px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none text-slate-850 dark:text-slate-100 cursor-pointer"
                                      id={`lead-field-type-${idx}`}
                                    >
                                      <option value="text">Input Text</option>
                                      <option value="datetime">Input Date/Time</option>
                                      <option value="email">Input Email</option>
                                      <option value="file">Input File</option>
                                      <option value="number">Input Number</option>
                                      <option value="password">Input Password</option>
                                      <option value="url">Input URL Affiliasi</option>
                                      <option value="textarea">Textarea</option>
                                      <option value="select">Select Option</option>
                                    </select>
                                  </div>

                                  <div className="sm:col-span-2 flex justify-end">
                                    <button 
                                      type="button"
                                      onClick={() => removeLeadField(idx)}
                                      className="px-2.5 py-1.5 text-[10px] font-semibold text-rose-500 hover:text-rose-655 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900 border border-rose-100 dark:border-rose-900/60 rounded-lg transition-colors flex items-center justify-center gap-1 w-full"
                                      title="Hapus isian ini"
                                      id={`lead-field-delete-${idx}`}
                                    >
                                      <X size={12} />
                                      <span>Hapus</span>
                                    </button>
                                  </div>
                                </div>

                                {/* Row 2: Placeholder & Options if "select" / Required Toggle */}
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                                  <div className="sm:col-span-5 space-y-1">
                                    <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Keterangan / Placeholder</label>
                                    <input 
                                      type="text" 
                                      value={field.placeholder}
                                      onChange={(e) => updateLeadField(idx, 'placeholder', e.target.value)}
                                      className="w-full px-2.5 py-1 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none text-slate-600 dark:text-slate-300"
                                      placeholder="Keterangan pengisi atau placeholder input..."
                                      id={`lead-field-placeholder-${idx}`}
                                    />
                                  </div>

                                  {field.fieldType === 'select' ? (
                                    <div className="sm:col-span-4 space-y-1">
                                      <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Pilihan Opsi (Pisahkan Koma)</label>
                                      <input 
                                        type="text" 
                                        value={field.options?.join(', ') || ''}
                                        onChange={(e) => updateLeadField(idx, 'options', e.target.value.split(',').map(s => s.trim()))}
                                        className="w-full px-2.5 py-1 text-xs font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none text-slate-700 dark:text-slate-300"
                                        placeholder="Opsi 1, Opsi 2, Opsi 3..."
                                        id={`lead-field-options-${idx}`}
                                      />
                                    </div>
                                  ) : (
                                    <div className="sm:col-span-4 text-[10px] text-slate-400 dark:text-slate-500 font-semibold italic">
                                      Tidak membutuhkan konfigurasi opsi tambahan.
                                    </div>
                                  )}

                                  <div className="sm:col-span-3 flex flex-wrap gap-4 items-center pl-2">
                                    <label className="flex items-center gap-2 cursor-pointer select-none">
                                      <input 
                                        type="checkbox" 
                                        checked={field.required}
                                        onChange={(e) => updateLeadField(idx, 'required', e.target.checked)}
                                        className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                                        id={`lead-field-required-checkbox-${idx}`}
                                      />
                                      <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">Wajib Diisi</span>
                                    </label>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-slate-50/20 dark:bg-slate-950/10">
                    Modul Formulir Lead dinonaktifkan. Aktifkan melaui saklar di kanan atas untuk menyematkan form kontak / pendaftaran interaktif di Landing Page Anda.
                  </div>
                )}
              </div>
            </div>
          </div>
          )}

          {activeFormTab === 'integrations' && (
            <div className="space-y-6 animate-fade-in">
              {/* Section 5: Tracking Pixels */}
              <div className="pro-card p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <div className="px-8 py-4 bg-slate-900 border-b border-slate-800">
                <h3 className="text-[11px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                  <Settings size={14} className="text-emerald-400" /> SECTION 05: Tracking Pixels
                </h3>
              </div>
              <div className="p-8 grid md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400">Facebook Pixel ID</label>
                  <input name="fbPixelId" value={formData.fbPixelId} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none" placeholder="Ex: 123456789..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400">TikTok Pixel ID</label>
                  <input name="ttPixelId" value={formData.ttPixelId} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none" placeholder="Ex: C12345ABC..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400">Google Analytics ID</label>
                  <input name="googleAnalyticsId" value={formData.googleAnalyticsId} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none" placeholder="Ex: G-XXXXX..." />
                </div>
              </div>
            </div>

            {/* Section 6: HTML Operations (Import/Upload) */}
            <div className="pro-card p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.5s' }}>
              <div className="px-8 py-4 bg-slate-900 border-b border-slate-800">
                <h3 className="text-[11px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                  <ImageIcon size={14} className="text-emerald-400" /> SECTION 06: HTML Operations
                </h3>
              </div>
              <div className="p-8 grid md:grid-cols-2 gap-8 bg-slate-50 dark:bg-slate-900/10">
                <div className="space-y-3 bg-white dark:bg-[#0d0d14] p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">Metode A: Paste Kode HTML</label>
                  </div>
                  <textarea 
                    value={importHtmlInput} 
                    onChange={(e) => setImportHtmlInput(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none h-28 font-mono text-slate-800 dark:text-slate-100" 
                    placeholder="Tempel/paste kode HTML landing page Anda di sini..."
                  />
                  <button 
                    type="button" 
                    onClick={handleImportHtml} 
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-lg border-none"
                  >
                    <RefreshCw size={14} className="animate-spin-slow" />
                    <span>SINKRONKAN KODE HTML KE FORMULIR</span>
                  </button>
                </div>

                <div className="space-y-3 bg-white dark:bg-[#0d0d14] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      <label className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">Metode B: Upload File .HTML Anda</label>
                    </div>

                    {!uploadedFileName ? (
                      <div className="w-full h-28 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center relative group overflow-hidden bg-slate-50 hover:bg-slate-100/50 dark:bg-slate-900 dark:hover:bg-slate-900/80 transition-all">
                        <div className="text-center">
                           <Plus size={24} className="text-slate-400 mx-auto group-hover:text-emerald-500 transition-colors" />
                           <span className="text-[10px] font-bold text-slate-400 block mt-2">Klik & Pilih File Landing `.html`</span>
                        </div>
                        <input type="file" accept=".html" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                    ) : (
                      <div className="w-full p-4 bg-amber-500/10 dark:bg-amber-500/5 border-2 border-amber-500 rounded-xl animate-pulse-subtle flex flex-col gap-3 justify-center items-center text-center">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px]">📄</span>
                          <span className="text-xs font-black text-amber-800 dark:text-amber-400 truncate max-w-[200px]">{uploadedFileName}</span>
                        </div>
                        <p className="text-[10px] text-amber-700 dark:text-amber-500 font-bold">File HTML berhasil dibaca. Klik tombol di bawah untuk menyinkronkan isi file ke seluruh kolom di atas.</p>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedFileName('');
                            setUploadedFileText('');
                          }}
                          className="text-[9px] text-red-500 font-semibold hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Batal / Ganti File
                        </button>
                      </div>
                    )}
                  </div>

                  {uploadedFileName ? (
                    <button 
                      type="button" 
                      onClick={handleSyncUploadedFile} 
                      className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-lg border-none"
                    >
                      <RefreshCw size={14} className="animate-spin-slow" />
                      <span>SINKRONKAN FILE HTML KE FORMULIR</span>
                    </button>
                  ) : (
                    <p className="text-[10px] text-slate-400 text-center font-semibold mt-auto">Maksimal ukuran file template: 5MB</p>
                  )}
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Universal Wizard Navigation Bar */}
          <div className="bg-white dark:bg-[#0c0c10] border border-slate-200 dark:border-slate-800 p-4 rounded-2xl sm:rounded-3xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 animate-fade-in transition-all">
            <div className="flex gap-2 w-full sm:w-auto">
              {activeFormTab !== 'ai' && (
                <button
                  type="button"
                  onClick={() => {
                    const tabIds = FORM_TABS.map(t => t.id);
                    const currentIdx = tabIds.indexOf(activeFormTab);
                    if (currentIdx > 0) {
                      setActiveFormTab(tabIds[currentIdx - 1]);
                      document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="flex-1 sm:flex-initial px-5 py-3 border-2 border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 active:scale-95 bg-transparent"
                >
                  ⬅️ Kembali
                </button>
              )}
              
              {/* Always active: Sync option if not in AI setup */}
              {activeFormTab !== 'ai' && (
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  disabled={isLoading}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-100 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 active:scale-95 border-none cursor-pointer"
                  title="Sinkronkan Form ke Live Preview Tab"
                >
                  {isLoading ? <Spinner /> : <RefreshCw size={12} className="inline animate-spin-slow" />} SINKRONKAN
                </button>
              )}
            </div>

            <div className="w-full sm:w-auto text-right">
              {activeFormTab !== 'integrations' ? (
                <button
                  type="button"
                  onClick={() => {
                    const tabIds = FORM_TABS.map(t => t.id);
                    const currentIdx = tabIds.indexOf(activeFormTab);
                    if (currentIdx < tabIds.length - 1) {
                      setActiveFormTab(tabIds[currentIdx + 1]);
                      document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="w-full sm:w-auto px-7 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 shadow-md shadow-emerald-600/10 active:scale-95 border-none cursor-pointer font-bold"
                >
                  Lanjut ➡️
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-xs font-black uppercase tracking-widest leading-none shadow-xl hover:shadow-emerald-500/20 active:scale-95 border-none flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? <Spinner /> : <><Zap size={14} fill="currentColor" /> Generate Landing Page</>}
                </button>
              )}
            </div>
          </div>

          {/* Form Footer: Final Action */}
            <div className="pt-10 flex flex-col items-center">
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Powered by Saiba Enterprise AI Engine</p>
            </div>

          </form>

          {/* Results Area */}
          {htmlOutput && (
            <div className="space-y-6 pb-20 animate-fade-in">
              <div className="flex justify-between items-center px-4 py-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200">
                <div className="flex flex-col">
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <Check size={14} /> Generated Landing Page Result
                  </h3>
                  <span className="text-[9px] text-emerald-200 font-bold uppercase mt-0.5 tracking-tight">💡 TIP: Click "Enable Live Edit" inside to edit text, colors, & fonts!</span>
                </div>
                <div className="flex gap-4 items-center">
                   {/* Switcher */}
                   <div className="flex bg-emerald-700/50 p-1 rounded-xl items-center gap-1">
                      <button 
                        type="button" 
                        onClick={() => setPreviewMode('desktop')}
                        className={`p-1.5 rounded-lg transition-all ${previewMode === 'desktop' ? 'bg-white text-emerald-600 shadow-sm' : 'text-emerald-200 hover:text-white'}`}
                      >
                        <Monitor size={14} />
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setPreviewMode('mobile')}
                        className={`p-1.5 rounded-lg transition-all ${previewMode === 'mobile' ? 'bg-white text-emerald-600 shadow-sm' : 'text-emerald-200 hover:text-white'}`}
                      >
                        <Smartphone size={14} />
                      </button>
                   </div>
                   <div className="flex gap-2">
                      <button type="button" onClick={() => { navigator.clipboard.writeText(htmlOutput); showToast("Copied to clipboard!", "success"); }} className="p-2 border rounded-lg hover:bg-slate-50 bg-white transition-all"><Copy size={16} className="text-slate-600" /></button>
                      <button type="button" onClick={handleDownload} className="p-2 border rounded-lg hover:bg-slate-50 bg-white transition-all"><Download size={16} className="text-slate-600" /></button>
                      <button type="button" onClick={handleExportPDF} className="flex items-center gap-1 px-2.5 py-2 border rounded-lg hover:bg-rose-50 bg-white transition-all text-xs font-bold text-rose-600 border-rose-200" title="Ekspor PDF (Referensi Desain)"><Printer size={14} /><span>PDF</span></button>
                   </div>
                </div>
              </div>
              <div className={`mx-auto bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-2xl h-[700px] border-4 border-white ring-1 ring-slate-100 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${previewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-full'}`}>
                <PreviewIframe srcDoc={iframeSrcDoc} />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Toasts */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-3 z-50">
        {toasts.map(t => (
          <div key={t.id} className={`p-4 rounded-2xl border bg-white shadow-2xl flex items-center gap-3 min-w-[300px] animate-slide-up-toast ${t.type === 'error' ? 'border-red-100 text-red-600' : t.type === 'success' ? 'border-emerald-100 text-emerald-600' : 'border-slate-100 text-slate-600'}`}>
            {t.type === 'success' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
            <span className="text-xs font-bold uppercase tracking-tight">{t.message}</span>
          </div>
        ))}
      </div>

      <style>{`
        .pro-card { background: white; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05); }
        .label-caps { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; display: flex; align-items: center; gap: 8px; margin-bottom: 0.5rem; }
        .selection-row { display: flex; overflow-x: auto; gap: 12px; scroll-snap-type: x mandatory; }
        .selection-item { flex: 0 0 240px; scroll-snap-align: start; border: 1px solid #e2e8f0; border-radius: 12px; cursor: pointer; transition: all 0.2s; background: white; }
        .selection-item:hover { border-color: #4f46e5; background: #f8fafc; }
        .selection-item.selected { border-color: #4f46e5; background: #eef2ff; box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.1); }
        .awareness-item { padding: 12px 16px; border: 1px solid #e2e8f0; border-radius: 12px; cursor: pointer; transition: all 0.2s; background: white; text-align: center; }
        .awareness-item:hover { border-color: #4f46e5; background: #f8fafc; }
        .awareness-item.selected { border-color: #4f46e5; background: #eef2ff; box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.1); }
        .awareness-badge { font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 4px; text-transform: uppercase; display: inline-block; margin-bottom: 4px; }
        .animate-fade-in { animation: fadeIn 0.6s ease-out; }
        .animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .animate-slide-up-toast { animation: slideUpToast 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUpToast { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shake {
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }

        /* Responsive styling using media queries */
        @media (max-width: 640px) {
            .selection-item {
                flex: 0 0 85% !important;
            }
        }
        @media (min-width: 1025px) {
            .selection-row {
                display: grid !important;
                grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)) !important;
                overflow-x: visible !important;
                gap: 16px !important;
                padding-bottom: 0 !important;
            }
            .selection-item {
                flex: none !important;
            }
        }
      `}</style>
    </div>
  );
};

export default App;

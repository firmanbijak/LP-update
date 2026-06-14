
export const FRAMEWORKS: { [key: string]: { description: string, structure: string[], color: string } } = {
    "AIDCA": { description: "Attention, Interest, Desire, Conviction, Action.", structure: ["Attention", "Interest", "Desire", "Conviction", "Action"], color: "bg-blue-50 text-blue-600" },
    "PAS": { description: "Problem, Agitation, Solution.", structure: ["Pain", "Agitate", "Solution"], color: "bg-rose-50 text-rose-600" },
    "BAB": { description: "Before, After, Bridge.", structure: ["Before", "After", "Bridge"], color: "bg-amber-50 text-amber-600" },
    "4P": { description: "Promise, Picture, Proof, Push.", structure: ["Promise", "Picture", "Proof", "Push"], color: "bg-emerald-50 text-emerald-600" },
    "5S": { description: "Star, Story, Solution, Social Proof, Sell.", structure: ["Star", "Story", "Solution", "Social Proof", "Sell"], color: "bg-purple-50 text-purple-600" },
    "SLAP": { description: "Stop, Look, Act, Purchase.", structure: ["Stop", "Look", "Act", "Purchase"], color: "bg-orange-50 text-orange-600" },
    "SB7": { description: "StoryBrand 7-Part Framework.", structure: ["Hero", "Problem", "Guide", "Plan", "Action", "Success"], color: "bg-indigo-50 text-indigo-600" },
    "ABT": { description: "And, But, Therefore.", structure: ["And", "But", "Therefore"], color: "bg-sky-50 text-sky-600" },
    "HJ": { description: "Hero's Journey.", structure: ["Problem", "Struggle", "Breakthrough", "Change"], color: "bg-fuchsia-50 text-fuchsia-600" },
    "HSO": { description: "Hook, Story, Offer.", structure: ["Hook", "Story", "Offer"], color: "bg-rose-50 text-rose-600" },
    "QUEST": { description: "Qualify, Understand, Educate, Stimulate, Transition.", structure: ["Qualify", "Understand", "Educate", "Stimulate", "Transition"], color: "bg-cyan-50 text-cyan-600" },
    "JTBD": { description: "Jobs to be Done.", structure: ["Situation", "Motivation", "Obstacle", "Outcome"], color: "bg-lime-50 text-lime-600" },
    "AWARENESS": { description: "Awareness-level based copy.", structure: ["Unaware", "Problem Aware", "Solution Aware", "Product Aware", "Most Aware"], color: "bg-slate-50 text-slate-600" },
    "FAB": { description: "Features, Advantages, Benefits.", structure: ["Features", "Advantages", "Benefits"], color: "bg-teal-50 text-teal-600" },
    "PASTOR": { description: "Person, Amplify, Story, Transformation, Offer, Response.", structure: ["Problem", "Amplify", "Story", "Transformation", "Offer", "Response"], color: "bg-pink-50 text-pink-600" },
    "TIERESA": { description: "Fundraising focused framework.", structure: ["Trust", "Impact", "Empathy", "Urgency", "Ease", "Social Proof", "Ask"], color: "bg-yellow-50 text-yellow-600" },
    "ACCA": { description: "Awareness, Comprehension, Conviction, Action.", structure: ["Awareness", "Comprehension", "Conviction", "Action"], color: "bg-violet-50 text-violet-600" },
    "IDCA": { description: "Interest, Desire, Conviction, Action.", structure: ["Interest", "Desire", "Conviction", "Action"], color: "bg-indigo-50 text-indigo-600" },
    "GLOSS": { description: "Grab, Link, Outline, Specifics, Summary.", structure: ["Grab", "Link", "Outline", "Specifics", "Summary"], color: "bg-blue-50 text-blue-700" },
    "DIP": { description: "Destabilize, Inform, Persuade.", structure: ["Destabilize", "Inform", "Persuade"], color: "bg-red-50 text-red-600" }
};

export const TARGET_MARKETS = {
    "Profesi": ["Content Creator", "YouTuber", "Blogger", "Influencer", "Affiliate Marketer", "Online Shop Owner", "UMKM Owner", "Startup Founder", "Freelancer", "Designer", "Developer", "Professional Consultant", "Coach / Mentor"],
    "Industri": ["Digital Marketing", "Ecommerce", "Tech & AI", "Education", "Creative Industry", "Finance / Trader", "Health & Fitness", "Beauty & Lifestyle"],
    "Experience": ["Beginner (Baru Mulai)", "Intermediate (Sudah Jualan)", "Advanced (Sudah Scaling)", "Expert (Founder/Owner)"],
    "Kebutuhan": ["Mau Mulai Bisnis (No Product)", "Mau Scale Bisnis (Increase ROI)", "Mau Bangun Personal Brand", "Mau Automation / Funnel", "Mau Buat Produk Digital"],
    "Demografi": ["Mahasiswa / Fresh Grad", "Profesional Muda", "Pengusaha", "Non-Tech User", "Tech-Savvy User", "Premium / High Income"]
};

export const AWARENESS_LEVELS = [
    { val: "Completely Unaware", badge: "Level 1 - Cold", detail: "User: Tidak tahu masalah & solusi.", color: "bg-slate-100 text-slate-600" },
    { val: "Slightly Aware", badge: "Level 2 - Cold", detail: "User: Mulai merasa ada masalah.", color: "bg-blue-50 text-blue-600" },
    { val: "Problem Aware", badge: "Level 3 - Cool", detail: "User: Tahu masalahnya apa.", color: "bg-cyan-50 text-cyan-600" },
    { val: "Pain Intensified", badge: "Level 4 - Cool", detail: "User: Frustrasi butuh cara.", color: "bg-emerald-50 text-emerald-600" },
    { val: "Solution Curious", badge: "Level 5 - Warm", detail: "User: Mulai cari solusi.", color: "bg-yellow-50 text-yellow-600" },
    { val: "Solution Aware", badge: "Level 6 - Warm", detail: "User: Sudah tahu solusinya.", color: "bg-amber-50 text-amber-600" },
    { val: "Product Aware", badge: "Level 7 - Hot", detail: "User: Tahu produknya.", color: "bg-orange-50 text-orange-600" },
    { val: "Comparison Stage", badge: "Level 8 - Hot", detail: "User: Bandingin produk.", color: "bg-rose-50 text-rose-600" },
    { val: "Purchase Ready", badge: "Level 9 - Blazing", detail: "User: Hampir beli.", color: "bg-violet-50 text-violet-600" },
    { val: "Most Aware / Hot Buyer", badge: "Level 10 - Blazing", detail: "User: Siap beli sekarang.", color: "bg-indigo-50 text-indigo-600" }
];

export const PURPOSES = {
    "KATEGORI UTAMA": [
        "Jual Produk", "Lead Generation / Kumpul Leads", "Promosi Event", "Launch Produk Baru", 
        "Branding / Awareness", "Booking / Appointment", "Redirect Funnel", "Membership Join",
        "Product Catalog", "Pre-order Page", "Waiting List Page", "Contest Page"
    ],
    "SALES & CONTENT": [
        "Sales Course", "Sales Template", "Product Showcase", "SaaS Product Page", 
        "Launch Hype / Pre-launch", "Bundle Sale", "Last Chance Promo", "Limited Edition Offer",
        "Flash Sale Page", "Review Page", "Affiliate Bridge Page", "VSL Landing Page"
    ],
    "LEAD MAGNETS": [
        "Lead Magnet Ebook", "Lead Magnet Template", "Giveaway Landing Page", "Early Access Waitlist",
        "Discount Code Reveal", "Quiz Outcome Page", "Webinar Opt-in", "Checklist Download"
    ],
    "EVENTS & EDUCATION": [
        "Webinar Registration", "Workshop Registration", "Bootcamp Registration", "Event Contest", 
        "Challenge Landing Page", "Early Bird Event", "Lecture Summary Page", "Free Masterclass"
    ],
    "SERVICES & AGENCY": [
        "Consultation Landing Page", "Service Landing Page (Umum)", "Agency Landing Page", "Portfolio Showcase", 
        "Personal Authority Brand", "Strategic Audit Page", "Price Quote Request"
    ],
    "FUNNEL STEPS": [
        "Bridge / Warm-up Page", "Upsell / Downsell Page", "Thank You Page", "Download Center", 
        "Free Trial / Demo", "App Install Page", "Survey / Data Collection", "Bio Link Page"
    ]
};

export const PRODUCT_TYPES = [
    { val: "Digital Product", badge: "Digital", detail: "Course, Ebook, Template.", color: "bg-blue-50 text-blue-600" },
    { val: "Physical Product", badge: "Physical", detail: "Fashion, Skincare, Gadget.", color: "bg-emerald-50 text-emerald-600" },
    { val: "Service / Jasa", badge: "Service", detail: "Design, Marketing, Coaching.", color: "bg-purple-50 text-purple-600" },
    { val: "SaaS / Tools", badge: "Tech", detail: "AI Tools, Page Builder.", color: "bg-amber-50 text-amber-600" },
    { val: "App / Mobile", badge: "Mobile", detail: "iOS/Android/Web App.", color: "bg-rose-50 text-rose-600" },
    { val: "Event / Webinar", badge: "Event", detail: "Live sessions, Workshops.", color: "bg-sky-50 text-sky-600" },
    { val: "Agency / B2B", badge: "Professional", detail: "High-ticket services.", color: "bg-indigo-50 text-indigo-600" },
    { val: "Personal Brand", badge: "Authority", detail: "Influencer/Coach profile.", color: "bg-pink-50 text-pink-600" }
];

export const PRODUCT_CATEGORIES: Record<string, string[]> = {
    "Digital Product": ["E-course / Video", "E-book / PDF", "Software / Tool", "Graphic kit / UI", "PLR / Resell Rights", "Website Template", "Asset Pack"],
    "Physical Product": ["Fashion / Apparel", "Skincare / Beauty", "Herbal / Health", "Gadget / Electronics", "Home & Living", "Food & Beverage", "Mom & Baby"],
    "Service / Jasa": ["Digital Marketing", "Design & Video", "Web & App Dev", "Coaching / Mentor", "Logistics / Shipping", "Travel / Umroh"],
    "SaaS / Tools": ["AI Tools", "Marketing Automation", "CRM / ERP", "Analytics", "Security Tools", "HR / Payroll"],
    "App / Mobile": ["Productivity App", "Games", "Fintech / E-wallet", "Health & Fitness", "EduTech App"],
    "Event / Webinar": ["Masterclass", "Live Workshop", "Private Seminar", "Networking Event", "Conference"],
    "Agency / B2B": ["Full-Service Marketing", "Ads / Media Buying", "SEO Agency", "Branding Agency", "Talent / Recruiting"],
    "Personal Brand": ["Influencer", "Author", "Public Speaker", "Trainer / Coach", "Subject Matter Expert"]
};

export const THEMES = [
    { val: "Sales Page", badge: "CONVERSION", detail: "Fokus Sales, Copy Panjang, Banyak CTA.", color: "text-emerald-600 bg-emerald-50" },
    { val: "Product Showcase", badge: "VISUAL", detail: "Visual Besar, Feature Highlight.", color: "text-blue-600 bg-blue-50" },
    { val: "Launch Page", badge: "MOMENTUM", detail: "Teaser, Countdown, Early Access.", color: "text-orange-600 bg-orange-50" },
    { val: "Lead Magnet", badge: "LEADS", detail: "Free Offer, Form Optin, Simple.", color: "text-indigo-600 bg-indigo-50" },
    { val: "Webinar Page", badge: "EVENT", detail: "Jadwal, Benefit, CTA Daftar.", color: "text-rose-600 bg-rose-50" },
    { val: "Course Page", badge: "EDUCATION", detail: "Modul, Outcome, Instructor Profile.", color: "text-amber-600 bg-amber-50" },
    { val: "SaaS Page", badge: "SOFTWARE", detail: "Demo, Feature, Pricing Table.", color: "text-cyan-600 bg-cyan-50" },
    { val: "Startup Page", badge: "CLEAN", detail: "Modern, Clean, Simple Hero.", color: "text-slate-600 bg-slate-50" },
    { val: "Agency Page", badge: "B2B", detail: "Portfolio, Service, Case Study.", color: "text-purple-600 bg-purple-50" },
    { val: "Personal Brand", badge: "TRUST", detail: "Profile, Expertise, Services.", color: "text-pink-600 bg-pink-50" },
    { val: "Portfolio Page", badge: "CREATIVE", detail: "Gallery, Works, Minimalist.", color: "text-teal-600 bg-teal-50" },
    { val: "Service Page", badge: "PROBLEM", detail: "Problem-Solution, Offer Jasa.", color: "text-green-600 bg-green-50" },
    { val: "Membership Page", badge: "RECURRING", detail: "Community Benefit, Subscription.", color: "text-indigo-700 bg-indigo-100" },
    { val: "Ebook Page", badge: "DOWNLOAD", detail: "Book Preview, CTA Download.", color: "text-orange-700 bg-orange-100" },
    { val: "App Page", badge: "MOBILE", detail: "App Preview, Screenshot, App Store.", color: "text-violet-600 bg-violet-50" },
    { val: "Event Page", badge: "LIVE", detail: "Jadwal, Speaker, CTA Daftar.", color: "text-red-500 bg-red-50" },
    { val: "Coming Soon", badge: "HYPE", detail: "Countdown, Waitlist Signup.", color: "text-slate-700 bg-slate-100" },
    { val: "Waitlist Page", badge: "EARLY", detail: "Early Access, Signup Form.", color: "text-green-700 bg-green-50" },
    { val: "Upsell Page", badge: "AOV", detail: "Upgrade Offer, Bonus Tambahan.", color: "text-yellow-600 bg-yellow-50" },
    { val: "Downsell Page", badge: "RECOVERY", detail: "Harga Murah, Versi Lite.", color: "text-slate-500 bg-slate-100" },
    { val: "Affiliate Page", badge: "BRIDGE", detail: "Bridge Page, Story, Referral.", color: "text-lime-600 bg-lime-50" },
    { val: "High Ticket Page", badge: "PREMIUM", detail: "Long Copy, Authority, Testimoni.", color: "text-black bg-slate-200" },
    { val: "Minimal Page", badge: "ZEN", detail: "Simple, 1 CTA, No Distractions.", color: "text-sky-600 bg-sky-50" },
    { val: "Conversion Page", badge: "AGGRESSIVE", detail: "Optimized, Multiple CTA.", color: "text-white bg-red-600" },
    { val: "Ecommerce Page", badge: "SHOP", detail: "Product Detail, Add to Cart.", color: "text-blue-700 bg-blue-100" }
];

export const DESIGN_STYLES = [
    { val: "Modern", badge: "TREND", detail: "Current UI standards.", color: "text-blue-600 bg-blue-50" },
    { val: "Minimal", badge: "CLEAN", detail: "Focus on whitespace.", color: "text-slate-600 bg-slate-50" },
    { val: "Glassmorphism", badge: "GLASSY", detail: "Frosted glass effect.", color: "text-indigo-600 bg-indigo-50" },
    { val: "Neumorphism", badge: "SOFT", detail: "Soft shadows & depth.", color: "text-orange-600 bg-orange-50" },
    { val: "Neobrutalism", badge: "BOLD", detail: "High contrast imagery.", color: "text-yellow-600 bg-yellow-50" },
    { val: "Brutalism", badge: "RAW", detail: "Unfiltered design tone.", color: "text-black bg-slate-100" },
    { val: "SaaS Style", badge: "TECH", detail: "Dashboard-like visuals.", color: "text-cyan-600 bg-cyan-50" },
    { val: "Startup Style", badge: "FRESH", detail: "Energetic & fast flow.", color: "text-emerald-600 bg-emerald-50" },
    { val: "Corporate", badge: "TRUST", detail: "Serious & professional.", color: "text-indigo-800 bg-indigo-50" },
    { val: "Premium", badge: "LUXURY", detail: "High-end elegance.", color: "text-amber-700 bg-amber-50" },
    { val: "Bold", badge: "ACTION", detail: "Strong colors & fonts.", color: "text-red-600 bg-red-50" },
    { val: "Dark Mode", badge: "DARK", detail: "Night user experience.", color: "text-slate-200 bg-slate-900" },
    { val: "Gradient", badge: "VIBRANT", detail: "Smooth transitions.", color: "text-pink-600 bg-pink-50" },
    { val: "Flat Design", badge: "SIMPLE", detail: "No depth, just colors.", color: "text-slate-500 bg-slate-100" },
    { val: "Material", badge: "GOOGLE", detail: "Shadows and layers.", color: "text-blue-500 bg-blue-50" },
    { val: "Illustration", badge: "ARTS", detail: "Hand-drawn graphics.", color: "text-teal-600 bg-teal-50" },
    { val: "3D Art Style", badge: "3D", detail: "3D assets & depth.", color: "text-rose-500 bg-rose-50" },
    { val: "Bento Grid", badge: "GRID", detail: "Box-based layouts.", color: "text-indigo-600 bg-indigo-100" },
    { val: "Apple Style", badge: "ICONIC", detail: "Clean & high-end imagery.", color: "text-slate-800 bg-slate-200" },
    { val: "Notion Style", badge: "MINIMAL", detail: "Document-like layout.", color: "text-slate-600 bg-slate-50" },
    { val: "Webflow Style", badge: "ADVANCED", detail: "Clean, sophisticated UI.", color: "text-blue-700 bg-blue-100" },
    { val: "Framer Style", badge: "MOTION", detail: "Smooth interactions.", color: "text-purple-600 bg-purple-100" },
    { val: "AI Style", badge: "FUTURISTIC", detail: "Dark, tech, neon glows.", color: "text-violet-400 bg-slate-900" },
    { val: "Creator Style", badge: "PERSONAL", detail: "Friendly & trust-based.", color: "text-pink-500 bg-pink-50" },
    { val: "Ecommerce Style", badge: "RETAIL", detail: "Shopping & product focus.", color: "text-emerald-700 bg-emerald-50" },
    { val: "Long Form", badge: "DEEP", detail: "Information heavy layout.", color: "text-stone-600 bg-stone-50" },
    { val: "Short Form", badge: "FAST", detail: "Quick conversion focus.", color: "text-orange-600 bg-orange-50" },
    { val: "Split Layout", badge: "DIVIDE", detail: "50/50 balance visuals.", color: "text-slate-500 bg-slate-100" },
    { val: "Full Visual", badge: "IMMERSIVE", detail: "Background media focus.", color: "text-stone-700 bg-stone-100" },
    { val: "Motion Design", badge: "DYNAMIC", detail: "Heavy on animations.", color: "text-indigo-500 bg-indigo-50" }
];

export const CTA_MAPPING: { [key: string]: string[] } = {
    "Lead": [
        "Dapatkan Checklist Gratis",
        "Ambil Template Gratis",
        "Kirim Materi ke WA Saya",
        "Saya Mau Info Lengkap",
        "Minta Contoh / Demo",
        "Dapatkan Akses Instan",
        "Kirim Saya PDF-nya",
        "Dapatkan Update Eksklusif"
    ],
// ... (rest of mapping can stay or be simplified)
    "Sales": [
        "Beli Sekarang",
        "Checkout Sekarang",
        "Klaim Diskon Sekarang",
        "Amankan Harga Promo",
        "Mulai Sekarang",
        "Dapatkan Penawaran Spesial",
        "Saya Mau Promo Ini",
        "Miliki Akses Selamanya"
    ],
};

export const BAD_WORDS: string[] = [
    "pasti", "jamin", "terbukti", "100%", "gratis", "stok terakhir",
    "terbaik", "nomor 1", "no 1", "satu-satunya",
    "obat", "mengobati", "menyembuhkan", "sembuh",
    "kaya", "sukses instan", "cepat kaya", "tanpa usaha", "tanpa ribet"
];

export const SITE_CONFIG = {
  social: {
    instagram: "https://instagram.com/nikhilclickstorm",
    facebook: "https://www.facebook.com/nikhilclickstorm",
    email: "nikhilclickstorm@gmail.com"
  },
  showStats: false,
  stats: [
    { value: "5+", label: "Years in Design" },
    { value: "1B+", label: "Thumbnail Clicks" },
    { value: "1K+", label: "Happy Clients" },
    { value: "10K+", label: "Instagram Followers" }
  ],
  packages: [
    {
      id: "standard",
      name: "STANDARD",
      usd: 30,
      inr: 2500,
      unitText: "per thumbnail",
      quantity: 1,
      turnaround: "48 hours",
      popular: false,
      features: [
        "Custom thumbnail design",
        "Strong subject & title hierarchy",
        "High-resolution 1280x720 output",
        "1 revision round included",
        "48-hour standard delivery"
      ]
    },
    {
      id: "pro",
      name: "PRO BUNDLE",
      usd: 135,
      inr: 11000,
      unitText: "for 5 thumbnails",
      quantity: 5,
      turnaround: "2-4 business days",
      popular: true,
      features: [
        "5 Custom high-converting thumbnails",
        "Priority production scheduling",
        "Up to 3 revision rounds per thumbnail",
        "2 visual variations for A/B testing",
        "Source files included (PSD/Layered)"
      ]
    },
    {
      id: "monthly",
      name: "MONTHLY PARTNER",
      usd: 375,
      inr: 31000,
      unitText: "per month",
      quantity: 15,
      turnaround: "24-48h per thumbnail",
      popular: false,
      features: [
        "15 Thumbnails per billing period",
        "Dedicated 1-on-1 Discord/WhatsApp communication",
        "Thumbnail strategy & concept ideation",
        "Priority instant scheduling slot",
        "A/B testing variations included"
      ]
    }
  ],
  inrNote: "INR amounts are indicative. Confirm before publishing.",
  portfolio: [
    { id: 1, title: "Pro Gaming Battle Royale", category: "Gaming", description: "High-contrast esports battle thumbnail highlighting intense expressions and saturated glow effects.", image: "/images/portfolio-1.jpg", placeholderText: "ESPORTS BATTLE ROYALE" },
    { id: 2, title: "100 Days Hardcore Survival", category: "Gaming", description: "Vibrant Minecraft survival theme with custom glowing elements and action hierarchy.", image: "/images/portfolio-7.jpg", placeholderText: "HARDCORE 100 DAYS" },
    { id: 3, title: "Unbeatable GTA V Glitches", category: "Gaming", description: "Action-packed gaming thumbnail with custom neon outlines and high contrast elements.", image: "/images/portfolio-8.jpg", placeholderText: "GTA V UNLOCKS" },
    { id: 4, title: "Crypto & Finance Mastery", category: "Business", description: "Clean, authoritative visual style focusing on market growth graphs and high-converting typography.", image: "/images/portfolio-2.jpg", placeholderText: "FINANCE & CRYPTO" },
    { id: 5, title: "AI Tools Changing 2027", category: "Business", description: "Futuristic tech aesthetic with clean chrome text hierarchy and glowing focal points.", image: "/images/portfolio-6.jpg", placeholderText: "FUTURE TECH & AI" },
    { id: 6, title: "SaaS Growth Secrets 10X", category: "Business", description: "High conversion SaaS scaling strategy with clean metrics visual presentation.", image: "/images/portfolio-9.jpg", placeholderText: "SAAS 10X GROWTH" },
    { id: 7, title: "I Spent 100 Days in Japan", category: "Vlogs", description: "Cinematic story-driven visual emphasizing dramatic subject positioning and vivid travel aesthetics.", image: "/images/portfolio-3.jpg", placeholderText: "JAPAN VLOG ADVENTURE" },
    { id: 8, title: "Solo Survival in Alaska", category: "Vlogs", description: "High stakes wilderness vlog thumbnail featuring extreme cold weather aesthetics.", image: "/images/portfolio-10.jpg", placeholderText: "ALASKA SOLO VLOG" },
    { id: 9, title: "Living in a $10M Superyacht", category: "Vlogs", description: "Luxury lifestyle vlog cover focusing on curiosity hooks and gold colour accents.", image: "/images/portfolio-11.jpg", placeholderText: "SUPERYACHT VLOG" },
    { id: 11, title: "Minimalist Morning Habits", category: "Lifestyle", description: "Elegant, crisp composition for productivity creators with subtle depth of field.", image: "/images/portfolio-5.jpg", placeholderText: "PRODUCTIVITY HABITS" },
    { id: 12, title: "5 Aesthetic Desk Setups", category: "Lifestyle", description: "Clean interior setup thumbnail highlighting warm cozy lighting and crisp typography.", image: "/images/portfolio-13.jpg", placeholderText: "AESTHETIC DESK SETUPS" },
    { id: 13, title: "Ultimate 20-Min Workout", category: "Lifestyle", description: "High energy fitness thumbnail with bold motivation text and dynamic contrast.", image: "/images/portfolio-14.jpg", placeholderText: "FITNESS & WORKOUT" },
    { id: 15, title: "Extreme 24-Hour Challenge", category: "Entertainment", description: "Bold focal points with dramatic face cutouts and vibrant colour pop for viral appeal.", image: "/images/portfolio-4.jpg", placeholderText: "24 HOUR CHALLENGE", before: "/images/portfolio-4-before.jpg" },
    { id: 16, title: "$1 vs $1,000,000 Island!", category: "Entertainment", description: "Viral challenge thumbnail design with extreme split visual contrast.", image: "/images/portfolio-16.jpg", placeholderText: "$1 VS $1,000,000 ISLAND" },
    { id: 17, title: "I Built a Secret Room in My House", category: "Entertainment", description: "Mystery challenge thumbnail with red arrow highlights and reaction framing.", image: "/images/portfolio-17.jpg", placeholderText: "SECRET ROOM CHALLENGE" }
  ],
  heroCards: [
    {
      cardNumber: "CARD 01",
      label: "FEATURED GAMING WORK",
      subtext: "Bold visuals built for gaming creators.",
      image: "/images/portfolio-1.jpg",
      featured: false
    },
    {
      cardNumber: "CARD 02",
      label: "FEATURED VIRAL WORK",
      subtext: "Designed to grab viewer attention.",
      image: "/images/portfolio-4.jpg",
      featured: true,
      badge: "HIGH CTR"
    },
    {
      cardNumber: "CARD 03",
      label: "FEATURED BUSINESS WORK",
      subtext: "Professional visuals for creators.",
      image: "/images/portfolio-2.jpg",
      featured: false
    }
  ],
  templates: [
    { id: "t1", title: "Esports Victory Concept", category: "Gaming", priceUsd: 15, priceInr: 1200, image: "/images/template-1.jpg", placeholderText: "Sample Template: Esports", status: "available", isExclusive: true },
    { id: "t2", title: "Podcast & Talk Show Master", category: "Entertainment", priceUsd: 15, priceInr: 1200, image: "/images/template-2.jpg", placeholderText: "Sample Template: Podcast", status: "available", isExclusive: true },
    { id: "t3", title: "SaaS Product Breakdown", category: "Business", priceUsd: 18, priceInr: 1500, image: "/images/template-3.jpg", placeholderText: "Sample Template: Business", status: "available", isExclusive: true },
    { id: "t4", title: "Survival Game Series Pack", category: "Gaming", priceUsd: 20, priceInr: 1650, image: "/images/template-4.jpg", placeholderText: "Sample Template: Survival", status: "available", isExclusive: true },
    { id: "t5", title: "Solo Vlogger Storytelling", category: "Vlogs", priceUsd: 12, priceInr: 1000, image: "/images/template-5.jpg", placeholderText: "Sample Template: Travel", status: "available", isExclusive: true },
    { id: "t6", title: "Fitness Challenge Layout", category: "Lifestyle", priceUsd: 15, priceInr: 1200, image: "/images/template-6.jpg", placeholderText: "Sample Template: Fitness", status: "available", isExclusive: true }
  ],
  faqItems: [
    {
      id: 1,
      question: "How do I place an order?",
      answer: "The online order form is not connected yet. For now, email your brief and reference details to nikhilclickstorm@gmail.com. The form will only confirm an order after a connected service acknowledges receipt."
    },
    {
      id: 2,
      question: "What information should I provide?",
      answer: "Your name, email, YouTube channel link, video title or topic, creative brief, and any reference images or inspiration links."
    },
    {
      id: 3,
      question: "How long does delivery take?",
      answer: "Standard single thumbnail turnaround is 48 hours. Priority and bundle packages vary based on batch size."
    },
    {
      id: 4,
      question: "How many revisions are included?",
      answer: "Standard includes 1 revision round. Pro Bundle includes up to 3 revision rounds per thumbnail."
    },
    {
      id: 5,
      question: "Do you accept international customers?",
      answer: "Yes! We accept creators worldwide. Prices are clear in both USD and INR."
    },
    {
      id: 6,
      question: "Can I order multiple thumbnails?",
      answer: "Yes. Choose the Pro Bundle or Monthly Partner plan, or adjust the quantity counter directly in the order form."
    },
    {
      id: 7,
      question: "How does monthly billing work?",
      answer: "Monthly Partner renews each billing period and can be paused or cancelled anytime before the next renewal date."
    },
    {
      id: 8,
      question: "What payment methods are accepted?",
      answer: "Payment instructions (PayPal, Stripe invoice, UPI, Wire) are sent directly via email after your brief is reviewed."
    },
    {
      id: 9,
      question: "How do I request revisions?",
      answer: "Simply reply directly to your delivery email with concrete feedback and visual adjustments needed."
    },
    {
      id: 10,
      question: "What is your refund policy?",
      answer: "Please review our dedicated Refund Policy section below for details on initial draft cancellations and revisions."
    }
  ],
  reviews: []
};

export function formatPrice(usd, inr, suffix = "") {
  const formattedUSD = `$${usd.toLocaleString("en-US")}`;
  const formattedINR = `₹${inr.toLocaleString("en-IN")}`;
  const base = `${formattedUSD} · ${formattedINR}`;
  return suffix ? `${base} ${suffix}` : base;
}

export function createVisualFallbackSvg(text, subtitle = "SAMPLE THUMBNAIL DESIGN") {
  const cleanText = (text || "SAMPLE THUMBNAIL").replace(/[^a-zA-Z0-9\s]/g, "");
  const cleanSub = (subtitle || "").replace(/[^a-zA-Z0-9\s]/g, "");
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#17171B"/>
        <stop offset="50%" stop-color="#24140E"/>
        <stop offset="100%" stop-color="#0B0B0D"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <circle cx="480" cy="180" r="110" fill="#FF6B35" opacity="0.15"/>
    <polygon points="280,100 420,180 280,260" fill="#FF6B35" opacity="0.4"/>
    <text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" fill="#FF6B35" font-family="sans-serif" font-weight="800" font-size="22" letter-spacing="2">${cleanText}</text>
    ${cleanSub ? `<text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle" fill="#A5A5A5" font-family="sans-serif" font-weight="600" font-size="14" letter-spacing="1">${cleanSub}</text>` : ""}
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svgString)}`;
}

export const services = [
  { id: "meal", label: "Meal Plan", icon: "salad", href: "/diet", tint: "bg-mint-100", fg: "text-mint-600" },
  { id: "mood", label: "Mood Tracker", icon: "smile", href: "/mental", tint: "bg-sun-100", fg: "text-sun-500" },
  { id: "konsul", label: "Konsultasi", icon: "chat", href: "/mental", tint: "bg-brand-100", fg: "text-brand-600" },
  { id: "bmi", label: "Kalkulator BMI", icon: "scale", href: "/diet", tint: "bg-coral-100", fg: "text-coral-600" },
  { id: "jurnal", label: "Jurnal Refleksi", icon: "book", href: "/mental", tint: "bg-indigo-100", fg: "text-indigo-600" },
  { id: "napas", label: "Latihan Napas", icon: "wind", href: "/mental", tint: "bg-teal-100", fg: "text-teal-700" },
  { id: "air", label: "Air Minum", icon: "droplet", href: "/diet", tint: "bg-sky-100", fg: "text-sky-600" },
  { id: "komunitas", label: "Komunitas", icon: "users", href: "/mental", tint: "bg-rose-100", fg: "text-rose-600" },
] as const;

export const programs = [
  {
    id: "defisit-30",
    title: "Diet Sehat 30 Hari",
    subtitle: "Turun berat badan tanpa menyiksa diri",
    tag: "Paling populer",
    progress: 40,
    emoji: "🥗",
    gradient: "from-mint-500 to-teal-600",
    focus: "Nutrisi Seimbang",
    duration: "30 hari",
    highlights: [
      "Pola makan defisit ringan 300–400 kkal/hari",
      "Menu rumahan Indonesia yang mudah dicari",
      "Target hidrasi harian & evaluasi mingguan",
    ],
  },
  {
    id: "mindful-14",
    title: "Mindful 14 Hari",
    subtitle: "Latihan menenangkan pikiran tiap hari",
    tag: "Baru",
    progress: 15,
    emoji: "🧘",
    gradient: "from-brand-500 to-indigo-500",
    focus: "Mental Wellness",
    duration: "14 hari",
    highlights: [
      "Latihan napas terpandu 3–8 menit pagi & malam",
      "Jurnal refleksi harian bebas overthinking",
      "Check-in mood dan deteksi dini stres",
    ],
  },
  {
    id: "tidur-7",
    title: "Tidur Lebih Nyenyak",
    subtitle: "Perbaiki jam tidur dalam 7 hari",
    tag: "Gratis",
    progress: 0,
    emoji: "🌙",
    gradient: "from-indigo-500 to-purple-600",
    focus: "Kualitas Tidur",
    duration: "7 hari",
    highlights: [
      "Rutinitas wind-down 30 menit sebelum tidur",
      "Teknik pernapasan 4-7-8 untuk relaksasi",
      "Kurangi kafein & layar setelah pukul 20.00",
    ],
  },
];

export const articles = [
  {
    id: "piring-sehat",
    title: "Isi Piringku: porsi makan ideal dalam satu piring",
    category: "Nutrisi",
    read: "4 menit",
    emoji: "🍽️",
    gradient: "from-emerald-400 to-teal-500",
    summary:
      "Panduan visual membagi piring makan harian agar kenyang lebih lama tanpa menghitung angka rumit.",
    points: [
      "Setengah piring diisi sayur dan buah beragam warna untuk serat dan mikronutrien.",
      "Seperempat piring untuk protein berkualitas (ayam, ikan, telur, tahu, tempe).",
      "Seperempat piring untuk karbohidrat kompleks seperti nasi merah, ubi, atau oat.",
      "Tambahkan segelas air putih sebelum makan untuk membantu kontrol nafsu makan.",
    ],
  },
  {
    id: "stres-kronis",
    title: "Kenali tanda stres kronis sebelum berdampak ke tubuh",
    category: "Mental",
    read: "6 menit",
    emoji: "🧠",
    gradient: "from-brand-400 to-indigo-500",
    summary:
      "Stres berkepanjangan sering muncul sebagai kelelahan, gangguan tidur, atau makan emosional.",
    points: [
      "Perhatikan sinyal fisik: bahu tegang, sakit kepala berulang, atau nafsu makan berubah drastis.",
      "Berikan jeda 3 menit untuk latihan napas saat merasa kewalahan di tengah aktivitas.",
      "Tuliskan kekhawatiran di jurnal refleksi agar pikiran lebih terstruktur.",
      "Jangan ragu berkonsultasi dengan psikolog atau konselor jika gejala bertahan lebih dari 2 minggu.",
    ],
  },
  {
    id: "gula-tersembunyi",
    title: "5 sumber gula tersembunyi yang sering kamu konsumsi",
    category: "Nutrisi",
    read: "3 menit",
    emoji: "🍬",
    gradient: "from-amber-400 to-orange-500",
    summary:
      "Minuman kekinian hingga saus kemasan sering menyumbang kalori ekstra tanpa terasa.",
    points: [
      "Kopi susu dan minuman teh kemasan sering mengandung 20–35 gram gula per sajian.",
      "Saus sambal, kecap manis berlebih, dan dressing salad siap pakai menyumbang kalori tersembunyi.",
      "Yogurt rasa buah dan sereal instan dapat diganti dengan plain yogurt + buah segar.",
      "Biasakan membaca label nutrisi pada baris 'Gula' (idealnya < 25–30 gram/hari).",
    ],
  },
  {
    id: "overthinking",
    title: "Cara sederhana menghentikan overthinking di malam hari",
    category: "Mental",
    read: "5 menit",
    emoji: "🌙",
    gradient: "from-indigo-400 to-purple-500",
    summary:
      "Teknik grounding dan brain-dump membantu sistem saraf beralih ke mode istirahat sebelum tidur.",
    points: [
      "Lakukan 'brain dump': tulis semua hal yang masih dipikirkan di jurnal sebelum menyentuh bantal.",
      "Gunakan metode napas 4-7-8 sebanyak 4 siklus untuk menurunkan detak jantung.",
      "Terapkan aturan 5-4-3-2-1 untuk membawa fokus kembali ke momen saat ini.",
      "Jauhkan ponsel dari jangkauan tangan 30 menit sebelum jadwal tidur.",
    ],
  },
];

export const quickMeals = [
  { name: "Oatmeal & pisang", calories: 320, type: "sarapan" as const },
  { name: "Nasi merah + ayam grill", calories: 520, type: "makan_siang" as const },
  { name: "Salad sayur + telur", calories: 280, type: "makan_malam" as const },
  { name: "Greek yogurt", calories: 150, type: "snack" as const },
  { name: "Smoothie bayam", calories: 180, type: "snack" as const },
];

export const meditations = [
  { id: "napas-478", title: "Napas 4-7-8", desc: "Tidur lebih cepat", minutes: 3, emoji: "🌬️" },
  { id: "body-scan", title: "Body Scan", desc: "Lepaskan ketegangan", minutes: 8, emoji: "🫧" },
  { id: "syukur", title: "Jurnal Syukur", desc: "Menenangkan pikiran", minutes: 5, emoji: "✨" },
  { id: "fokus", title: "Fokus Pagi", desc: "Mulai hari lebih jernih", minutes: 6, emoji: "🌤️" },
];

export const counselors = [
  {
    id: "alya",
    name: "dr. Alya Prameswari",
    role: "Psikolog Klinis",
    experience: "7 thn pengalaman",
    price: "Rp 75.000",
    rating: 4.9,
    reviews: 214,
    emoji: "👩‍⚕️",
    available: true,
    topics: ["Kecemasan", "Burnout", "Hubungan"],
  },
  {
    id: "rian",
    name: "Rian Aditya, M.Psi",
    role: "Konselor Nutrisi & Perilaku",
    experience: "5 thn pengalaman",
    price: "Rp 60.000",
    rating: 4.8,
    reviews: 158,
    emoji: "🧑‍⚕️",
    available: true,
    topics: ["Emotional Eating", "Kebiasaan Sehat", "Stres"],
  },
  {
    id: "nadia",
    name: "dr. Nadia Rahma",
    role: "Psikiater",
    experience: "9 thn pengalaman",
    price: "Rp 120.000",
    rating: 4.9,
    reviews: 302,
    emoji: "👩‍⚕️",
    available: false,
    topics: ["Gangguan Tidur", "Depresi", "Manajemen Stres"],
  },
];

export const healthyRecipes = [
  {
    id: "buddha-bowl",
    name: "Buddha bowl quinoa",
    kcal: 420,
    time: "20 mnt",
    type: "makan_siang" as const,
    emoji: "🥙",
    protein: "24g protein",
    ingredients: "Quinoa, dada ayam panggang, edamame, wortel parut, saus wijen ringan.",
  },
  {
    id: "sup-jahe",
    name: "Sup ayam jahe",
    kcal: 260,
    time: "35 mnt",
    type: "makan_malam" as const,
    emoji: "🍲",
    protein: "22g protein",
    ingredients: "Fillet ayam, jahe memar, wortel, daun bawang, kaldu bening rendah garam.",
  },
  {
    id: "brokoli-tahu",
    name: "Tumis brokoli tahu",
    kcal: 310,
    time: "15 mnt",
    type: "makan_siang" as const,
    emoji: "🥦",
    protein: "18g protein",
    ingredients: "Brokoli segar, tahu sutra, bawang putih, sedikit minyak zaitun & saus tiram.",
  },
  {
    id: "oats-berry",
    name: "Overnight oats berry",
    kcal: 290,
    time: "5 mnt",
    type: "sarapan" as const,
    emoji: "🫐",
    protein: "14g protein",
    ingredients: "Rolled oats, susu rendah lemak/almond, chia seed, stroberi & blueberry.",
  },
];

export const weeklyCalories = [
  { day: "Sen", value: 1650, target: 1800 },
  { day: "Sel", value: 1820, target: 1800 },
  { day: "Rab", value: 1710, target: 1800 },
  { day: "Kam", value: 1580, target: 1800 },
  { day: "Jum", value: 1900, target: 1800 },
  { day: "Sab", value: 1490, target: 1800 },
  { day: "Min", value: 1240, target: 1800 },
];

export const stressQuestions = [
  "Sulit tenang atau rileks dalam 2 minggu terakhir",
  "Gelisah atau sulit tidur karena pikiran penuh",
  "Mudah tersinggung atau kehilangan kesabaran",
  "Kehilangan minat pada hal yang biasanya menyenangkan",
  "Merasa lelah walau sudah cukup istirahat",
];

export const communityCircles = [
  {
    id: "pejuang-defisit",
    name: "Pejuang Defisit Sehat",
    members: "1.420 anggota",
    topic: "Berbagi menu harian di bawah 500 kkal & progres mingguan",
    emoji: "🥗",
    badge: "Aktif hari ini",
  },
  {
    id: "ruang-tenang",
    name: "Ruang Tenang Malam",
    members: "980 anggota",
    topic: "Check-in syukur sebelum tidur & dukungan anti-overthinking",
    emoji: "🌙",
    badge: "Sesi 20.00 WIB",
  },
  {
    id: "mindful-worker",
    name: "Mindful at Work",
    members: "765 anggota",
    topic: "Tips menjaga mental & pola makan sehat saat sibuk bekerja",
    emoji: "💼",
    badge: "Diskusi hangat",
  },
];

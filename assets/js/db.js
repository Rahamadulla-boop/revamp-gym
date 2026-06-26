// Data Access Layer for Revamp Fitness & Wellness
// Connects to Firestore or falls back to LocalStorage Mock DB with pre-populated premium data

import { isUsingMock, getFirestore, getFirebaseStorage, compressImage } from './firebase-config.js';

// Pre-populated high-quality initial data
const DEFAULT_SETTINGS = {
  gymName: "REVAMP FITNESS & WELLNESS",
  tamilName: "ரிவாம்ப் பிட்னஸ் & வெல்நெஸ்",
  tagline: "Transform Your Body. Transform Your Life.",
  phone: "+91 97912 93860",
  whatsapp: "919791293860",
  instagram: "https://instagram.com/revamp_fitness_trichy",
  facebook: "https://facebook.com/revampfitnesstrichy",
  youtube: "https://youtube.com/c/revampfitnesstrichy",
  address: "1st FLOOR, NIKITHA COMPLEX, Behind Government Library, Opposite Sacred Heart Higher Secondary School, Ponneripuram Main Road, Ponmalaipatti, Tiruchirappalli - 620004",
  workingHours: "Daily: 5:30 AM - 11:00 PM",
  ladiesHours: "Ladies Batch: 6:00 AM - 9:00 AM",
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.1678129707255!2d78.70617307481845!3d10.798450189351662!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baaf5c3383fb58b%3A0xc3c5f59c198ee3bb!2sREVAMP%20FITNESS%20%26%20WELLNESS%20GYM!5e0!3m2!1sen!2sin!4v1709123456789!5m2!1sen!2sin',
  seoTitle: "Revamp Fitness & Wellness | Premium Gym in Tiruchirappalli",
  seoDescription: "Transform your body & life at Revamp Fitness & Wellness Gym, Tiruchirappalli. Professional coaching, customized diet plans, modern equipment, and dedicated ladies batch.",
  heroHeading: "Revamp Your Fitness Journey Today",
  heroSubheading: "Professional coaching, customized diet plans, modern equipment, and real transformations.",
  heroVideoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-performing-a-kettlebell-workout-gym-40535-large.mp4"
};

const DEFAULT_TRAINERS = [
  {
    id: "trainer-1",
    name: "Coach Karthik",
    photoUrl: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=600&auto=format&fit=crop",
    certification: "Certified Fitness Coach (IFPA, Gold Medalist)",
    experience: "8 Years",
    specialization: "Body Recomposition & Strength Training",
    socials: { facebook: "#", instagram: "#" }
  },
  {
    id: "trainer-2",
    name: "Trainer Priya",
    photoUrl: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=600&auto=format&fit=crop",
    certification: "K11 Certified Fitness Trainer, Sports Nutritionist",
    experience: "5 Years",
    specialization: "Ladies Weight Loss & Functional Fitness",
    socials: { facebook: "#", instagram: "#" }
  },
  {
    id: "trainer-3",
    name: "Coach Mohamed",
    photoUrl: "https://images.unsplash.com/photo-1605296867304-46d5465a25f1?q=80&w=600&auto=format&fit=crop",
    certification: "Certified Strength Coach (NSCA)",
    experience: "6 Years",
    specialization: "Powerlifting & Athletic Conditioning",
    socials: { facebook: "#", instagram: "#" }
  }
];

const DEFAULT_PROGRAMS = [
  {
    id: "prog-1",
    name: "Weight Loss Program",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop",
    description: "Scientifically structured training combined with a custom nutrition guide to melt stubborn body fat quickly and sustainably.",
    benefits: ["Personalized Caloric Deficit Plan", "High-Intensity Functional Workouts", "Weekly Body Fat Monitoring", "Metabolism Boosting Routines"],
    duration: "12 Weeks"
  },
  {
    id: "prog-2",
    name: "Muscle Building & Hypertrophy",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop",
    description: "Designed for individuals looking to gain clean muscle mass, enhance strength, and build a powerful, symmetric physique.",
    benefits: ["Progressive Overload Tracking", "Custom Macro & Meal Split", "Strength and Conditioning Focus", "Form correction & Safety Education"],
    duration: "16 Weeks"
  },
  {
    id: "prog-3",
    name: "Personal Training",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop",
    description: "Get 1-on-1 attention from a dedicated coach. Accelerated results with constant form correction and extreme motivation.",
    benefits: ["1-on-1 Dedicated Coaching Sessions", "Tailored Dynamic Workout Plans", "Custom Medical Condition Adjustments", "Daily Accountability Checks"],
    duration: "Flexible / Monthly"
  },
  {
    id: "prog-4",
    name: "Ladies Fitness & Shaping",
    image: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?q=80&w=800&auto=format&fit=crop",
    description: "Dedicated safe space training tailored specifically for female body goals, hormone balance, pelvic strengthening, and toning.",
    benefits: ["Dedicated Ladies Batch Timings (6 AM - 9 AM)", "Focus on Core & Lower Body Strength", "PCOS & Thyroid Friendly Nutrition Plans", "Welcoming, Non-judgmental Environment"],
    duration: "Ongoing"
  },
  {
    id: "prog-5",
    name: "Strength & Power Training",
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop",
    description: "Unlock raw power. Master compound lifts like deadlifts, squats, and bench presses under expert safety supervision.",
    benefits: ["Compound Lift Specialization", "Neuromuscular Adaptability Workouts", "Injury Prevention Training", "Strength Progress Tracking Log"],
    duration: "12 Weeks"
  },
  {
    id: "prog-6",
    name: "Beginner Fitness Setup",
    image: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=800&auto=format&fit=crop",
    description: "Never worked out before? No worries. This program gently introduces you to equipment, workouts, and gym discipline.",
    benefits: ["Gym Etiquette & Machinery Tutorial", "Low Intensity Joint-Friendly Exercises", "Basic Healthy Eating habits setup", "Confidence Building Progression"],
    duration: "4 Weeks"
  }
];

const DEFAULT_MEMBERSHIPS = [
  {
    id: "mem-1",
    name: "Monthly Gym Access",
    price: "599",
    billingCycle: "per month",
    features: ["Access to Cardio & Strength Zones", "Standard General Trainer Guidance", "Personalized Custom Diet Plan", "Locker Room access during workout", "Free Fitness Assessment"],
    popular: false,
    offerText: ""
  },
  {
    id: "mem-2",
    name: "Quarterly Transformation Package",
    price: "4999",
    billingCycle: "for 3 months",
    features: ["Full Gym Access", "Advanced Custom Diet Chart", "Save ₹1000 compared to monthly", "Priority Trainer Assessment", "Weekly Progress & BMI Reviews", "Free Revamp Gym T-Shirt"],
    popular: true,
    offerText: "Save ₹1000! Most Popular"
  },
  {
    id: "mem-3",
    name: "Premium Personal Training",
    price: "800",
    billingCycle: "per session",
    features: ["1-on-1 Personal Trainer", "Tailored Workout Programs", "Daily Health & Calorie Tracking", "Post-Workout Recovery Guides", "Flexible Appointment Scheduling", "Guaranteed Results Planning"],
    popular: false,
    offerText: "No Admission Fee | UPI Accepted"
  }
];

const DEFAULT_GALLERY = [
  { id: "g1", url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=800&auto=format&fit=crop", type: "image", category: "gym" },
  { id: "g2", url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop", type: "image", category: "workout" },
  { id: "g3", url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop", type: "image", category: "equipment" },
  { id: "g4", url: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?q=80&w=800&auto=format&fit=crop", type: "image", category: "ladies-batch" },
  { id: "g5", url: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=800&auto=format&fit=crop", type: "image", category: "equipment" },
  { id: "g6", url: "https://images.unsplash.com/photo-1605296867304-46d5465a25f1?q=80&w=800&auto=format&fit=crop", type: "image", category: "workout" },
  { id: "g7", url: "https://assets.mixkit.co/videos/preview/mixkit-athletic-woman-lifting-barbell-in-gym-40540-large.mp4", type: "video", category: "workout" },
  { id: "g8", url: "https://assets.mixkit.co/videos/preview/mixkit-kettlebell-training-in-gym-40539-large.mp4", type: "video", category: "gym" }
];

const DEFAULT_TRANSFORMATIONS = [
  {
    id: "t1",
    name: "Arun Kumar",
    age: "28",
    weightLost: "18 Kg Lost",
    duration: "4 Months",
    beforeUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop", // Placeholder before
    afterUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop", // Placeholder after
    story: "Arun joined Revamp weighing 96kg. With customized high-intensity functional training and a calorie-tracked vegetarian diet, he dropped 18kg and built robust stamina, reclaiming his active lifestyle."
  },
  {
    id: "t2",
    name: "Divya R.",
    age: "24",
    weightLost: "12 Kg Lost",
    duration: "3 Months",
    beforeUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop",
    afterUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop",
    story: "Struggling with PCOS, Divya joined our specialized Ladies Batch. Guided by Trainer Priya with structured weight lifting and clean eating, she overcame metabolic hurdles to shed 12kg."
  },
  {
    id: "t3",
    name: "Sanjay Raj",
    age: "31",
    weightLost: "22 Kg Lost",
    duration: "6 Months",
    beforeUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
    afterUrl: "https://images.unsplash.com/photo-1620122303020-43ec4b6cf7f8?q=80&w=400&auto=format&fit=crop",
    story: "Sanjay sat behind a desk 10 hours a day. Revamp's trainers designed a custom desk-worker movement routine alongside strength conditioning. He lost 22kg and cured chronic lower back pain."
  },
  {
    id: "t4",
    name: "Abishek V.",
    age: "22",
    weightLost: "15 Kg Gained (Lean)",
    duration: "5 Months",
    beforeUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=400&auto=format&fit=crop",
    afterUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=400&auto=format&fit=crop",
    story: "Ectomorph Abishek wanted to gain size. He underwent hyper-caloric dieting and rigorous heavy compound lifts under Coach Karthik. He went from 53kg to 68kg of solid, lean muscle mass."
  },
  {
    id: "t5",
    name: "Meera Nair",
    age: "35",
    weightLost: "15 Kg Lost",
    duration: "4 Months",
    beforeUrl: "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=400&auto=format&fit=crop",
    afterUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=400&auto=format&fit=crop",
    story: "Meera is a mother of two. She wanted to regain her postpartum strength. Through customized core strengthening and functional routines in a comfortable batch, she successfully trimmed 15kg."
  },
  {
    id: "t6",
    name: "Vikram S.",
    age: "42",
    weightLost: "25 Kg Lost",
    duration: "8 Months",
    beforeUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=400&auto=format&fit=crop",
    afterUrl: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?q=80&w=400&auto=format&fit=crop",
    story: "Facing diabetic issues, Vikram took control of his health. With consistent cardio workouts, custom low-GI meal planning, and daily trainer support, he lost 25kg and normalized his blood sugar levels."
  }
];

const DEFAULT_TESTIMONIALS = [
  { id: "test-1", name: "Suresh Balan", rating: 5, review: "The environment is motivating and beginner-friendly. Instructors are always helpful and correct our form.", photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop" },
  { id: "test-2", name: "Ramya Krishnan", rating: 5, review: "Best place for fat loss at reasonable rates with a healthy custom diet. I lost 8 kg in 2 months. Strongly recommend ladies batch!", photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop" },
  { id: "test-3", name: "Vijay Dev", rating: 5, review: "Coach is very kind and soft. He explains the workout scientific details and helps us push our limits safely.", photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop" }
];

const DEFAULT_BLOGS = [
  {
    id: "blog-1",
    title: "10 Essential Tips for Beginner Gym Goers",
    category: "Workout",
    summary: "Starting your fitness journey can be daunting. Learn how to stay consistent, avoid injury, and maximize your first month.",
    content: `<h3>Embrace the Journey</h3>
<p>Stepping into a gym for the first time can feel overwhelming, but remember that every fitness expert was once a beginner. The key is to start slow and build a sustainable habit.</p>
<h4>1. Focus on Form over Weight</h4>
<p>Always prioritize technique. Lifting heavy weight with poor form is a direct ticket to injury. Ask a trainer to demonstrate proper postures for key lifts.</p>
<h4>2. Consistency is Key</h4>
<p>It is better to work out for 45 minutes, 3 times a week consistently, than to lift for 2 hours once a week. Aim to build a realistic schedule.</p>
<h4>3. Stay Hydrated & Rested</h4>
<p>Your muscles need water to perform and recover. Additionally, aim for 7-8 hours of sleep, as muscles grow during rest, not during workouts.</p>`,
    thumbnailUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop",
    author: "Coach Karthik",
    date: "June 25, 2026",
    seoKeywords: "beginner workout tips, gym consistency, fitness beginners, strength training start"
  },
  {
    id: "blog-2",
    title: "The Ultimate Guide to Sustainable Calorie Deficits",
    category: "Nutrition",
    summary: "Fat loss doesn't require starving yourself. Discover the math behind healthy, steady fat loss without losing muscle.",
    content: `<h3>Demystifying Weight Loss</h3>
<p>To lose weight, you must consume fewer calories than your body burns—this is known as a calorie deficit. However, crash dieting is dangerous and unsustainable.</p>
<h4>1. Find Your Maintenance Calories</h4>
<p>Use a TDEE (Total Daily Energy Expenditure) calculator to estimate how many calories you burn. Subtract 300 to 500 calories for a safe, steady weight loss of 0.5kg per week.</p>
<h4>2. Prioritize Protein Intake</h4>
<p>Eating enough protein (roughly 1.6g to 2.2g per kg of body weight) protects your lean muscle tissue while losing fat. It also keeps you feeling full longer.</p>
<h4>3. Incorporate Whole Foods</h4>
<p>Replace processed items with leafy greens, lean meats, eggs, pulses, and complex carbohydrates like oats and brown rice. They provide vitamins and sustained energy.</p>`,
    thumbnailUrl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=800&auto=format&fit=crop",
    author: "Trainer Priya",
    date: "June 18, 2026",
    seoKeywords: "calorie deficit, fat loss diet, protein rich foods, healthy weight loss"
  },
  {
    id: "blog-3",
    title: "Why Muscle Building is Crucial as We Age",
    category: "Muscle Gain",
    summary: "Resistance training is not just for bodybuilders. Understand the biological reasons why lifting weights is the fountain of youth.",
    content: `<h3>The Fountain of Strength</h3>
<p>As we cross the age of 30, our bodies naturally begin to lose muscle mass (a condition called sarcopenia). Resistance training is the best prescription to reverse this process.</p>
<h4>1. Bone Density Enhancement</h4>
<p>Lifting weights puts healthy tension on your bones, triggering them to rebuild stronger and denser. This prevents osteoporosis and fractures later in life.</p>
<h4>2. Joint Protection & Balance</h4>
<p>Stronger muscles stabilize your joints (knees, hips, shoulders) and improve your overall coordination, drastically reducing accidental falls and pain.</p>
<h4>3. Metabolic Rate Acceleration</h4>
<p>Muscle tissue is highly metabolic. The more muscle mass you have, the more calories your body burns naturally at rest, keeping body fat under control.</p>`,
    thumbnailUrl: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop",
    author: "Coach Mohamed",
    date: "May 29, 2026",
    seoKeywords: "sarcopenia prevention, longevity fitness, weight training for adults, bone density"
  }
];

const DEFAULT_ENQUIRIES = [
  { id: "enq-1", name: "Ramesh Kumar", phone: "+91 98765 43210", email: "ramesh@gmail.com", goal: "Weight Loss", message: "Hi, I want to join the gym. Please let me know the details of the quarterly package.", date: "2026-06-25T14:30:00Z", status: "pending" },
  { id: "enq-2", name: "Anjali S.", phone: "+91 99887 76655", email: "anjali@yahoo.com", goal: "Ladies Fitness", message: "Interested in the Ladies batch from 6 am to 9 am. What is the fee structure?", date: "2026-06-26T09:15:00Z", status: "completed" }
];

// Helper to load collection from localStorage
function getLocalCollection(name, defaultData) {
  try {
    const data = localStorage.getItem(`revamp_${name}`);
    if (!data) {
      localStorage.setItem(`revamp_${name}`, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error("Local storage error:", e);
    return defaultData;
  }
}

// Helper to save collection to localStorage
function saveLocalCollection(name, data) {
  try {
    localStorage.setItem(`revamp_${name}`, JSON.stringify(data));
  } catch (e) {
    console.error("Local storage save error:", e);
  }
}

// Global data operations
export const db = {
  // SETTINGS
  async getSettings() {
    if (isUsingMock) {
      return getLocalCollection('settings', DEFAULT_SETTINGS);
    }
    try {
      const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const docRef = doc(firestore, "settings", "global");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { ...DEFAULT_SETTINGS, ...docSnap.data() };
      } else {
        return DEFAULT_SETTINGS;
      }
    } catch (e) {
      console.error("Firestore getSettings failed, using defaults:", e);
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settingsData) {
    if (isUsingMock) {
      saveLocalCollection('settings', settingsData);
      return true;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "settings", "global"), settingsData);
      return true;
    } catch (e) {
      console.error("Firestore saveSettings failed:", e);
      throw e;
    }
  },

  // TRAINERS
  async getTrainers() {
    if (isUsingMock) {
      return getLocalCollection('trainers', DEFAULT_TRAINERS);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "trainers"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list.length ? list : DEFAULT_TRAINERS;
    } catch (e) {
      console.error("Firestore getTrainers failed, using defaults:", e);
      return DEFAULT_TRAINERS;
    }
  },

  async addTrainer(trainer) {
    const id = trainer.id || "trainer-" + Date.now();
    const newTrainer = { ...trainer, id };
    if (isUsingMock) {
      const list = getLocalCollection('trainers', DEFAULT_TRAINERS);
      list.push(newTrainer);
      saveLocalCollection('trainers', list);
      return newTrainer;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "trainers", id), newTrainer);
      return newTrainer;
    } catch (e) {
      console.error("Firestore addTrainer failed:", e);
      throw e;
    }
  },

  async updateTrainer(id, trainerData) {
    if (isUsingMock) {
      const list = getLocalCollection('trainers', DEFAULT_TRAINERS);
      const idx = list.findIndex(t => t.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...trainerData };
        saveLocalCollection('trainers', list);
        return true;
      }
      return false;
    }
    try {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await updateDoc(doc(firestore, "trainers", id), trainerData);
      return true;
    } catch (e) {
      console.error("Firestore updateTrainer failed:", e);
      throw e;
    }
  },

  async deleteTrainer(id) {
    if (isUsingMock) {
      const list = getLocalCollection('trainers', DEFAULT_TRAINERS);
      const filtered = list.filter(t => t.id !== id);
      saveLocalCollection('trainers', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "trainers", id));
      return true;
    } catch (e) {
      console.error("Firestore deleteTrainer failed:", e);
      throw e;
    }
  },

  // PROGRAMS
  async getPrograms() {
    if (isUsingMock) {
      return getLocalCollection('programs', DEFAULT_PROGRAMS);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "programs"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list.length ? list : DEFAULT_PROGRAMS;
    } catch (e) {
      return DEFAULT_PROGRAMS;
    }
  },

  async addProgram(prog) {
    const id = prog.id || "prog-" + Date.now();
    const newProg = { ...prog, id };
    if (isUsingMock) {
      const list = getLocalCollection('programs', DEFAULT_PROGRAMS);
      list.push(newProg);
      saveLocalCollection('programs', list);
      return newProg;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "programs", id), newProg);
      return newProg;
    } catch (e) {
      throw e;
    }
  },

  async updateProgram(id, progData) {
    if (isUsingMock) {
      const list = getLocalCollection('programs', DEFAULT_PROGRAMS);
      const idx = list.findIndex(p => p.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...progData };
        saveLocalCollection('programs', list);
        return true;
      }
      return false;
    }
    try {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await updateDoc(doc(firestore, "programs", id), progData);
      return true;
    } catch (e) {
      throw e;
    }
  },

  async deleteProgram(id) {
    if (isUsingMock) {
      const list = getLocalCollection('programs', DEFAULT_PROGRAMS);
      const filtered = list.filter(p => p.id !== id);
      saveLocalCollection('programs', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "programs", id));
      return true;
    } catch (e) {
      throw e;
    }
  },

  // MEMBERSHIPS
  async getMemberships() {
    if (isUsingMock) {
      return getLocalCollection('memberships', DEFAULT_MEMBERSHIPS);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "memberships"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list.length ? list : DEFAULT_MEMBERSHIPS;
    } catch (e) {
      return DEFAULT_MEMBERSHIPS;
    }
  },

  async addMembership(mem) {
    const id = mem.id || "mem-" + Date.now();
    const newMem = { ...mem, id };
    if (isUsingMock) {
      const list = getLocalCollection('memberships', DEFAULT_MEMBERSHIPS);
      list.push(newMem);
      saveLocalCollection('memberships', list);
      return newMem;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "memberships", id), newMem);
      return newMem;
    } catch (e) {
      throw e;
    }
  },

  async updateMembership(id, memData) {
    if (isUsingMock) {
      const list = getLocalCollection('memberships', DEFAULT_MEMBERSHIPS);
      const idx = list.findIndex(m => m.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...memData };
        saveLocalCollection('memberships', list);
        return true;
      }
      return false;
    }
    try {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await updateDoc(doc(firestore, "memberships", id), memData);
      return true;
    } catch (e) {
      throw e;
    }
  },

  async deleteMembership(id) {
    if (isUsingMock) {
      const list = getLocalCollection('memberships', DEFAULT_MEMBERSHIPS);
      const filtered = list.filter(m => m.id !== id);
      saveLocalCollection('memberships', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "memberships", id));
      return true;
    } catch (e) {
      throw e;
    }
  },

  // GALLERY
  async getGallery() {
    if (isUsingMock) {
      return getLocalCollection('gallery', DEFAULT_GALLERY);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "gallery"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list.length ? list : DEFAULT_GALLERY;
    } catch (e) {
      return DEFAULT_GALLERY;
    }
  },

  async addGalleryItem(item) {
    const id = item.id || "g-" + Date.now();
    const newItem = { ...item, id };
    if (isUsingMock) {
      const list = getLocalCollection('gallery', DEFAULT_GALLERY);
      list.push(newItem);
      saveLocalCollection('gallery', list);
      return newItem;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "gallery", id), newItem);
      return newItem;
    } catch (e) {
      throw e;
    }
  },

  async deleteGalleryItem(id) {
    if (isUsingMock) {
      const list = getLocalCollection('gallery', DEFAULT_GALLERY);
      const filtered = list.filter(g => g.id !== id);
      saveLocalCollection('gallery', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "gallery", id));
      return true;
    } catch (e) {
      throw e;
    }
  },

  // TRANSFORMATIONS
  async getTransformations() {
    if (isUsingMock) {
      return getLocalCollection('transformations', DEFAULT_TRANSFORMATIONS);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "transformations"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list.length ? list : DEFAULT_TRANSFORMATIONS;
    } catch (e) {
      return DEFAULT_TRANSFORMATIONS;
    }
  },

  async addTransformation(trans) {
    const id = trans.id || "t-" + Date.now();
    const newTrans = { ...trans, id };
    if (isUsingMock) {
      const list = getLocalCollection('transformations', DEFAULT_TRANSFORMATIONS);
      list.push(newTrans);
      saveLocalCollection('transformations', list);
      return newTrans;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "transformations", id), newTrans);
      return newTrans;
    } catch (e) {
      throw e;
    }
  },

  async updateTransformation(id, transData) {
    if (isUsingMock) {
      const list = getLocalCollection('transformations', DEFAULT_TRANSFORMATIONS);
      const idx = list.findIndex(t => t.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...transData };
        saveLocalCollection('transformations', list);
        return true;
      }
      return false;
    }
    try {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await updateDoc(doc(firestore, "transformations", id), transData);
      return true;
    } catch (e) {
      throw e;
    }
  },

  async deleteTransformation(id) {
    if (isUsingMock) {
      const list = getLocalCollection('transformations', DEFAULT_TRANSFORMATIONS);
      const filtered = list.filter(t => t.id !== id);
      saveLocalCollection('transformations', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "transformations", id));
      return true;
    } catch (e) {
      throw e;
    }
  },

  // TESTIMONIALS
  async getTestimonials() {
    if (isUsingMock) {
      return getLocalCollection('testimonials', DEFAULT_TESTIMONIALS);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "testimonials"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list.length ? list : DEFAULT_TESTIMONIALS;
    } catch (e) {
      return DEFAULT_TESTIMONIALS;
    }
  },

  async addTestimonial(test) {
    const id = test.id || "test-" + Date.now();
    const newTest = { ...test, id };
    if (isUsingMock) {
      const list = getLocalCollection('testimonials', DEFAULT_TESTIMONIALS);
      list.push(newTest);
      saveLocalCollection('testimonials', list);
      return newTest;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "testimonials", id), newTest);
      return newTest;
    } catch (e) {
      throw e;
    }
  },

  async updateTestimonial(id, testData) {
    if (isUsingMock) {
      const list = getLocalCollection('testimonials', DEFAULT_TESTIMONIALS);
      const idx = list.findIndex(t => t.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...testData };
        saveLocalCollection('testimonials', list);
        return true;
      }
      return false;
    }
    try {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await updateDoc(doc(firestore, "testimonials", id), testData);
      return true;
    } catch (e) {
      throw e;
    }
  },

  async deleteTestimonial(id) {
    if (isUsingMock) {
      const list = getLocalCollection('testimonials', DEFAULT_TESTIMONIALS);
      const filtered = list.filter(t => t.id !== id);
      saveLocalCollection('testimonials', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "testimonials", id));
      return true;
    } catch (e) {
      throw e;
    }
  },

  // BLOGS
  async getBlogs() {
    if (isUsingMock) {
      return getLocalCollection('blogs', DEFAULT_BLOGS);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "blogs"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list.length ? list : DEFAULT_BLOGS;
    } catch (e) {
      return DEFAULT_BLOGS;
    }
  },

  async getBlogById(id) {
    if (isUsingMock) {
      const list = getLocalCollection('blogs', DEFAULT_BLOGS);
      return list.find(b => b.id === id) || null;
    }
    try {
      const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const docRef = doc(firestore, "blogs", id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
    } catch (e) {
      return null;
    }
  },

  async addBlog(blog) {
    const id = blog.id || "blog-" + Date.now();
    const newBlog = { ...blog, id };
    if (isUsingMock) {
      const list = getLocalCollection('blogs', DEFAULT_BLOGS);
      list.push(newBlog);
      saveLocalCollection('blogs', list);
      return newBlog;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "blogs", id), newBlog);
      return newBlog;
    } catch (e) {
      throw e;
    }
  },

  async updateBlog(id, blogData) {
    if (isUsingMock) {
      const list = getLocalCollection('blogs', DEFAULT_BLOGS);
      const idx = list.findIndex(b => b.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...blogData };
        saveLocalCollection('blogs', list);
        return true;
      }
      return false;
    }
    try {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await updateDoc(doc(firestore, "blogs", id), blogData);
      return true;
    } catch (e) {
      throw e;
    }
  },

  async deleteBlog(id) {
    if (isUsingMock) {
      const list = getLocalCollection('blogs', DEFAULT_BLOGS);
      const filtered = list.filter(b => b.id !== id);
      saveLocalCollection('blogs', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "blogs", id));
      return true;
    } catch (e) {
      throw e;
    }
  },

  // ENQUIRIES
  async getEnquiries() {
    if (isUsingMock) {
      return getLocalCollection('enquiries', DEFAULT_ENQUIRIES);
    }
    try {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      const snap = await getDocs(collection(firestore, "enquiries"));
      const list = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list;
    } catch (e) {
      return [];
    }
  },

  async addEnquiry(enquiry) {
    const id = "enq-" + Date.now();
    const newEnq = { ...enquiry, id, date: new Date().toISOString(), status: "pending" };
    if (isUsingMock) {
      const list = getLocalCollection('enquiries', DEFAULT_ENQUIRIES);
      list.push(newEnq);
      saveLocalCollection('enquiries', list);
      return newEnq;
    }
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await setDoc(doc(firestore, "enquiries", id), newEnq);
      return newEnq;
    } catch (e) {
      throw e;
    }
  },

  async updateEnquiryStatus(id, status) {
    if (isUsingMock) {
      const list = getLocalCollection('enquiries', DEFAULT_ENQUIRIES);
      const idx = list.findIndex(e => e.id === id);
      if (idx !== -1) {
        list[idx].status = status;
        saveLocalCollection('enquiries', list);
        return true;
      }
      return false;
    }
    try {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await updateDoc(doc(firestore, "enquiries", id), { status });
      return true;
    } catch (e) {
      throw e;
    }
  },

  async deleteEnquiry(id) {
    if (isUsingMock) {
      const list = getLocalCollection('enquiries', DEFAULT_ENQUIRIES);
      const filtered = list.filter(e => e.id !== id);
      saveLocalCollection('enquiries', filtered);
      return true;
    }
    try {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
      const firestore = getFirestore();
      await deleteDoc(doc(firestore, "enquiries", id));
      return true;
    } catch (e) {
      throw e;
    }
  },

  // FILE UPLOAD (Mock or real Firebase Storage)
  async uploadFile(folder, file) {
    if (isUsingMock) {
      const mockStorage = getFirebaseStorage();
      return mockStorage.uploadFile(folder, file);
    }
    try {
      const { ref, uploadBytesResumable, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
      const storage = getFirebaseStorage();
      const storageRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
      const uploadTask = await uploadBytesResumable(storageRef, file);
      const downloadUrl = await getDownloadURL(uploadTask.ref);
      return downloadUrl;
    } catch (e) {
      console.error("Firebase Storage Upload failed, using fallback base64", e);
      // Fallback compressed base64
      try {
        return await compressImage(file, 800, 800, 0.7);
      } catch (err) {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(file);
        });
      }
    }
  }
};

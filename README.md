# REVAMP FITNESS & WELLNESS (ரிவாம்ப் பிட்னஸ் & வெல்நெஸ்)
### Modern, Premium, Responsive Gym Web Application with Admin Dashboard CMS

A complete, production-ready, client-side hydrated web application built for **Revamp Fitness & Wellness** (located in Tiruchirappalli, Tamil Nadu, India). The application features a dark luxury gold design system, rich scroll animations, swiper galleries, a BMI calculator, and a full admin CMS dashboard integrated with **Firebase Firestore, Authentication, and Storage**.

---

## 🌟 Key Features

1. **Stunning Home Portal**: Full-screen cinematic video hero banner, Why Choose cards, interactive compound transformations comparison, statistics counting meters, testimonial carousels, and quick media gallery grids.
2. **Trainers Directory**: Dynamic profiles describing trainer credentials, certifications, experience levels, and specialization areas.
3. **Training Programs Shelf**: Multi-card display grids describing routines (Weight Loss, Muscle Hypertrophy, Ladies Fitness timing splits, Cardio, Beginner guides).
4. **Memberships Pricing**: Structured pricing grids with offer indicators, trust policy items (No Admission Fee, UPI QR support), and one-click WhatsApp enrolment triggers.
5. **Interactive BMI Calculator**: Immediate health bracket diagnosis, color-coded index ratings, and customized diet/workout recommendations based on BMI value.
6. **Unified Media Gallery**: Combined photo & video gallery with filter controls (Gym, Workout, Ladies Batch, Equipment) and a lightbox display modal.
7. **Interactive Blog Grid**: Categorized article repository (Nutrition, Workout, Longevity) with custom text wrapping search indexing.
8. **Contact Form**: Multi-field enquiry validator pushing records to Firestore with maps embeds.
9. **Secure Admin CMS Dashboard**:
   - Live analytical trend graphing (Chart.js integrations).
   - CRUD management modules for Hero Banners, Settings, Trainers, Programs, Testimonials, Media files, Transformations, and Blog write-ups (with inline markup wrapping support).
   - Enquiry registers supporting Completion tagging, Call click-shortcuts, and Search filters.

---

## 🛠️ Technology Stack

- **Structure**: Semantic HTML5, accessible modules
- **Aesthetics**: Vanilla CSS3, custom properties, glassmorphism, responsive grid containers
- **Logical Engine**: Vanilla JavaScript (ES6 Modules)
- **UI Integrations**:
  - [Font Awesome v6](https://fontawesome.com/) (Icons)
  - [Google Fonts](https://fonts.google.com/) (Montserrat, Outfit)
  - [AOS Animation](https://michalsnik.github.io/aos/) (Scroll effects)
  - [SwiperJS](https://swiperjs.com/) (Testimonial slide arrays)
  - [Chart.js](https://www.chartjs.org/) (Analytics trend curves)
- **Database & Services (Backend)**:
  - **Firebase Authentication** (Admin Auth gateway)
  - **Firebase Firestore** (Relational settings, collections)
  - **Firebase Storage** (Media uploading)

---

## 📁 Project Structure

```text
d:\project revamp/
├── index.html                   # Home Page
├── about.html                   # About Page
├── programs.html                # Workout Programs Overview
├── membership.html              # Membership Rates & Policies
├── achievements.html            # Achievements & Milestones
├── gallery.html                 # Media Grid (Photos & Videos)
├── bmi.html                     # BMI Calculator
├── blogs.html                   # Blog Articles Listing
├── blog-detail.html             # Detailed Reading view
├── faq.html                     # Frequently Asked Questions (Accordion)
├── contact.html                 # Contact Details & Enquiry Form
├── privacy.html                 # Privacy Policy
├── terms.html                   # Terms & Conditions
├── admin.html                   # Admin Dashboard CMS
├── assets/
│   ├── css/
│   │   ├── style.css            # Global luxury gold stylesheet
│   │   └── admin.css            # Admin panel control overlays
│   └── js/
│       ├── firebase-config.js   # Firebase connector & Mock DB controller
│       ├── db.js                # Database access layers (Firestore/LocalStorage maps)
│       ├── bmi.js               # BMI logic & calculations
│       └── admin.js             # CMS controllers (Auth, CRUD bindings, charts)
└── README.md                    # Setup & documentation guides
```

---

## 🚀 Setting Up the Application

### Option A: Running Locally (Mock Offline Mode) — *Recommended for Quick Review*
The web application is designed to be **immediately functional offline** out-of-the-box. If no Firebase configuration is supplied, it falls back to a simulated LocalStorage Mock Database, fully pre-populated with realistic trainers, programs, transformations, settings, and blogs!

1. Open any local static server inside the project root folder. For example, using VS Code Live Server or Python's HTTP server:
   ```bash
   python -m http.server 8000
   ```
2. Open `http://localhost:8000` in your web browser.
3. Access the **Admin Dashboard** at `http://localhost:8000/admin.html`.
4. Log in using the default local credentials:
   - **Email:** `admin@revamp.com`
   - **Password:** `admin123`
5. Test making changes in the CMS (creating blogs, deleting trainers, completing enquiries). These updates will save instantly to your browser's `localStorage` and hydrate all public pages.

---

### Option B: Connecting Your Firebase Project (Production Setup)
When you are ready to connect a live database, simply follow these steps:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable the following services inside your Firebase project:
   - **Authentication**: Enable the **Email/Password** sign-in method, and create an admin user (e.g. `admin@revamp.com`).
   - **Cloud Firestore**: Start in test mode or define secure write rules.
   - **Firebase Storage**: Set up buckets for file storage.
3. In your Firebase Project settings, create a **Web App** and copy the `firebaseConfig` object:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_PROJECT",
     storageBucket: "YOUR_PROJECT.appspot.com",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```
4. Configure the app to read this config by creating a file `firebase-config-key.js` and referencing it, or open `assets/js/firebase-config.js` and replace the `MOCK_CONFIG` check with your custom initialization keys, or write the config keys to a `revamp_firebase_config` item in the browser's `localStorage` (which you can do right from the admin login page or settings panel).
5. Once configured, all public pages and dashboard forms will read and write to your live cloud databases in real time!

---

## 🌐 Deploying to Vercel

Since the project uses static HTML, CSS, and vanilla JavaScript modules, it is perfectly optimized for **Vercel's Edge CDN** and guarantees rapid loading speeds.

1. Install Vercel CLI or link your repository to GitHub.
2. Initialize Vercel deployment:
   ```bash
   vercel
   ```
3. Set your build commands to empty and root directory to `./`.
4. Deploy in production:
   ```bash
   vercel --prod
   ```
5. Your application is live!

/* =====================================================================
   IMPACT 214 — SITE CONTENT
   ---------------------------------------------------------------------
   This is the ONE file to edit for almost every content change:
   team members, stats, reports, updates, FAQ, contact info.
   Deals / investments live in data/deals.js (managed by Hermes).

   Rules: keep the quotes and commas. Save, refresh the browser. Done.
   ===================================================================== */

window.IMPACT214 = {

  /* ---------- Settings ---------- */
  config: {
    // Paste a Formspree endpoint (https://formspree.io/f/xxxxxx) to have
    // every form on the site deliver to your inbox. Leave "" and forms
    // open a pre-filled email to contactEmail instead.
    formEndpoint: "",
    contactEmail: "Ops@impact214.com",
    joinEmail: "join@impact214.com",
    address: "6425 Boaz Lane, Dallas, TX 75205",
    linkedin: "https://www.linkedin.com/in/impact-smu-a81957391/",
    instagram: "https://www.instagram.com/smu.impact214/",
    investPlatformName: "GIVS Elevate",
    investPlatformUrl: "",            // add the GIVS Elevate link when available
    announcement: {
      text: "Spring 2027 funding round: DFW organizations apply by January 30",
      href: "get-involved.html#apply"
    }
  },

  /* ---------- Fund facts ---------- */
  fund: {
    name: "IMPACT 214",
    founded: 2025,
    raised: 18000,                    // total capital raised, USD
    school: "SMU",
    region: "Dallas-Fort Worth",
    returnTarget: "Match or exceed U.S. inflation",
    model: "Student-led, faculty-advised"
  },

  /* ---------- Cause areas (order = chart color order; don't reorder) ----------
     image: illustration shown on the home scroller + strategy page */
  causes: [
    { id: "jobs", image: "assets/img/cause-jobs.jpg",      name: "Job access",          color: "#C8102E",
      blurb: "Workforce training, placement and transportation that connect Dallas residents to steady, living-wage work." },
    { id: "education", image: "assets/img/cause-education.jpg", name: "Education",           color: "#2F4FA8",
      blurb: "Tutoring, literacy and college-access programs that close opportunity gaps for students in underserved schools." },
    { id: "food", image: "assets/img/cause-food.jpg",      name: "Healthy food access", color: "#3A8F4A",
      blurb: "Grocery, distribution and urban-farming models that bring affordable, nutritious food into food deserts." },
    { id: "drugs", image: "assets/img/cause-drugs.jpg",     name: "Drug prevention",     color: "#D9900F",
      blurb: "Prevention, mentoring and recovery-support programs that keep young people safe and on track." },
    // portfolioOnly: shown in the portfolio (tombstones, split, filters) but
    // not in the home scroller or the strategy page's core cause areas.
    { id: "health", image: "assets/img/field/vasowatch.jpg", name: "Maternal health", color: "#6B3FA0", portfolioOnly: true,
      blurb: "Health technology that improves outcomes for mothers and newborns." }
  ],

  /* ---------- Investment instruments ---------- */
  instruments: [
    { name: "Low-interest loan", detail: "Below-market debt with a fixed rate and term, repaid back into the fund." },
    { name: "SAFE note",         detail: "Simple agreement for future equity for early-stage social enterprises." },
    { name: "DAF grant",         detail: "Tax-deductible grant from the in-class Donor Advised Fund, held in perpetuity." }
  ],

  /* ---------- Team ---------- */
  team: [
    { group: "Advisory board", members: [
      { name: "Salah Boukadoum",    role: "Executive Chairman", photo: "assets/img/team/salah.jpg" },
      { name: "Zander Byers",       role: "Advisor",            photo: "assets/img/team/zander.jpg" },
      { name: "Zachary Lubar",      role: "Advisor",            photo: "assets/img/team/zach.jpg" },
      { name: "Jack Holder",        role: "Advisor",            photo: "assets/img/team/jack.jpg" },
      { name: "Reagan Bell",        role: "Advisor",            photo: "assets/img/team/reagan.jpg" },
      { name: "Max Boesch-Powers",  role: "Advisor",            photo: "assets/img/team/max.jpg" }
    ]}
  ],

  /* ---------- Investor relations documents ---------- */
  // status: "available" (needs href) or "upcoming" (shows expected date)
  reports: [
    { title: "IMPACT 214 Fund Brief", type: "Fund overview", date: "December 2025", status: "available", href: "assets/docs/impact214-fund-brief.pdf" },
    { title: "Q4 2026 Quarterly Report", type: "Quarterly report", date: "January 2027", status: "upcoming" },
    { title: "2026 Annual Impact & Financial Report", type: "Annual report", date: "March 2027", status: "upcoming" },
    { title: "Impact Measurement Framework (SROI · GIIN · GIIRS)", type: "Methodology", date: "Live", status: "available", href: "strategy.html#measurement" }
  ],

  /* ---------- Fund updates timeline (newest first) ---------- */
  updates: [
    { date: "2026",       title: "First investment: Vasowatch", body: "The student investment committee invests $1,500 in Vasowatch, a health-tech startup using wearables to flag postpartum hemorrhage risk early." },
    { date: "May 2026",   title: "In the field with Dallas impact organizations", body: "The class hears from Hugs Café and the founder of Vasowatch, and tours Super Duper Cookie Company to see impact operations up close." },
    { date: "Dec 2025",   title: "Fund Brief published", body: "Mission, governance, due-diligence process and reporting cadence published for investors and donors." },
    { date: "2025",       title: "$18,000 raised", body: "Students raise the fund's first $18,000 from investors and donors." },
    { date: "2025",       title: "IMPACT 214 founded", body: "SMU students launch a student-led, faculty-advised impact investment fund for Dallas-Fort Worth." }
  ],

  /* ---------- FAQ (investor relations page) ---------- */
  faq: [
    { q: "Is my contribution tax-deductible?",
      a: "Grants made through the in-class Donor Advised Fund (DAF) are tax-deductible and held in perpetuity. Investments made through the impact investment platform are not donations and may earn future returns." },
    { q: "What return does the fund target?",
      a: "Financially, the fund aims to match or exceed the U.S. inflation rate so it preserves purchasing power for future student investors. On the impact side it tracks people served, educational opportunities created and improved access to nutritious food." },
    { q: "Who makes investment decisions?",
      a: "A student investment committee identifies and evaluates investees and makes funding decisions. A faculty advisor provides oversight, compliance and guidance." },
    { q: "How often will I hear from the fund?",
      a: "Investors and donors receive quarterly and annual reports covering both financial performance and social outcomes. Subscribe on this page to get them by email." },
    { q: "What happens to the fund when students graduate?",
      a: "A handoff and continuity plan, plus alumni mentorship, transfers knowledge to each new class. If the fund is ever dissolved, a wind-down plan allocates remaining assets to mission-aligned organizations." },
    { q: "How is capital managed?",
      a: "The fund uses the GIVS Elevate platform to simplify capital management for investments." }
  ],

  /* ---------- In the field: class visits, speakers, site tours ----------
     Shown on the Portfolio page (and a preview on Home), newest first.
     These are learning engagements, NOT investments — deals go in deals.js.
     video: a YouTube video id (the part after watch?v=), optional.
     Source: @smu.impact214 Instagram posts, May 2026. */
  fieldWork: [
    {
      org: "Hugs Café",
      kind: "Class speaker",
      date: "May 2026",
      tag: "Job access",
      image: "assets/img/field/hugs-cafe.jpg",
      quote: "Our Impact 214 class had the opportunity to hear from Hugs Cafe. Hugs Cafe is an inspiring nonprofit that empowers adults with intellectual and developmental disabilities through meaningful employment and vocational training.",
      about: "McKinney, TX nonprofit social enterprise. Runs Hugs Café, Hugs Greenhouse, Hugs Home Cooking and the Hugs Training Academy, all employing and training adults with intellectual and developmental disabilities.",
      video: "H7YE1_i49GU",
      videoTitle: "Hugs Cafe Introduction — Hugs Cafe",
      post: "https://www.instagram.com/p/DX7x38JIHV5/",
      site: "https://hugscafe.org"
    },
    {
      org: "Super Duper Cookie Company",
      kind: "Site visit",
      date: "May 2026",
      tag: "Job access",
      image: "assets/img/field/super-duper-cookie.jpg",
      quote: "Our Impact 214 class had the opportunity to visit one of Dallas’ larger Impact Organizations and see firsthand how Super Duper Cookie Company operates day-to-day. We learned how their focus on sustainability, culture, and purpose helps drive meaningful change in the community.",
      about: "Dallas cookie and ice cream shop that provides paid jobs and training for adults with intellectual and developmental disabilities.",
      video: "ug4BWjEb_ag",
      videoTitle: "Super Duper Cookie Co. — Groovy cookies, groovy cause (CW33)",
      post: "https://www.instagram.com/p/DX5wOiZlw3f/",
      site: "https://www.instagram.com/superdupercookieco/"
    },
    {
      org: "Vasowatch",
      kind: "Founder talk",
      date: "May 2026",
      tag: "Maternal health",
      image: "assets/img/field/vasowatch.jpg",
      quote: "Our Impact214 class had the chance to hear from the founder of Vasowatch and learn more about their work on the risk of postpartum hemorrhage to improve maternal health. Vasowatch uses non-invasive wearable technology and real-time data to detect postpartum hemorrhage risk before complications occur.",
      about: "Health-tech startup whose algorithm works with existing heart-rate wearables to flag postpartum hemorrhage risk to clinicians early.",
      post: "https://www.instagram.com/p/DX2g_UvoBfh/",
      site: "https://vasowatch.com"
    }
  ]
};

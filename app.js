(function () {
  const I18n = window.AndronicusI18n;
  if (!I18n) {
    console.error("i18n.js must load before app.js");
    return;
  }

  I18n.apply();
  I18n.initLangSwitch(document);
  I18n.initThemeSwitch(document);

  const learningToolsLangRefreshers = [];
  const flashcardOrderRefreshers = [];

  const PROGRESS_DAY_KEYS = [
    "slot_day_sun",
    "slot_day_mon",
    "slot_day_tue",
    "slot_day_wed",
    "slot_day_thu",
    "slot_day_fri",
    "slot_day_sat",
  ];

  const STREAK_MILESTONES = [3, 7, 14, 30];
  const STREAK_CONFETTI_COLORS = ["#1d4ed8", "#059669", "#7c3aed", "#f59e0b", "#ef4444"];

  const LANDING_TOOL_ICONS = {
    dictation:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3z"/><path d="M3 19a2 2 0 0 0 2 2h1v-6H3z"/></svg>',
    leaderboard:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h2a2 2 0 0 1 0 4h-2"/><path d="M7 5H5a2 2 0 0 0 0 4h2"/></svg>',
    verbs:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>',
    flashcards:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    vocab:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    grammar:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    homework:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    words:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="6.5" r="1.3"/><circle cx="17.2" cy="10.3" r="1.3"/><circle cx="15.2" cy="16.4" r="1.3"/><circle cx="8.8" cy="16.4" r="1.3"/><circle cx="6.8" cy="10.3" r="1.3"/><path d="M12 7.8l4 2.4-1.6 4.9"/></svg>',
    progress:
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>',
  };

  function applyLandingCardIcons(root) {
    root.querySelectorAll(".level-landing__card[data-tool]").forEach(function (card) {
      const tool = card.getAttribute("data-tool");
      const iconEl = card.querySelector(".level-landing__card__icon");
      if (iconEl && tool && LANDING_TOOL_ICONS[tool]) {
        iconEl.innerHTML = LANDING_TOOL_ICONS[tool];
      }
    });
  }

  function hwProgressBarColor(pct) {
    const t = Math.max(0, Math.min(100, pct)) / 100;
    const from = { r: 26, g: 111, b: 163 };
    const to = { r: 22, g: 163, b: 74 };
    const r = Math.round(from.r + (to.r - from.r) * t);
    const g = Math.round(from.g + (to.g - from.g) * t);
    const b = Math.round(from.b + (to.b - from.b) * t);
    return "rgb(" + r + ", " + g + ", " + b + ")";
  }

  function playElementAnimation(el, animation) {
    if (!el) return;
    el.style.animation = "none";
    requestAnimationFrame(function () {
      el.style.animation = animation;
      el.addEventListener(
        "animationend",
        function () {
          el.style.animation = "";
        },
        { once: true }
      );
    });
  }

  function haptic(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) {}
  }

  function showStreakCelebration(days) {
    const overlay = document.createElement("div");
    overlay.className = "streak-celebration";
    for (let i = 0; i < 24; i += 1) {
      const particle = document.createElement("span");
      particle.className = "confetti-particle";
      particle.style.left = 5 + Math.random() * 90 + "%";
      particle.style.animationDelay = Math.random() * 0.6 + "s";
      particle.style.background =
        STREAK_CONFETTI_COLORS[Math.floor(Math.random() * STREAK_CONFETTI_COLORS.length)];
      overlay.appendChild(particle);
    }
    const emoji = document.createElement("div");
    emoji.className = "streak-celebration__emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.innerHTML = AndIcon("flame", "big");
    const heading = document.createElement("h2");
    heading.textContent = I18n.t("streak_days_title", { n: String(days) });
    const subline = document.createElement("p");
    subline.textContent = I18n.t("streak_keep_going");
    overlay.appendChild(emoji);
    overlay.appendChild(heading);
    overlay.appendChild(subline);
    document.body.appendChild(overlay);
    setTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 2800);
  }

  function showTopicCompleteFlash(container, topicName) {
    const flash = document.createElement("div");
    flash.className = "topic-complete-flash";
    const check = document.createElement("div");
    check.className = "topic-complete-flash__check";
    check.textContent = "✓";
    check.setAttribute("aria-hidden", "true");
    const title = document.createElement("div");
    title.className = "topic-complete-flash__title";
    title.textContent = I18n.t("topic_complete_title");
    const name = document.createElement("div");
    name.className = "topic-complete-flash__name";
    name.textContent = topicName;
    flash.appendChild(check);
    flash.appendChild(title);
    flash.appendChild(name);
    document.body.appendChild(flash);
    return flash;
  }

  function burstParticles(el) {
    if (!el || !el.getBoundingClientRect) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 8; i += 1) {
      const particle = document.createElement("span");
      particle.className = "gap-burst-particle";
      particle.style.left = cx + "px";
      particle.style.top = cy + "px";
      particle.style.pointerEvents = "none";
      particle.style.zIndex = "1500";
      const angle = Math.random() * 360;
      const dist = 30 + Math.random() * 40;
      const dx = Math.cos((angle * Math.PI) / 180) * dist;
      const dy = Math.sin((angle * Math.PI) / 180) * dist;
      document.body.appendChild(particle);
      const anim = particle.animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          {
            transform: "translate(" + dx + "px, " + dy + "px) scale(0)",
            opacity: 0,
          },
        ],
        { duration: 600, easing: "ease-out", fill: "forwards" }
      );
      if (anim && anim.finished) {
        anim.finished.then(function () {
          particle.remove();
        });
      } else {
        setTimeout(function () {
          particle.remove();
        }, 600);
      }
    }
  }

  function refreshStaticPageCopy() {
    const bannerText = document.querySelector(".home-free-banner__text");
    if (bannerText) bannerText.textContent = I18n.t("home_play_banner_text");
    const bannerBtn = document.querySelector(".home-free-banner__btn");
    if (bannerBtn) {
      bannerBtn.textContent = I18n.t("home_play_cta");
      bannerBtn.setAttribute("data-section", "content");
    }
    const navPrice = document.querySelector('.nav-card[data-section="booking"] .nav-card__price');
    if (navPrice) navPrice.textContent = I18n.t("nav_booking_price");
    const bookingCallout = document.querySelector(".booking-price-callout");
    if (bookingCallout) bookingCallout.textContent = I18n.t("booking_price_callout");
    document.querySelectorAll(".btn-level").forEach(function (btn) {
      const level = btn.getAttribute("data-level");
      const desc = btn.querySelector(".btn-level__desc");
      if (desc && level) desc.textContent = I18n.t("btn_level_desc_" + baseLevelOf(level));
    });
    document.querySelectorAll(".level-landing__grid").forEach(function (grid) {
      grid.setAttribute("aria-label", I18n.t("level_landing_grid_aria"));
    });
    const footerBrand = document.querySelector(".site-footer__brand");
    if (footerBrand) footerBrand.textContent = I18n.t("footer_line");
    const footerContact = document.querySelector(".site-footer__contact");
    if (footerContact) footerContact.innerHTML = I18n.t("footer_contact_html");
  }

  refreshStaticPageCopy();

  const FLASHCARD_FIRST_LANG_KEY = "andronicus_flashcard_first_lang";

  function readFlashcardFirstLang() {
    try {
      return localStorage.getItem(FLASHCARD_FIRST_LANG_KEY) === "fr" ? "fr" : "en";
    } catch (e) {
      return "en";
    }
  }

  function writeFlashcardFirstLang(v) {
    const next = v === "fr" ? "fr" : "en";
    try {
      localStorage.setItem(FLASHCARD_FIRST_LANG_KEY, next);
    } catch (e) {}
    window.dispatchEvent(new CustomEvent("andronicus:flashcardorder"));
  }

  window.addEventListener("andronicus:flashcardorder", function () {
    flashcardOrderRefreshers.forEach(function (fn) {
      try {
        fn();
      } catch (e) {
        console.error(e);
      }
    });
  });


  const introOverlay = document.getElementById("intro-overlay");
  const app = document.getElementById("app");
  const mainNav = document.querySelector(".main-nav");
  const btnHome = document.getElementById("btn-home");
  const panelHome = document.getElementById("panel-home");
  const panels = document.querySelectorAll(".panel:not(.panel--home)");

  const contentPasswordForm = document.getElementById("content-password-form");
  const contentPasswordInput = document.getElementById("content-password");
  const contentPasswordError = document.getElementById("content-password-error");
  const contentPasswordOverlay = document.getElementById("content-password-overlay");
  const contentPasswordClose = document.getElementById("content-password-close");
  const contentPasswordForLevel = document.getElementById("content-password-for-level");
  const levelPicker = document.getElementById("level-picker");
  const languagePicker = document.getElementById("language-picker");
  const contentBreadcrumb = document.getElementById("content-breadcrumb");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const mobileBottomNav = document.getElementById("mobile-bottom-nav");

  const MOBILE_NAV_SECTIONS = ["home", "content", "booking", "account"];
  let mobileNavSection = "home";

  function updateMobileNav(sectionId) {
    if (sectionId !== undefined) {
      mobileNavSection = sectionId;
    }
    if (!mobileBottomNav) return;
    mobileBottomNav.querySelectorAll(".mobile-bottom-nav__btn").forEach(function (btn) {
      btn.classList.toggle(
        "is-active",
        !!mobileNavSection && btn.getAttribute("data-section") === mobileNavSection
      );
    });
  }

  const bookingForm = document.getElementById("booking-form");
  const bookingParentNameInput = document.getElementById("booking-parent-name");
  const bookingParentEmailInput = document.getElementById("booking-parent-email");
  const bookingStudentNameInput = document.getElementById("booking-student-name");
  const bookingPhoneInput = document.getElementById("booking-phone");
  const bookingLevelInput = document.getElementById("booking-level");
  const bookingTimesUnknownInput = document.getElementById("booking-times-unknown");
  const bookingCalendar = document.getElementById("booking-calendar");
  const bookingSuccess = document.getElementById("booking-success");
  const bookingDayGrid = document.getElementById("booking-day-grid");
  const bookingHoursWrap = document.getElementById("booking-hours-wrap");
  const bookingHoursGrid = document.getElementById("booking-hours-grid");
  const bookingTimesHeading = document.getElementById("booking-times-heading");
  const bookingHiddenSlots = document.getElementById("booking-slots-hidden");
  const bookingSelectedList = document.getElementById("booking-selected-list");
  const bookingSelectedEmpty = document.getElementById("booking-selected-empty");
  const bookingSlotsWarning = document.getElementById("booking-slots-warning");
  const accountAuth = document.getElementById("account-auth");
  const accountRegisterForm = document.getElementById("account-register-form");
  const accountLoginForm = document.getElementById("account-login-form");
  const accountAuthFeedback = document.getElementById("account-auth-feedback");
  const accountDashboard = document.getElementById("account-dashboard");
  const accountWelcome = document.getElementById("account-welcome");
  const accountLogoutBtn = document.getElementById("account-logout-btn");
  const accountProgressCards = document.getElementById("account-progress-cards");
  const accountCompletedExercises = document.getElementById("account-completed-exercises");
  const accountForgotDialog = document.getElementById("account-forgot-dialog");
  const accountForgotOpen = document.getElementById("account-forgot-open");
  const adminLoginWrap = document.getElementById("admin-login-wrap");
  const adminPasswordInput = document.getElementById("admin-password");
  const adminLoginBtn = document.getElementById("admin-login-btn");
  const adminLoginFeedback = document.getElementById("admin-login-feedback");
  const adminDashboard = document.getElementById("admin-dashboard");
  const adminReminderBanner = document.getElementById("admin-reminder-banner");
  const adminLogoutBtn = document.getElementById("admin-logout-btn");
  const adminStudentsTableBody = document.querySelector("#admin-students-table tbody");
  const adminStudentListWrap = document.getElementById("admin-student-list-wrap");
  const adminStudentDetail = document.getElementById("admin-student-detail");
  const adminStudentDetailInner = document.getElementById("admin-student-detail-inner");
  const adminStudentBackBtn = document.getElementById("admin-student-back-btn");
  const adminBookingsTableBody = document.querySelector("#admin-bookings-table tbody");
  const adminTabs = document.querySelectorAll("#admin-dashboard [data-admin-tab]");
  const adminBookingsTab = document.getElementById("admin-bookings-tab");
  const adminProgressTab = document.getElementById("admin-progress-tab");
  const adminPaymentsTab = document.getElementById("admin-payments-tab");
  const adminLeaderboardTab = document.getElementById("admin-leaderboard-tab");
  const adminLeaderboardTbody = document.getElementById("admin-leaderboard-tbody");
  const adminPlannerTab = document.getElementById("admin-planner-tab");
  const adminPlannerContent = document.getElementById("admin-planner-content");
  const adminWritingTab = document.getElementById("admin-writing-tab");
  const adminPointsTab = document.getElementById("admin-points-tab");
  const adminCreditsTab = document.getElementById("admin-credits-tab");
  const adminPaymentForm = document.getElementById("admin-payment-form");
  const adminSendEmailsBtn = document.getElementById("admin-send-emails-btn");
  const adminSendEmailsStatus = document.getElementById("admin-send-emails-status");
  const adminPaymentNameInput = document.getElementById("admin-payment-name");
  const adminPaymentOwedInput = document.getElementById("admin-payment-owed");
  const adminPaymentList = document.getElementById("admin-payment-list");
  const adminCornerBtn = document.getElementById("admin-corner-btn");
  const adminCloudStatus = document.getElementById("admin-cloud-status");
  const adminCloudRefreshBtn = document.getElementById("admin-cloud-refresh-btn");
  const bookingSuccessDetail = document.getElementById("booking-success-detail");
  const bookingSuccessWarning = document.getElementById("booking-success-warning");
  const bookingSubmitError = document.getElementById("booking-submit-error");

  const DAY_KEYS = [
    "slot_day_mon",
    "slot_day_tue",
    "slot_day_wed",
    "slot_day_thu",
    "slot_day_fri",
    "slot_day_sat",
    "slot_day_sun",
  ];

  let bookingDayLabels = [];
  let bookingActiveDayIndex = null;
  /**
   * @type {{ dayIndex: number; hour: number }[]}
   * dayIndex: Mon=0 … Sun=6; hour is the start hour (24h) in France (Europe/Paris local time).
   */
  let bookingSlotSelections = [];

  /**
   * Weekly one-to-one slots, in France (Paris) time. Key = start hour (24h); each class lasts one hour.
   * "open" = can be requested, "full" = shown as sold out. Leave a day or hour out to hide it.
   * To open or close a slot later, just change it here.
   */
  const BOOKING_SCHEDULE = {
    0: { 18: "full", 19: "open", 20: "open", 21: "open" }, // Monday
    1: { 17: "open", 18: "open", 19: "open", 21: "open" }, // Tuesday
    2: { 17: "open", 18: "open", 19: "open", 21: "open" }, // Wednesday
    3: { 17: "full", 18: "full", 19: "full", 20: "full" }, // Thursday
    4: { 17: "full", 18: "full", 19: "full", 20: "full" }, // Friday
  };

  const INTRO_MS = 1200;
  /** Large decks use a random sample so one session can finish in a class period. */
  const FLASHCARD_SESSION_CAP = 48;
  const USERS_KEY = "andronicus_users_v1";
  const ACTIVE_USER_KEY = "andronicus_active_user_v1";
  const BOOKINGS_KEY = "andronicus_bookings_v1";
  const PAYMENTS_KEY = "andronicus_payments_v1";
  const ADMIN_PASSWORD = "12345";

  let pendingLevel = null;
  let activeCourse = null; // "en" | "fr" | null — see setActiveCourse()
  let autoEnglishUi = (function () {
    try {
      return sessionStorage.getItem("andronicus_auto_en_ui") === "1";
    } catch (e) {
      return false;
    }
  })();
  function rememberAutoEnglishUi(on) {
    autoEnglishUi = on;
    try {
      if (on) sessionStorage.setItem("andronicus_auto_en_ui", "1");
      else sessionStorage.removeItem("andronicus_auto_en_ui");
    } catch (e) {}
  }
  let users = {};
  let activeUsername = null;
  let homeworkPanelRenderers = [];
  let adminUnlocked = false;
  let adminViewingStudent = null;
  let adminStudentsLoading = false;
  let adminStudentsError = "";
  let adminStudentsFetched = false;
  let bookings = [];
  let paymentChecklist = [];
  let supabaseClient = null;
  let vocabPathRenderers = [];
  let pointsState = { user: null, loading: false, loaded: false, awards: [] };
  let pointsBadge = null;
  let adminPoints = { loading: false, loaded: false, error: "", awards: [], flash: "" };
  let writingState = { user: null, loading: false, loaded: false, error: "", byTask: {} };
  let writingEditor = null;
  let adminWriting = { loading: false, loaded: false, error: "", rows: [], filter: "todo", openId: null, dirty: false };
  let userCloudSyncTimer = null;
  let userCloudSyncInFlight = false;
  let userCloudSyncQueued = false;
  let userCloudSyncPendingSince = 0;
  const USER_CLOUD_SYNC_MAX_WAIT = 5000;

  const EXERCISE_TOPIC_FR = {
    "Possessive adjectives (my/your/his/her/our/their)": "Les adjectifs possessifs",
    "Present simple vs present continuous": "Present simple et present continuous",
    "There is / there are": "There is / There are",
    "Question forms (do/does/is/are)": "Les formes interrogatives",
    "Articles (a / an / the)": "Les articles",
    "Prepositions of place": "Prépositions de lieu",
    "Countable and uncountable nouns": "Noms dénombrables et indénombrables",
    "Can / can't for ability": "Can / can't (capacité)",
    "Past simple regular/irregular verbs": "Past simple",
    "Object pronouns (me/you/him/her/us/them)": "Pronoms compléments",
    "Future forms (going to / will)": "Futur (going to / will)",
    "Possessive adjectives in context": "Adjectifs possessifs en contexte",
    "Present perfect vs past simple": "Present perfect vs past simple",
    "Relative clauses (who/which/that)": "Propositions relatives",
    "Modal verbs for advice and obligation": "Modaux (conseil et obligation)",
    "Conditionals (0, 1st, 2nd)": "Les conditionnels (types 0, 1 et 2)",
    "Reported speech": "Discours indirect",
    "Passive voice in context": "Voix passive",
    "Comparatives and superlatives for argument writing": "Comparatif et superlatif",
    "Essay paragraph structure (PEEL)": "Structure de paragraphe (PEEL)",
    "Linkers for cohesion (however, therefore, moreover)": "Connecteurs logiques",
    "Error correction and redrafting": "Correction et réécriture",
    "Possessive adjectives in advanced writing": "Adjectifs possessifs (écriture avancée)",
    "Cleft and inversion practice": "Phrases clivées et inversion",
    "Hedging and academic caution": "La prudence dans l’écrit académique",
    "Nominalisation for formal writing": "Nominalisation",
    "Paraphrasing and synonym control": "Paraphrase et synonymes",
    "Complex sentence cohesion": "La cohésion des phrases complexes",
    "Advanced punctuation and clarity": "Ponctuation avancée",
    "Synthesis writing from two sources": "Synthèse de deux sources",
    "Timed high-level speaking response": "Oral chronométré",
    "Abstract topic essay planning": "Plan d’un essai sur un sujet abstrait",
    "Source comparison and reliability": "Comparaison de sources",
  };

  const EXERCISE_SUBTITLE_FR = {
    "Possessive adjectives (my/your/his/her/our/their)": "mon, ton, son, sa, notre, leur",
    "Present simple vs present continuous": "I eat / I am eating",
    "There is / there are": "There is a… / There are…",
    "Question forms (do/does/is/are)": "Do, Does, Is, Are",
    "Articles (a / an / the)": "a, an, the",
    "Prepositions of place": "in, on, at, under, next to",
    "Countable and uncountable nouns": "many, much, some, a lot of",
    "Can / can't for ability": "I can swim / She can't drive",
    "Past simple regular/irregular verbs": "went, played, saw, didn't",
    "Object pronouns (me/you/him/her/us/them)": "me, him, her, us, them",
    "Future forms (going to / will)": "going to / will",
    "Possessive adjectives in context": "his / her / their + nom",
    "Present perfect vs past simple": "have done / did yesterday",
    "Relative clauses (who/which/that)": "who, which, that, whose",
    "Modal verbs for advice and obligation": "should, must, mustn't, have to",
    "Conditionals (0, 1st, 2nd)": "if + present, will / would",
    "Reported speech": "said she was, would, could",
    "Passive voice in context": "is made, was built, been stolen",
    "Comparatives and superlatives for argument writing": "more… than, the best",
    "Essay paragraph structure (PEEL)": "Point, Evidence, Explain, Link",
    "Linkers for cohesion (however, therefore, moreover)": "however, therefore, moreover",
    "Error correction and redrafting": "3rd person -s, told me, agree",
    "Possessive adjectives in advanced writing": "its policy, their results",
    "Cleft and inversion practice": "It was… who, Rarely do…",
    "Hedging and academic caution": "may, might, appears to",
    "Nominalisation for formal writing": "analysis, decision, improvement",
    "Paraphrasing and synonym control": "significant, demonstrate, issue",
    "Complex sentence cohesion": "although, whereas, however",
    "Advanced punctuation and clarity": "semicolon, colon, comma splice",
    "Synthesis writing from two sources": "Source A argues, while B…",
    "Timed high-level speaking response": "First, However, To sum up",
    "Abstract topic essay planning": "thesis, points, counterargument",
    "Source comparison and reliability": "bias, evidence, reliability",
  };

  function exerciseTopicLabel(ex) {
    if (ex && ex.title && typeof ex.title === "object") {
      return I18n.getLang() === "en" ? ex.title.en || ex.title.fr : ex.title.fr || ex.title.en;
    }
    if (I18n.getLang() === "fr" && EXERCISE_TOPIC_FR[ex.topic]) {
      return EXERCISE_TOPIC_FR[ex.topic];
    }
    return ex.topic;
  }

  function exerciseSubtitleLabel(ex) {
    if (I18n.getLang() === "fr" && EXERCISE_SUBTITLE_FR[ex.topic]) {
      return EXERCISE_SUBTITLE_FR[ex.topic];
    }
    return ex.subtitle || "";
  }

  const learningData = {
    beginner: {
      flashcards: {
        "Core Everyday": [
          { front: "Hello", back: "Bonjour" },
          { front: "Good morning", back: "Bonjour (matin)" },
          { front: "How are you?", back: "Comment ça va ?" },
          { front: "Please", back: "S'il vous plaît" },
          { front: "Thank you", back: "Merci" },
          { front: "See you tomorrow", back: "À demain" },
          { front: "Good evening", back: "Bonsoir" },
          { front: "Good night", back: "Bonne nuit" },
          { front: "Goodbye", back: "Au revoir" },
          { front: "Excuse me", back: "Excusez-moi" },
          { front: "Sorry", back: "Désolé" },
          { front: "Yes / No", back: "Oui / Non" },
          { front: "Maybe", back: "Peut-être" },
          { front: "I don't understand", back: "Je ne comprends pas" },
          { front: "Can you repeat?", back: "Pouvez-vous répéter ?" },
          { front: "How do you say...?", back: "Comment dit-on ... ?" },
          { front: "What does that mean?", back: "Qu'est-ce que ça veut dire ?" },
          { front: "I would like", back: "Je voudrais" },
          { front: "I need help", back: "J'ai besoin d'aide" },
          { front: "Where is...?", back: "Où est... ?" },
          { front: "What time is it?", back: "Quelle heure est-il ?" },
          { front: "Nice to meet you", back: "Enchanté" },
        ],
        "School and Study": [
          { front: "Homework", back: "Devoirs" },
          { front: "Notebook", back: "Cahier" },
          { front: "Classroom", back: "Salle de classe" },
          { front: "Exam", back: "Examen" },
          { front: "To learn", back: "Apprendre" },
          { front: "To improve", back: "Améliorer" },
          { front: "Teacher", back: "Professeur" },
          { front: "Student", back: "Élève" },
          { front: "Lesson", back: "Leçon" },
          { front: "Break time", back: "Récréation" },
          { front: "Dictionary", back: "Dictionnaire" },
          { front: "Pencil case", back: "Trousse" },
          { front: "Ruler", back: "Règle" },
          { front: "Eraser", back: "Gomme" },
          { front: "Sharpener", back: "Taille-crayon" },
          { front: "School bag", back: "Cartable" },
          { front: "Timetable", back: "Emploi du temps" },
          { front: "Mark / grade", back: "Note" },
          { front: "Subject", back: "Matière" },
          { front: "Science lab", back: "Salle de sciences" },
          { front: "Playground", back: "Cour de récréation" },
          { front: "Head teacher", back: "Directeur / directrice" },
        ],
        "Home and Town": [
          { front: "Kitchen", back: "Cuisine" },
          { front: "Bedroom", back: "Chambre" },
          { front: "Library", back: "Bibliothèque" },
          { front: "Crossroads", back: "Carrefour" },
          { front: "Neighbourhood", back: "Quartier" },
          { front: "Traffic lights", back: "Feux de circulation" },
          { front: "Bus stop", back: "Arrêt de bus" },
          { front: "Train station", back: "Gare" },
          { front: "Post office", back: "Bureau de poste" },
          { front: "Pharmacy", back: "Pharmacie" },
          { front: "Bakery", back: "Boulangerie" },
          { front: "Supermarket", back: "Supermarché" },
          { front: "Park", back: "Parc" },
          { front: "Bridge", back: "Pont" },
          { front: "River", back: "Rivière" },
          { front: "Turn left", back: "Tournez à gauche" },
          { front: "Turn right", back: "Tournez à droite" },
          { front: "Go straight on", back: "Allez tout droit" },
          { front: "Is it far?", back: "C'est loin ?" },
          { front: "Near / far", back: "Près / loin" },
          { front: "City centre", back: "Centre-ville" },
          { front: "Map", back: "Plan / carte" },
        ],
        "Food and Shopping": [
          { front: "Receipt", back: "Ticket de caisse" },
          { front: "Price", back: "Prix" },
          { front: "Cheap", back: "Bon marché" },
          { front: "Expensive", back: "Cher" },
          { front: "Would you like…?", back: "Voulez-vous… ?" },
          { front: "How much is it?", back: "C'est combien ?" },
          { front: "Shopping basket", back: "Panier" },
          { front: "Trolley", back: "Caddie" },
          { front: "Cashier", back: "Caissier / caissière" },
          { front: "Credit card", back: "Carte bancaire" },
          { front: "Cash", back: "Espèces / liquide" },
          { front: "Change (money)", back: "Monnaie" },
          { front: "Discount", back: "Réduction" },
          { front: "Special offer", back: "Promotion" },
          { front: "Fresh bread", back: "Pain frais" },
          { front: "Dairy products", back: "Produits laitiers" },
          { front: "Fruit and vegetables", back: "Fruits et légumes" },
          { front: "Bottle of water", back: "Bouteille d'eau" },
          { front: "Can I try it on?", back: "Est-ce que je peux l'essayer ?" },
          { front: "It doesn't fit", back: "Ça ne me va pas" },
          { front: "Size", back: "Taille" },
          { front: "Queue / line", back: "File d'attente" },
        ],
        "In the house": [
          { front: "Living room", back: "Salon" },
          { front: "Dining room", back: "Salle à manger" },
          { front: "Bathroom", back: "Salle de bain" },
          { front: "Toilet", back: "WC / toilettes" },
          { front: "Hallway", back: "Couloir" },
          { front: "Stairs", back: "Escalier" },
          { front: "Ceiling", back: "Plafond" },
          { front: "Floor", back: "Sol" },
          { front: "Wall", back: "Mur" },
          { front: "Window", back: "Fenêtre" },
          { front: "Door", back: "Porte" },
          { front: "Light switch", back: "Interrupteur" },
          { front: "Socket / plug", back: "Prise (électrique)" },
          { front: "Radiator", back: "Radiateur" },
          { front: "Sofa", back: "Canapé" },
          { front: "Armchair", back: "Fauteuil" },
          { front: "Table", back: "Table" },
          { front: "Chair", back: "Chaise" },
          { front: "Fridge", back: "Réfrigérateur" },
          { front: "Oven", back: "Four" },
          { front: "Sink", back: "Évier" },
          { front: "Cupboard", back: "Placard" },
          { front: "Wardrobe", back: "Armoire" },
          { front: "Mirror", back: "Miroir" },
          { front: "Towel", back: "Serviette" },
          { front: "Blanket", back: "Couverture" },
          { front: "Pillow", back: "Oreiller" },
          { front: "Sheet", back: "Drap" },
          { front: "Basement", back: "Sous-sol" },
          { front: "Attic", back: "Grenier" },
          { front: "Garden", back: "Jardin" },
          { front: "Gate", back: "Portail" },
          { front: "Doorknob", back: "Poignée de porte" },
          { front: "Lock", back: "Serrure" },
          { front: "Smoke alarm", back: "Détecteur de fumée" },
          { front: "Bin / trash", back: "Poubelle" },
        ],
        "Sports and fitness": [
          { front: "Team", back: "Équipe" },
          { front: "Match", back: "Match" },
          { front: "Training", back: "Entraînement" },
          { front: "Coach", back: "Entraîneur" },
          { front: "Stadium", back: "Stade" },
          { front: "Swimming pool", back: "Piscine" },
          { front: "Tennis court", back: "Court de tennis" },
          { front: "To win", back: "Gagner" },
          { front: "To lose", back: "Perdre" },
          { front: "Draw / tie", back: "Match nul" },
          { front: "Referee", back: "Arbitre" },
          { front: "Captain", back: "Capitaine" },
          { front: "Warm up", back: "Échauffement" },
          { front: "Tired", back: "Fatigué" },
          { front: "Injury", back: "Blessure" },
          { front: "Basketball", back: "Basket-ball" },
          { front: "Rugby", back: "Rugby" },
          { front: "Athletics", back: "Athlétisme" },
          { front: "Cycling", back: "Cyclisme" },
          { front: "Skiing", back: "Ski" },
          { front: "Hiking", back: "Randonnée" },
          { front: "Jogging", back: "Footing" },
          { front: "Yoga", back: "Yoga" },
          { front: "Gym", back: "Salle de sport" },
          { front: "Dumbbells", back: "Haltères" },
          { front: "Treadmill", back: "Tapis de course" },
          { front: "Helmet", back: "Casque" },
          { front: "Whistle", back: "Sifflet" },
          { front: "Half-time", back: "Mi-temps" },
          { front: "Extra time", back: "Prolongations" },
          { front: "Penalty", back: "Penalty" },
          { front: "Goal", back: "But" },
          { front: "Fans", back: "Supporters" },
          { front: "Cheer", back: "Encourager" },
        ],
        "Action verbs (daily life)": [
          { front: "Eat", back: "Manger" },
          { front: "Drink", back: "Boire" },
          { front: "Sleep", back: "Dormir" },
          { front: "Play", back: "Jouer" },
          { front: "Watch", back: "Regarder" },
          { front: "Listen", back: "Écouter" },
          { front: "Read", back: "Lire" },
          { front: "Study", back: "Étudier" },
          { front: "Write", back: "Écrire" },
          { front: "Speak", back: "Parler" },
          { front: "Go (to school)", back: "Aller (à l'école)" },
          { front: "Come (home)", back: "Rentrer (à la maison)" },
          { front: "Work", back: "Travailler" },
          { front: "Run", back: "Courir" },
          { front: "Walk", back: "Marcher" },
          { front: "Sing", back: "Chanter" },
          { front: "Dance", back: "Danser" },
          { front: "Cook", back: "Cuisiner" },
        ],
      },
      vocab: [
        {
          topic: "Family and personal info",
          focus: "Introduce yourself and describe family members clearly.",
          tasks: ["Write 12 sentences about your family.", "Record a 1-minute self introduction."],
        },
        {
          topic: "Daily routine and time",
          focus: "Use present simple with clock times and frequency adverbs.",
          tasks: ["Create a weekly routine paragraph.", "Ask and answer 10 time questions."],
        },
        {
          topic: "Food, shopping, and money",
          focus: "Order food politely and talk about prices and quantities.",
          tasks: ["Write a cafe roleplay with 12 lines.", "Complete a shopping list speaking drill."],
        },
        {
          topic: "Home and town places",
          focus: "Describe your home and ask/give directions in town.",
          tasks: ["Draw and label your neighbourhood map.", "Write 10 direction commands in English."],
        },
        {
          topic: "Weather and seasons",
          focus: "Talk about weather naturally in present and future contexts.",
          tasks: ["Write a 7-day weather report.", "Record a 1-minute weather forecast."],
        },
        {
          topic: "Hobbies and free time",
          focus: "Describe activities, preferences, and frequency.",
          tasks: ["Create a hobby survey for 5 classmates.", "Write 12 likes/dislikes sentences."],
        },
        {
          topic: "Travel basics",
          focus: "Use practical travel phrases for stations, airports, and hotels.",
          tasks: ["Complete a travel dialogue worksheet.", "Write 10 survival travel questions."],
        },
        {
          topic: "School life and exams",
          focus: "Talk about school routines, test preparation, and classroom language confidently.",
          tasks: ["Build a 20-word school glossary.", "Write 8 exam advice sentences for a friend."],
        },
        {
          topic: "Digital life and communication",
          focus: "Describe online habits and polite communication.",
          tasks: ["Write 10 useful message phrases in English.", "Create a short online safety poster in English."],
        },
      ],
      exercises: [
        {
          topic: "Possessive adjectives (my/your/his/her/our/their)",
          subtitle: "my, your, his, her, our, their",
          introFr:
            "En anglais, on utilise des adjectifs possessifs avant le nom pour dire à qui appartient quelque chose. Contrairement au français, ils ne changent pas selon le genre du nom, seulement selon la personne qui possède.\n\nFormule : my / your / his / her / our / their + nom.\n\n|||EXAMPLES|||\nThis is my bag.\nShe forgot her phone.\nWe love our teacher.\nThey did their homework.",
          examples: [
            "1) This is ___ book. (I) -> my",
            "2) Is that ___ phone? (you) -> your",
            "3) He forgot ___ keys. (he) -> his",
            "4) She loves ___ dog. (she) -> her",
            "5) We cleaned ___ classroom. (we) -> our",
            "6) They sold ___ old bike. (they) -> their",
            "7) The cat washed ___ paws. (it) -> its",
            "8) I met ___ parents yesterday. (she) -> her",
            "9) ___ teacher is very kind. (we) -> Our",
            "10) ___ house is near the park. (they) -> Their",
          ],
          practice:
            "Write 10 sentences about your school and home using possessive adjectives. Then swap sentences with a classmate and correct each other.",
        },
        {
          topic: "Present simple vs present continuous",
          subtitle: "I eat / I am eating",
          introFr:
            "En anglais il y a deux présents. Le Present Simple sert pour les habitudes et les vérités générales, le Present Continuous pour ce qui se passe en ce moment.\n\nFormule Present Simple : sujet + verbe (+ s à la 3e personne).\nFormule Present Continuous : sujet + am/is/are + verbe-ing.\n\n|||EXAMPLES|||\nI eat lunch at 1pm every day.\nRight now I am eating lunch.\nShe plays football on Saturdays.\nLook, she is playing football now.",
          examples: [
            "1) I usually ___ at 7. (wake up) -> wake up",
            "2) Right now she ___ English. (study) -> is studying",
            "3) We ___ football every Saturday. (play) -> play",
            "4) Look! Marie ___ a sandwich. (eat) -> is eating",
            "5) My dad ___ in Paris every day. (work) -> works",
            "6) Quiet, the baby ___ now. (sleep) -> is sleeping",
            "7) I can't talk, I ___ my homework. (do) -> am doing",
            "8) Cats ___ milk. (drink) -> drink",
            "9) Listen, they ___ a song. (sing) -> are singing",
            "10) He always ___ his keys. (forget) -> forgets",
          ],
          practice:
            "Make two columns on a page: routine actions and actions happening now. Write 8 sentences in each. In every continuous sentence, circle the am/is/are.",
          extension:
            "Pick three of your routine sentences and rewrite them as if they're happening right now. Read both versions aloud and notice how your voice changes when the action shifts to the moment.",
          homework:
            "Write 5 sentences about today: three at Present Simple (things you do every day or every week) and two at Present Continuous (what's happening while you write).",
          checklist: [
            "Used am/is/are correctly in continuous forms",
            "Spotted the trigger words (every / always / now / right now / listen / look)",
            "Spelled -ing forms correctly (eating not eatting, writing not writting)",
          ],
        },
        {
          topic: "There is / there are",
          subtitle: "There is a… / There are…",
          introFr:
            "On utilise \"there is\" pour parler d'une seule chose qui existe quelque part, et \"there are\" pour plusieurs choses. C'est l'équivalent de « il y a », mais contrairement au français, la forme change selon que ce qui suit est au singulier ou au pluriel.\n\nFormule : There is + nom singulier. There are + nom pluriel. Is there / Are there pour les questions.\n\n|||EXAMPLES|||\nThere is a book on the table.\nThere are three windows in my room.\nIs there a supermarket near here?\nAre there any students in the classroom?",
          examples: [
            "1) ___ a book on the table. (There is) -> There is",
            "2) ___ two windows in my room. (There are) -> There are",
            "3) ___ any milk in the fridge? (Is there) -> Is there",
            "4) ___ a good café near here. (There is) -> There is",
            "5) ___ many students in the hall. (There are) -> There are",
            "6) ___ a problem with my phone. (There is) -> There is",
            "7) ___ no buses after midnight. (There are) -> There are",
            "8) ___ an exam tomorrow? (Is there) -> Is there",
            "9) ___ some apples in the bowl. (There are) -> There are",
            "10) ___ a cat under the bed. (There is) -> There is",
          ],
          practice:
            "Describe your bedroom in 10 sentences using there is/there are and at least 4 prepositions.",
        },
        {
          topic: "Question forms (do/does/is/are)",
          subtitle: "Do, Does, Is, Are",
          introFr:
            "En anglais, pour poser une question au Present Simple, il faut ajouter Do ou Does au début. Does s'utilise avec he, she, it. Do s'utilise avec I, you, we, they. Avec le verbe to be, on inverse simplement le sujet et le verbe.\n\nFormule : Do/Does + sujet + verbe de base ?\n\n|||EXAMPLES|||\nDo you like English?\nDoes she live in Paris?\nAre you tired?\nIs he at school today?",
          examples: [
            "1) ___ you like English? (Do) -> Do",
            "2) Where ___ she live? (does) -> does",
            "3) ___ they in class now? (Are) -> Are",
            "4) ___ he watch TV every evening? (Does) -> Does",
            "5) ___ you doing your homework? (Are) -> Are",
            "6) What ___ they want? (do) -> do",
            "7) ___ I late? (Am) -> Am",
            "8) ___ your brother play guitar? (Does) -> Does",
            "9) Why ___ we waiting here? (are) -> are",
            "10) ___ there a shop nearby? (Is) -> Is",
          ],
          practice:
            "Write 12 interview questions to ask a new classmate. Then answer them in full sentences.",
        },
        {
          topic: "Articles (a / an / the)",
          subtitle: "a, an, the",
          introFr:
            "En anglais il y a trois articles. A s'utilise devant un mot qui commence par un son de consonne, pour quelque chose de non précis. An s'utilise devant un son de voyelle (an apple, an hour). The s'utilise quand on parle de quelque chose de précis ou déjà mentionné. Contrairement au français, il n'y a ni masculin ni féminin.\n\nFormule : a + consonne, an + voyelle, the + nom précis.\n\n|||EXAMPLES|||\nI have a dog and a cat.\nShe is eating an apple.\nThe dog is sleeping on the sofa.\nCan you close the window please?",
          examples: [
            "1) I ate ___ apple for lunch. (an) -> an",
            "2) She is ___ teacher at our school. (a) -> a",
            "3) ___ sun is very bright today. (The) -> The",
            "4) He wants ___ hour to finish. (an) -> an",
            "5) We visited ___ Eiffel Tower last summer. (the) -> the",
            "6) There is ___ cat on the roof. (a) -> a",
            "7) I need ___ umbrella, it is raining. (an) -> an",
            "8) ___ book you lent me is excellent. (The) -> The",
            "9) She plays ___ piano every day. (the) -> the",
            "10) He bought ___ new phone yesterday. (a) -> a",
          ],
          practice:
            "Write 14 sentences about your school day and underline every article you use.",
        },
        {
          topic: "Prepositions of place",
          subtitle: "in, on, at, under, next to",
          introFr:
            "Les prépositions de lieu indiquent où se trouve quelque chose. En anglais les plus importantes sont in pour l'intérieur, on pour une surface, at pour un point précis, under pour en dessous, next to pour à côté, between pour entre, behind pour derrière, in front of pour devant.\n\nFormule : objet + préposition + lieu.\n\n|||EXAMPLES|||\nThe book is on the table.\nMy bag is under the chair.\nShe is standing next to the door.\nThe school is between the park and the supermarket.",
          examples: [
            "1) The bag is ___ the chair. (under) -> under",
            "2) The clock is ___ the wall. (on) -> on",
            "3) The keys are ___ the table and the lamp. (between) -> between",
            "4) She waits ___ the bus stop. (at) -> at",
            "5) The cat is ___ the sofa. (on) -> on",
            "6) We live ___ Dublin. (in) -> in",
            "7) The dog hid ___ the bed. (under) -> under",
            "8) He stood ___ front of the class. (in) -> in",
            "9) The shop is ___ the bank and the café. (between) -> between",
            "10) There is a picture ___ the door. (next to) -> next to",
          ],
          practice:
            "Describe one room in your house using at least 12 preposition phrases.",
        },
        {
          topic: "Countable and uncountable nouns",
          subtitle: "many, much, some, a lot of",
          introFr:
            "Les noms dénombrables désignent des choses que l'on peut compter : ils ont un pluriel. Les noms indénombrables désignent des choses que l'on ne peut pas compter : ils n'ont jamais de pluriel et ne prennent ni a ni an.\n\nFormule dénombrable : a/an + nom, ou nom + s au pluriel.\nFormule indénombrable : some/much/a lot of + nom sans pluriel.\n\n|||EXAMPLES|||\nI have two apples.\nI need some water.\nThere are many students.\nThere isn't much time.",
          examples: [
            "1) We need ___ apples for the recipe. (some) -> some",
            "2) There isn't ___ sugar left. (much) -> much",
            "3) How ___ bottles do we need? (many) -> many",
            "4) Can I have ___ water, please? (some) -> some",
            "5) She gave me ___ good advice. (some) -> some",
            "6) How ___ students are in your class? (many) -> many",
            "7) I don't have ___ money today. (much) -> much",
            "8) We bought ___ bread from the bakery. (some) -> some",
            "9) There are ___ chairs in the room. (a lot of) -> a lot of",
            "10) He drank ___ juice at breakfast. (some) -> some",
          ],
          practice:
            "Write a shopping list with 20 items and classify each as countable or uncountable.",
        },
        {
          topic: "Can / can't for ability",
          subtitle: "I can swim / She can't drive",
          introFr:
            "Can exprime la capacité, ce qu'on est capable de faire. Il est identique pour tous les sujets, on ne le conjugue jamais. La forme négative est cannot ou can't. Pour les questions, on inverse simplement can et le sujet.\n\nFormule positive : sujet + can + verbe de base.\nFormule négative : sujet + can't + verbe de base.\nQuestion : Can + sujet + verbe de base ?\n\n|||EXAMPLES|||\nI can swim very well.\nShe can't drive yet.\nCan you speak English?\nHe can play the guitar.",
          examples: [
            "1) I ___ swim very well. (can) -> can",
            "2) She ___ drive yet. (can't) -> can't",
            "3) ___ you speak English and French? (Can) -> Can",
            "4) He ___ play the guitar. (can) -> can",
            "5) We ___ come to the party tonight. (can't) -> can't",
            "6) ___ they help us tomorrow? (Can) -> Can",
            "7) My little brother ___ read yet. (can't) -> can't",
            "8) I ___ cook pasta. (can) -> can",
            "9) ___ she run fast? (Can) -> Can",
            "10) You ___ use my phone if you need it. (can) -> can",
          ],
          practice:
            "Write 12 sentences about what you can and can't do, then ask 6 partner questions.",
        },
        {
          topic: "Past simple regular/irregular verbs",
          subtitle: "went, played, saw, didn't",
          introFr:
            "Le Past Simple s'utilise pour parler d'une action terminée dans le passé. Les verbes réguliers prennent -ed à la fin. Les verbes irréguliers changent complètement et doivent être mémorisés. Pour la forme négative et les questions, on utilise toujours did + la base verbale.\n\nFormule : sujet + verbe passé. Négatif : sujet + didn't + base. Question : Did + sujet + base ?\n\n|||EXAMPLES|||\nI walked to school yesterday.\nShe went to London last year.\nWe didn't watch the film.\nDid you eat breakfast this morning?",
          examples: [
            "1) Yesterday I ___ to school on foot. (went) -> went",
            "2) We ___ football after class. (played) -> played",
            "3) She ___ a great film on Saturday. (saw) -> saw",
            "4) He ___ pizza for dinner. (ate) -> ate",
            "5) They ___ a cake for my birthday. (made) -> made",
            "6) I ___ my room before lunch. (cleaned) -> cleaned",
            "7) We ___ home late last night. (arrived) -> arrived",
            "8) She ___ me a message. (sent) -> sent",
            "9) He ___ TV for two hours. (watched) -> watched",
            "10) I ___ tired after the match. (felt) -> felt",
          ],
          practice:
            "Write a short story (120 words) about last weekend using at least 10 past simple verbs.",
          extension:
            "Retell your story in speaking form in under 90 seconds with clear pronunciation and sequencing words.",
          homework: "Submit the story and a corrected version with 5 improved verbs.",
          checklist: ["Used 10+ past verbs", "Included time markers", "Checked spelling of irregular verbs"],
        },
        {
          topic: "Object pronouns (me/you/him/her/us/them)",
          subtitle: "me, him, her, us, them",
          introFr:
            "En anglais, les pronoms sujets désignent la personne qui fait l'action, et les pronoms compléments celle qui la reçoit. Le pronom complément se place toujours après le verbe ou après une préposition.\n\nFormule : verbe + pronom complément.\nListe : me, you, him, her, us, them.\n\n|||EXAMPLES|||\nMy teacher helped me a lot.\nI called him yesterday.\nShe gave the book to her.\nCan you help us please?",
          examples: [
            "1) My teacher helped ___. (me) -> me",
            "2) I called ___ yesterday. (him) -> him",
            "3) They invited ___ to the event. (us) -> us",
            "4) Can you tell ___ the answer? (her) -> her",
            "5) She gave ___ a present. (them) -> them",
            "6) He asked ___ a question. (me) -> me",
            "7) We saw ___ at the cinema. (you) -> you",
            "8) I sent ___ an email. (him) -> him",
            "9) The coach praised ___ after the match. (us) -> us",
            "10) Please wait for ___. (them) -> them",
          ],
          practice: "Rewrite 12 sentences by replacing names with object pronouns correctly.",
          extension: "Write a dialogue with 8 object pronouns and perform it in pairs.",
          homework: "Complete a pronoun correction worksheet and explain 3 corrections.",
          checklist: ["Correct object pronoun choice", "Clear sentence meaning", "No subject/object mix-ups"],
        },
        {
          topic: "Future forms (going to / will)",
          subtitle: "going to / will",
          introFr:
            "En anglais, il y a deux façons principales de parler du futur. Going to s'utilise pour un projet décidé à l'avance ou une prédiction fondée sur ce que l'on voit. Will s'utilise pour une décision spontanée, une promesse ou une prédiction fondée sur une opinion.\n\nFormule going to : sujet + am/is/are + going to + verbe de base.\nFormule will : sujet + will + verbe de base.\n\n|||EXAMPLES|||\nI am going to study tonight, I planned it.\nIt will rain tomorrow I think.\nI will help you, don't worry.\nShe is going to visit her grandmother this weekend.",
          examples: [
            "1) I ___ study tonight after dinner. (am going to) -> am going to",
            "2) I think it ___ rain later. (will) -> will",
            "3) We ___ visit Cork this weekend. (are going to) -> are going to",
            "4) Don't worry, I ___ help you. (will) -> will",
            "5) She ___ start a new job in September. (is going to) -> is going to",
            "6) I promise I ___ be on time. (will) -> will",
            "7) Look! The bus ___ arrive. (is going to) -> is going to",
            "8) They ___ probably pass the exam. (will) -> will",
            "9) He ___ buy a new laptop next month. (is going to) -> is going to",
            "10) I ___ call you when I arrive. (will) -> will",
          ],
          practice: "Write 10 predictions and 10 plans using the correct future form.",
          extension: "Create a one-week personal plan using both forms naturally.",
          homework: "Submit a 120-word future diary entry.",
          checklist: ["Used both forms", "Accurate verb structure", "Clear time references"],
        },
      ],
      schedule: [
        "Week 1: Introductions, classroom English, core verbs (be/have).",
        "Week 2: Possessive adjectives + family vocabulary.",
        "Week 3: Present simple routines + time expressions.",
        "Week 4: Questions and short answers.",
        "Week 5: Present continuous and daily activities.",
        "Week 6: Vocabulary check + speaking mini test.",
        "Week 7: Articles, nouns, and quantity language.",
        "Week 8: Home and town descriptions + directions.",
        "Week 9: Food and shopping roleplay class.",
        "Week 10: Past simple storytelling tasks.",
        "Week 11: Mixed grammar revision and flashcard sprint.",
        "Week 12: End-of-module assessment + graph review.",
        "Week 13: Revision block + targeted weak-area drills.",
        "Week 14: Speaking confidence workshop (daily life topics).",
        "Week 15: Listening week with transcript support.",
        "Week 16: Writing clinic - sentence accuracy and punctuation.",
        "Week 17: Mid-year progress graph review with new targets.",
        "Week 18: Vocabulary expansion week (food/town/school).",
        "Week 19: Grammar consolidation test and correction lab.",
        "Week 20: Reading comprehension strategies for exam texts.",
        "Week 21: Paired speaking and roleplay performance class.",
        "Week 22: Homework project feedback and upgrade session.",
        "Week 23: Full mixed-skill mock week.",
        "Week 24: End-of-term review and next-step planning.",
      ],
      vocabQuiz: [
        {
          question: "I ___ 15 years old.",
          options: ["am", "is", "are", "be"],
          answer: "am",
        },
        {
          question: "This is ___ brother.",
          options: ["I", "my", "me", "mine"],
          answer: "my",
        },
        {
          question: "There ___ two books on the desk.",
          options: ["is", "are", "am", "be"],
          answer: "are",
        },
        {
          question: "She ___ English every Wednesday.",
          options: ["study", "studies", "studying", "studied"],
          answer: "studies",
        },
        {
          question: "Can I have ___ apple, please?",
          options: ["a", "an", "the", "some"],
          answer: "an",
        },
        {
          question: "We ___ to school by bus yesterday.",
          options: ["go", "goed", "went", "goes"],
          answer: "went",
        },
      ],
    },
    intermediate: {
      flashcards: {
        "Collocations": [
          { front: "Make progress", back: "Faire des progrès" },
          { front: "Take responsibility", back: "Prendre des responsabilités" },
          { front: "Do research", back: "Faire des recherches" },
          { front: "Strong argument", back: "Argument solide" },
          { front: "Raise awareness", back: "Sensibiliser" },
          { front: "Meet expectations", back: "Répondre aux attentes" },
          { front: "Reach a decision", back: "Prendre une décision" },
          { front: "Pay attention", back: "Faire attention" },
          { front: "Lose contact", back: "Perdre le contact" },
          { front: "Keep in touch", back: "Rester en contact" },
          { front: "Run a risk", back: "Courir un risque" },
          { front: "Set a goal", back: "Se fixer un objectif" },
          { front: "Gain experience", back: "Acquérir de l'expérience" },
          { front: "Miss an opportunity", back: "Manquer une occasion" },
          { front: "Face a challenge", back: "Relever un défi" },
          { front: "Solve a problem", back: "Résoudre un problème" },
          { front: "Break the law", back: "Enfreindre la loi" },
          { front: "Catch a cold", back: "Attraper un rhume" },
          { front: "Save time", back: "Gagner du temps" },
          { front: "Waste money", back: "Gaspiller de l'argent" },
          { front: "Tell the truth", back: "Dire la vérité" },
          { front: "Tell a lie", back: "Mentir" },
        ],
        "Phrasal Verbs": [
          { front: "Carry on", back: "Continuer" },
          { front: "Find out", back: "Découvrir" },
          { front: "Set up", back: "Mettre en place" },
          { front: "Work out", back: "Résoudre / s'entraîner" },
          { front: "Look after", back: "S'occuper de" },
          { front: "Give up", back: "Abandonner" },
          { front: "Turn up", back: "Arriver / monter le son" },
          { front: "Turn down", back: "Refuser / baisser" },
          { front: "Run out of", back: "Être à court de" },
          { front: "Come across", back: "Tomber sur" },
          { front: "Get over", back: "Se remettre de" },
          { front: "Put off", back: "Reporter" },
          { front: "Bring up", back: "Soulever (un sujet)" },
          { front: "Look into", back: "Examiner" },
          { front: "Go on", back: "Continuer" },
          { front: "Hold on", back: "Patienter" },
          { front: "Catch up", back: "Rattraper" },
          { front: "Calm down", back: "Se calmer" },
          { front: "Fill in", back: "Remplir" },
          { front: "Throw away", back: "Jeter" },
          { front: "Pick up", back: "Ramasser / apprendre vite" },
          { front: "Drop off", back: "Déposer quelqu'un" },
        ],
        "Education and Careers": [
          { front: "Qualification", back: "Diplôme / qualification" },
          { front: "Deadline", back: "Date limite" },
          { front: "Internship", back: "Stage" },
          { front: "Skill set", back: "Ensemble de compétences" },
          { front: "Application", back: "Candidature" },
          { front: "Work experience", back: "Expérience professionnelle" },
          { front: "Curriculum vitae (CV)", back: "CV" },
          { front: "Cover letter", back: "Lettre de motivation" },
          { front: "Interview", back: "Entretien" },
          { front: "Reference", back: "Références (employeur)" },
          { front: "Networking", back: "Réseautage" },
          { front: "Mentor", back: "Mentor" },
          { front: "Scholarship", back: "Bourse" },
          { front: "Tuition fees", back: "Frais de scolarité" },
          { front: "Seminar", back: "Séminaire" },
          { front: "Lecture", back: "Cours magistral" },
          { front: "Tutorial", back: "Travaux dirigés (TD)" },
          { front: "Dissertation", back: "Mémoire" },
          { front: "Plagiarism", back: "Plagiat" },
          { front: "Peer review", back: "Évaluation par les pairs" },
          { front: "Career fair", back: "Forum des métiers" },
          { front: "Recruitment", back: "Recrutement" },
        ],
        "Debate Language": [
          { front: "From my perspective", back: "De mon point de vue" },
          { front: "I acknowledge that...", back: "Je reconnais que..." },
          { front: "A major drawback is...", back: "Un inconvénient majeur est..." },
          { front: "To illustrate this point", back: "Pour illustrer ce point" },
          { front: "It depends on...", back: "Cela dépend de..." },
          { front: "Overall, I would argue...", back: "Globalement, je dirais..." },
          { front: "On the one hand...", back: "D'une part..." },
          { front: "On the other hand...", back: "D'autre part..." },
          { front: "This raises the question of...", back: "Cela soulève la question de..." },
          { front: "There is evidence to suggest...", back: "Des éléments suggèrent que..." },
          { front: "A compelling case", back: "Un argument convaincant" },
          { front: "To some extent", back: "Dans une certaine mesure" },
          { front: "By contrast", back: "En revanche" },
          { front: "On the contrary", back: "Au contraire" },
          { front: "As a result of...", back: "À la suite de..." },
          { front: "Consequently", back: "Par conséquent" },
          { front: "That being said", back: "Cela dit" },
          { front: "To sum up", back: "Pour conclure" },
          { front: "I remain unconvinced", back: "Je ne suis pas convaincu" },
          { front: "I strongly disagree", back: "Je suis en désaccord total" },
          { front: "I partially agree", back: "Je suis partiellement d'accord" },
          { front: "The crux of the matter", back: "Le cœur du problème" },
        ],
        "Sports and competition": [
          { front: "Tournament", back: "Tournoi" },
          { front: "Semi-final", back: "Demi-finale" },
          { front: "Knockout stage", back: "Phase éliminatoire" },
          { front: "League table", back: "Classement" },
          { front: "Home advantage", back: "Avantage du terrain" },
          { front: "Under pressure", back: "Sous pression" },
          { front: "Fair play", back: "Fair-play" },
          { front: "Performance", back: "Performance" },
          { front: "To qualify", back: "Se qualifier" },
          { front: "To be eliminated", back: "Être éliminé" },
          { front: "Sponsorship", back: "Sponsoring" },
          { front: "Broadcast", back: "Diffusion" },
          { front: "Season ticket", back: "Abonnement (stade)" },
          { front: "Transfer window", back: "Mercato" },
          { front: "Contract", back: "Contrat" },
          { front: "Physiotherapist", back: "Kinésithérapeute" },
          { front: "Offside", back: "Hors-jeu" },
          { front: "Tackle", back: "Tacle" },
          { front: "Pass", back: "Passe" },
          { front: "Shoot", back: "Tirer au but" },
          { front: "Defence", back: "Défense" },
        ],
        "At home and routines": [
          { front: "Household chores", back: "Tâches ménagères" },
          { front: "To tidy up", back: "Ranger" },
          { front: "To do the shopping", back: "Faire les courses" },
          { front: "Neighbour", back: "Voisin / voisine" },
          { front: "Landlord", back: "Propriétaire / bailleur" },
          { front: "Tenant", back: "Locataire" },
          { front: "Rent", back: "Loyer" },
          { front: "Bills", back: "Factures" },
          { front: "Remote working", back: "Télétravail" },
          { front: "Commute", back: "Trajet domicile-travail" },
          { front: "Household bills", back: "Factures du foyer" },
          { front: "Mortgage", back: "Prêt immobilier" },
          { front: "Estate agent", back: "Agent immobilier" },
          { front: "Lease", back: "Bail" },
          { front: "Housemate", back: "Colocataire" },
          { front: "Rubbish collection", back: "Collecte des ordures" },
          { front: "Recycling", back: "Tri sélectif" },
          { front: "DIY", back: "Bricolage" },
          { front: "Ironing", back: "Repassage" },
          { front: "Laundry", back: "Lessive" },
          { front: "Alarm clock", back: "Réveil" },
        ],
      },
      vocab: [
        {
          topic: "Media and technology",
          focus: "Discuss online life, social media, privacy, and misinformation.",
          tasks: ["Build a 25-word topic list.", "Prepare a 90-second opinion speech."],
        },
        {
          topic: "Travel and global culture",
          focus: "Use topic vocabulary with comparatives and travel narratives.",
          tasks: ["Write a travel review (140 words).", "Do 12 collocation matching tasks."],
        },
        {
          topic: "Education and future careers",
          focus: "Express future plans, goals, and qualifications confidently.",
          tasks: ["Write a study plan for next month.", "Prepare 8 interview answers about your goals."],
        },
        {
          topic: "Health and lifestyle",
          focus: "Discuss habits, wellbeing, and balanced routines.",
          tasks: ["Create a healthy-week routine in English.", "Record a 2-minute advice talk for a friend."],
        },
        {
          topic: "Environment and sustainability",
          focus: "Discuss environmental issues using argument language.",
          tasks: ["Write 15 key environment terms with definitions.", "Prepare a 2-minute mini debate response."],
        },
        {
          topic: "News and current events",
          focus: "Summarise short news items clearly and objectively.",
          tasks: ["Write 3 short news summaries.", "Underline opinion vs fact language."],
        },
        {
          topic: "Social issues and society",
          focus: "Develop balanced viewpoints and nuanced vocabulary.",
          tasks: ["Build a pros/cons chart for one issue.", "Write one paragraph with contrast linkers."],
        },
        {
          topic: "Workplace communication",
          focus: "Use practical English for meetings, emails, and project updates.",
          tasks: ["Write one formal and one semi-formal email.", "Create a 6-line meeting update script."],
        },
        {
          topic: "Problem-solving language",
          focus: "Explain problems, propose solutions, and justify choices.",
          tasks: ["Write 10 solution phrases.", "Complete a case-study response in 140 words."],
        },
      ],
      exercises: [
        {
          topic: "Possessive adjectives in context",
          subtitle: "his / her / their + noun",
          introFr:
            "À ce niveau, l'adjectif possessif doit toujours correspondre au possesseur, pas à l'objet. En français on dit « sa maison » pour un homme ou une femme ; en anglais on dit his house ou her house selon le possesseur. Pour une équipe ou un groupe, utilise their.\n\nFormule : possessif du possesseur + nom (his research, their results, its logo).\n\n|||EXAMPLES|||\nThe students presented their projects.\nShe forgot her charger at home.\nThe company changed its policy last year.\nWe improved our pronunciation this month.",
          examples: [
            "1) The students presented ___ projects. (their) -> their",
            "2) She forgot ___ charger at home. (her) -> her",
            "3) We improved ___ pronunciation this month. (our) -> our",
            "4) The company changed ___ logo last year. (its) -> its",
            "5) Each student must bring ___ own notebook. (his/her/their) -> their",
            "6) I respect ___ opinion, even when we disagree. (your) -> your",
            "7) The team celebrated ___ victory. (its) -> its",
            "8) They lost ___ tickets before the concert. (their) -> their",
            "9) He borrowed ___ friend's bike. (his) -> his",
            "10) We finished ___ homework on time. (our) -> our",
          ],
          practice:
            "Rewrite a short paragraph by replacing names with pronouns and correct possessive adjectives.",
        },
        {
          topic: "Present perfect vs past simple",
          subtitle: "have done / did yesterday",
          introFr:
            "Le passé composé français ne se traduit pas toujours de la même façon. Si tu peux nommer le moment précis (hier, en 2020, la semaine dernière), utilise le Past Simple. Si tu parles d'une expérience de vie ou d'un résultat visible maintenant, utilise le Present Perfect avec have/has + participe passé.\n\nFormule Past Simple : sujet + verbe passé (+ date).\nFormule Present Perfect : sujet + have/has + participe passé.\n\n|||EXAMPLES|||\nI watched that film last week.\nWe have completed three units this month.\nShe went to London in 2024.\nHave you ever tried sushi?",
          examples: [
            "1) I ___ that film last week. (watched) -> watched",
            "2) We ___ three units this month. (have completed) -> have completed",
            "3) She ___ to London in 2024. (went) -> went",
            "4) Have you ever ___ sushi? (tried) -> tried",
            "5) They ___ here since 2021. (have lived) -> have lived",
            "6) He ___ his keys yesterday. (lost) -> lost",
            "7) I have never ___ such a good lesson. (had) -> had",
            "8) We ___ the project yet. (haven't finished) -> haven't finished",
            "9) She ___ two books this year. (has read) -> has read",
            "10) When did you ___ learning French? (start) -> start",
          ],
          practice:
            "Create 12 sentence pairs: one life experience sentence and one specific past-time sentence.",
        },
        {
          topic: "Relative clauses (who/which/that)",
          subtitle: "who, which, that, whose",
          introFr:
            "Une proposition relative ajoute une information sur le nom qui la précède. Who pour les personnes, which pour les choses, that pour les deux dans une relative déterminative. Tu peux omettre who/that/which quand c'est le complément : The book (that) I read.\n\nFormule : nom + who/which/that + phrase.\n\n|||EXAMPLES|||\nThe teacher who helped me was excellent.\nThis is the app that I use every day.\nStudents who revise regularly improve faster.\nThe film we saw was brilliant.",
          examples: [
            "1) The teacher ___ helped me was excellent. (who) -> who",
            "2) This is the app ___ I use every day. (that) -> that",
            "3) Students ___ revise regularly improve faster. (who) -> who",
            "4) The film ___ we saw was brilliant. (that) -> that",
            "5) I know a girl ___ speaks four languages. (who) -> who",
            "6) The phone ___ he bought is expensive. (that) -> that",
            "7) People ___ exercise often feel healthier. (who) -> who",
            "8) The reason ___ I called is important. (why) -> why",
            "9) This is the house ___ I grew up. (where) -> where",
            "10) The student ___ essay won got a prize. (whose) -> whose",
          ],
          practice:
            "Combine 10 short sentence pairs into one sentence using relative clauses.",
        },
        {
          topic: "Modal verbs for advice and obligation",
          subtitle: "should, must, mustn't, have to",
          introFr:
            "Les modaux ne se conjuguent pas : pas de -s, pas de did. Should = conseil, must = obligation forte, mustn't = interdit, have to = obligation extérieure (règle, loi), don't have to = pas obligé.\n\nFormule : sujet + modal + verbe de base.\n\n|||EXAMPLES|||\nYou should revise every day.\nStudents must wear a uniform.\nYou mustn't use your phone in the exam.\nWe have to leave early tomorrow.",
          examples: [
            "1) You ___ revise every day. (should) -> should",
            "2) Students ___ wear a uniform. (must) -> must",
            "3) You ___ use your phone in the exam. (mustn't) -> mustn't",
            "4) We ___ leave early tomorrow. (have to) -> have to",
            "5) You ___ pay to use the library. (don't have to) -> don't have to",
            "6) She ___ speak more slowly in class. (should) -> should",
            "7) Visitors ___ sign in at reception. (must) -> must",
            "8) You ___ smoke inside the building. (mustn't) -> mustn't",
            "9) I ___ work on Saturday this week. (have to) -> have to",
            "10) You ___ bring food; lunch is provided. (don't have to) -> don't have to",
          ],
          practice:
            "Write a class rule guide with 8 rules and 6 advice sentences using should/must/mustn't.",
        },
        {
          topic: "Conditionals (0, 1st, 2nd)",
          subtitle: "if + present, will / would",
          introFr:
            "Le zero conditional = vérité générale (si tu chauffes l'eau, elle bout). Le first conditional = futur réaliste (si j'étudie, je réussirai). Le second conditional = situation imaginaire au présent (si j'avais plus de temps, je voyagerais). Jamais de would dans la proposition introduite par if.\n\nFormule 0 : If + présent, présent.\nFormule 1 : If + présent, will + base.\nFormule 2 : If + past simple, would + base.\n\n|||EXAMPLES|||\nIf you heat ice, it melts.\nIf I study hard, I will pass the test.\nIf I had more time, I would read more books.\nIf it rains, we will stay at home.",
          examples: [
            "1) If you heat ice, it ___. (melts) -> melts",
            "2) If I study hard, I ___ the test. (will pass) -> will pass",
            "3) If I had more time, I ___ more books. (would read) -> would read",
            "4) If it rains, we ___ at home. (will stay) -> will stay",
            "5) If she ___ harder, she would succeed. (worked) -> worked",
            "6) If you mix red and blue, you ___ purple. (get) -> get",
            "7) If they invite me, I ___ go. (will) -> will",
            "8) If I were rich, I ___ travel the world. (would) -> would",
            "9) If he doesn't hurry, he ___ the bus. (will miss) -> will miss",
            "10) If we had a car, we ___ drive to the coast. (would) -> would",
          ],
          practice:
            "Write 12 conditional sentences: 4 zero, 4 first, and 4 second conditional.",
        },
        {
          topic: "Reported speech",
          subtitle: "said she was, would, could",
          introFr:
            "Le discours indirect rapporte ce que quelqu'un a dit sans guillemets. Si le verbe introducteur est au passé (said, told), les temps reculent : « I am tired » → she said she was tired. Les mots comme today deviennent that day, now → then.\n\nFormule : She said (that) + sujet + verbe au passé.\n\n|||EXAMPLES|||\nShe said she was tired.\nHe said he would call me.\nThey said they had finished.\nShe said she could help us.",
          examples: [
            "1) She said, 'I am tired.' -> She said she ___ tired. (was) -> was",
            "2) He said, 'I will call you.' -> He said he ___ call me. (would) -> would",
            "3) They said, 'We have finished.' -> They said they ___ finished. (had) -> had",
            "4) She said, 'I can help.' -> She said she ___ help. (could) -> could",
            "5) He said, 'I live in Dublin.' -> He said he ___ in Dublin. (lived) -> lived",
            "6) They said, 'We are leaving.' -> They said they ___ leaving. (were) -> were",
            "7) She said, 'I saw the film.' -> She said she ___ the film. (had seen) -> had seen",
            "8) He said, 'I will not come.' -> He said he ___ not come. (would) -> would",
            "9) She asked, 'Are you ready?' -> She asked if I ___ ready. (was) -> was",
            "10) He said, 'I must go now.' -> He said he ___ to go then. (had) -> had",
          ],
          practice:
            "Convert 10 direct quotes into reported speech and explain each tense change.",
        },
        {
          topic: "Passive voice in context",
          subtitle: "is made, was built, been stolen",
          introFr:
            "La voix passive met l'accent sur l'action, pas sur qui l'a faite. On la forme avec be + participe passé au bon temps. En français on utilise souvent « on » ; en anglais, le passif est très courant à l'écrit.\n\nFormule : sujet + be + participe passé (+ by + agent si besoin).\n\n|||EXAMPLES|||\nEnglish is spoken worldwide.\nThe bridge was built in 1998.\nMy bike has been stolen.\nThe road is being repaired today.",
          examples: [
            "1) People speak English worldwide. -> English ___ worldwide. (is spoken) -> is spoken",
            "2) They built the bridge in 1998. -> The bridge ___ in 1998. (was built) -> was built",
            "3) Someone has stolen my bike. -> My bike ___. (has been stolen) -> has been stolen",
            "4) The chef cooks the meals. -> The meals ___ by the chef. (are cooked) -> are cooked",
            "5) They will announce the results. -> The results ___ tomorrow. (will be announced) -> will be announced",
            "6) Someone broke the window. -> The window ___. (was broken) -> was broken",
            "7) They are repairing the road. -> The road ___. (is being repaired) -> is being repaired",
            "8) People use this app daily. -> This app ___ daily. (is used) -> is used",
            "9) They had finished the work. -> The work ___. (had been finished) -> had been finished",
            "10) Someone must sign the form. -> The form ___. (must be signed) -> must be signed",
          ],
          practice:
            "Rewrite 14 active sentences into passive voice and identify the tense used each time.",
        },
        {
          topic: "Comparatives and superlatives for argument writing",
          subtitle: "more… than, the best",
          introFr:
            "Les adjectifs courts prennent -er / -est (cheaper, cheapest). Les adjectifs longs utilisent more / most (more effective, most effective). Après le comparatif, mets than. Devant le superlatif, mets the. Attention aux irréguliers : good → better → best, bad → worse → worst.\n\nFormule comparatif court : adjectif + er + than.\nFormule superlatif court : the + adjectif + est.\n\n|||EXAMPLES|||\nThis plan is more effective than the last one.\nIt is the best option for students.\nPublic transport is often cheaper than driving.\nThat was the worst film I have ever seen.",
          examples: [
            "1) This plan is ___ than the last one. (more effective) -> more effective",
            "2) It is the ___ option for students. (best) -> best",
            "3) Public transport is often ___ than driving. (cheaper) -> cheaper",
            "4) She is ___ than her sister. (taller) -> taller",
            "5) That was the ___ film I have ever seen. (worst) -> worst",
            "6) This exercise is ___ than the previous one. (harder) -> harder",
            "7) He is the ___ player on the team. (most experienced) -> most experienced",
            "8) Today is ___ than yesterday. (warmer) -> warmer",
            "9) Maths is ___ for me than history. (easier) -> easier",
            "10) It was the ___ day of my life. (happiest) -> happiest",
          ],
          practice:
            "Write a comparison paragraph (150 words) about two study methods using 10 comparison forms.",
        },
        {
          topic: "Essay paragraph structure (PEEL)",
          subtitle: "Point, Evidence, Explain, Link",
          introFr:
            "PEEL t'aide à structurer un paragraphe argumenté en anglais : annonce ton idée tout de suite, pas à la fin comme parfois en français. Point = idée principale, Evidence = preuve, Explain = pourquoi c'est important, Link = retour à la question.\n\nFormule : Point + Evidence + Explain + Link (un paragraphe = une idée).\n\n|||EXAMPLES|||\nPoint: School uniforms improve focus.\nEvidence: A survey of 200 students showed better concentration.\nExplain: Less social pressure helps students work.\nLink: This answers why uniforms can help learning.",
          examples: [
            "1) The ___ sentence should state your main idea. (opening) -> opening",
            "2) Good evidence includes a ___ or a real example. (fact) -> fact",
            "3) After evidence, you must ___ why it matters. (explain) -> explain",
            "4) The final sentence should ___ back to the question. (link) -> link",
            "5) Each PEEL paragraph covers one ___. (point) -> point",
            "6) Strong essays use ___ data, not vague opinions. (specific) -> specific",
            "7) The Explain section connects evidence to your ___. (argument) -> argument",
            "8) A good Link shows how the paragraph answers the ___. (question) -> question",
            "9) PEEL helps you avoid ___ that wander off topic. (paragraphs) -> paragraphs",
            "10) In English essays, put the Point ___ in the paragraph. (first) -> first",
          ],
          practice:
            "Write two PEEL paragraphs on one education topic and self-check each section.",
          extension: "Turn one paragraph into a full timed essay introduction and conclusion.",
          homework: "Submit one PEEL paragraph plus self-assessment rubric.",
          checklist: ["Point is clear", "Evidence is relevant", "Explanation links to question"],
        },
        {
          topic: "Linkers for cohesion (however, therefore, moreover)",
          subtitle: "however, therefore, moreover",
          introFr:
            "Les connecteurs montrent le lien logique entre tes idées. However = contraste, therefore = conséquence, moreover = de plus, although = bien que. En anglais formel, however commence souvent une nouvelle phrase ou suit un point-virgule.\n\nFormule : phrase 1 ; however, phrase 2.\n\n|||EXAMPLES|||\nThe plan is expensive; however, it is effective.\nWe practised daily; therefore, we improved.\nThe class is small; moreover, everyone participates.\nAlthough it was late, they continued working.",
          examples: [
            "1) The plan is expensive; ___, it is effective. (however) -> however",
            "2) We practised daily; ___, we improved. (therefore) -> therefore",
            "3) The class is small; ___, everyone participates. (moreover) -> moreover",
            "4) ___ the weather was bad, we went out. (Although) -> Although",
            "5) She studied hard; ___, she passed easily. (therefore) -> therefore",
            "6) The idea is new. ___, it needs more testing. (However) -> However",
            "7) He is talented. ___, he works very hard. (Furthermore) -> Furthermore",
            "8) I wanted to go; ___, I was too tired. (however) -> however",
            "9) ___ it was late, they continued working. (Even though) -> Even though",
            "10) Costs rose. ___, profits increased. (Nevertheless) -> Nevertheless",
          ],
          practice: "Write a 160-word argument text using at least 10 linkers accurately.",
          extension: "Replace basic linkers with higher-level alternatives.",
          homework: "Annotate your paragraph and label every linker by function.",
          checklist: ["No repeated simple linkers", "Correct punctuation", "Logical paragraph flow"],
        },
        {
          topic: "Error correction and redrafting",
          subtitle: "3rd person -s, told me, agree",
          introFr:
            "Les francophones font souvent les mêmes erreurs : oubli du -s à la 3e personne (He go → goes), « I am agree » (calque du français → I agree), et « She said me » (→ She told me). Relis à voix haute : si ça sonne bizarre en anglais, corrige.\n\nFormule de base : sujet + verbe (+ compléments), dans cet ordre.\n\n|||EXAMPLES|||\nHe goes to school every day.\nI agree with you on this point.\nShe told me to come earlier.\nThey haven't finished their homework yet.",
          examples: [
            "1) He ___ to school every day. (goes) -> goes",
            "2) I ___ with you on this point. (agree) -> agree",
            "3) She ___ me to come earlier. (told) -> told",
            "4) They ___ finished their homework yet. (haven't) -> haven't",
            "5) He is ___ intelligent than his brother. (more) -> more",
            "6) I have ___ to Paris three times. (been) -> been",
            "7) She ___ me a text message. (sent) -> sent",
            "8) We ___ a lot of fun at the party. (had) -> had",
            "9) He doesn't ___ like spicy food. (really) -> really",
            "10) She explained the rules ___ us clearly. (to) -> to",
          ],
          practice: "Correct 20 common learner errors and rewrite the final paragraph cleanly.",
          extension: "Explain why each correction is needed in simple grammar language.",
          homework: "Submit draft 1 + corrected draft 2.",
          checklist: ["Grammar fixed", "Vocabulary upgraded", "Final draft cleaner than first draft"],
        },
      ],
      schedule: [
        "Week 1: Diagnostic quiz + target setting.",
        "Week 2: Collocations and speaking structure.",
        "Week 3: Present perfect vs past simple.",
        "Week 4: Possessive adjectives and reference clarity in writing.",
        "Week 5: Debate language and argument building.",
        "Week 6: Progress test + graph review + next targets.",
        "Week 7: Relative clauses and sentence expansion.",
        "Week 8: Conditionals for opinion and prediction.",
        "Week 9: Reported speech and summary writing.",
        "Week 10: Passive voice and formal style.",
        "Week 11: Timed writing and speaking mock.",
        "Week 12: End-of-module benchmark + progression graph.",
        "Week 13: Mid-course diagnostic refresh and target reset.",
        "Week 14: Advanced vocabulary in context (media and society).",
        "Week 15: Listening detail + inference training.",
        "Week 16: Structured speaking debates with scoring rubric.",
        "Week 17: Grammar accuracy bootcamp and correction patterns.",
        "Week 18: Essay cohesion and paragraph linking clinic.",
        "Week 19: Reading + summary synthesis practice.",
        "Week 20: Formal and semi-formal email writing workshop.",
        "Week 21: Scenario-based problem-solving speaking class.",
        "Week 22: Progress graph check and weak-topic sprint.",
        "Week 23: Full mixed paper + oral mock practice.",
        "Week 24: Final performance review and next-module pathway.",
      ],
      vocabQuiz: [
        {
          question: "If I study hard, I ___ pass the exam.",
          options: ["would", "will", "have", "had"],
          answer: "will",
        },
        {
          question: "She said she ___ tired.",
          options: ["is", "was", "has", "be"],
          answer: "was",
        },
        {
          question: "The report ___ yesterday.",
          options: ["completed", "was completed", "is complete", "has complete"],
          answer: "was completed",
        },
        {
          question: "This method is ___ than the old one.",
          options: ["effective", "more effective", "most effective", "effectiver"],
          answer: "more effective",
        },
        {
          question: "The app ___ I use is very useful.",
          options: ["who", "which", "where", "what"],
          answer: "which",
        },
        {
          question: "I have lived here ___ 2022.",
          options: ["for", "since", "from", "during"],
          answer: "since",
        },
      ],
    },
    advanced: {
      flashcards: {
        "Academic Vocabulary": [
          { front: "Furthermore", back: "De plus" },
          { front: "Nevertheless", back: "Néanmoins" },
          { front: "Significant", back: "Important / significatif" },
          { front: "To assess", back: "Évaluer" },
          { front: "To justify", back: "Justifier" },
          { front: "To highlight", back: "Mettre en évidence" },
          { front: "Consequently", back: "Par conséquent" },
          { front: "Hence", back: "D'où" },
          { front: "Accordingly", back: "En conséquence" },
          { front: "Prerequisite", back: "Prérequis" },
          { front: "Implication", back: "Conséquence / sous-entendu" },
          { front: "Criterion", back: "Critère" },
          { front: "Hypothesis", back: "Hypothèse" },
          { front: "Variable", back: "Variable" },
          { front: "Correlation", back: "Corrélation" },
          { front: "Causation", back: "Relation de cause à effet" },
          { front: "Paradigm", back: "Paradigme" },
          { front: "Rationale", back: "Justification" },
          { front: "Coherent", back: "Cohérent" },
          { front: "Ambiguous", back: "Ambigu" },
          { front: "Prevalent", back: "Répandu" },
          { front: "Robust", back: "Robuste" },
        ],
        "Essay Precision": [
          { front: "A key limitation", back: "Une limite majeure" },
          { front: "It can be argued that", back: "On peut soutenir que" },
          { front: "From a broader perspective", back: "Dans une perspective plus large" },
          { front: "This suggests that", back: "Cela suggère que" },
          { front: "In practical terms", back: "En termes pratiques" },
          { front: "A nuanced view", back: "Une vision nuancée" },
          { front: "By implication", back: "Par implication" },
          { front: "To put it another way", back: "Autrement dit" },
          { front: "For the sake of clarity", back: "Pour plus de clarté" },
          { front: "Without oversimplifying", back: "Sans simplifier à l'excès" },
          { front: "A salient point", back: "Un point saillant" },
          { front: "The prevailing view", back: "L'opinion dominante" },
          { front: "A contentious issue", back: "Une question controversée" },
          { front: "To reiterate", back: "Pour le répéter" },
          { front: "In essence", back: "Essentiellement" },
          { front: "Prima facie", back: "À première vue" },
          { front: "Mutatis mutandis", back: "En changeant ce qui doit l'être" },
          { front: "Extrapolation", back: "Extrapolation" },
          { front: "Generalisation", back: "Généralisation" },
          { front: "Tentative conclusion", back: "Conclusion provisoire" },
          { front: "Further research is warranted", back: "Des recherches supplémentaires s'imposent" },
          { front: "The burden of proof", back: "La charge de la preuve" },
        ],
        "Critical Analysis": [
          { front: "Underlying assumption", back: "Hypothèse sous-jacente" },
          { front: "Methodological weakness", back: "Faiblesse méthodologique" },
          { front: "Empirical evidence", back: "Preuve empirique" },
          { front: "Counterargument", back: "Contre-argument" },
          { front: "To substantiate", back: "Étayer / corroborer" },
          { front: "Bias", back: "Biais" },
          { front: "Confounding factor", back: "Facteur de confusion" },
          { front: "Internal validity", back: "Validité interne" },
          { front: "External validity", back: "Validité externe" },
          { front: "Sampling error", back: "Erreur d'échantillonnage" },
          { front: "Statistical significance", back: "Signification statistique" },
          { front: "Effect size", back: "Taille d'effet" },
          { front: "Replication", back: "Réplication" },
          { front: "Anomaly", back: "Anomalie" },
          { front: "Outlier", back: "Valeur aberrante" },
          { front: "Cherry-picking", back: "Sélection biaisée des données" },
          { front: "Straw man fallacy", back: "Homme de paille (sophisme)" },
          { front: "Circular reasoning", back: "Raisonnement circulaire" },
          { front: "Hasty generalisation", back: "Généralisation hâtive" },
          { front: "Red herring", back: "Diversion / fausse piste" },
          { front: "Appeal to authority", back: "Argument d'autorité" },
          { front: "Occam's razor", back: "Rasoir d'Ockham" },
        ],
        "Presentation Language": [
          { front: "Today I will address...", back: "Aujourd'hui, je vais aborder..." },
          { front: "Let's now turn to...", back: "Passons maintenant à..." },
          { front: "As this chart illustrates...", back: "Comme ce graphique l'illustre..." },
          { front: "To conclude this section...", back: "Pour conclure cette partie..." },
          { front: "In summary...", back: "En résumé..." },
          { front: "I welcome your questions.", back: "Je suis ouvert à vos questions." },
          { front: "Let me begin by outlining...", back: "Permettez-moi de commencer par esquisser..." },
          { front: "This slide shows...", back: "Cette diapositive montre..." },
          { front: "If we zoom in on...", back: "Si nous zoomons sur..." },
          { front: "The key takeaway is...", back: "L'essentiel à retenir est..." },
          { front: "I will now hand over to...", back: "Je cède maintenant la parole à..." },
          { front: "Thank you for your attention.", back: "Merci pour votre attention." },
          { front: "I am happy to elaborate.", back: "Je suis ravi d'approfondir." },
          { front: "Does that answer your question?", back: "Est-ce que cela répond à votre question ?" },
          { front: "Let me clarify that point.", back: "Permettez-moi de clarifier ce point." },
          { front: "Moving on to the next topic...", back: "Passons au sujet suivant..." },
          { front: "To put this into context...", back: "Pour situer le contexte..." },
          { front: "Time permitting, I will...", back: "Si le temps le permet, je..." },
          { front: "I will keep this brief.", back: "Je serai bref / brève." },
          { front: "Any questions so far?", back: "Des questions jusqu'ici ?" },
          { front: "I look forward to your feedback.", back: "J'attends vos retours avec intérêt." },
          { front: "This brings me to my final point.", back: "Cela m'amène à mon dernier point." },
        ],
        "Sport, ethics, and society": [
          { front: "Doping scandal", back: "Affaire de dopage" },
          { front: "Integrity", back: "Intégrité" },
          { front: "Grassroots sport", back: "Sport amateur" },
          { front: "Elite performance", back: "Haut niveau" },
          { front: "Commercialisation", back: "Commercialisation" },
          { front: "Public funding", back: "Financement public" },
          { front: "Safeguarding", back: "Protection des mineurs / prévention" },
          { front: "Inclusivity", back: "Inclusivité" },
          { front: "Match fixing", back: "Trucage de match" },
          { front: "Anti-doping agency", back: "Agence antidopage" },
          { front: "Spectator violence", back: "Violence des supporters" },
          { front: "Ticket scalping", back: "Revente de billets" },
          { front: "Youth academy", back: "Centre de formation" },
          { front: "Transfer fee", back: "Indemnité de transfert" },
          { front: "Sports governance", back: "Gouvernance sportive" },
          { front: "Gender equality in sport", back: "Égalité des genres dans le sport" },
          { front: "Paralympic movement", back: "Mouvement paralympique" },
          { front: "Olympic charter", back: "Charte olympique" },
          { front: "National anthem", back: "Hymne national" },
        ],
        "Housing and urban life": [
          { front: "Gentrification", back: "Embourgeoisement" },
          { front: "Affordable housing", back: "Logement abordable" },
          { front: "Urban sprawl", back: "Étalement urbain" },
          { front: "Zoning regulations", back: "Réglementation d'urbanisme" },
          { front: "Commuter belt", back: "Couronne périurbaine" },
          { front: "High-density housing", back: "Logement à forte densité" },
          { front: "Social housing", back: "Logement social" },
          { front: "Carbon footprint of buildings", back: "Empreinte carbone du bâtiment" },
          { front: "Green belt", back: "Ceinture verte" },
          { front: "Brownfield site", back: "Friche industrielle" },
          { front: "Gentrification pressure", back: "Pression d'embourgeoisement" },
          { front: "Eviction", back: "Expulsion" },
          { front: "Housing shortage", back: "Pénurie de logements" },
          { front: "Rent control", back: "Encadrement des loyers" },
          { front: "Co-housing", back: "Habitat participatif" },
          { front: "Urban renewal", back: "Renouvellement urbain" },
          { front: "Pedestrian zone", back: "Zone piétonne" },
          { front: "Public transport hub", back: "Pôle d'échanges multimodal" },
          { front: "Air quality index", back: "Indice de qualité de l'air" },
        ],
      },
      vocab: [
        {
          topic: "Academic argumentation",
          focus: "Use formal connectors, hedging, and precise claims.",
          tasks: ["Produce a 200-word argument paragraph.", "Highlight 10 formal connectors."],
        },
        {
          topic: "Policy and society",
          focus: "Discuss complex topics with evidence and balance.",
          tasks: ["Prepare a structured debate outline.", "Build a 30-word advanced set."],
        },
        {
          topic: "Research and evidence language",
          focus: "Present findings and interpret data accurately.",
          tasks: ["Write a short evidence-based summary.", "Create 12 data interpretation sentences."],
        },
        {
          topic: "Formal presentations",
          focus: "Structure high-level spoken responses with confidence.",
          tasks: ["Plan a 3-minute mini presentation.", "Write and rehearse strong opening/closing lines."],
        },
        {
          topic: "Law, ethics, and policy terms",
          focus: "Use precise terminology for social and policy discussions.",
          tasks: ["Build a 35-word specialist set.", "Write 8 formal definitions in your own words."],
        },
        {
          topic: "Data commentary and graph language",
          focus: "Describe trends and comparisons with advanced precision.",
          tasks: ["Write a graph commentary (180 words).", "Use 12 trend verbs accurately."],
        },
        {
          topic: "Literary and rhetorical analysis",
          focus: "Interpret tone, voice, and persuasive techniques.",
          tasks: ["Analyse one paragraph for rhetorical devices.", "Write a high-register summary response."],
        },
        {
          topic: "University seminar discussion language",
          focus: "Contribute to complex discussion with structured interventions.",
          tasks: ["Build 20 seminar response stems.", "Write 8 analytical follow-up questions."],
        },
        {
          topic: "Evaluation and critique",
          focus: "Evaluate strengths and weaknesses with precise justification.",
          tasks: ["Write a balanced critique paragraph.", "Create a checklist for evaluating sources."],
        },
      ],
      exercises: [
        {
          topic: "Possessive adjectives in advanced writing",
          subtitle: "its policy, their results",
          introFr:
            "En rédaction formelle, chaque possessif doit renvoyer clairement au bon possesseur dans tout le texte. Its pour une organisation, un pays ou un document ; their pour un groupe de personnes. Si c'est flou, répète le nom au lieu d'utiliser their ou its.\n\nFormule : possessif précis + nom, ou répéter le nom pour éviter l'ambiguïté.\n\n|||EXAMPLES|||\nEach candidate must justify their methodology.\nThe committee reviewed its final draft.\nThe researchers defended their conclusions.\nThe university published its annual report.",
          examples: [
            "1) Each candidate must justify ___ methodology. (their) -> their",
            "2) The committee reviewed ___ final draft. (its) -> its",
            "3) Students should evaluate ___ assumptions. (their) -> their",
            "4) The university published ___ annual report. (its) -> its",
            "5) The researchers defended ___ conclusions. (their) -> their",
            "6) France raised ___ minimum wage last year. (its) -> its",
            "7) The board announced ___ decision yesterday. (its) -> its",
            "8) Both authors revised ___ chapters. (their) -> their",
            "9) The company improved ___ online service. (its) -> its",
            "10) Every participant signed ___ consent form. (their) -> their",
          ],
          practice:
            "Edit a 180-word text to improve reference clarity, possessives, and cohesion.",
        },
        {
          topic: "Cleft and inversion practice",
          subtitle: "It was… who, Rarely do…",
          introFr:
            "Les phrases clivées mettent en avant un élément : It was John who called. L'inversion donne un ton plus formel ou emphatique : Rarely do we see such progress. Utilise ces structures avec parcimonie dans un essai — une ou deux fois suffisent.\n\nFormule clivée : It is/was + élément + who/that + reste.\nFormule inversion : Rarely/Never + auxiliaire + sujet + verbe.\n\n|||EXAMPLES|||\nIt was Maria who solved the problem.\nRarely do students receive such detailed feedback.\nWhat the essay lacks is clear evidence.\nNever have I seen such dedication.",
          examples: [
            "1) It was only later that we ___ the issue. (understood) -> understood",
            "2) Rarely ___ students receive such feedback. (do) -> do",
            "3) What the essay lacks is ___ evidence. (clear) -> clear",
            "4) It was Maria ___ solved the problem. (who) -> who",
            "5) Never ___ I seen such dedication. (have) -> have",
            "6) Not only ___ she win, but she broke the record. (did) -> did",
            "7) It is flexibility ___ employers value most. (that) -> that",
            "8) Little ___ they know about the surprise. (did) -> did",
            "9) What we need is ___ better planning. (more) -> more",
            "10) Only then ___ we realise the mistake. (did) -> did",
          ],
          practice:
            "Rewrite 8 neutral sentences into advanced structures with clefts or inversion.",
        },
        {
          topic: "Hedging and academic caution",
          subtitle: "may, might, appears to",
          introFr:
            "En anglais académique, on évite les affirmations trop absolues sans preuve. May, might, appears to, tends to et it could be argued that adoucissent ta phrase et montrent que tu réfléchis. En français on peut être plus direct ; en anglais, nuancer fait plus « universitaire ».\n\nFormule : sujet + may/might/appears to + verbe.\n\n|||EXAMPLES|||\nThis result may indicate a wider trend.\nIt could be argued that policy must change.\nThe evidence appears to suggest a link.\nThese findings may not apply to all groups.",
          examples: [
            "1) This result ___ indicate a wider trend. (may) -> may",
            "2) It ___ be argued that policy changes are needed. (can) -> can",
            "3) The evidence ___ to suggest a link. (appears) -> appears",
            "4) The data ___ support this conclusion. (seem to) -> seem to",
            "5) This ___ be the main cause of the problem. (might) -> might",
            "6) It is ___ that costs will rise. (probable) -> probable",
            "7) The study ___ to show a small effect. (tends) -> tends",
            "8) One could ___ that the sample is too small. (argue) -> argue",
            "9) These findings ___ not apply to all groups. (may) -> may",
            "10) It ___ reasonable to expect improvement. (is) -> is",
          ],
          practice:
            "Rewrite a strong opinion paragraph using at least 8 hedging expressions.",
        },
        {
          topic: "Nominalisation for formal writing",
          subtitle: "analysis, decision, improvement",
          introFr:
            "La nominalisation transforme un verbe en nom pour un style plus formel : analyse → analysis, decide → decision. C'est utile en essai, mais garde aussi des verbes clairs pour que le lecteur sache qui fait l'action.\n\nFormule : The + nominalisation + of + nom (The analysis of the data…).\n\n|||EXAMPLES|||\nWe analysed the data. → The analysis was thorough.\nThe government decided quickly. → The decision surprised many.\nStudents improved rapidly. → Rapid improvement was observed.\nThey discussed the issue for hours.",
          examples: [
            "1) We analysed the data. -> The ___ of the data was thorough. (analysis) -> analysis",
            "2) The government decided quickly. -> The quick ___ surprised many. (decision) -> decision",
            "3) Students improved rapidly. -> Rapid ___ was observed. (improvement) -> improvement",
            "4) They discussed the issue. -> The ___ lasted two hours. (discussion) -> discussion",
            "5) The team failed to communicate. -> Poor ___ caused delays. (communication) -> communication",
            "6) We evaluated the results. -> Our ___ was positive. (evaluation) -> evaluation",
            "7) The policy changed society. -> The ___ of the policy was significant. (impact) -> impact",
            "8) Scientists discovered a new method. -> The ___ was published last year. (discovery) -> discovery",
            "9) He argued convincingly. -> His ___ was persuasive. (argument) -> argument",
            "10) They implemented the plan. -> The ___ took six months. (implementation) -> implementation",
          ],
          practice:
            "Transform 12 verb-based sentences into formal nominalised structures.",
        },
        {
          topic: "Paraphrasing and synonym control",
          subtitle: "significant, demonstrate, issue",
          introFr:
            "Paraphraser, c'est dire la même chose avec d'autres mots — indispensable pour les essais et pour éviter le plagiat. Un synonyme proche n'est pas toujours exact : problem ≠ issue dans tous les contextes. Change le vocabulaire et la structure de la phrase.\n\nFormule : même sens, mots différents, structure différente.\n\n|||EXAMPLES|||\nImportant → significant or crucial.\nShow → demonstrate or indicate.\nProblem → issue or challenge.\nThink → consider or believe.",
          examples: [
            "1) Important can become ___ in formal writing. (significant) -> significant",
            "2) Show can become ___ in academic texts. (demonstrate) -> demonstrate",
            "3) Problem can become ___ or challenge. (issue) -> issue",
            "4) Get can become ___ or obtain. (receive) -> receive",
            "5) Bad can become ___ or inadequate. (poor) -> poor",
            "6) Think can become ___ or believe. (consider) -> consider",
            "7) Use can become ___ or employ. (utilise) -> utilise",
            "8) Help can become ___ or support. (assist) -> assist",
            "9) Big can become ___ or substantial. (major) -> major",
            "10) Say can become ___ or state. (argue) -> argue",
          ],
          practice:
            "Paraphrase a 160-word paragraph without changing meaning while improving register.",
        },
        {
          topic: "Complex sentence cohesion",
          subtitle: "although, whereas, however",
          introFr:
            "Une phrase complexe relie plusieurs idées avec although, while, because, so that, not only… but also. Chaque partie doit avoir un lien logique clair. Si la phrase devient trop longue, coupe-la en deux.\n\nFormule : Although/While + proposition, proposition principale.\n\n|||EXAMPLES|||\nAlthough the exam was hard, she passed.\nHe studied hard, yet he still felt nervous.\nIf you practise regularly, you will improve.\nShe speaks French, whereas her brother speaks English.",
          examples: [
            "1) ___ the exam was hard, she passed. (Although) -> Although",
            "2) He studied hard, ___ he still felt nervous. (yet) -> yet",
            "3) ___ it was raining, we went out. (Even though) -> Even though",
            "4) She speaks French, ___ her brother speaks English. (whereas) -> whereas",
            "5) ___ you practise regularly, you will improve. (If) -> If",
            "6) The plan failed, ___ it taught us valuable lessons. (but) -> but",
            "7) ___ the evidence is limited, the trend is clear. (While) -> While",
            "8) Not only ___ she write well, but she speaks fluently. (does) -> does",
            "9) ___ the cost is high, the benefits are greater. (Although) -> Although",
            "10) He left early ___ he could catch the train. (so that) -> so that",
          ],
          practice:
            "Write one cohesive paragraph using at least 8 advanced linkers and 3 complex sentence frames.",
        },
        {
          topic: "Advanced punctuation and clarity",
          subtitle: "semicolon, colon, comma splice",
          introFr:
            "Le point-virgule relie deux phrases complètes liées. Les deux-points introduisent une liste ou une explication. Le « comma splice » (deux phrases complètes reliées seulement par une virgule) est une erreur fréquente. Corrige avec un point, un point-virgule ou une conjonction.\n\nFormule : phrase complète ; however, phrase complète.\n\n|||EXAMPLES|||\nThe results were mixed; however, the trend was positive.\nOne thing is clear: we need a plan.\nUse a semicolon to join related ideas.\nCommas separate items in a list of three or more.",
          examples: [
            "1) Use a ___ to join two related full sentences. (semicolon) -> semicolon",
            "2) Use a ___ before a list or explanation. (colon) -> colon",
            "3) A ___ splice joins two sentences with only a comma. (comma) -> comma",
            "4) Non-essential clauses are set off with ___. (commas) -> commas",
            "5) However at the start of a clause often follows a ___. (semicolon) -> semicolon",
            "6) Items in a series are separated by ___. (commas) -> commas",
            "7) A full ___ ends a complete sentence. (stop) -> stop",
            "8) Question marks end ___ sentences. (interrogative) -> interrogative",
            "9) Apostrophes show ___ in contractions and possession. (omission) -> omission",
            "10) Dashes can add a ___ comment mid-sentence. (brief) -> brief",
          ],
          practice:
            "Edit a 220-word text for punctuation accuracy and sentence clarity, then justify each correction.",
        },
        {
          topic: "Synthesis writing from two sources",
          subtitle: "Source A argues, while B…",
          introFr:
            "La synthèse fait dialoguer deux sources dans un même argument — ne fais pas un paragraphe par source. Utilise Source A argues… while Source B suggests… et montre comment les idées se répondent ou s'opposent.\n\nFormule : thèse + Source A + while/however + Source B + ta conclusion.\n\n|||EXAMPLES|||\nSource A argues that remote learning increases access.\nSource B claims quality depends on teacher training.\nA strong thesis must address both viewpoints.\nUse contrast linkers to compare the two sources.",
          examples: [
            "1) Source A argues that remote learning ___ access. (increases) -> increases",
            "2) Source B claims quality depends on ___ training. (teacher) -> teacher",
            "3) A balanced thesis must ___ both viewpoints. (address) -> address",
            "4) Use ___ language to compare the two sources. (contrast) -> contrast",
            "5) Attribution phrases include 'according to' and '___ suggests'. (research) -> research",
            "6) Synthesis requires ___ sources, not separate summaries. (integrating) -> integrating",
            "7) A strong thesis shows how the sources ___ or conflict. (agree) -> agree",
            "8) Link words like 'however' show ___ between sources. (contrast) -> contrast",
            "9) Your conclusion should ___ the combined argument. (summarise) -> summarise",
            "10) Cite evidence using clear ___ to each source. (references) -> references",
          ],
          practice:
            "Write a 250-word synthesis paragraph integrating two short sources with clear attribution.",
        },
        {
          topic: "Timed high-level speaking response",
          subtitle: "First, However, To sum up",
          introFr:
            "À l'oral chronométré, prends trente secondes pour planifier, puis structure : affirmation, exemple, contrepoint, conclusion. Des phrases courtes et correctes valent mieux que de longues phrases bancales. Entraîne-toi avec un minuteur.\n\nFormule : First + point 1. However + contrepoint. To sum up + conclusion.\n\n|||EXAMPLES|||\nFirst, state your main claim clearly.\nSupport it with one concrete example.\nHowever, mention one counterargument briefly.\nTo sum up, restate your position in one sentence.",
          examples: [
            "1) Start with a clear ___ statement. (opening) -> opening",
            "2) Support your claim with a concrete ___. (example) -> example",
            "3) Include at least one ___ to show balance. (counterpoint) -> counterpoint",
            "4) Use '___' to introduce your first argument. (First) -> First",
            "5) Use '___' to signal a contrast. (However) -> However",
            "6) End with a strong ___ sentence. (concluding) -> concluding",
            "7) Advanced linkers improve ___ between ideas. (cohesion) -> cohesion",
            "8) A timed response usually lasts about ___ minutes. (two) -> two",
            "9) Planning time is often about ___ seconds. (thirty) -> thirty",
            "10) Signposting helps the listener follow your ___. (structure) -> structure",
          ],
          practice:
            "Record three timed responses and self-score accuracy, coherence, and lexical range.",
          extension: "Re-record your lowest-scoring response and improve by at least 2 points.",
          homework: "Submit both recordings and a reflection paragraph.",
          checklist: ["Clear structure", "Advanced vocabulary", "Accurate grammar under time pressure"],
        },
        {
          topic: "Abstract topic essay planning",
          subtitle: "thesis, points, counterargument",
          introFr:
            "Avant d'écrire sur un sujet abstrait (technologie, éthique, climat), écris un plan avec une thèse claire, deux arguments et un contre-argument que tu peux réfuter. Chaque paragraphe du développement = une partie du plan. Planifier d'abord te fait gagner du temps.\n\nFormule : thèse + argument 1 + argument 2 + contre-argument + conclusion.\n\n|||EXAMPLES|||\nEvery essay plan needs a clear thesis.\nInclude at least two supporting points.\nAdd one counterargument you can answer.\nSpend the first minutes planning, then write.",
          examples: [
            "1) Every essay plan needs a clear ___. (thesis) -> thesis",
            "2) Include at least two supporting ___ in your plan. (points) -> points",
            "3) A strong plan includes a ___ you can answer. (counterargument) -> counterargument",
            "4) Each body paragraph maps to one ___ in the plan. (section) -> section",
            "5) Abstract topics need ___ examples, not vague generalities. (concrete) -> concrete",
            "6) Your introduction should state the ___ directly. (thesis) -> thesis",
            "7) Planning time saves time during ___. (writing) -> writing",
            "8) A balanced essay considers more than one ___. (viewpoint) -> viewpoint",
            "9) The conclusion should ___ the thesis without repeating every detail. (restate) -> restate",
            "10) Under exam conditions, spend the first minutes on ___. (planning) -> planning",
          ],
          practice: "Create 3 full essay plans in 20 minutes each.",
          extension: "Write one complete essay from your strongest plan.",
          homework: "Submit all 3 plans with your best chosen thesis highlighted.",
          checklist: ["Balanced argument", "Clear logic chain", "Concrete examples"],
        },
        {
          topic: "Source comparison and reliability",
          subtitle: "bias, evidence, reliability",
          introFr:
            "Comparer des sources, ce n'est pas dire laquelle tu préfères : examine l'objectif, le public visé, les preuves et les biais. Une source fiable cite ses sources, reconnaît ses limites et reste cohérente avec son but (informer ou convaincre).\n\nFormule : objectif + preuves + biais → jugement argumenté.\n\n|||EXAMPLES|||\nCompare each source's purpose and audience.\nDistinguish a claim from supporting data.\nIdentify bias and missing context.\nExplain why one source is more reliable.",
          examples: [
            "1) Compare each source's ___ and intended audience. (purpose) -> purpose",
            "2) Distinguish a claim from supporting ___. (data) -> data",
            "3) Identify ___ and missing context in each source. (bias) -> bias",
            "4) A reliable source acknowledges its ___. (limitations) -> limitations",
            "5) Check whether the evidence is ___ and verifiable. (specific) -> specific",
            "6) Persuasive sources may omit ___ viewpoints. (opposing) -> opposing",
            "7) Academic sources usually cite their ___. (references) -> references",
            "8) News articles should separate fact from ___. (opinion) -> opinion",
            "9) Your judgment must explain ___ one source is stronger. (why) -> why",
            "10) Compare sources using a ___ tone, not personal preference. (analytical) -> analytical",
          ],
          practice: "Compare two short sources in a 220-word critical response.",
          extension: "Add one paragraph evaluating which source is more reliable and why.",
          homework: "Submit your comparison with highlighted evidence references.",
          checklist: ["Direct source references", "Reliability judgment explained", "Balanced tone maintained"],
        },
      ],
      schedule: [
        "Week 1: Baseline essay and speaking analysis.",
        "Week 2: Academic vocabulary deployment.",
        "Week 3: Cohesion, reference, and possessive accuracy.",
        "Week 4: Advanced grammar (inversion/clefts).",
        "Week 5: Timed argument writing + feedback.",
        "Week 6: Performance graph review and next module plan.",
        "Week 7: Hedging and formal stance development.",
        "Week 8: Nominalisation and style compression.",
        "Week 9: Source analysis and synthesis writing.",
        "Week 10: Data commentary and advanced presentation language.",
        "Week 11: Full mock exam cycle (writing + speaking).",
        "Week 12: Final review, progression graphs, and next-term targets.",
        "Week 13: Advanced diagnostics and precision target reset.",
        "Week 14: Critical reading and argument evaluation workshop.",
        "Week 15: Data commentary and graph explanation masterclass.",
        "Week 16: High-register speaking and seminar response training.",
        "Week 17: Academic style editing and concision drills.",
        "Week 18: Synthesis writing from multiple short sources.",
        "Week 19: Timed essay simulation with rubric grading.",
        "Week 20: Counterargument depth and rebuttal structure clinic.",
        "Week 21: Vocabulary precision and synonym control lab.",
        "Week 22: Full oral response cycle with self-analysis.",
        "Week 23: Capstone mock (reading, writing, speaking).",
        "Week 24: Final graph review and university-readiness planning.",
      ],
      vocabQuiz: [
        {
          question: "It can be argued that this approach is ___ sustainable.",
          options: ["high", "highly", "height", "highest"],
          answer: "highly",
        },
        {
          question: "Rarely ___ students receive such specific feedback.",
          options: ["do", "did", "are", "have"],
          answer: "do",
        },
        {
          question: "The findings appear ___ support the hypothesis.",
          options: ["to", "for", "that", "with"],
          answer: "to",
        },
        {
          question: "A key ___ of the study is sample size.",
          options: ["limit", "limitation", "limited", "limiting"],
          answer: "limitation",
        },
        {
          question: "Not only ___ improve accuracy, but it also improved clarity.",
          options: ["it did", "did it", "it has", "has it"],
          answer: "did it",
        },
        {
          question: "The policy was criticised for ___ transparency.",
          options: ["lack", "lacking of", "lack of", "to lack"],
          answer: "lack of",
        },
      ],
    },
  };

  /* ---------- French course (for English speakers) ----------
   * French levels live next to the English ones as "fr-beginner" etc., so progress,
   * stepping stones, grammar ticks and dictation are all kept per level automatically.
   * Cards are stored target-language first (front = French), like the English course. */
  const EN_LEVELS = ["beginner", "intermediate", "advanced"];
  const FR_LEVELS = ["fr-beginner", "fr-intermediate", "fr-advanced"];
  const ALL_LEVELS = EN_LEVELS.concat(FR_LEVELS);
  function courseOfLevel(level) {
    return String(level || "").indexOf("fr-") === 0 ? "fr" : "en";
  }
  function baseLevelOf(level) {
    return String(level || "").replace(/^fr-/, "");
  }
  (function addFrenchCourse() {
    const decks = (typeof window !== "undefined" && window.ANDRONICUS_FRENCH_DECKS) || {};
    const grammar = (typeof window !== "undefined" && window.ANDRONICUS_FRENCH_GRAMMAR) || {};
    EN_LEVELS.forEach(function (base) {
      const fc = {};
      Object.keys(decks[base] || {}).forEach(function (deckName) {
        fc[deckName] = decks[base][deckName].map(function (row) {
          return { front: row[0], back: row[1] };
        });
      });
      learningData["fr-" + base] = {
        flashcards: fc,
        exercises: (grammar[base] || []).slice(),
        homeworkChecklist: [],
      };
    });
  })();

  /* English course grammar: the new lessons (grammar-en.js). Tenses now live on the timeline. */
  (function useNewEnglishGrammar() {
    const G = (typeof window !== "undefined" && window.ANDRONICUS_GRAMMAR_EN) || {};
    EN_LEVELS.forEach(function (lvl) {
      if (Array.isArray(G[lvl]) && learningData[lvl]) learningData[lvl].exercises = G[lvl];
    });
  })();

  (function attachWeeklyHomework() {
    var hw = window.ANDRONICUS_HOMEWORK || {};
    ["beginner", "intermediate", "advanced"].forEach(function (lvl) {
      if (!learningData[lvl]) return;
      learningData[lvl].homeworkChecklist = (hw[lvl] || []).map(function (t) {
        return {
          id: t.id,
          week: t.week,
          type: t.type,
          category: t.type === "write" ? "Writing" : "Task",
          en: t.en,
          fr: t.fr,
        };
      });
    });
  })();

  function buildMasterDeck(seedPairs, total) {
    const cards = [];
    for (let i = 0; i < total; i++) {
      const pair = seedPairs[i % seedPairs.length];
      const setNum = Math.floor(i / seedPairs.length) + 1;
      cards.push({
        front: pair.en + " (" + pair.theme + " set " + setNum + ")",
        back: pair.fr,
      });
    }
    return cards;
  }

  function buildFiftyVocabQuestions(seedItems) {
    const questions = [];
    const difficultyCycle = ["easy", "medium", "hard"];
    for (let i = 0; i < 50; i++) {
      const current = seedItems[i % seedItems.length];
      const d1 = seedItems[(i + 1) % seedItems.length].correct;
      const d2 = seedItems[(i + 2) % seedItems.length].correct;
      const d3 = seedItems[(i + 3) % seedItems.length].correct;
      questions.push({
        question: current.q,
        options: [current.correct, d1, d2, d3],
        answer: current.correct,
        topic: current.topic || "General",
        difficulty: difficultyCycle[i % difficultyCycle.length],
      });
    }
    return questions;
  }

  const beginnerMasterSeeds = [
    { en: "family", fr: "famille", theme: "people" },
    { en: "friend", fr: "ami(e)", theme: "people" },
    { en: "teacher", fr: "professeur", theme: "school" },
    { en: "lesson", fr: "leçon", theme: "school" },
    { en: "homework", fr: "devoirs", theme: "school" },
    { en: "kitchen", fr: "cuisine", theme: "home" },
    { en: "bedroom", fr: "chambre", theme: "home" },
    { en: "window", fr: "fenêtre", theme: "home" },
    { en: "street", fr: "rue", theme: "town" },
    { en: "market", fr: "marché", theme: "town" },
    { en: "bus", fr: "bus", theme: "transport" },
    { en: "ticket", fr: "billet", theme: "transport" },
    { en: "breakfast", fr: "petit-déjeuner", theme: "food" },
    { en: "dinner", fr: "dîner", theme: "food" },
    { en: "apple", fr: "pomme", theme: "food" },
    { en: "water", fr: "eau", theme: "food" },
    { en: "weather", fr: "temps", theme: "nature" },
    { en: "rain", fr: "pluie", theme: "nature" },
    { en: "sunny", fr: "ensoleillé", theme: "nature" },
    { en: "weekend", fr: "week-end", theme: "time" },
  ];

  const intermediateMasterSeeds = [
    { en: "collaboration", fr: "collaboration", theme: "work" },
    { en: "deadline", fr: "date limite", theme: "work" },
    { en: "responsibility", fr: "responsabilité", theme: "work" },
    { en: "evidence", fr: "preuve", theme: "argument" },
    { en: "claim", fr: "affirmation", theme: "argument" },
    { en: "counterpoint", fr: "contrepoint", theme: "argument" },
    { en: "habit", fr: "habitude", theme: "lifestyle" },
    { en: "wellbeing", fr: "bien-être", theme: "lifestyle" },
    { en: "journey", fr: "trajet", theme: "travel" },
    { en: "destination", fr: "destination", theme: "travel" },
    { en: "culture", fr: "culture", theme: "society" },
    { en: "community", fr: "communauté", theme: "society" },
    { en: "environment", fr: "environnement", theme: "environment" },
    { en: "sustainable", fr: "durable", theme: "environment" },
    { en: "opportunity", fr: "opportunité", theme: "education" },
    { en: "qualification", fr: "qualification", theme: "education" },
    { en: "challenge", fr: "défi", theme: "general" },
    { en: "improvement", fr: "amélioration", theme: "general" },
    { en: "feedback", fr: "retour", theme: "general" },
    { en: "confidence", fr: "confiance", theme: "general" },
  ];

  const advancedMasterSeeds = [
    { en: "nuance", fr: "nuance", theme: "writing" },
    { en: "coherence", fr: "cohérence", theme: "writing" },
    { en: "precision", fr: "précision", theme: "writing" },
    { en: "methodology", fr: "méthodologie", theme: "research" },
    { en: "hypothesis", fr: "hypothèse", theme: "research" },
    { en: "dataset", fr: "jeu de données", theme: "research" },
    { en: "argumentation", fr: "argumentation", theme: "debate" },
    { en: "counterargument", fr: "contre-argument", theme: "debate" },
    { en: "implication", fr: "implication", theme: "analysis" },
    { en: "limitation", fr: "limite", theme: "analysis" },
    { en: "framework", fr: "cadre", theme: "theory" },
    { en: "perspective", fr: "perspective", theme: "theory" },
    { en: "regulation", fr: "réglementation", theme: "policy" },
    { en: "legislation", fr: "législation", theme: "policy" },
    { en: "discourse", fr: "discours", theme: "language" },
    { en: "register", fr: "registre", theme: "language" },
    { en: "synthesis", fr: "synthèse", theme: "academic" },
    { en: "evaluation", fr: "évaluation", theme: "academic" },
    { en: "validity", fr: "validité", theme: "academic" },
    { en: "consistency", fr: "cohérence", theme: "academic" },
  ];

  const beginnerQuizSeeds = [
    { q: "I ___ from Dublin.", correct: "am", topic: "Verb be" },
    { q: "This is ___ sister.", correct: "my", topic: "Possessive adjectives" },
    { q: "There ___ three books.", correct: "are", topic: "There is/are" },
    { q: "He ___ football on Fridays.", correct: "plays", topic: "Present simple" },
    { q: "We went ___ bus.", correct: "by", topic: "Prepositions" },
    { q: "Can I have ___ orange?", correct: "an", topic: "Articles" },
    { q: "They ___ at home yesterday.", correct: "were", topic: "Past simple be" },
    { q: "She is sitting ___ the table.", correct: "at", topic: "Prepositions" },
    { q: "I ___ like coffee.", correct: "don't", topic: "Present simple negatives" },
    { q: "How ___ are you?", correct: "old", topic: "Question phrases" },
    { q: "Right now Marie ___ a sandwich.", correct: "is eating", topic: "Present simple vs continuous" },
    { q: "We ___ English every Wednesday.", correct: "have", topic: "Present simple vs continuous" },
    { q: "I can't talk, I ___ my homework now.", correct: "am doing", topic: "Present simple vs continuous" },
    { q: "Quiet! The baby ___.", correct: "is sleeping", topic: "Present simple vs continuous" },
    { q: "My sister ___ chocolate.", correct: "loves", topic: "Present simple vs continuous" },
    { q: "Listen, they ___ a song.", correct: "are singing", topic: "Present simple vs continuous" },
    { q: "He always ___ his keys.", correct: "forgets", topic: "Present simple vs continuous" },
    { q: "Look! She ___ a new dress.", correct: "is wearing", topic: "Present simple vs continuous" },
    { q: "Cats ___ milk.", correct: "drink", topic: "Present simple vs continuous" },
    { q: "Right now we ___ English.", correct: "are studying", topic: "Present simple vs continuous" },
    { q: "She ___ to school by bus every day.", correct: "goes", topic: "Present simple vs continuous" },
    { q: "Look at the sky, it ___.", correct: "is raining", topic: "Present simple vs continuous" },
  ];

  const intermediateQuizSeeds = [
    { q: "If I revise, I ___ pass.", correct: "will", topic: "First conditional" },
    { q: "She said she ___ tired.", correct: "was", topic: "Reported speech" },
    { q: "The project ___ last month.", correct: "was completed", topic: "Passive voice" },
    { q: "This phone is ___ than mine.", correct: "better", topic: "Comparatives" },
    { q: "I have lived here ___ 2021.", correct: "since", topic: "Present perfect" },
    { q: "The book ___ I bought is excellent.", correct: "that", topic: "Relative clauses" },
    { q: "You ___ wear a helmet.", correct: "must", topic: "Modal verbs" },
    { q: "If I had time, I ___ travel more.", correct: "would", topic: "Second conditional" },
    { q: "He asked me where I ___.", correct: "lived", topic: "Reported speech" },
    { q: "The report contains ___ useful data.", correct: "a lot of", topic: "Quantifiers" },
  ];

  const advancedQuizSeeds = [
    { q: "Rarely ___ such clarity in essays.", correct: "do we see", topic: "Inversion" },
    { q: "It can be argued that this is ___ valid.", correct: "highly", topic: "Academic adverbs" },
    { q: "The findings appear ___ support the claim.", correct: "to", topic: "Academic verb patterns" },
    { q: "A key ___ is limited sample size.", correct: "limitation", topic: "Academic nouns" },
    { q: "Not only ___ improve style, but it improved logic.", correct: "did it", topic: "Inversion" },
    { q: "The author failed to ___ the argument.", correct: "substantiate", topic: "Academic vocabulary" },
    { q: "From a broader ___, policy reform is needed.", correct: "perspective", topic: "Argument language" },
    { q: "This paragraph lacks internal ___.", correct: "coherence", topic: "Writing quality" },
    { q: "The study's ___ remains uncertain.", correct: "validity", topic: "Research language" },
    { q: "The conclusion should be more ___.", correct: "nuanced", topic: "Academic style" },
  ];

  learningData.beginner.flashcards["Master 1000"] = buildMasterDeck(beginnerMasterSeeds, 1000);
  learningData.intermediate.flashcards["Master 1000"] = buildMasterDeck(intermediateMasterSeeds, 1000);
  learningData.advanced.flashcards["Master 1000"] = buildMasterDeck(advancedMasterSeeds, 1000);

  (function mergeClientFlashcardBulk() {
    const src = typeof window !== "undefined" && window.ANDRONICUS_FLASHCARD_MERGE_PAIRS;
    if (!src || typeof src !== "object") return;
    Object.keys(src).forEach(function (key) {
      const pipe = key.indexOf("|");
      if (pipe < 1) return;
      const level = key.slice(0, pipe);
      const deckName = key.slice(pipe + 1);
      const deck = learningData[level] && learningData[level].flashcards && learningData[level].flashcards[deckName];
      if (!deck || !Array.isArray(src[key])) return;
      const seen = {};
      deck.forEach(function (c) {
        seen[String(c.front) + "\t" + String(c.back)] = true;
      });
      src[key].forEach(function (row) {
        if (!row || row.length < 2) return;
        const k = String(row[0]) + "\t" + String(row[1]);
        if (seen[k]) return;
        seen[k] = true;
        deck.push({ front: row[0], back: row[1] });
      });
    });
  })();

  (function snapThemedFlashcardDeckSizes() {
    const STEP = 25;
    ["beginner", "intermediate", "advanced"].forEach(function (lvl) {
      const fc = learningData[lvl] && learningData[lvl].flashcards;
      if (!fc) return;
      Object.keys(fc).forEach(function (deckName) {
        if (deckName === "Master 1000") return;
        const deck = fc[deckName];
        if (!Array.isArray(deck) || deck.length < STEP) return;
        const target = Math.floor(deck.length / STEP) * STEP;
        if (target > 0 && target < deck.length) deck.length = target;
      });
    });
  })();

  (function useCuratedVocabDecks() {
    // Intermediate / advanced vocabulary lives in vocab-decks.js (everyday, useful words — no jargon).
    const src = typeof window !== "undefined" && window.ANDRONICUS_VOCAB_DECKS;
    if (!src) return;
    Object.keys(src).forEach(function (lvl) {
      const fc = learningData[lvl] && learningData[lvl].flashcards;
      if (!fc) return;
      const keep = {};
      if (fc["Irregular verbs"]) keep["Irregular verbs"] = fc["Irregular verbs"];
      Object.keys(fc).forEach(function (k) {
        delete fc[k];
      });
      Object.keys(src[lvl]).forEach(function (deckName) {
        fc[deckName] = src[lvl][deckName].map(function (row) {
          return { front: row[0], back: row[1] };
        });
      });
      Object.keys(keep).forEach(function (k) {
        fc[k] = keep[k];
      });
    });
  })();

  (function buildFullDecks() {
    // "Full deck" = every themed word of the level together (no repeats).
    ALL_LEVELS.forEach(function (lvl) {
      const fc = learningData[lvl] && learningData[lvl].flashcards;
      if (!fc) return;
      const all = [];
      const seen = {};
      Object.keys(fc).forEach(function (deckName) {
        if (deckName === "Master 1000" || deckName === "Irregular verbs") return;
        (fc[deckName] || []).forEach(function (c) {
          const k = String(c.front).toLowerCase();
          if (seen[k]) return;
          seen[k] = true;
          all.push({ front: c.front, back: c.back });
        });
      });
      fc["Master 1000"] = all;
    });
  })();

  learningData.beginner.vocabQuiz = buildFiftyVocabQuestions(beginnerQuizSeeds);
  learningData.intermediate.vocabQuiz = buildFiftyVocabQuestions(intermediateQuizSeeds);
  learningData.advanced.vocabQuiz = buildFiftyVocabQuestions(advancedQuizSeeds);

  /* ------------------------------------------------------------------
   * Irregular verbs: searchable table (English or French) by tense,
   * plus an "Irregular verbs" flashcard deck in every level.
   * ------------------------------------------------------------------ */

  const IRREGULAR_DECK_NAME = "Irregular verbs";
  /** Tense groups shown in the dropdown. Each tense has a label key verbs_tense_<id>. */
  const VERB_TENSE_GROUPS = [
    ["overview", ["all"]],
    ["present", ["present_simple", "present_continuous", "present_perfect", "present_perfect_continuous"]],
    ["past", ["past_simple", "past_continuous", "past_perfect", "past_perfect_continuous"]],
    ["future", ["future_will", "future_going_to", "future_continuous", "future_perfect"]],
    ["conditional", ["conditional", "conditional_perfect"]],
  ];

  /** Forms the irregular-verb list doesn't store: third person (-s) and -ing. */
  const VERB_THIRD_PERSON = { be: "is", have: "has", do: "does", go: "goes" };
  const VERB_DOUBLE_FINAL = { begin: 1, forget: 1, forbid: 1, upset: 1, input: 1, outrun: 1, beset: 1, quit: 1 };

  function verbThirdPerson(base) {
    if (VERB_THIRD_PERSON[base]) return VERB_THIRD_PERSON[base];
    if (/(s|x|z|ch|sh|o)$/.test(base)) return base + "es";
    if (/[^aeiou]y$/.test(base)) return base.slice(0, -1) + "ies";
    return base + "s";
  }

  function verbIngForm(base) {
    if (base === "be") return "being";
    if (/ie$/.test(base)) return base.slice(0, -2) + "ying";
    if (/[^aeiouy]e$/.test(base) || /[^e]ue$/.test(base)) return base.slice(0, -1) + "ing";
    const oneSyllableCvc = /^[^aeiou]*(qu|[^aeiou])?[aeiou][^aeiouwxy]$/.test(base) && !/[aeiou]{2}[^aeiou]$/.test(base);
    if (VERB_DOUBLE_FINAL[base] || oneSyllableCvc) return base + base.slice(-1) + "ing";
    return base + "ing";
  }

  function irregularVerbList() {
    const raw = (typeof window !== "undefined" && window.ANDRONICUS_IRREGULAR_VERBS) || [];
    const seen = {};
    return raw
      .filter(function (r) {
        if (!Array.isArray(r) || r.length < 4 || seen[r[0]]) return false;
        seen[r[0]] = true;
        return true;
      })
      .map(function (r) {
        return { base: r[0], past: r[1], pp: r[2], fr: r[3] };
      })
      .sort(function (a, b) {
        return a.base.localeCompare(b.base);
      });
  }

  function firstForm(form) {
    return String(form || "").split("/")[0];
  }

  /** The verb conjugated in a tense, e.g. "I will have gone". */
  function verbConjugation(v, tense) {
    const base = v.base;
    const past = firstForm(v.past);
    const pp = firstForm(v.pp);
    const ing = verbIngForm(base);
    switch (tense) {
      case "present_simple":
        if (base === "be") return "I am · you are · she is";
        return "I " + base + " · she " + verbThirdPerson(base);
      case "present_continuous":
        return "I am " + ing + " · she is " + ing;
      case "present_perfect":
        return "I have " + pp + " · she has " + pp;
      case "present_perfect_continuous":
        return "I have been " + ing;
      case "past_simple":
        if (base === "be") return "I was · you were";
        return "I " + past;
      case "past_continuous":
        return "I was " + ing + " · they were " + ing;
      case "past_perfect":
        return "I had " + pp;
      case "past_perfect_continuous":
        return "I had been " + ing;
      case "future_will":
        return "I will " + base;
      case "future_going_to":
        return "I am going to " + base;
      case "future_continuous":
        return "I will be " + ing;
      case "future_perfect":
        return "I will have " + pp;
      case "conditional":
        return "I would " + base;
      case "conditional_perfect":
        return "I would have " + pp;
      default:
        return "";
    }
  }

  function verbSearchText(v) {
    return vocabNormalize([v.base, v.past.replace(/\//g, " "), v.pp.replace(/\//g, " "), v.fr].join(" "));
  }

  (function addIrregularVerbFlashcards() {
    const verbs = irregularVerbList();
    if (!verbs.length) return;
    const deck = verbs.map(function (v) {
      return { front: v.base + " – " + v.past + " – " + v.pp, back: v.fr };
    });
    ["beginner", "intermediate", "advanced"].forEach(function (lvl) {
      if (learningData[lvl] && learningData[lvl].flashcards) {
        learningData[lvl].flashcards[IRREGULAR_DECK_NAME] = deck.slice();
      }
    });
  })();

  /** French verbs for the French course: [infinitive, English, past participle, auxiliary, tenses]. */
  function frenchVerbList() {
    const raw = (typeof window !== "undefined" && window.ANDRONICUS_FR_VERBS) || [];
    return raw
      .map(function (r) {
        return { inf: r[0], en: r[1], pp: r[2], aux: r[3], t: r[4] || {} };
      })
      .sort(function (a, b) {
        return vocabNormalize(a.inf).localeCompare(vocabNormalize(b.inf));
      });
  }

  (function addFrenchVerbFlashcards() {
    const deck = frenchVerbList().map(function (v) {
      return { front: v.inf, back: v.en };
    });
    if (!deck.length) return;
    FR_LEVELS.forEach(function (lvl) {
      if (learningData[lvl] && learningData[lvl].flashcards) {
        learningData[lvl].flashcards[IRREGULAR_DECK_NAME] = deck.slice();
      }
    });
  })();

  /** French course: the verbs table with French tenses (same look as the English one). */
  const FR_VERB_TENSE_GROUPS = [
    ["overview", ["all"]],
    ["present", ["present", "imperatif"]],
    ["past", ["pc", "imparfait", "pqp"]],
    ["future", ["futur"]],
    ["conditional", ["conditionnel"]],
    ["mood", ["subjonctif"]],
  ];

  function mountFrenchVerbs(level, panel, openFlashcardDeck) {
    const verbs = frenchVerbList();
    const searchIndex = verbs.map(function (v) {
      return vocabNormalize([v.inf, v.pp, v.en].join(" "));
    });
    let tense = "all";
    let query = "";

    panel.innerHTML = "";
    const shell = document.createElement("div");
    shell.className = "iv iv--fr";
    shell.innerHTML =
      '<div class="iv-head">' +
      '  <div><h3 class="iv-title"></h3><p class="iv-count"></p></div>' +
      '  <button type="button" class="flashcard-btn iv-cards"></button>' +
      "</div>" +
      '<div class="iv-controls">' +
      '  <div class="iv-tenses" role="group"></div>' +
      '  <label class="iv-search"><span class="iv-search__lab"></span><input type="search" class="iv-search__input" autocomplete="off" spellcheck="false" /></label>' +
      "</div>" +
      '<p class="iv-hint"></p>' +
      '<div class="iv-table-wrap"><table class="iv-table"><thead><tr></tr></thead><tbody></tbody></table></div>' +
      '<p class="iv-none hidden"></p>';
    panel.appendChild(shell);
    const el = {
      title: shell.querySelector(".iv-title"),
      count: shell.querySelector(".iv-count"),
      cards: shell.querySelector(".iv-cards"),
      tenses: shell.querySelector(".iv-tenses"),
      searchLab: shell.querySelector(".iv-search__lab"),
      search: shell.querySelector(".iv-search__input"),
      hint: shell.querySelector(".iv-hint"),
      headRow: shell.querySelector(".iv-table thead tr"),
      body: shell.querySelector(".iv-table tbody"),
      none: shell.querySelector(".iv-none"),
    };

    function conjugation(v) {
      const forms = (v.t && v.t[tense]) || [];
      return forms.filter(Boolean).join(" · ");
    }

    function columns() {
      if (tense === "all") {
        return [
          ["fv_col_inf", function (v) { return v.inf; }, "iv-base"],
          ["fv_col_pp", function (v) { return v.pp; }, ""],
          ["fv_col_aux", function (v) { return v.aux; }, ""],
          ["verbs_col_fr", function (v) { return v.en; }, "iv-fr"],
        ];
      }
      return [
        ["fv_col_inf", function (v) { return v.inf; }, "iv-base"],
        ["fv_col_conj", conjugation, "iv-conj"],
        ["verbs_col_fr", function (v) { return v.en; }, "iv-fr"],
      ];
    }

    function renderTable() {
      const cols = columns();
      el.headRow.innerHTML = "";
      cols.forEach(function (c) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = I18n.t(c[0]);
        el.headRow.appendChild(th);
      });
      const q = vocabNormalize(query);
      const frag = document.createDocumentFragment();
      let shown = 0;
      verbs.forEach(function (v, i) {
        if (q && searchIndex[i].indexOf(q) < 0) return;
        if (tense !== "all" && !conjugation(v)) return;
        shown += 1;
        const tr = document.createElement("tr");
        cols.forEach(function (c) {
          const td = document.createElement("td");
          if (c[2]) td.className = c[2];
          td.textContent = c[1](v);
          tr.appendChild(td);
        });
        frag.appendChild(tr);
      });
      el.body.innerHTML = "";
      el.body.appendChild(frag);
      el.count.textContent = q
        ? I18n.t("verbs_count_filtered", { n: String(shown), t: String(verbs.length) })
        : I18n.t("verbs_count", { n: String(verbs.length) });
      el.none.classList.toggle("hidden", shown > 0);
      el.none.textContent = shown ? "" : I18n.t("verbs_none", { q: query.trim() });
      el.headRow.parentNode.parentNode.classList.toggle("hidden", shown === 0);
    }

    function renderChrome() {
      el.title.textContent = I18n.t("learning_tab_verbs");
      el.cards.textContent = I18n.t("verbs_flashcards_btn");
      el.searchLab.textContent = I18n.t("verbs_search_label");
      el.search.placeholder = I18n.t("verbs_search_ph");
      el.hint.textContent = I18n.t("verbs_hint");
      el.tenses.innerHTML = "";
      const lab = document.createElement("label");
      lab.className = "iv-search iv-tense-pick";
      const labText = document.createElement("span");
      labText.className = "iv-search__lab";
      labText.textContent = I18n.t("verbs_tense_label");
      const sel = document.createElement("select");
      sel.className = "iv-tense-select";
      FR_VERB_TENSE_GROUPS.forEach(function (g) {
        const og = document.createElement("optgroup");
        og.label = I18n.t(g[0] === "mood" ? "fv_group_mood" : "verbs_group_" + g[0]);
        g[1].forEach(function (t) {
          const o = document.createElement("option");
          o.value = t;
          o.textContent = I18n.t("fv_tense_" + t);
          og.appendChild(o);
        });
        sel.appendChild(og);
      });
      sel.value = tense;
      sel.addEventListener("change", function () {
        tense = sel.value;
        renderTable();
      });
      lab.appendChild(labText);
      lab.appendChild(sel);
      el.tenses.appendChild(lab);
    }

    el.search.addEventListener("input", function () {
      query = el.search.value;
      renderTable();
    });
    el.cards.addEventListener("click", function () {
      if (openFlashcardDeck) openFlashcardDeck(IRREGULAR_DECK_NAME);
    });

    renderChrome();
    renderTable();
    return {
      render: function () {
        renderChrome();
        renderTable();
      },
    };
  }

  /* ------------------------------------------------------------------
   * Stars (1–3) for grammar lessons and tense exercises. Saved for signed-in students.
   * ------------------------------------------------------------------ */
  const guestStars = {};
  function getStars(kind, key) {
    const user = getActiveUser();
    if (!user) return guestStars[kind + "|" + key] || 0;
    const lh = ensureLearningHub(ensureStats(user));
    return (lh[kind] && lh[kind][key]) || 0;
  }
  function saveStars(kind, key, n) {
    const user = getActiveUser();
    if (!user) {
      guestStars[kind + "|" + key] = Math.max(guestStars[kind + "|" + key] || 0, n);
      return;
    }
    const lh = ensureLearningHub(ensureStats(user));
    if (!lh[kind] || typeof lh[kind] !== "object") lh[kind] = {};
    if (n > (lh[kind][key] || 0)) {
      lh[kind][key] = n;
      saveUsers();
    }
  }
  function starsText(n) {
    let s = "";
    for (let i = 0; i < 3; i += 1) s += i < n ? "★" : "☆";
    return s;
  }
  function uiLang() {
    return I18n.getLang() === "en" ? "en" : "fr";
  }

  /* ------------------------------------------------------------------
   * French verb forms: split "que je sois" into pronoun + verb, and build questions per tense.
   * ------------------------------------------------------------------ */
  const FR_PRON = /^((?:que |qu'))?(je |j'|tu |il |elle |on |nous |vous |ils |elles )/;
  function frSplit(form) {
    const m = String(form).match(FR_PRON);
    if (!m) return { pron: "", rest: String(form) };
    return { pron: m[0], rest: String(form).slice(m[0].length) };
  }
  function frForms(verb, key) {
    const table = verb[4] || {};
    if (key === "proche") {
      const aller = (window.ANDRONICUS_FR_VERBS || []).find(function (v) {
        return v[0] === "aller";
      });
      if (!aller) return [];
      return aller[4].present.map(function (f) {
        return f + " " + verb[0];
      });
    }
    return table[key] || [];
  }
  function frVariants(ans) {
    const out = [ans];
    if (ans.indexOf("(e)") >= 0) {
      out.push(ans.replace(/\(e\)/g, ""), ans.replace(/\(e\)/g, "e"));
    }
    return out;
  }
  /**
   * `count` different indices out of 0..n-1, walking through a shuffled order that is kept
   * on this device under `key`: nothing comes back until every item has been used once.
   * When the list changes size, a new order starts.
   */
  const ROTATION_STORE = "andronicus_rotation";
  function rotatingPick(key, n, count) {
    count = Math.min(count, n);
    if (n <= 0 || count <= 0) return [];
    let store = {};
    try {
      store = JSON.parse(localStorage.getItem(ROTATION_STORE) || "{}") || {};
    } catch (e) {
      store = {};
    }
    function freshOrder() {
      const a = [];
      for (let i = 0; i < n; i += 1) a.push(i);
      for (let i = n - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i];
        a[i] = a[j];
        a[j] = t;
      }
      return a;
    }
    let r = store[key];
    if (!r || r.n !== n || !Array.isArray(r.order) || r.order.length !== n) r = { n: n, order: freshOrder(), pos: 0 };
    const out = [];
    let guard = 0;
    while (out.length < count && guard < n * 3) {
      guard += 1;
      if (r.pos >= n) {
        // New round: what was just shown goes to the end of the new order.
        const recent = {};
        out.forEach(function (i) {
          recent[i] = true;
        });
        (r.last || []).forEach(function (i) {
          recent[i] = true;
        });
        const fresh = freshOrder();
        r.order = fresh
          .filter(function (i) {
            return !recent[i];
          })
          .concat(
            fresh.filter(function (i) {
              return recent[i];
            })
          );
        r.pos = 0;
      }
      const i = r.order[r.pos];
      r.pos += 1;
      if (out.indexOf(i) < 0) out.push(i);
    }
    r.last = out.slice(0, 60);
    store[key] = r;
    try {
      localStorage.setItem(ROTATION_STORE, JSON.stringify(store));
    } catch (e) {}
    return out;
  }

  /** Questions for one French tense: more verbs and typed answers as the level goes up. */
  function frTenseQuestions(key, base) {
    const all = (window.ANDRONICUS_FR_VERBS || []).filter(function (v) {
      return frForms(v, key).length;
    });
    const poolSize = base === "beginner" ? 8 : base === "intermediate" ? 22 : all.length;
    const pool = all.slice(0, poolSize);
    const otherKeys = ["present", "imparfait", "futur", "conditionnel", "subjonctif", "pc"].filter(function (k) {
      return k !== key;
    });
    // Every (verb, person) of the level in turn: a form only comes back once all the others have been asked.
    const pairs = [];
    pool.forEach(function (v) {
      frForms(v, key).forEach(function (f, i) {
        // Impersonal verbs (falloir, pleuvoir) only have an "il" form: skip the empty persons.
        if (f) pairs.push([v, i]);
      });
    });
    const order = rotatingPick("frt|" + key + "|" + base, pairs.length, 8);
    const qs = [];
    for (let oi = 0; oi < order.length && qs.length < 8; oi += 1) {
      const v = pairs[order[oi]][0];
      const forms = frForms(v, key);
      const pi = pairs[order[oi]][1];
      const isImp = key === "imperatif";
      const parts = isImp ? { pron: "", rest: forms[pi] } : frSplit(forms[pi]);
      const who = isImp ? ["(tu)", "(nous)", "(vous)"][pi] + " " : "";
      const text = who + parts.pron + "___" + (isImp ? " !" : ".");
      const hint = v[0] + " — " + v[1];
      if (base === "advanced") {
        qs.push(["type", text, hint, frVariants(parts.rest), "Forme : " + forms[pi], "Form: " + forms[pi]]);
        continue;
      }
      const seen = {};
      seen[parts.rest.toLowerCase()] = true;
      const cands = [];
      forms.forEach(function (f, i) {
        if (i !== pi) cands.push(isImp ? f : frSplit(f).rest);
      });
      otherKeys.forEach(function (k) {
        const o = (v[4] || {})[k];
        if (o && o[pi]) cands.push(frSplit(o[pi]).rest);
      });
      const wrong = [];
      cands
        .sort(function () {
          return Math.random() - 0.5;
        })
        .forEach(function (c) {
          const k = String(c).toLowerCase();
          if (wrong.length < 3 && c && !seen[k]) {
            seen[k] = true;
            wrong.push(c);
          }
        });
      if (wrong.length < 3) continue;
      qs.push(["mc", text, hint, parts.rest, wrong, "Forme : " + forms[pi], "Form: " + forms[pi]]);
    }
    return qs;
  }

  /**
   * Wrong options for a conjugated French verb `answer` (e.g. "sommes"): the same verb in the same
   * tense with another person ("suis", "êtes", "sont"). Those are always wrong for the subject in
   * the sentence; another tense could also be right ("nous serons fatigués" as well as "nous sommes").
   * `context` (the question) picks the verb when two verbs share a form ("suis": être / suivre).
   */
  let frFormIndex = null;
  function frVerbAlternatives(answer, context) {
    if (!frFormIndex) {
      frFormIndex = {};
      (window.ANDRONICUS_FR_VERBS || []).forEach(function (v) {
        Object.keys(v[4] || {}).forEach(function (k) {
          (v[4][k] || []).forEach(function (f, i) {
            if (!f) return;
            const rest = String(k === "imperatif" ? f : frSplit(f).rest).toLowerCase();
            (frFormIndex[rest] = frFormIndex[rest] || []).push({ v: v, k: k, i: i });
          });
        });
      });
    }
    const ans = String(answer || "").toLowerCase();
    let hits = frFormIndex[ans] || [];
    const ctx = String(context || "").toLowerCase();
    if (!hits.length) {
      // A regular -er verb named in the hint ("(parler)"): the other persons of its present.
      const m = ctx.match(/\(([a-zàâçéèêëîïôûù]+er)\)/);
      if (!m || m[1] === "aller") return [];
      const stem = m[1].slice(0, -2);
      const nous = /g$/.test(stem) ? stem + "eons" : /c$/.test(stem) ? stem.slice(0, -1) + "çons" : stem + "ons";
      const forms = [stem + "e", stem + "es", nous, stem + "ez", stem + "ent"];
      if (forms.indexOf(ans) < 0) return [];
      return forms
        .filter(function (f) {
          return f !== ans;
        })
        .sort(function () {
          return Math.random() - 0.5;
        });
    }
    const named = hits.filter(function (h) {
      return ctx.indexOf("(" + String(h.v[0]).toLowerCase()) >= 0;
    });
    if (named.length) hits = named;
    const out = [];
    hits.forEach(function (h) {
      (h.v[4][h.k] || []).forEach(function (f, i) {
        if (!f || i === h.i) return;
        const rest = h.k === "imperatif" ? f : frSplit(f).rest;
        if (String(rest).toLowerCase() === ans || out.indexOf(rest) >= 0) return;
        out.push(rest);
      });
    });
    return out.sort(function () {
      return Math.random() - 0.5;
    });
  }

  function englishIrregularRows() {
    const freq = window.ANDRONICUS_VERB_FREQUENCY || [];
    const rank = {};
    freq.forEach(function (v, i) {
      rank[v] = i;
    });
    return irregularVerbList()
      .slice()
      .sort(function (a, b) {
        const ra = a.base in rank ? rank[a.base] : 1e4;
        const rb = b.base in rank ? rank[b.base] : 1e4;
        if (ra !== rb) return ra - rb;
        return a.base.localeCompare(b.base);
      })
      .map(function (v) {
        return [v.base, v.past, v.pp, v.fr];
      });
  }

  /* ------------------------------------------------------------------
   * Tenses & verbs: a timeline of every tense (tap one for the rule, its irregular verbs and
   * exercises), plus the full verb list as a second tab.
   * ------------------------------------------------------------------ */
  function mountTenses(level, panel, openFlashcardDeck) {
    const G = window.AndGrammar;
    if (!G) return mountIrregularVerbs(level, panel, openFlashcardDeck);
    const course = courseOfLevel(level);
    const base = baseLevelOf(level);
    const tenses = (course === "fr" ? window.ANDRONICUS_TENSES_FR : window.ANDRONICUS_TENSES_EN) || [];

    panel.innerHTML = "";
    const shell = document.createElement("div");
    shell.className = "tn";
    const tabs = document.createElement("div");
    tabs.className = "tn-tabs";
    tabs.setAttribute("role", "tablist");
    const tabLine = document.createElement("button");
    const tabList = document.createElement("button");
    [tabLine, tabList].forEach(function (b) {
      b.type = "button";
      b.className = "tn-tab";
      b.setAttribute("role", "tab");
      tabs.appendChild(b);
    });
    const lineBox = document.createElement("div");
    lineBox.className = "tn-line";
    const listBox = document.createElement("div");
    listBox.className = "tn-list hidden";
    shell.appendChild(tabs);
    shell.appendChild(lineBox);
    shell.appendChild(listBox);
    panel.appendChild(shell);

    const legacy =
      course === "fr"
        ? mountFrenchVerbs(level, listBox, openFlashcardDeck)
        : mountIrregularVerbs(level, listBox, openFlashcardDeck);

    let view = "line";
    let openTense = null;

    function opts(extra) {
      const o = { lang: uiLang() };
      Object.keys(extra || {}).forEach(function (k) {
        o[k] = extra[k];
      });
      return o;
    }

    function setView(v) {
      view = v;
      tabLine.classList.toggle("is-on", v === "line");
      tabList.classList.toggle("is-on", v === "list");
      tabLine.setAttribute("aria-selected", v === "line" ? "true" : "false");
      tabList.setAttribute("aria-selected", v === "list" ? "true" : "false");
      lineBox.classList.toggle("hidden", v !== "line");
      listBox.classList.toggle("hidden", v !== "list");
    }
    tabLine.addEventListener("click", function () {
      setView("line");
      openTense = null;
      renderLine();
    });
    tabList.addEventListener("click", function () {
      setView("list");
    });

    function setsFor(t) {
      if (course === "fr") {
        const out = {};
        EN_LEVELS.forEach(function (b) {
          out[b] = frTenseQuestions(t.key, b);
        });
        return out;
      }
      return t.sets || {};
    }

    function irregularBlock(t) {
      const sec = G.section(
        course === "fr" ? (uiLang() === "en" ? "Verbs in this tense" : "Les verbes à ce temps") : G.t(opts(), "irregulars"),
        "gm-block--irreg"
      );
      if (course === "fr") {
        const verbs = (window.ANDRONICUS_FR_VERBS || []).filter(function (v) {
          return frForms(v, t.key).length;
        });
        const note = document.createElement("p");
        note.className = "gm-muted";
        note.textContent =
          uiLang() === "en"
            ? "Most common verbs first. Tap a verb to see all its forms in this tense."
            : "Les verbes les plus courants d'abord. Touche un verbe pour voir toutes ses formes à ce temps.";
        sec.appendChild(note);
        const chips = document.createElement("div");
        chips.className = "gm-verbchips";
        const forms = document.createElement("ol");
        forms.className = "gm-conj";
        let shown = 24;
        function showVerb(v, btn) {
          Array.prototype.forEach.call(chips.querySelectorAll(".gm-verbchip"), function (c) {
            c.classList.toggle("is-on", c === btn);
          });
          forms.innerHTML = "";
          frForms(v, t.key).forEach(function (f) {
            if (!f) return;
            const li = document.createElement("li");
            li.textContent = f;
            forms.appendChild(li);
          });
        }
        function drawChips() {
          chips.innerHTML = "";
          verbs.slice(0, shown).forEach(function (v, i) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "gm-verbchip";
            b.textContent = v[0];
            b.title = v[1];
            b.addEventListener("click", function () {
              showVerb(v, b);
            });
            chips.appendChild(b);
            if (i === 0 && !forms.children.length) showVerb(v, b);
          });
          if (verbs.length > shown) {
            const more = document.createElement("button");
            more.type = "button";
            more.className = "gm-verbchip gm-verbchip--more";
            more.textContent = "+ " + (verbs.length - shown);
            more.addEventListener("click", function () {
              shown = verbs.length;
              drawChips();
            });
            chips.appendChild(more);
          }
        }
        drawChips();
        sec.appendChild(chips);
        sec.appendChild(forms);
        return sec;
      }
      const note = document.createElement("p");
      note.className = "gm-irreg-note";
      note.textContent = G.pick(t.note, opts());
      sec.appendChild(note);
      if (t.irreg === "v2" || t.irreg === "v3") {
        sec.appendChild(G.verbTable(englishIrregularRows(), opts({ col: t.irreg === "v2" ? 1 : 2, first: 20 })));
      }
      return sec;
    }

    /** Word-order questions made from a tense's examples ("I **played** tennis." -> build). */
    function buildFromExamples(t, n) {
      return (t.ex || [])
        .map(function (e) {
          return String(e).replace(/\*\*/g, "").trim();
        })
        .filter(function (e) {
          const w = e.split(/\s+/).length;
          return e.indexOf("(") < 0 && w >= 3 && w <= 9;
        })
        .sort(function () {
          return Math.random() - 0.5;
        })
        .slice(0, n)
        .map(function (e) {
          return ["build", e];
        });
    }

    function details(title, content, cls) {
      const d = document.createElement("details");
      d.className = "tn-fold" + (cls ? " " + cls : "");
      const sm = document.createElement("summary");
      sm.textContent = title;
      d.appendChild(sm);
      const inner = document.createElement("div");
      inner.className = "tn-fold__body";
      inner.appendChild(content);
      d.appendChild(inner);
      return d;
    }

    function renderTense(t) {
      lineBox.innerHTML = "";
      const en = uiLang() === "en";
      const back = document.createElement("button");
      back.type = "button";
      back.className = "btn-text lh-lesson-view__back";
      back.textContent = G.t(opts(), "back");
      back.addEventListener("click", function () {
        openTense = null;
        renderLine();
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      lineBox.appendChild(back);

      // Header + the rule in one card: short and light.
      const quick = document.createElement("div");
      quick.className = "tn-quick";
      const h = document.createElement("h3");
      h.className = "tn-title";
      h.textContent = G.pick(t.name, opts());
      quick.appendChild(h);
      quick.appendChild(G.miniLine(t.pos));
      const rule = document.createElement("p");
      rule.className = "tn-quick__rule";
      rule.textContent = G.pick(t.use, opts());
      quick.appendChild(rule);
      const formRow = document.createElement("div");
      formRow.className = "tn-quick__form";
      (t.form || []).forEach(function (line) {
        const c = document.createElement("span");
        c.className = "tn-quick__chip";
        c.appendChild(G.rich(line));
        formRow.appendChild(c);
      });
      quick.appendChild(formRow);
      lineBox.appendChild(quick);

      // The game, straight away.
      const sets = setsFor(t);
      const levels = EN_LEVELS.filter(function (b) {
        return sets[b] && sets[b].length;
      });
      const game = document.createElement("section");
      game.className = "tn-game";
      const gh = document.createElement("div");
      gh.className = "tn-game__head";
      const gt = document.createElement("h4");
      gt.className = "tn-game__title";
      gt.textContent = en ? "Play" : "Joue";
      gh.appendChild(gt);
      const pills = document.createElement("div");
      pills.className = "tn-levels";
      gh.appendChild(pills);
      game.appendChild(gh);
      const host = document.createElement("div");
      game.appendChild(host);
      let current =
        levels.indexOf(base) >= 0
          ? base
          : levels.slice().sort(function (a, b) {
              return Math.abs(G.LEVEL_RANK[a] - G.LEVEL_RANK[base]) - Math.abs(G.LEVEL_RANK[b] - G.LEVEL_RANK[base]);
            })[0];
      function play(b) {
        current = b;
        Array.prototype.forEach.call(pills.children, function (p) {
          p.classList.toggle("is-on", p.getAttribute("data-b") === b);
        });
        host.innerHTML = "";
        if (!b) {
          host.appendChild(G.practice([], opts()));
          return;
        }
        const key = t.id + "|" + b;
        const qs = sets[b].concat(buildFromExamples(t, 3));
        host.appendChild(
          G.practice(
            qs,
            opts({
              theme: "desert",
              onFinish: function (n) {
                saveStars("tenseStars", key, n);
                bumpLearningStreak(level);
                Array.prototype.forEach.call(pills.children, function (p) {
                  if (p.getAttribute("data-b") === b) {
                    const sEl = p.querySelector(".tn-levels__stars");
                    sEl.textContent = starsText(getStars("tenseStars", key));
                    sEl.classList.add("has-stars");
                  }
                });
              },
            })
          )
        );
      }
      levels.forEach(function (b) {
        const p = document.createElement("button");
        p.type = "button";
        p.className = "tn-levels__pill";
        p.setAttribute("data-b", b);
        p.appendChild(document.createTextNode(I18n.t("level_" + b) + " "));
        const st = document.createElement("span");
        const got = getStars("tenseStars", t.id + "|" + b);
        st.className = "tn-levels__stars" + (got ? " has-stars" : "");
        st.textContent = starsText(got);
        p.appendChild(st);
        p.addEventListener("click", function () {
          play(b);
        });
        pills.appendChild(p);
      });
      if (levels.length < 2) pills.classList.add("is-single");
      lineBox.appendChild(game);
      play(current);

      // Everything else folded away until wanted.
      const more = document.createElement("div");
      more.className = "tn-more";
      more.appendChild(
        details(
          en ? "Trap & examples" : "Le piège et des exemples",
          G.lessonView(
            { trap: t.trap, ex: t.ex, q: [] },
            opts({
              withPractice: false,
              trapTitle:
                course === "fr"
                  ? en
                    ? "The trap for English speakers"
                    : "Le piège pour les anglophones"
                  : null,
            })
          ),
          "tn-fold--trap"
        )
      );
      const irr = irregularBlock(t);
      const irrTitle = irr.querySelector(".gm-block__title");
      const foldTitle = irrTitle ? irrTitle.textContent : "";
      if (irrTitle) irrTitle.remove();
      more.appendChild(details(foldTitle, irr, "tn-fold--verbs"));
      lineBox.appendChild(more);
    }

    function renderLine() {
      tabLine.textContent = I18n.t("tn_tab_timeline");
      tabList.textContent = I18n.t("tn_tab_list");
      if (openTense) {
        renderTense(openTense);
        return;
      }
      lineBox.innerHTML = "";
      lineBox.appendChild(
        G.timeline(
          tenses,
          opts({
            theme: "desert",
            level: base,
            levelName: function (b) {
              return I18n.t("level_" + b);
            },
            onOpen: function (t) {
              openTense = t;
              renderTense(t);
              window.scrollTo({ top: 0, behavior: "instant" });
            },
          })
        )
      );
    }

    setView("line");
    renderLine();
    return {
      render: function () {
        if (legacy && legacy.render) legacy.render();
        renderLine();
      },
    };
  }

  function mountIrregularVerbs(level, panel, openFlashcardDeck) {
    if (courseOfLevel(level) === "fr") return mountFrenchVerbs(level, panel, openFlashcardDeck);
    const verbs = irregularVerbList();
    const searchIndex = verbs.map(verbSearchText);
    let tense = "all";
    let query = "";

    panel.innerHTML = "";
    const shell = document.createElement("div");
    shell.className = "iv";
    shell.innerHTML =
      '<div class="iv-head">' +
      '  <div><h3 class="iv-title"></h3><p class="iv-count"></p></div>' +
      '  <button type="button" class="flashcard-btn iv-cards"></button>' +
      "</div>" +
      '<div class="iv-controls">' +
      '  <div class="iv-tenses" role="group"></div>' +
      '  <label class="iv-search"><span class="iv-search__lab"></span><input type="search" class="iv-search__input" autocomplete="off" spellcheck="false" /></label>' +
      "</div>" +
      '<p class="iv-hint"></p>' +
      '<div class="iv-table-wrap"><table class="iv-table"><thead><tr></tr></thead><tbody></tbody></table></div>' +
      '<p class="iv-none hidden"></p>';
    panel.appendChild(shell);

    const el = {
      title: shell.querySelector(".iv-title"),
      count: shell.querySelector(".iv-count"),
      cards: shell.querySelector(".iv-cards"),
      tenses: shell.querySelector(".iv-tenses"),
      searchLab: shell.querySelector(".iv-search__lab"),
      search: shell.querySelector(".iv-search__input"),
      hint: shell.querySelector(".iv-hint"),
      headRow: shell.querySelector(".iv-table thead tr"),
      body: shell.querySelector(".iv-table tbody"),
      none: shell.querySelector(".iv-none"),
    };

    function columns() {
      if (tense === "all") {
        return [
          ["verbs_col_base", function (v) { return v.base; }, "iv-base"],
          ["verbs_col_past", function (v) { return v.past; }, ""],
          ["verbs_col_pp", function (v) { return v.pp; }, ""],
          ["verbs_col_fr", function (v) { return v.fr; }, "iv-fr"],
        ];
      }
      return [
        ["verbs_col_base", function (v) { return v.base; }, "iv-base"],
        ["verbs_col_conjugation", function (v) { return verbConjugation(v, tense); }, "iv-conj"],
        ["verbs_col_fr", function (v) { return v.fr; }, "iv-fr"],
      ];
    }

    function renderTable() {
      const cols = columns();
      el.headRow.innerHTML = "";
      cols.forEach(function (c) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = I18n.t(c[0]);
        el.headRow.appendChild(th);
      });
      const q = vocabNormalize(query);
      const frag = document.createDocumentFragment();
      let shown = 0;
      verbs.forEach(function (v, i) {
        if (q && searchIndex[i].indexOf(q) < 0) return;
        shown += 1;
        const tr = document.createElement("tr");
        cols.forEach(function (c) {
          const td = document.createElement("td");
          if (c[2]) td.className = c[2];
          td.textContent = c[1](v);
          tr.appendChild(td);
        });
        frag.appendChild(tr);
      });
      el.body.innerHTML = "";
      el.body.appendChild(frag);
      el.count.textContent = q
        ? I18n.t("verbs_count_filtered", { n: String(shown), t: String(verbs.length) })
        : I18n.t("verbs_count", { n: String(verbs.length) });
      el.none.classList.toggle("hidden", shown > 0);
      el.none.textContent = shown ? "" : I18n.t("verbs_none", { q: query.trim() });
      el.headRow.parentNode.parentNode.classList.toggle("hidden", shown === 0);
    }

    function renderChrome() {
      el.title.textContent = I18n.t("learning_tab_verbs");
      el.cards.textContent = I18n.t("verbs_flashcards_btn");
      el.searchLab.textContent = I18n.t("verbs_search_label");
      el.search.placeholder = I18n.t("verbs_search_ph");
      el.hint.textContent = I18n.t("verbs_hint");
      el.tenses.innerHTML = "";
      const lab = document.createElement("label");
      lab.className = "iv-search iv-tense-pick";
      const labText = document.createElement("span");
      labText.className = "iv-search__lab";
      labText.textContent = I18n.t("verbs_tense_label");
      const sel = document.createElement("select");
      sel.className = "iv-tense-select";
      VERB_TENSE_GROUPS.forEach(function (g) {
        const og = document.createElement("optgroup");
        og.label = I18n.t("verbs_group_" + g[0]);
        g[1].forEach(function (t) {
          const o = document.createElement("option");
          o.value = t;
          o.textContent = I18n.t("verbs_tense_" + t);
          og.appendChild(o);
        });
        sel.appendChild(og);
      });
      sel.value = tense;
      sel.addEventListener("change", function () {
        tense = sel.value;
        renderTable();
      });
      lab.appendChild(labText);
      lab.appendChild(sel);
      el.tenses.appendChild(lab);
    }

    el.search.addEventListener("input", function () {
      query = el.search.value;
      renderTable();
    });
    el.cards.addEventListener("click", function () {
      if (openFlashcardDeck) openFlashcardDeck(IRREGULAR_DECK_NAME);
    });

    renderChrome();
    renderTable();
    return {
      render: function () {
        renderChrome();
        renderTable();
      },
    };
  }

  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      users = raw ? JSON.parse(raw) : {};
    } catch (e) {
      users = {};
    }
  }

  function saveUsers() {
    console.log("SAVING", activeUsername);
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) {}
    scheduleActiveUserCloudSync();
  }

  function loadBookings() {
    try {
      const raw = localStorage.getItem(BOOKINGS_KEY);
      bookings = raw ? JSON.parse(raw) : [];
    } catch (e) {
      bookings = [];
    }
  }

  function saveBookings() {
    try {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    } catch (e) {}
  }

  function loadPayments() {
    try {
      const raw = localStorage.getItem(PAYMENTS_KEY);
      const rows = raw ? JSON.parse(raw) : [];
      paymentChecklist = rows.map(function (item) {
        return {
          id: item.id,
          name: item.name || "",
          paid: !!item.paid,
          owedAmount: Number.isFinite(Number(item.owedAmount))
            ? Math.max(0, Number(item.owedAmount))
            : 0,
        };
      });
    } catch (e) {
      paymentChecklist = [];
    }
  }

  function savePayments() {
    try {
      localStorage.setItem(PAYMENTS_KEY, JSON.stringify(paymentChecklist));
    } catch (e) {}
  }

  function getSupabaseConfig() {
    return window.ANDRONICUS_CONFIG || {};
  }

  function isSupabaseConfigured() {
    const c = getSupabaseConfig();
    return !!(c.enabled && c.supabaseUrl && c.supabaseAnonKey);
  }

  function hasAdminApiSecret() {
    const c = getSupabaseConfig();
    return !!(c.adminApiSecret && String(c.adminApiSecret).trim().length);
  }

  function getSupabaseClient() {
    if (!isSupabaseConfigured()) return null;
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      console.error("Supabase client library not loaded.");
      return null;
    }
    if (!supabaseClient) {
      const c = getSupabaseConfig();
      supabaseClient = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey);
    }
    return supabaseClient;
  }

  function normalizeCloudUserRow(row) {
    if (!row || !row.username) return null;
    return {
      fullName: String(row.full_name || ""),
      password: String(row.password || ""),
      parentEmail: String(row.parent_email || ""),
      stats: row.stats && typeof row.stats === "object" ? row.stats : {},
    };
  }

  async function fetchCloudUser(username, password) {
    if (!isSupabaseConfigured()) return null;
    const sb = getSupabaseClient();
    if (!sb || !username || !password) return null;
    try {
      const { data, error } = await sb.rpc("student_get_account", {
        p_username: username,
        p_password: password,
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return normalizeCloudUserRow(row);
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  async function upsertCloudUser(username, user) {
    if (!isSupabaseConfigured()) return false;
    const sb = getSupabaseClient();
    if (!sb || !username || !user || !user.password) return false;
    try {
      const { error } = await sb.rpc("student_upsert_account", {
        p_username: username,
        p_password: String(user.password || ""),
        p_full_name: String(user.fullName || ""),
        p_parent_email: String(user.parentEmail || ""),
        p_stats: user.stats && typeof user.stats === "object" ? user.stats : {},
      });
      if (error) throw error;
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }

  function scheduleActiveUserCloudSync() {
    if (!isSupabaseConfigured()) return;
    const user = getActiveUser();
    if (!user || !activeUsername) return;
    if (userCloudSyncTimer) clearTimeout(userCloudSyncTimer);
    if (!userCloudSyncPendingSince) userCloudSyncPendingSince = Date.now();
    // Debounce bursts of saves, but never hold changes back for more than a few seconds.
    const waited = Date.now() - userCloudSyncPendingSince;
    const delay = waited >= USER_CLOUD_SYNC_MAX_WAIT ? 0 : 1200;
    userCloudSyncTimer = setTimeout(function () {
      userCloudSyncTimer = null;
      userCloudSyncPendingSince = 0;
      void flushActiveUserCloudSync();
    }, delay);
  }

  /** Last-chance save when the tab is hidden or closed (keepalive lets the request outlive the page). */
  function flushActiveUserCloudSyncOnExit() {
    if (!userCloudSyncTimer || !isSupabaseConfigured()) return;
    const user = getActiveUser();
    if (!user || !activeUsername || !user.password) return;
    clearTimeout(userCloudSyncTimer);
    userCloudSyncTimer = null;
    userCloudSyncPendingSince = 0;
    const c = getSupabaseConfig();
    try {
      fetch(String(c.supabaseUrl).replace(/\/+$/, "") + "/rest/v1/rpc/student_upsert_account", {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          apikey: c.supabaseAnonKey,
          Authorization: "Bearer " + c.supabaseAnonKey,
        },
        body: JSON.stringify({
          p_username: activeUsername,
          p_password: String(user.password || ""),
          p_full_name: String(user.fullName || ""),
          p_parent_email: String(user.parentEmail || ""),
          p_stats: user.stats && typeof user.stats === "object" ? user.stats : {},
        }),
      }).catch(function () {});
    } catch (e) {}
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flushActiveUserCloudSyncOnExit();
  });
  window.addEventListener("pagehide", flushActiveUserCloudSyncOnExit);

  /**
   * The cloud copy normally wins when a student signs in, but if this device has
   * walked further along a vocabulary path (e.g. the tab closed before syncing),
   * keep the local progress for that level.
   */
  function keepFurthestVocabPath(localUser, cloudUser) {
    if (!localUser || !cloudUser) return cloudUser;
    const localPaths = localUser.stats && localUser.stats.learningHub && localUser.stats.learningHub.vocabPath;
    if (!localPaths || typeof localPaths !== "object") return cloudUser;
    if (!cloudUser.stats || typeof cloudUser.stats !== "object") cloudUser.stats = {};
    if (!cloudUser.stats.learningHub || typeof cloudUser.stats.learningHub !== "object") {
      cloudUser.stats.learningHub = {};
    }
    const cloudHub = cloudUser.stats.learningHub;
    if (!cloudHub.vocabPath || typeof cloudHub.vocabPath !== "object") cloudHub.vocabPath = {};
    Object.keys(localPaths).forEach(function (lvl) {
      const l = localPaths[lvl];
      const c = cloudHub.vocabPath[lvl];
      if (!l) return;
      const lScore = (l.completedLaps || 0) * 1e6 + (l.answered || 0);
      const cScore = c ? (c.completedLaps || 0) * 1e6 + (c.answered || 0) : -1;
      if (lScore > cScore) cloudHub.vocabPath[lvl] = l;
    });
    return cloudUser;
  }

  async function flushActiveUserCloudSync() {
    if (!isSupabaseConfigured()) return;
    const user = getActiveUser();
    if (!user || !activeUsername) return;
    if (userCloudSyncInFlight) {
      userCloudSyncQueued = true;
      return;
    }
    userCloudSyncInFlight = true;
    userCloudSyncQueued = false;
    await upsertCloudUser(activeUsername, user);
    userCloudSyncInFlight = false;
    if (userCloudSyncQueued) {
      userCloudSyncQueued = false;
      await flushActiveUserCloudSync();
    }
  }

  async function fetchAdminStudents() {
    if (adminStudentsLoading) return;
    if (!isSupabaseConfigured()) {
      adminStudentsFetched = true;
      return;
    }
    const sb = getSupabaseClient();
    if (!sb) {
      adminStudentsFetched = true;
      return;
    }
    adminStudentsLoading = true;
    adminStudentsError = "";
    renderAdminPanel();
    try {
      const { data, error } = await sb
        .from("student_accounts")
        .select("username, password, full_name, parent_email, stats");
      if (error) throw error;
      (data || []).forEach(function (row) {
        const normalized = normalizeCloudUserRow(row);
        if (!normalized) return;
        // Keep the active user's local copy so unsynced progress isn't clobbered.
        if (row.username === activeUsername) return;
        users[row.username] = normalized;
      });
    } catch (err) {
      console.error(err);
      adminStudentsError = err && err.message ? err.message : String(err);
    }
    adminStudentsLoading = false;
    adminStudentsFetched = true;
    renderAdminPanel();
    renderAdminPoints();
  }

  async function refreshAdminCloudData() {
    if (!adminUnlocked) return;
    adminStudentsFetched = false;
    if (!isSupabaseConfigured()) {
      if (adminCloudStatus) {
        adminCloudStatus.classList.add("hidden");
        adminCloudStatus.textContent = "";
        adminCloudStatus.style.color = "";
      }
      loadBookings();
      loadPayments();
      renderAdminPanel();
      return;
    }
    if (!hasAdminApiSecret()) {
      if (adminCloudStatus) {
        adminCloudStatus.classList.remove("hidden");
        adminCloudStatus.style.color = "";
        adminCloudStatus.textContent = I18n.t("admin_cloud_no_secret");
      }
      loadBookings();
      loadPayments();
      renderAdminPanel();
      return;
    }
    const sb = getSupabaseClient();
    const secret = getSupabaseConfig().adminApiSecret;
    if (!sb) {
      loadBookings();
      loadPayments();
      renderAdminPanel();
      return;
    }
    if (adminCloudStatus) {
      adminCloudStatus.classList.remove("hidden");
      adminCloudStatus.style.color = "";
      adminCloudStatus.textContent = I18n.t("admin_cloud_syncing");
    }
    try {
      const [bRes, pRes] = await Promise.all([
        sb.rpc("admin_list_bookings", { p_secret: secret }),
        sb.rpc("admin_list_payments", { p_secret: secret }),
      ]);
      if (bRes.error) throw bRes.error;
      if (pRes.error) throw pRes.error;
      bookings = (bRes.data || []).map(function (row) {
        return {
          id: row.id,
          name: row.name,
          phone: row.phone,
          level: row.level,
          slots: row.slots || [],
          createdAt: row.created_at ? new Date(row.created_at).toLocaleString() : "",
        };
      });
      paymentChecklist = (pRes.data || []).map(function (row) {
        return {
          id: row.id,
          name: row.name,
          paid: !!row.paid,
          owedAmount: Number.isFinite(Number(row.owed_amount))
            ? Math.max(0, Number(row.owed_amount))
            : 0,
        };
      });
      if (adminCloudStatus) {
        adminCloudStatus.textContent = I18n.t("admin_cloud_ok");
      }
    } catch (err) {
      console.error(err);
      if (adminCloudStatus) {
        adminCloudStatus.style.color = "#b74848";
        adminCloudStatus.textContent =
          I18n.t("admin_cloud_fail_prefix") + " " + (err.message || String(err));
      }
      loadBookings();
      loadPayments();
    }
    renderAdminPanel();
    void fetchAdminWriting();
    void fetchAdminPoints();
    void fetchAdminCredits();
  }

  function persistActiveUser() {
    try {
      if (activeUsername) localStorage.setItem(ACTIVE_USER_KEY, activeUsername);
      else localStorage.removeItem(ACTIVE_USER_KEY);
    } catch (e) {}
  }

  function getActiveUser() {
    if (!activeUsername || !users[activeUsername]) return null;
    return users[activeUsername];
  }

  function ensureStats(user) {
    if (!user.stats) user.stats = {};
    if (!user.stats.flashcards) user.stats.flashcards = { attempts: 0, correct: 0 };
    if (!user.stats.flashcardsByDeck) user.stats.flashcardsByDeck = {};
    if (!user.stats.flashcardSessions) user.stats.flashcardSessions = [];
    if (!user.stats.quizBest) user.stats.quizBest = {};
    if (!user.stats.quizSessions) user.stats.quizSessions = 0;
    if (!user.stats.quizSessionLog) user.stats.quizSessionLog = [];
    if (!user.stats.completedExercises) user.stats.completedExercises = [];
    if (!user.stats.exerciseCompletionLog) user.stats.exerciseCompletionLog = [];
    if (!user.fullName) user.fullName = "";
    ensureLearningHub(user.stats);
    return user.stats;
  }

  function ensureLearningHub(stats) {
    if (!stats.learningHub) {
      stats.learningHub = {
        streak: 0,
        lastActiveDay: "",
        vocabTopic: {},
        savedWords: [],
        savedFlashcards: [],
        homeworkTasks: {},
        homeworkChecklist: {},
        activityByDay: {},
        onboardingShown: false,
        lastLevel: "",
      };
    }
    const lh = stats.learningHub;
    if (!lh.vocabTopic) lh.vocabTopic = {};
    if (!lh.savedWords) lh.savedWords = [];
    if (!lh.savedFlashcards) lh.savedFlashcards = [];
    if (!lh.homeworkTasks) lh.homeworkTasks = {};
    if (!lh.homeworkChecklist) lh.homeworkChecklist = {};
    if (!lh.homeworkChecklistDates) lh.homeworkChecklistDates = {};
    if (!lh.activityByDay) lh.activityByDay = {};
    if (lh.onboardingShown !== true) lh.onboardingShown = false;
    if (lh.lastLevel == null) lh.lastLevel = "";
    if (!lh.lastCelebratedStreak) lh.lastCelebratedStreak = 0;
    return lh;
  }

  function isoDay(d) {
    return d.toISOString().slice(0, 10);
  }

  function countGrammarCompleted(stats, lvl, exercises) {
    const completedKeys = stats.completedExercises || [];
    let n = 0;
    (exercises || []).forEach(function (ex) {
      if (completedKeys.includes(lvl + " - " + ex.topic)) n += 1;
    });
    return n;
  }

  const WORDGAME_KEY = "andronicus_wordgame_v1";
  /* The French course has its own word wheel (its own rounds and its own saved progress). */
  function wordGameStore(course) {
    return course === "fr"
      ? { key: WORDGAME_KEY + "_fr", field: "wordGameFr" }
      : { key: WORDGAME_KEY, field: "wordGame" };
  }
  function wordGameData(course) {
    return course === "fr" ? window.ANDRONICUS_WORDGAME_FR : window.ANDRONICUS_WORDGAME;
  }
  function readWordGameState(course) {
    const store = wordGameStore(course);
    let local = null;
    try {
      local = JSON.parse(localStorage.getItem(store.key) || "null");
    } catch (e) {
      local = null;
    }
    const user = getActiveUser();
    const remote = user ? ensureLearningHub(ensureStats(user))[store.field] : null;
    if (remote && (!local || (remote.best || 0) >= (local.best || 0))) return remote;
    return local || {};
  }
  function writeWordGameState(st, course) {
    const store = wordGameStore(course);
    const copy = JSON.parse(JSON.stringify(st));
    try {
      localStorage.setItem(store.key, JSON.stringify(copy));
    } catch (e) {}
    const user = getActiveUser();
    if (user) {
      ensureLearningHub(ensureStats(user))[store.field] = copy;
      saveUsers();
    }
    document.querySelectorAll(".learning-hub[data-learning-level]").forEach(function (hub) {
      const lvl = hub.getAttribute("data-learning-level");
      if (learningData[lvl]) refreshLandingCardProgress(hub, lvl, learningData[lvl]);
    });
  }

  const DICTATION_KEY = "andronicus_dictation_v1";
  function dictationSolvedTotal(st) {
    let n = 0;
    Object.keys(st || {}).forEach(function (lvl) {
      const s = st[lvl] || {};
      n += Object.keys(s.solved || {}).length + Object.keys(s.revealed || {}).length;
    });
    return n;
  }
  function readDictationState() {
    let local = null;
    try {
      local = JSON.parse(localStorage.getItem(DICTATION_KEY) || "null");
    } catch (e) {
      local = null;
    }
    const user = getActiveUser();
    const remote = user ? ensureLearningHub(ensureStats(user)).dictation : null;
    if (remote && (!local || dictationSolvedTotal(remote) >= dictationSolvedTotal(local))) return remote;
    return local || {};
  }
  function writeDictationState(st) {
    const copy = JSON.parse(JSON.stringify(st));
    try {
      localStorage.setItem(DICTATION_KEY, JSON.stringify(copy));
    } catch (e) {}
    const user = getActiveUser();
    if (user) {
      ensureLearningHub(ensureStats(user)).dictation = copy;
      saveUsers();
    }
    document.querySelectorAll(".learning-hub[data-learning-level]").forEach(function (hub) {
      const lvl = hub.getAttribute("data-learning-level");
      if (learningData[lvl]) refreshLandingCardProgress(hub, lvl, learningData[lvl]);
    });
  }

  function countHomeworkCompleted(lh, lvl, checklist) {
    const done = (lh.homeworkChecklist && lh.homeworkChecklist[lvl]) || {};
    return (checklist || []).reduce(function (acc, item) {
      return acc + (done[item.id] ? 1 : 0);
    }, 0);
  }

  function landingCardProgressText(tool, lvl, data, stats, lh) {
    if (tool === "grammar") {
      const exercises = data.exercises || [];
      return I18n.t("learning_landing_grammar_progress", {
        n: String(countGrammarCompleted(stats, lvl, exercises)),
        t: String(exercises.length),
      });
    }
    if (tool === "homework") {
      const checklist = data.homeworkChecklist || [];
      return I18n.t("learning_landing_homework_progress", {
        n: String(countHomeworkCompleted(lh, lvl, checklist)),
        t: String(checklist.length),
      });
    }
    if (tool === "words") {
      const course = courseOfLevel(lvl);
      const wg = readWordGameState(course);
      const total = window.AndronicusWordGame ? window.AndronicusWordGame.count(wordGameData(course)) : 0;
      return I18n.t("learning_landing_words_progress", {
        n: String(Math.min((wg.round || 0) + 1, total || 1)),
        t: String(total),
      });
    }
    if (tool === "dictation") {
      const total = window.AndronicusDictation ? window.AndronicusDictation.count(lvl) : 0;
      if (!total) return "";
      const ds = readDictationState()[lvl] || {};
      const n = Math.min(Math.floor(+ds.best || 0) + 1, total);
      return I18n.t("learning_landing_dictation_progress", { n: String(n), t: String(total) });
    }
    if (tool === "flashcards") {
      const n = (stats.flashcardSessions || []).filter(function (s) {
        return s.level === lvl;
      }).length;
      return I18n.t("learning_landing_flashcards_progress", { n: String(n) });
    }
    if (tool === "vocab") {
      const vp = vocabPathProgress(lvl);
      if (!vp) return "";
      if (vp.completed) return I18n.t("vocab_path_card_done");
      return I18n.t("vocab_path_card_progress", { n: String(vp.correct), t: String(vp.total) });
    }
    return "";
  }

  /* Homework is a class-only feature: students unlock it once with the class code. */
  const CLASS_CODE = "123";

  function hasClassAccess() {
    const user = getActiveUser();
    if (!user) return false;
    return ensureLearningHub(ensureStats(user)).classAccess === true;
  }

  function renderHomeworkLock(panel, onUnlocked) {
    // Keep any themed background layer; clear everything else
    Array.from(panel.children).forEach(function (c) {
      if (!/-decor$/.test(c.className)) c.remove();
    });
    const box = document.createElement("div");
    box.className = "hw-lock";
    const icon = document.createElement("div");
    icon.className = "hw-lock__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = AndIcon("lock", "big");
    const title = document.createElement("h3");
    title.className = "hw-lock__title";
    title.textContent = I18n.t("hw_lock_title");
    const text = document.createElement("p");
    text.className = "hw-lock__text";
    text.textContent = I18n.t("hw_lock_text");
    box.appendChild(icon);
    box.appendChild(title);
    box.appendChild(text);

    if (!getActiveUser()) {
      const p = document.createElement("p");
      p.className = "hw-lock__note";
      p.textContent = I18n.t("hw_lock_signin");
      const go = document.createElement("button");
      go.type = "button";
      go.className = "btn-primary hw-lock__btn";
      go.textContent = I18n.t("hw_lock_signin_btn");
      go.addEventListener("click", function () {
        openSection("account");
      });
      box.appendChild(p);
      box.appendChild(go);
    } else {
      const form = document.createElement("form");
      form.className = "hw-lock__form";
      const label = document.createElement("label");
      label.className = "hw-lock__label";
      label.textContent = I18n.t("hw_lock_label");
      const input = document.createElement("input");
      input.type = "password";
      input.className = "hw-lock__input";
      input.autocomplete = "off";
      label.appendChild(input);
      const btn = document.createElement("button");
      btn.type = "submit";
      btn.className = "btn-primary hw-lock__btn";
      btn.textContent = I18n.t("hw_lock_btn");
      const err = document.createElement("p");
      err.className = "form-error hidden";
      err.setAttribute("role", "alert");
      form.appendChild(label);
      form.appendChild(btn);
      form.appendChild(err);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if ((input.value || "").trim() !== CLASS_CODE) {
          err.textContent = I18n.t("hw_lock_wrong");
          err.classList.remove("hidden");
          input.select();
          return;
        }
        const user = getActiveUser();
        if (!user) return;
        ensureLearningHub(ensureStats(user)).classAccess = true;
        saveUsers();
        refreshAllLandingCardProgress();
        if (onUnlocked) onUnlocked();
      });
      box.appendChild(form);
    }

    const join = document.createElement("p");
    join.className = "hw-lock__join";
    const joinText = document.createElement("span");
    joinText.textContent = I18n.t("hw_lock_join") + " ";
    const joinBtn = document.createElement("button");
    joinBtn.type = "button";
    joinBtn.className = "btn-text";
    joinBtn.textContent = I18n.t("hw_lock_join_btn");
    joinBtn.addEventListener("click", function () {
      openSection("booking");
    });
    join.appendChild(joinText);
    join.appendChild(joinBtn);
    box.appendChild(join);
    panel.appendChild(box);
  }

  function refreshLandingCardProgress(root, lvl, data) {
    const user = getActiveUser();
    const stats = user ? ensureStats(user) : null;
    const lh = user ? ensureLearningHub(stats) : null;
    const vocabDone = vocabPathCompleted(lvl);
    root.querySelectorAll('.learning-hub__tab[data-tool="vocab"]').forEach(function (tab) {
      tab.classList.toggle("is-complete", vocabDone);
    });
    root.querySelectorAll(".level-landing__card[data-tool]").forEach(function (card) {
      const tool = card.getAttribute("data-tool");
      if (tool === "vocab") card.classList.toggle("is-complete", vocabDone);
      let prog = card.querySelector(".level-landing__card__progress");
      const text =
        tool === "homework" && !hasClassAccess()
          ? I18n.t("hw_card_locked")
          : tool === "progress"
            ? diveCardText(lvl)
            : tool === "words" || tool === "dictation"
            ? landingCardProgressText(tool, lvl, data, stats, lh)
            : user && stats && lh && tool !== "progress"
              ? landingCardProgressText(tool, lvl, data, stats, lh)
              : "";
      if (!text) {
        if (prog) prog.remove();
        return;
      }
      if (!prog) {
        prog = document.createElement("span");
        prog.className = "level-landing__card__progress";
        card.appendChild(prog);
      }
      prog.textContent = text;
      if (tool === "homework" && !hasClassAccess()) prog.insertBefore(AndIcon.el("lock"), prog.firstChild);
    });
  }

  function refreshAllLandingCardProgress() {
    document.querySelectorAll(".learning-hub").forEach(function (root) {
      const lvl = root.getAttribute("data-learning-level");
      const data = learningData[lvl];
      if (data) refreshLandingCardProgress(root, lvl, data);
    });
  }

  function refreshAllHomeworkPanels() {
    homeworkPanelRenderers.forEach(function (renderFn) {
      renderFn();
    });
    vocabPathRenderers.forEach(function (renderFn) {
      renderFn();
    });
  }

  /* ------------------------------------------------------------------
   * Points. Vocabulary: 1 point per stepping stone (stored in stats.learningHub.vocabPoints).
   * Teacher points (manual or for corrected writing) live in Supabase table point_awards.
   * ------------------------------------------------------------------ */

  const POINTS_REFRESH_MS = 3 * 60 * 1000;
  const POINTS_TOAST_KEY = "andronicus_points_toasted_v1";

  /** Deep Dive state: saved with the student's stats when signed in, in this browser for guests. */
  function readDiveState(course) {
    const user = getActiveUser();
    if (user) {
      const lh = ensureLearningHub(ensureStats(user));
      return (lh.dive && lh.dive[course]) || null;
    }
    try {
      return JSON.parse(localStorage.getItem("andronicus_dive_" + course) || "null");
    } catch (e) {
      return null;
    }
  }
  function writeDiveState(course, st) {
    const user = getActiveUser();
    if (user) {
      const lh = ensureLearningHub(ensureStats(user));
      if (!lh.dive || typeof lh.dive !== "object") lh.dive = {};
      lh.dive[course] = st;
      saveUsers();
      return;
    }
    try {
      localStorage.setItem("andronicus_dive_" + course, JSON.stringify(st));
    } catch (e) {}
  }

  function diveCardText(lvl) {
    const st = readDiveState(courseOfLevel(lvl));
    const d = new Date();
    const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const day = st && st.days && st.days[key];
    if (day && day.done) return I18n.t("dive_card_done", { m: (day.score * 10).toLocaleString(I18n.getLang() === "en" ? "en-GB" : "fr-FR") });
    return I18n.t("dive_card_todo");
  }

  /** Vocabulary points from saved stats. Older progress (before points existed) is counted once. */
  function vocabPointsFromStats(stats) {
    const lh = stats && stats.learningHub;
    if (!lh) return 0;
    if (typeof lh.vocabPoints === "number" && isFinite(lh.vocabPoints)) return Math.max(0, lh.vocabPoints);
    let n = 0;
    const paths = lh.vocabPath || {};
    Object.keys(paths).forEach(function (lvl) {
      const st = paths[lvl];
      if (!st || !learningData[lvl]) return;
      const total = buildVocabBank(lvl).order.length;
      n += Math.max(0, (st.lap || 1) - 1) * total + Math.max(0, st.correct || 0);
    });
    return n;
  }

  function addVocabPoint() {
    const user = getActiveUser();
    if (!user) return;
    const stats = ensureStats(user);
    const lh = ensureLearningHub(stats);
    lh.vocabPoints = vocabPointsFromStats(stats) + 1;
    renderPointsBadge({ bump: true });
  }

  function teacherPointsTotal(awards) {
    return (awards || []).reduce(function (sum, a) {
      return sum + (Number(a.points) || 0);
    }, 0);
  }

  function pointsForSubmission(awards, submissionId) {
    if (!submissionId) return 0;
    const a = (awards || []).find(function (x) {
      return x.submission_id === submissionId;
    });
    return a ? Number(a.points) || 0 : 0;
  }

  function formatPoints(n) {
    const v = Number(n) || 0;
    return Math.abs(v) === 1 ? I18n.t("points_one", { n: String(v) }) : I18n.t("points_many", { n: String(v) });
  }

  function formatSignedPoints(n) {
    const v = Number(n) || 0;
    return (v > 0 ? "+" : "") + formatPoints(v);
  }

  function isMissingFunctionError(err) {
    const m = String((err && (err.message || err.code)) || "");
    return /PGRST202|could not find the function|does not exist/i.test(m);
  }

  /* ---------- Student: data ---------- */

  async function loadStudentPoints(force) {
    const user = getActiveUser();
    if (!user || !activeUsername) {
      pointsState = { user: null, loading: false, loaded: false, awards: [] };
      renderPointsBadge();
      return;
    }
    if (pointsState.user !== activeUsername) {
      pointsState = { user: activeUsername, loading: false, loaded: false, awards: [] };
    }
    if (pointsState.loading || (!force && pointsState.loaded)) return;
    const sb = getSupabaseClient();
    if (!sb) {
      pointsState.loaded = true;
      renderPointsBadge();
      return;
    }
    const username = activeUsername;
    pointsState.loading = true;
    try {
      const { data, error } = await sb.rpc("student_list_points", {
        p_username: username,
        p_password: String(user.password || ""),
      });
      if (error) throw error;
      if (activeUsername !== username) return;
      pointsState.awards = data || [];
    } catch (err) {
      if (!isMissingFunctionError(err)) console.error(err);
    }
    if (activeUsername !== username) return;
    pointsState.loading = false;
    pointsState.loaded = true;
    renderPointsBadge();
    maybeToastNewPoints();
    if (writingEditor && writingEditor.isOpen()) writingEditor.refresh();
  }

  async function markStudentPointsSeen() {
    const user = getActiveUser();
    const sb = getSupabaseClient();
    if (!user || !sb) return;
    const unseen = pointsState.awards.some(function (a) {
      return !a.seen_at;
    });
    if (!unseen) return;
    pointsState.awards.forEach(function (a) {
      if (!a.seen_at) a.seen_at = new Date().toISOString();
    });
    renderPointsBadge();
    try {
      await sb.rpc("student_mark_points_seen", {
        p_username: activeUsername,
        p_password: String(user.password || ""),
      });
    } catch (err) {
      console.error(err);
    }
  }

  /* ---------- Student: corner badge ---------- */

  function readToasted() {
    try {
      return JSON.parse(localStorage.getItem(POINTS_TOAST_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function writeToasted(ids) {
    try {
      localStorage.setItem(POINTS_TOAST_KEY, JSON.stringify(ids.slice(-200)));
    } catch (e) {}
  }

  function awardLabel(a) {
    if (a.source === "writing") return I18n.t("points_from_writing");
    return I18n.t("points_from_teacher");
  }

  function ensurePointsBadge() {
    if (pointsBadge) return pointsBadge;
    const wrap = document.createElement("div");
    wrap.className = "pts hidden";
    wrap.innerHTML =
      '<div class="pts-pop hidden" role="dialog" aria-modal="false">' +
      '  <div class="pts-pop__head"><p class="pts-pop__title"></p><button type="button" class="pts-pop__close" aria-label="×">×</button></div>' +
      '  <p class="pts-pop__total"></p>' +
      '  <dl class="pts-pop__split"></dl>' +
      '  <p class="pts-pop__hist-title"></p>' +
      '  <ul class="pts-pop__list"></ul>' +
      "</div>" +
      '<div class="pts-toast hidden" role="status"></div>' +
      '<button type="button" class="pts-btn" aria-haspopup="dialog">' +
      '  <span class="pts-btn__star" aria-hidden="true">★</span>' +
      '  <span class="pts-btn__num">0</span>' +
      '  <span class="pts-btn__lab"></span>' +
      '  <span class="pts-btn__dot hidden" aria-hidden="true"></span>' +
      "</button>";
    document.body.appendChild(wrap);
    const el = {
      wrap: wrap,
      btn: wrap.querySelector(".pts-btn"),
      num: wrap.querySelector(".pts-btn__num"),
      lab: wrap.querySelector(".pts-btn__lab"),
      dot: wrap.querySelector(".pts-btn__dot"),
      pop: wrap.querySelector(".pts-pop"),
      title: wrap.querySelector(".pts-pop__title"),
      close: wrap.querySelector(".pts-pop__close"),
      total: wrap.querySelector(".pts-pop__total"),
      split: wrap.querySelector(".pts-pop__split"),
      histTitle: wrap.querySelector(".pts-pop__hist-title"),
      list: wrap.querySelector(".pts-pop__list"),
      toast: wrap.querySelector(".pts-toast"),
    };
    let toastTimer = null;

    function open() {
      hideToast();
      renderPointsBadge();
      el.pop.classList.remove("hidden");
      el.btn.setAttribute("aria-expanded", "true");
      void loadStudentPoints(true).then(markStudentPointsSeen);
    }
    function close() {
      el.pop.classList.add("hidden");
      el.btn.setAttribute("aria-expanded", "false");
    }
    function hideToast() {
      if (toastTimer) clearTimeout(toastTimer);
      el.toast.classList.add("hidden");
    }
    el.btn.addEventListener("click", function () {
      if (el.pop.classList.contains("hidden")) open();
      else close();
    });
    el.close.addEventListener("click", close);
    el.toast.addEventListener("click", open);
    document.addEventListener("click", function (e) {
      if (!el.pop.classList.contains("hidden") && !wrap.contains(e.target)) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !el.pop.classList.contains("hidden")) close();
    });

    pointsBadge = {
      el: el,
      close: close,
      toast: function (text) {
        el.toast.textContent = text;
        el.toast.classList.remove("hidden");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(hideToast, 7000);
      },
    };
    return pointsBadge;
  }

  function renderPointsBadge(opts) {
    const user = getActiveUser();
    const b = ensurePointsBadge();
    const el = b.el;
    if (!user) {
      el.wrap.classList.add("hidden");
      b.close();
      return;
    }
    const stats = ensureStats(user);
    const vocab = vocabPointsFromStats(stats);
    const teacher = pointsState.user === activeUsername ? teacherPointsTotal(pointsState.awards) : 0;
    const total = vocab + teacher;
    el.wrap.classList.remove("hidden");
    el.num.textContent = String(total);
    el.lab.textContent = Math.abs(total) === 1 ? I18n.t("points_word_one") : I18n.t("points_word");
    el.btn.setAttribute("aria-label", I18n.t("points_badge_aria", { n: String(total) }));
    const unseen = pointsState.awards.some(function (a) {
      return !a.seen_at;
    });
    el.dot.classList.toggle("hidden", !unseen);
    if (opts && opts.bump) playElementAnimation(el.btn, "pts-bump 0.4s ease");

    el.title.textContent = I18n.t("points_title");
    el.close.setAttribute("aria-label", I18n.t("writing_close"));
    el.total.textContent = formatPoints(total);
    el.split.innerHTML = "";
    [
      [I18n.t("points_split_vocab"), vocab],
      [I18n.t("points_split_teacher"), teacher],
    ].forEach(function (row) {
      const dt = document.createElement("dt");
      dt.textContent = row[0];
      const dd = document.createElement("dd");
      dd.textContent = String(row[1]);
      el.split.appendChild(dt);
      el.split.appendChild(dd);
    });
    el.histTitle.textContent = I18n.t("points_history_title");
    el.list.innerHTML = "";
    const recent = pointsState.awards.slice(0, 8);
    if (!recent.length) {
      const li = document.createElement("li");
      li.className = "pts-pop__empty";
      li.textContent = I18n.t("points_history_empty");
      el.list.appendChild(li);
    }
    recent.forEach(function (a) {
      const li = document.createElement("li");
      li.className = "pts-pop__item" + (a.seen_at ? "" : " is-new");
      const top = document.createElement("div");
      top.className = "pts-pop__item-top";
      const amt = document.createElement("strong");
      amt.className = "pts-pop__amt" + (a.points < 0 ? " is-neg" : "");
      amt.textContent = formatSignedPoints(a.points);
      const src = document.createElement("span");
      src.className = "pts-pop__src";
      src.textContent = awardLabel(a) + " · " + writingFormatDate(a.created_at);
      top.appendChild(amt);
      top.appendChild(src);
      li.appendChild(top);
      if (a.message) {
        const msg = document.createElement("p");
        msg.className = "pts-pop__msg";
        msg.textContent = a.message;
        li.appendChild(msg);
      }
      el.list.appendChild(li);
    });
  }

  function maybeToastNewPoints() {
    const unseen = pointsState.awards.filter(function (a) {
      return !a.seen_at;
    });
    if (!unseen.length) return;
    const toasted = readToasted();
    const fresh = unseen.filter(function (a) {
      return toasted.indexOf(a.id) < 0;
    });
    if (!fresh.length) return;
    writeToasted(toasted.concat(fresh.map(function (a) {
      return a.id;
    })));
    const sum = teacherPointsTotal(fresh);
    const first = fresh[0];
    const text =
      fresh.length === 1 && first.message
        ? I18n.t("points_toast_msg", { pts: formatSignedPoints(sum), msg: first.message })
        : I18n.t("points_toast", { pts: formatSignedPoints(sum) });
    ensurePointsBadge().toast(text);
  }

  function syncPointsForActiveUser() {
    if (pointsState.user !== activeUsername) {
      pointsState = { user: activeUsername || null, loading: false, loaded: false, awards: [] };
    }
    renderPointsBadge();
    if (activeUsername) void loadStudentPoints(false);
  }

  setInterval(function () {
    if (activeUsername && document.visibilityState === "visible") void loadStudentPoints(true);
  }, POINTS_REFRESH_MS);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && activeUsername) void loadStudentPoints(true);
  });


  /* ------------------------------------------------------------------
   * Leaderboard: one list for all levels, ranked by total points.
   * Data comes from the Supabase function student_leaderboard (logged-in students only).
   * ------------------------------------------------------------------ */

  let leaderboardCache = { at: 0, user: null, rows: null, error: "" };
  const LEADERBOARD_MAX_AGE_MS = 30 * 1000;

  async function fetchLeaderboard(force) {
    const user = getActiveUser();
    if (!user || !activeUsername) return { rows: null, error: "signin" };
    if (
      !force &&
      leaderboardCache.user === activeUsername &&
      leaderboardCache.rows &&
      Date.now() - leaderboardCache.at < LEADERBOARD_MAX_AGE_MS
    ) {
      return leaderboardCache;
    }
    const sb = getSupabaseClient();
    if (!sb) return { rows: null, error: "offline" };
    // Push this student's latest points first so their own row is up to date.
    if (userCloudSyncTimer) {
      clearTimeout(userCloudSyncTimer);
      userCloudSyncTimer = null;
      userCloudSyncPendingSince = 0;
      await flushActiveUserCloudSync();
    }
    const username = activeUsername;
    try {
      const { data, error } = await sb.rpc("student_leaderboard", {
        p_username: username,
        p_password: String(user.password || ""),
      });
      if (error) throw error;
      leaderboardCache = { at: Date.now(), user: username, rows: data || [], error: "" };
    } catch (err) {
      if (!isMissingFunctionError(err)) console.error(err);
      leaderboardCache = {
        at: 0,
        user: username,
        rows: null,
        error: isMissingFunctionError(err) ? "missing" : "load",
      };
    }
    return leaderboardCache;
  }

  /* ---------- Leaderboard profile: chosen name + character (stats.profile) ----------
   * Saved in the student's stats, so it syncs to Supabase with everything else;
   * the student_leaderboard SQL function (20261113120000_leaderboard_profiles.sql) shows them. */
  const DISPLAY_NAME_MAX = 20;
  const DISPLAY_NAME_BLOCKED = /(merde|putain|connard|connasse|encul|salope|pute|bite|couille|nique|fuck|shit|bitch|cunt|dick|pussy|asshole|bastard|nazi|hitler|sexe|porn)/i;

  function getProfile(user) {
    const stats = user ? ensureStats(user) : null;
    const prof = stats && stats.profile && typeof stats.profile === "object" ? stats.profile : {};
    return {
      displayName: typeof prof.displayName === "string" ? prof.displayName : "",
      avatar: prof.avatar && typeof prof.avatar === "object" ? window.AndAvatar.normalize(prof.avatar) : null,
    };
  }

  /** Tidies a chosen name; returns { name } or { error: i18n key }. */
  function cleanDisplayName(raw) {
    const name = String(raw || "")
      .replace(/\s+/g, " ")
      .trim();
    if (!name) return { name: "" }; // empty = go back to the automatic name
    if (name.length < 2) return { error: "profile_name_short" };
    if (name.length > DISPLAY_NAME_MAX) return { error: "profile_name_long" };
    if (!/^[\p{L}\p{N} ._'’-]+$/u.test(name)) return { error: "profile_name_chars" };
    if (DISPLAY_NAME_BLOCKED.test(name.replace(/[^\p{L}]/gu, ""))) return { error: "profile_name_rude" };
    return { name: name };
  }

  function saveProfile(displayName, avatar) {
    const user = getActiveUser();
    if (!user) return;
    const stats = ensureStats(user);
    stats.profile = {
      displayName: displayName || "",
      avatar: avatar ? window.AndAvatar.normalize(avatar) : null,
    };
    saveUsers();
    leaderboardCache = { at: 0, user: null, rows: null, error: "" }; // show the change next time
  }

  /** The character to draw for a leaderboard row (own row uses the local, just-saved choice). */
  function leaderboardAvatar(r) {
    if (r.is_me) {
      const mine = getProfile(getActiveUser()).avatar;
      if (mine) return mine;
    }
    if (r.avatar && typeof r.avatar === "object" && r.avatar.animal) return r.avatar;
    return window.AndAvatar.forName(r.display_name);
  }

  // Extra players shown on the student leaderboard alongside real accounts.
  // Display only: they are not stored in Supabase and do not appear in the admin panel.
  const LEADERBOARD_FILLERS = [
    { display_name: "Léa M.", level: "intermediate", points: 497, avatar: { animal: "fox", bg: "#e3dcf4", hat: "beret", eyes: "round", neck: "none" } },
    { display_name: "Hugo B.", level: "beginner", points: 472, avatar: { animal: "bear", bg: "#d6eadf", hat: "cap", eyes: "none", neck: "scarf" } },
    { display_name: "Chloé D.", level: "advanced", points: 458, avatar: { animal: "cat", bg: "#f3d6df", hat: "none", eyes: "sunglasses", neck: "none" } },
    { display_name: "Lucas R.", level: "intermediate", points: 436, avatar: { animal: "dog", bg: "#cfe0f1", hat: "headphones", eyes: "none", neck: "bowtie" } },
    { display_name: "Camille L.", level: "beginner", points: 419, avatar: { animal: "rabbit", bg: "#f3ecc8", hat: "none", eyes: "square", neck: "scarf" } },
    { display_name: "Théo G.", level: "advanced", points: 404, avatar: { animal: "lion", bg: "#d4e9ee", hat: "crown", eyes: "none", neck: "medal" } },
    { display_name: "Manon P.", level: "intermediate", points: 386, avatar: { animal: "panda", bg: "#f6dccb", hat: "beanie", eyes: "none", neck: "scarf" } },
    { display_name: "Nathan F.", level: "advanced", points: 361, avatar: { animal: "koala", bg: "#e2e5ea", hat: "grad", eyes: "round", neck: "tie" } },
    { display_name: "Inès K.", level: "beginner", points: 342, avatar: { animal: "cat", bg: "#d6eadf", hat: "beret", eyes: "none", neck: "medal" } },
    { display_name: "Louis V.", level: "intermediate", points: 317, avatar: { animal: "dog", bg: "#f3ecc8", hat: "cap", eyes: "sunglasses", neck: "none" } },
    { display_name: "Jade S.", level: "advanced", points: 293, avatar: { animal: "fox", bg: "#cfe0f1", hat: "none", eyes: "monocle", neck: "bowtie" } },
    { display_name: "Gabriel T.", level: "beginner", points: 268, avatar: { animal: "bear", bg: "#e3dcf4", hat: "tophat", eyes: "none", neck: "tie" } },
    { display_name: "Zoé A.", level: "intermediate", points: 241, avatar: { animal: "rabbit", bg: "#d4e9ee", hat: "headphones", eyes: "round", neck: "none" } },
    { display_name: "Arthur N.", level: "beginner", points: 215, avatar: { animal: "lion", bg: "#f3d6df", hat: "beanie", eyes: "square", neck: "scarf" } },
  ];

  /** Merges the filler players into the real rows and re-ranks everyone by points. */
  function withLeaderboardFillers(rows) {
    if (!Array.isArray(rows)) return rows;
    const merged = rows.concat(
      LEADERBOARD_FILLERS.map(function (f) {
        return { display_name: f.display_name, level: f.level, points: f.points, is_me: false, avatar: f.avatar || null };
      })
    );
    merged.sort(function (a, b) {
      return (Number(b.points) || 0) - (Number(a.points) || 0);
    });
    merged.forEach(function (r) {
      const pts = Number(r.points) || 0;
      r.rank = 1 + merged.filter(function (o) { return (Number(o.points) || 0) > pts; }).length;
    });
    return merged;
  }

  function mountLeaderboard(panel) {
    panel.innerHTML = "";
    const shell = document.createElement("div");
    shell.className = "lb";
    shell.innerHTML =
      '<div class="lb-head">' +
      '  <div><h3 class="lb-title"></h3><p class="lb-sub"></p></div>' +
      '  <button type="button" class="flashcard-btn lb-refresh"></button>' +
      "</div>" +
      '<p class="lb-me hidden"></p>' +
      '<p class="lb-msg hidden"></p>' +
      '<ol class="lb-list"></ol>';
    panel.appendChild(shell);
    const el = {
      title: shell.querySelector(".lb-title"),
      sub: shell.querySelector(".lb-sub"),
      refresh: shell.querySelector(".lb-refresh"),
      me: shell.querySelector(".lb-me"),
      msg: shell.querySelector(".lb-msg"),
      list: shell.querySelector(".lb-list"),
    };
    let state = { rows: null, error: "", loading: false };

    function medal(rank) {
      return rank >= 1 && rank <= 3 ? AndIcon.rank(rank) : "";
    }

    function render() {
      el.title.textContent = I18n.t("lb_title");
      el.sub.textContent = I18n.t("lb_sub");
      el.refresh.textContent = I18n.t("lb_refresh");
      el.refresh.disabled = state.loading;
      el.list.innerHTML = "";
      el.me.classList.add("hidden");
      let msg = "";
      if (!getActiveUser()) msg = I18n.t("lb_signin");
      else if (state.loading && !state.rows) msg = I18n.t("admin_writing_loading");
      else if (state.error === "missing") msg = I18n.t("lb_missing");
      else if (state.error) msg = I18n.t("lb_error");
      else if (state.rows && !state.rows.length) msg = I18n.t("lb_empty");
      el.msg.textContent = msg;
      el.msg.classList.toggle("hidden", !msg);
      el.refresh.classList.toggle("hidden", !getActiveUser());
      if (msg || !state.rows) return;

      const total = state.rows.length;
      state.rows.forEach(function (r) {
        const li = document.createElement("li");
        li.className = "lb-row" + (r.is_me ? " is-me" : "") + (r.rank <= 3 ? " is-top" : "");
        const rank = document.createElement("span");
        rank.className = "lb-rank";
        const badge = medal(r.rank);
        if (badge) rank.innerHTML = badge;
        else rank.textContent = String(r.rank);
        rank.setAttribute("aria-label", I18n.t("lb_rank_aria", { n: String(r.rank) }));
        const face = document.createElement("span");
        face.className = "lb-avatar";
        face.setAttribute("aria-hidden", "true");
        face.innerHTML = window.AndAvatar.svg(leaderboardAvatar(r));
        const name = document.createElement("span");
        name.className = "lb-name";
        const myName = r.is_me ? getProfile(getActiveUser()).displayName : "";
        name.textContent = (myName || r.display_name) + (r.is_me ? " " + I18n.t("lb_you") : "");
        const lvl = document.createElement("span");
        lvl.className = "lb-level" + (r.level ? " lb-level--" + r.level : "");
        lvl.textContent = r.level ? I18n.t("level_" + r.level) : "—";
        if (r.level) lvl.className = "lb-level lb-level--" + baseLevelOf(r.level);
        const pts = document.createElement("span");
        pts.className = "lb-pts";
        pts.textContent = formatPoints(r.points);
        li.appendChild(rank);
        li.appendChild(face);
        li.appendChild(name);
        li.appendChild(lvl);
        li.appendChild(pts);
        el.list.appendChild(li);
        if (r.is_me) {
          const ordinal = I18n.getLang() === "fr" ? (r.rank === 1 ? "1er" : r.rank + "e") : "#" + r.rank;
          el.me.textContent = I18n.t("lb_me", { rank: ordinal, total: String(total), pts: formatPoints(r.points) });
          el.me.classList.remove("hidden");
        }
      });
    }

    async function load(force) {
      if (!getActiveUser()) {
        state = { rows: null, error: "", loading: false };
        render();
        return;
      }
      state.loading = true;
      render();
      const res = await fetchLeaderboard(force);
      state = { rows: withLeaderboardFillers(res.rows), error: res.error || "", loading: false };
      render();
    }

    el.refresh.addEventListener("click", function () {
      void load(true);
    });

    render();
    return { render: render, load: load };
  }

  /* ---------- Admin: points ---------- */

  async function fetchAdminPoints() {
    if (!adminUnlocked || adminPoints.loading) return;
    const sb = getSupabaseClient();
    if (!sb || !hasAdminApiSecret()) {
      adminPoints.loaded = true;
      adminPoints.error = I18n.t("admin_points_no_cloud");
      renderAdminPoints();
      return;
    }
    adminPoints.loading = true;
    try {
      const { data, error } = await sb.rpc("admin_list_points", { p_secret: adminWritingSecret() });
      if (error) throw error;
      adminPoints.awards = data || [];
      adminPoints.error = "";
    } catch (err) {
      console.error(err);
      adminPoints.error = isMissingFunctionError(err)
        ? I18n.t("admin_points_missing_sql")
        : I18n.t("admin_writing_failed", { err: (err && err.message) || String(err) });
    }
    adminPoints.loading = false;
    adminPoints.loaded = true;
    renderAdminPoints();
  }

  async function adminAwardPoints(username, points, message, submissionId) {
    const sb = getSupabaseClient();
    if (!sb || !hasAdminApiSecret()) throw new Error(I18n.t("admin_points_no_cloud"));
    const { error } = await sb.rpc("admin_award_points", {
      p_secret: adminWritingSecret(),
      p_username: username,
      p_points: points,
      p_message: message || "",
      p_submission_id: submissionId || null,
    });
    if (error) throw error;
  }

  function adminPointsRows() {
    const teacherBy = {};
    adminPoints.awards.forEach(function (a) {
      teacherBy[a.username] = (teacherBy[a.username] || 0) + (Number(a.points) || 0);
    });
    const names = {};
    Object.keys(users).forEach(function (u) {
      names[u] = true;
    });
    Object.keys(teacherBy).forEach(function (u) {
      names[u] = true;
    });
    return Object.keys(names)
      .map(function (u) {
        const usr = users[u];
        const vocab = usr ? vocabPointsFromStats(usr.stats || {}) : 0;
        const teacher = teacherBy[u] || 0;
        return {
          username: u,
          name: (usr && (usr.fullName || "").trim()) || u,
          vocab: vocab,
          teacher: teacher,
          total: vocab + teacher,
        };
      })
      .sort(function (a, b) {
        return b.total - a.total || a.name.localeCompare(b.name);
      });
  }

  function renderAdminPoints() {
    const host = document.getElementById("admin-points-content");
    if (!host || !adminUnlocked) return;
    const tab = document.getElementById("admin-points-tab");
    if (tab && tab.classList.contains("hidden")) return;
    const keep = {
      user: (host.querySelector(".admin-points-user") || {}).value,
      pts: (host.querySelector(".admin-points-amount") || {}).value,
      msg: (host.querySelector(".admin-points-msg") || {}).value,
    };
    host.innerHTML = "";
    const rows = adminPointsRows();

    // Send points
    const form = document.createElement("form");
    form.className = "account-card account-card--admin admin-points-form";
    const h = document.createElement("h3");
    h.textContent = I18n.t("admin_points_send_heading");
    form.appendChild(h);
    if (adminPoints.error) {
      const err = document.createElement("p");
      err.className = "form-error";
      err.textContent = adminPoints.error;
      form.appendChild(err);
    }
    const grid = document.createElement("div");
    grid.className = "admin-points-form__grid";
    const userLab = document.createElement("label");
    userLab.textContent = I18n.t("admin_points_student");
    const sel = document.createElement("select");
    sel.className = "admin-points-user";
    const opt0 = document.createElement("option");
    opt0.value = "";
    opt0.textContent = I18n.t("admin_points_choose");
    sel.appendChild(opt0);
    rows
      .slice()
      .sort(function (a, b) {
        return a.name.localeCompare(b.name);
      })
      .forEach(function (r) {
        const o = document.createElement("option");
        o.value = r.username;
        o.textContent = r.name === r.username ? r.name : r.name + " (" + r.username + ")";
        sel.appendChild(o);
      });
    sel.value = keep.user || "";
    userLab.appendChild(sel);
    const ptsLab = document.createElement("label");
    ptsLab.textContent = I18n.t("admin_points_amount");
    const pts = document.createElement("input");
    pts.type = "number";
    pts.step = "1";
    pts.min = "-10000";
    pts.max = "10000";
    pts.className = "admin-points-amount";
    pts.value = keep.pts || "10";
    ptsLab.appendChild(pts);
    grid.appendChild(userLab);
    grid.appendChild(ptsLab);
    form.appendChild(grid);
    const msgLab = document.createElement("label");
    msgLab.className = "admin-points-msg-label";
    msgLab.textContent = I18n.t("admin_points_message");
    const msg = document.createElement("textarea");
    msg.className = "admin-points-msg";
    msg.rows = 3;
    msg.maxLength = 2000;
    msg.placeholder = I18n.t("admin_points_message_ph");
    msg.value = keep.msg || "";
    msgLab.appendChild(msg);
    form.appendChild(msgLab);
    const hint = document.createElement("p");
    hint.className = "field-hint";
    hint.textContent = I18n.t("admin_points_hint");
    form.appendChild(hint);
    const send = document.createElement("button");
    send.type = "submit";
    send.className = "btn-primary";
    send.textContent = I18n.t("admin_points_send");
    form.appendChild(send);
    const status = document.createElement("p");
    status.className = "field-hint admin-points-status";
    status.setAttribute("aria-live", "polite");
    status.textContent = adminPoints.flash || "";
    adminPoints.flash = "";
    form.appendChild(status);
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const username = sel.value;
      const n = Math.trunc(Number(pts.value));
      if (!username) {
        status.textContent = I18n.t("admin_points_need_student");
        return;
      }
      if (!n || !isFinite(n) || Math.abs(n) > 10000) {
        status.textContent = I18n.t("admin_points_need_amount");
        return;
      }
      const row = rows.find(function (r) {
        return r.username === username;
      });
      if (!window.confirm(I18n.t("admin_points_confirm", { pts: formatSignedPoints(n), name: row ? row.name : username }))) {
        return;
      }
      send.disabled = true;
      status.textContent = I18n.t("writing_saving");
      try {
        await adminAwardPoints(username, n, msg.value.trim(), null);
        msg.value = "";
        adminPoints.flash = I18n.t("admin_points_sent", { pts: formatSignedPoints(n), name: row ? row.name : username });
        await fetchAdminPoints();
      } catch (err) {
        console.error(err);
        status.textContent = I18n.t("admin_writing_failed", { err: (err && err.message) || String(err) });
        send.disabled = false;
      }
    });
    host.appendChild(form);

    // Everyone's points
    const card = document.createElement("div");
    card.className = "account-card account-card--admin";
    const h2 = document.createElement("h3");
    h2.textContent = I18n.t("admin_points_table_heading");
    card.appendChild(h2);
    if ((!adminPoints.loaded || adminStudentsLoading) && !rows.length) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("admin_writing_loading");
      card.appendChild(p);
    } else if (!rows.length) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("admin_writing_empty");
      card.appendChild(p);
    } else {
      const wrap = document.createElement("div");
      wrap.className = "admin-table-scroll";
      const table = document.createElement("table");
      table.className = "admin-table admin-points-table";
      const thead = document.createElement("thead");
      const htr = document.createElement("tr");
      ["admin_lb_col_rank", "admin_writing_col_student", "admin_points_col_vocab", "admin_points_col_teacher", "admin_points_col_total", "admin_col_actions"].forEach(function (k) {
        const th = document.createElement("th");
        th.textContent = I18n.t(k);
        htr.appendChild(th);
      });
      thead.appendChild(htr);
      table.appendChild(thead);
      const tbody = document.createElement("tbody");
      rows.forEach(function (r, i) {
        const tr = document.createElement("tr");
        [String(i + 1), r.name, String(r.vocab), String(r.teacher), String(r.total)].forEach(function (txt, ci) {
          const td = document.createElement("td");
          td.textContent = txt;
          if (ci === 4) td.className = "admin-points-table__total";
          if (ci === 1 && r.name !== r.username) {
            const small = document.createElement("span");
            small.className = "admin-points-table__user";
            small.textContent = r.username;
            td.appendChild(small);
          }
          tr.appendChild(td);
        });
        const act = document.createElement("td");
        const give = document.createElement("button");
        give.type = "button";
        give.className = "flashcard-btn";
        give.textContent = I18n.t("admin_points_give");
        give.addEventListener("click", function () {
          sel.value = r.username;
          form.scrollIntoView({ behavior: "smooth", block: "start" });
          pts.focus();
        });
        act.appendChild(give);
        tr.appendChild(act);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      card.appendChild(wrap);
    }
    host.appendChild(card);

    // History
    const histCard = document.createElement("div");
    histCard.className = "account-card account-card--admin";
    const h3 = document.createElement("h3");
    h3.textContent = I18n.t("admin_points_history_heading");
    histCard.appendChild(h3);
    const awards = adminPoints.awards.slice(0, 40);
    if (!awards.length) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = adminPoints.loaded ? I18n.t("admin_writing_empty") : I18n.t("admin_writing_loading");
      histCard.appendChild(p);
    } else {
      const list = document.createElement("ul");
      list.className = "admin-points-history";
      awards.forEach(function (a) {
        const li = document.createElement("li");
        const usr = users[a.username];
        const who = (usr && (usr.fullName || "").trim()) || a.username;
        const top = document.createElement("div");
        top.className = "admin-points-history__top";
        const amt = document.createElement("strong");
        amt.className = "pts-pop__amt" + (a.points < 0 ? " is-neg" : "");
        amt.textContent = formatSignedPoints(a.points);
        const meta = document.createElement("span");
        meta.className = "admin-points-history__meta";
        meta.textContent =
          who + " · " + awardLabel(a) + " · " + writingFormatDate(a.created_at) + " · " +
          I18n.t(a.seen_at ? "admin_points_seen" : "admin_points_unseen");
        const del = document.createElement("button");
        del.type = "button";
        del.className = "btn-text admin-points-history__del";
        del.textContent = I18n.t("admin_points_undo");
        del.addEventListener("click", async function () {
          if (!window.confirm(I18n.t("admin_points_undo_confirm", { pts: formatSignedPoints(a.points), name: who }))) return;
          try {
            const { error } = await getSupabaseClient().rpc("admin_delete_points", {
              p_secret: adminWritingSecret(),
              p_id: a.id,
            });
            if (error) throw error;
            await fetchAdminPoints();
          } catch (err) {
            console.error(err);
            window.alert(I18n.t("admin_writing_failed", { err: (err && err.message) || String(err) }));
          }
        });
        top.appendChild(amt);
        top.appendChild(meta);
        top.appendChild(del);
        li.appendChild(top);
        if (a.message) {
          const m = document.createElement("p");
          m.className = "admin-points-history__msg";
          m.textContent = a.message;
          li.appendChild(m);
        }
        list.appendChild(li);
      });
      histCard.appendChild(list);
    }
    host.appendChild(histCard);
  }

  /* ------------------------------------------------------------------
   * Vocabulary: stepping-stone path.
   * Every word of the level (from its flashcard decks) is one stone, ordered
   * from easiest to hardest. A correct answer moves the student on; a wrong
   * answer sends the word to the back of the line. Answering every word once
   * completes the lap (the section turns green); the next lap repeats them.
   * ------------------------------------------------------------------ */

  const VOCAB_PATH_SESSION_SIZE = 20;
  const VOCAB_PATH_WINDOW_BEFORE = 3;
  const VOCAB_PATH_WINDOW_AFTER = 5;
  const vocabBankCache = {};
  const vocabGuestState = {};
  const vocabStreakBumped = {};

  function vocabNormalize(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/\([^)]*\)/g, " ")
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function vocabSimilarity(a, b) {
    const x = vocabNormalize(a);
    const y = vocabNormalize(b);
    if (!x.length || !y.length) return 0;
    if (x === y) return 1;
    let prev = [];
    for (let j = 0; j <= y.length; j += 1) prev.push(j);
    for (let i = 1; i <= x.length; i += 1) {
      const cur = [i];
      for (let j = 1; j <= y.length; j += 1) {
        cur.push(
          Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
        );
      }
      prev = cur;
    }
    return 1 - prev[y.length] / Math.max(x.length, y.length);
  }

  /** Small deterministic hash so a word keeps the same question style within a lap. */
  function vocabHash(s) {
    let h = 2166136261;
    const str = String(s);
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function buildVocabBank(level) {
    if (vocabBankCache[level]) return vocabBankCache[level];
    const decks = (learningData[level] && learningData[level].flashcards) || {};
    const words = [];
    const byKey = {};
    Object.keys(decks).forEach(function (deckName, deckIndex) {
      if (deckName === "Master 1000" || deckName === IRREGULAR_DECK_NAME) return;
      (decks[deckName] || []).forEach(function (card, idx) {
        if (!card || !card.front || !card.back) return;
        const en = String(card.front).trim();
        const fr = String(card.back).trim();
        const key = vocabNormalize(en);
        if (!key || byKey[key]) return;
        // Identical in both languages (e.g. "Menu" = "Menu") – nothing to learn.
        if (key === vocabNormalize(fr)) return;
        const wordCount = en.split(/\s+/).length;
        const sim = vocabSimilarity(en, fr);
        // Short, single words and French look-alikes first; long phrases last.
        const score = en.length * (1 - 0.6 * sim) + 4 * (wordCount - 1) + deckIndex * 0.8 + idx * 0.01;
        const w = { key: key, en: en, fr: fr, deck: deckName, len: en.length, score: score };
        byKey[key] = w;
        words.push(w);
      });
    });
    const order = words
      .slice()
      .sort(function (a, b) {
        return a.score - b.score;
      })
      .map(function (w) {
        return w.key;
      });
    const rank = {};
    order.forEach(function (k, i) {
      rank[k] = i;
    });
    const bank = {
      level: baseLevelOf(level),
      course: courseOfLevel(level),
      words: words,
      byKey: byKey,
      order: order,
      rank: rank,
      sig: order.length + "|" + (order[0] || "") + "|" + (order[order.length - 1] || ""),
    };
    vocabBankCache[level] = bank;
    return bank;
  }

  function freshVocabPathState(bank) {
    return {
      v: 1,
      sig: bank.sig,
      lap: 1,
      pos: 0,
      back: [],
      correct: 0,
      wrong: 0,
      lapDone: false,
      completedLaps: 0,
      completedAt: "",
      answered: 0,
      sessionCorrect: 0,
      sessionAnswered: 0,
    };
  }

  function getVocabPathState(level) {
    const bank = buildVocabBank(level);
    const user = getActiveUser();
    let holder;
    if (user) {
      const lh = ensureLearningHub(ensureStats(user));
      if (!lh.vocabPath || typeof lh.vocabPath !== "object") lh.vocabPath = {};
      holder = lh.vocabPath;
    } else {
      holder = vocabGuestState;
    }
    let st = holder[level];
    if (!st || st.v !== 1) {
      st = freshVocabPathState(bank);
      holder[level] = st;
    }
    if (st.sig !== bank.sig) {
      // The word list changed since this was saved: keep progress, drop words that no longer exist.
      st.sig = bank.sig;
      st.pos = Math.min(st.pos || 0, bank.order.length);
      st.back = (st.back || []).filter(function (k) {
        return !!bank.byKey[k];
      });
      st.correct = Math.min(st.correct || 0, bank.order.length);
    }
    if (!Array.isArray(st.back)) st.back = [];
    return st;
  }

  function vocabPathCompleted(level) {
    const user = getActiveUser();
    if (!user) return false;
    const lh = ensureLearningHub(ensureStats(user));
    const st = lh.vocabPath && lh.vocabPath[level];
    return !!(st && st.completedLaps > 0);
  }

  function vocabPathProgress(level) {
    const user = getActiveUser();
    if (!user) return null;
    const lh = ensureLearningHub(ensureStats(user));
    const st = lh.vocabPath && lh.vocabPath[level];
    const total = buildVocabBank(level).order.length;
    return {
      correct: st ? st.correct || 0 : 0,
      total: total,
      completed: !!(st && st.completedLaps > 0),
      lap: st ? st.lap || 1 : 1,
    };
  }

  function vocabPathHeadKey(st, bank) {
    if (st.pos < bank.order.length) return { key: bank.order[st.pos], from: "main" };
    if (st.back.length) return { key: st.back[0], from: "back" };
    return null;
  }

  /** 0 → very first stone, 1 → hardest word of the level. */
  function vocabDifficulty(bank, key) {
    const n = bank.order.length;
    if (n < 2) return 0;
    return (bank.rank[key] || 0) / (n - 1);
  }

  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  /* Words that mean (nearly) the same thing, so they must never be wrong options for each other. */
  const VOCAB_SYNONYM_GROUPS = [
    ["Hello", "Good morning"],
    ["Nice to meet you", "Pleased to meet you"],
    ["See you later", "See you soon", "See you around", "Speak soon"],
    ["Help!", "I need help"],
    ["Key", "Keys"],
    ["Tired", "I'm tired"],
    ["Break time", "Recess"],
    ["Test", "Exam"],
    ["Homework diary", "Notebook"],
    ["Door mat", "Welcome mat"],
    ["Smoke alarm", "Smoke detector battery"],
    ["Bill", "Bills"],
    ["Championship", "League", "League table"],
    ["Pay attention", "Watch out!", "Be careful"],
    ["Keep pace", "Keep up with"],
    ["Run short of", "Run out of"],
    ["Take responsibility", "Face the music", "Take charge of"],
    ["Meet halfway", "Find common ground", "Reach consensus", "Strike a balance", "Strike a deal"],
    ["Hold on", "Hang on", "Wait a minute"],
    ["Carry on", "Go on"],
    ["Give out", "Hand out"],
    ["Figure out", "Work out", "Catch on", "Find out"],
    ["Cut down on", "Cut out"],
    ["Fill in", "Fill out"],
    ["Catch up", "Catch up with"],
    ["By contrast", "On the other hand...", "Whereas"],
    ["Consequently", "Hence"],
    ["In other words", "That is to say"],
    ["On balance", "To sum up"],
    ["Furthermore", "Moreover"],
    // Intermediate (new decks)
    ["Boss", "Manager", "Team leader"],
    ["Salary", "Wages"],
    ["Colleague", "Employee"],
    ["Self-employed", "Small business"],
    ["To get up", "To wake up"],
    ["Tidy", "Clean"],
    ["Messy", "Dirty"],
    ["Leftovers", "Food waste"],
    ["Groceries", "Shopping list", "To do the shopping"],
    ["Hobby", "Free time"],
    ["To train", "To get fit", "To keep fit"],
    ["Concert", "Live music", "Festival"],
    ["Ticket", "Queue for tickets"],
    ["In my opinion", "I think that", "From my point of view", "Personally", "It seems to me that"],
    ["I totally agree", "Exactly!"],
    ["However", "Although", "Whereas", "On the other hand...", "Even if"],
    ["So", "Therefore", "As a result"],
    ["In addition", "Also"],
    ["Finally", "In conclusion", "To sum up", "Overall"],
    ["Actually", "In fact"],
    ["It depends", "It depends on..."],
    ["I'm against", "I don't agree at all"],
    ["Pros and cons", "Advantages and disadvantages"],
    ["So far", "For the time being"],
    ["To fix", "To repair"],
    ["Make money", "Raise money"],
    ["Lose your temper", "Have an argument"],
    // Advanced (new decks)
    ["Nevertheless", "Nonetheless", "Having said that"],
    ["Furthermore", "Moreover"],
    ["Consequently", "Hence", "Thus", "Thereby"],
    ["On balance", "All in all", "By and large"],
    ["As far as I'm concerned", "I'd argue that", "I'm inclined to think", "It strikes me that"],
    ["I couldn't agree more", "Fair enough", "I take your point, but"],
    ["Despite", "In spite of the fact that", "Whereas"],
    ["Arguably", "Admittedly", "Undeniably"],
    ["Apparently", "Allegedly", "Supposedly"],
    ["Essentially", "Primarily", "Ultimately", "Eventually"],
    ["It goes without saying", "Needless to say"],
    ["To find common ground", "To reach a compromise"],
    ["To be laid off", "To go bust", "Bankruptcy"],
    ["Strike", "To go on strike"],
    ["Profit", "Revenue", "Turnover"],
    ["Bonus", "Perks"],
    ["Merger", "Takeover"],
    ["Workload", "Burnout"],
    ["Global warming", "Climate change"],
    ["Fake news", "Propaganda"],
    ["Affordable housing", "Social housing", "Housing crisis"],
    ["Protest", "Demonstrator"],
    ["Trial", "Court"],
    ["Survey", "Statistics", "Public opinion"],
    ["To tackle", "To address", "To cope with", "To overcome"],
    ["To achieve", "To accomplish"],
    ["To persuade", "To convince", "To urge"],
    ["To boost", "To enhance", "To foster"],
    ["To curb", "To restrict", "To tighten"],
    ["To hinder", "To undermine"],
    ["To reveal", "To disclose"],
    ["To soar", "To spread"],
    ["To imply", "To infer"],
    ["To assess", "To estimate"],
    ["To postpone", "To cancel"],
    ["To come up with", "To put forward"],
    ["Thorough", "Meticulous"],
    ["Eager", "Keen"],
    ["Reluctant", "Hesitant"],
    ["Tricky", "Challenging", "Daunting"],
    ["Rewarding", "Worthwhile"],
    ["Crucial", "Significant", "Considerable"],
    ["Outrageous", "Appalling"],
    ["Reliable", "Trustworthy"],
    ["Consistent", "Coherent"],
    ["Fair", "Reasonable"],
    ["Misleading", "Inaccurate"],
    ["Hectic", "Exhausting"],
    ["Bleak", "Gloomy"],
    ["Thriving", "Vibrant"],
    ["Obvious", "Inevitable"],
    ["To be over the moon", "To be on cloud nine"],
    ["To spill the beans", "To let the cat out of the bag"],
    ["To be in two minds", "To have second thoughts", "To be up in the air", "To sleep on it"],
    ["To be in hot water", "To be on thin ice"],
    ["To bite the bullet", "To face the music"],
    ["To throw in the towel", "To get cold feet"],
    ["To keep your cool", "To take it easy"],
    ["To lose your temper", "To get on someone's nerves"],
    ["To call the shots", "To get the ball rolling"],
    ["To see eye to eye", "To be on the same page"],
    ["To be in the same boat", "To be under pressure"],
    ["The last straw", "To add insult to injury"],
    // Added after a full read-through: pairs where the "wrong" option could also be right
    ["Thank you", "Cheers"],
    ["Goodbye", "See you later", "See you soon", "See you around", "Speak soon"],
    ["Sorry", "Excuse me"],
    ["Rug", "Carpet"],
    ["Gym", "Gym hall"],
    ["Run", "Jogging"],
    ["Toilet", "Bathroom"],
    ["Pan", "Saucepan"],
    ["Detention", "Punishment"],
    ["Duvet", "Blanket"],
    ["Tidy", "To tidy up", "Clear up"],
    ["Comfortable", "Cosy"],
    ["To throw", "Throw away"],
    ["Give in", "Give up", "Back down"],
    ["Sort out", "Deal with"],
    ["Make an effort", "Do your best", "Go the extra mile"],
    ["Make sense", "That makes sense"],
    ["I'm not sure", "I doubt it"],
    ["Provided that", "As long as"],
    ["Awkward", "Embarrassing"],
    ["Daunting", "Overwhelming", "Tricky"],
    ["Irrelevant", "Pointless"],
    ["Stubborn", "Narrow-minded"],
    ["Widespread", "Mainstream"],
    ["Unprecedented", "Groundbreaking"],
    ["Admittedly", "Fair enough"],
    ["Let alone", "Not to mention"],
    ["Regardless of", "Despite"],
    ["The bottom line is", "Ultimately", "All in all"],
    ["To back up a claim", "To make a case for"],
    ["To overlook", "To underestimate"],
    ["To shift", "To fluctuate"],
    ["To prompt", "To urge", "To trigger"],
    ["To rule out", "To dismiss an idea"],
    ["To touch base", "To follow up"],
    ["Headline", "Breaking news"],
    ["To get the hang of something", "To know the ropes"],
    ["A piece of cake", "It's not rocket science"],
    ["To have a lot on your plate", "To be under pressure", "To burn the midnight oil"],
    ["To be a pain in the neck", "To get on someone's nerves"],
    ["To cost an arm and a leg", "Overpriced"],
    ["To speak your mind", "Outspoken"],
    ["To keep your fingers crossed", "Hopefully"],
    ["To get cold feet", "To have second thoughts"],
    ["Discount", "Special offer", "Any discount?"],
    ["Boss", "Employer"],
    // French course (keys are the French words)
    ["Bonjour", "Salut"],
    ["Au revoir", "Salut"],
    ["Excusez-moi", "Pardon"],
    ["se reposer", "se détendre"],
    ["le travail", "l'emploi", "le métier"],
    ["À mon avis", "Je pense que…", "Je trouve que…"],
    ["Néanmoins", "Toutefois", "Certes…, mais…"],
    ["Bref", "En somme"],
    ["souligner", "mettre en évidence", "mettre en valeur"],
    ["entraîner", "engendrer", "aboutir à"],
    ["faire face à", "se heurter à", "relever un défi"],
    ["dépassé", "démodé", "révolu"],
    ["contestable", "discutable"],
    ["le réchauffement climatique", "le changement climatique"],
    ["les doigts dans le nez", "ce n'est pas la mer à boire"],
    ["avoir la tête dans les nuages", "être dans la lune"],
    ["avoir la flemme", "avoir un poil dans la main"],
  ];

  // French words that look like ordinary English words with a different meaning
  // ("Four" = oven, "But" = goal, "Reporter" = put off). Shown on their own under
  // "How do you say this in English?" they read as English, so these are only ever
  // asked from English to French.
  const VOCAB_FR_LOOKALIKES = [
    "Oven", "Goal", "Everything", "Square", "Bill", "Kitchen", "Cupboard", "Saucepan",
    "Blinds", "Mark / grade", "Towel", "Registration", "Jogging", "Trolley", "Physics",
    "Map", "Living room", "Eat", "Novel", "Dirty", "Boss", "Trainers", "Exhibition",
    "Opportunity", "Put off", "Internship", "Clear up", "To tidy up", "Wear out",
    "Look into", "To kick", "Put up with", "Look up to", "Training course", "Bonus",
    "Merger", "Eager", "Protest", "Competitor", "To vote", "Sustainable", "To postpone",
    "Pitch", "Office", "Punishment"
  ];
  const vocabFrLookalike = {};
  VOCAB_FR_LOOKALIKES.forEach(function (en) {
    vocabFrLookalike[vocabNormalize(en)] = true;
  });
  const vocabSynonymOf = {};
  VOCAB_SYNONYM_GROUPS.forEach(function (group, gi) {
    group.forEach(function (en) {
      const k = vocabNormalize(en);
      (vocabSynonymOf[k] = vocabSynonymOf[k] || []).push(gi);
    });
  });

  /** The alternative answers inside one translation: "Plan / carte" -> ["plan", "carte"]. */
  function vocabMeaningParts(text) {
    const parts = [];
    const full = vocabNormalize(String(text).replace(/\([^)]*\)/g, " "));
    if (full) parts.push(full);
    String(text)
      .replace(/\([^)]*\)/g, " ")
      .split("/")
      .forEach(function (p) {
        const n = vocabNormalize(p);
        if (n && parts.indexOf(n) < 0) parts.push(n);
      });
    return parts;
  }

  function vocabPartsOverlap(a, b) {
    const pa = vocabMeaningParts(a);
    const pb = vocabMeaningParts(b);
    for (let i = 0; i < pa.length; i += 1) {
      for (let j = 0; j < pb.length; j += 1) {
        const x = pa[i];
        const y = pb[j];
        if (x === y) return true;
        // "faire attention" inside "faire attention a": one is just a longer form of the other.
        const short = x.length < y.length ? x : y;
        const long = x.length < y.length ? y : x;
        if (short.length >= 4 && (" " + long + " ").indexOf(" " + short + " ") >= 0) return true;
      }
    }
    return false;
  }

  /** True when w2 would also be an acceptable answer for w1 (in either direction). */
  function vocabSameMeaning(w1, w2) {
    if (vocabPartsOverlap(w1.fr, w2.fr) || vocabPartsOverlap(w1.en, w2.en)) return true;
    const g1 = vocabSynonymOf[w1.key];
    const g2 = vocabSynonymOf[w2.key];
    if (g1 && g2) {
      for (let i = 0; i < g1.length; i += 1) if (g2.indexOf(g1[i]) >= 0) return true;
    }
    return false;
  }

  /* ---------- Wrong options that look like the right one ----------
   * Every candidate gets a "how easily could you mix it up" score against the answer:
   * same topic, same shape (a verb with a verb, a 3-word phrase with a 3-word phrase),
   * same first/last word ("Take part in" / "Take charge of", "Give up" / "Make up"),
   * same ending or beginning ("Reliable" / "Reluctant"), similar spelling and length.
   * Beginners pick from a wide, loosely similar pool; advanced students get only the
   * closest look-alikes, so they can't narrow the answer down by elimination. */
  const VOCAB_FILLER_WORDS = {
    to: 1, a: 1, an: 1, the: 1, le: 1, la: 1, les: 1, l: 1, un: 1, une: 1, des: 1,
    de: 1, du: 1, d: 1, se: 1, s: 1, of: 1, in: 1, on: 1, at: 1, for: 1,
  };

  function vocabShape(text) {
    const raw = String(text || "").trim();
    const norm = vocabNormalize(raw);
    const tokens = norm ? norm.split(" ") : [];
    const content = tokens.filter(function (t) {
      return !VOCAB_FILLER_WORDS[t] && t.length > 1;
    });
    const main = content.length ? content.reduce(function (a, b) {
      return b.length > a.length ? b : a;
    }) : norm;
    return {
      norm: norm,
      tokens: tokens,
      content: content,
      main: main,
      first: tokens[0] || "",
      last: tokens[tokens.length - 1] || "",
      punct: /[!?]$/.test(raw) ? raw.slice(-1) : /\.\.\.$|…$/.test(raw) ? "..." : "",
      slash: raw.indexOf("/") >= 0,
      paren: raw.indexOf("(") >= 0,
    };
  }

  /**
   * What kind of item a word is, read from its English side: a question, a whole phrase
   * ("I'm hungry", "Help!"), a verb ("to swim"), a noun with an article ("the bakery") or
   * anything else. Wrong options must be the same kind as the answer: a question offered
   * next to three nouns makes no sense and gives the answer away.
   */
  const VOCAB_LINKERS = {};
  (
    "however|therefore|thus|hence|indeed|nevertheless|nonetheless|furthermore|moreover|besides|in short|all in all|" +
    "admittedly|on the other hand|on the one hand|finally|then|next|first|firstly|secondly|lastly|so|because|because of|since|" +
    "although|even though|even if|yet|still|instead|instead of|thanks to|suddenly|at the same time|rather|quite|" +
    "from time to time|every day|usually|in fact|actually|of course|in addition|also|in conclusion|to sum up|for example|" +
    "in other words|that is to say|whereas|unless|provided that|as long as|in the long run|in the short term|at first|" +
    "at first glance|so far|for the time being|in the meantime|by contrast|overall|consequently|as a result|despite|" +
    "in spite of the fact that|regardless of|given that|assuming that|not to mention|let alone|on balance|by and large|" +
    "to a certain extent|in theory|in practice|arguably|undeniably|apparently|allegedly|supposedly|ironically|surprisingly|" +
    "inevitably|essentially|primarily|ultimately|eventually|currently|hopefully|thereby|whereby|notably|rightly|both|" +
    "all the same|personally|in general|maybe|perhaps|probably|now|today|tomorrow|yesterday|later|here|there|soon|late|early"
  )
    .split("|")
    .forEach(function (x) {
      VOCAB_LINKERS[x] = true;
    });
  function vocabKind(w, course) {
    const t = String(course === "fr" ? w.fr : w.en).trim().toLowerCase();
    const first = t.split("/")[0].replace(/\([^)]*\)/g, "").replace(/[.…!]+$/, "").trim();
    if (VOCAB_LINKERS[first]) return "link";
    if (/\?\s*$/.test(t)) return "q";
    if (/^to /.test(t)) return "verb";
    if (/^(the|a|an) /.test(t)) return "noun";
    if (/(!|…|\.\.\.)\s*$/.test(t)) return "phrase";
    if (/^(i|i'm|i'd|i've|i'll|it's|it|let's|let|we|we're|you|you're|he|she|they|that's|there's|there|what|how|where|why|when|who|can|could|do|does|is|are|please|see|have|good|thank|thanks)\b/.test(t) && t.split(" ").length > 1) return "phrase";
    return "other";
  }

  function vocabLookalikeScore(word, cand, answerField, prompt, level, course) {
    const a = vocabShape(word[answerField]);
    const c = vocabShape(cand[answerField]);
    let s = 0;
    if (vocabKind(word, course) !== vocabKind(cand, course)) s -= 8;
    if (cand.deck === word.deck) s += 3;
    // Same shape: the number of words is the first thing students use to rule options out.
    const dw = Math.abs(a.tokens.length - c.tokens.length);
    s += dw === 0 ? 3 : dw === 1 ? 1 : -1.5 * dw;
    if (a.first && a.first === c.first) s += a.tokens.length > 1 ? 2.5 : 0;
    if (a.tokens.length > 1 && a.last === c.last) s += 2;
    if (a.punct === c.punct) s += 0.5;
    else s -= 1.5;
    if (a.slash === c.slash) s += 0.3;
    else s -= 1;
    // A note in brackets ("Journaliste (reporter)") stands out next to plain words.
    if (a.paren === c.paren) s += 0.5;
    else s -= 2;
    // Shared real words ("Take a seat" / "Take a break").
    c.content.forEach(function (t) {
      if (a.content.indexOf(t) >= 0) s += 1.5;
    });
    // Look-alike spelling: same ending (-tion, -ing, -ly, -ment…) or same beginning.
    if (a.main.length >= 4 && c.main.length >= 4) {
      if (a.main.slice(-3) === c.main.slice(-3)) s += 2;
      else if (a.main.slice(-2) === c.main.slice(-2)) s += 0.8;
      if (a.main.slice(0, 3) === c.main.slice(0, 3)) s += 2;
      else if (a.main.slice(0, 2) === c.main.slice(0, 2)) s += 0.6;
    }
    s += (level === "advanced" ? 6 : 4) * vocabSimilarity(a.main, c.main);
    s -= 0.12 * Math.abs(a.norm.length - c.norm.length);
    // Harder levels: also offer "false friends" that look like the word being asked.
    s += (level === "advanced" ? 4 : level === "intermediate" ? 2 : 1.2) * vocabSimilarity(prompt, cand[answerField]);
    return s;
  }

  function buildVocabPathQuestion(bank, key, lap) {
    const word = bank.byKey[key];
    const t = vocabDifficulty(bank, key);
    const level = bank.level || "beginner";
    // Early on: see the English, pick the French. Gradually more "say it in English".
    const toEnglish = !vocabFrLookalike[key] && vocabHash(key + "|" + lap) < 0.15 + 0.6 * t;
    const answerField = toEnglish ? "en" : "fr";
    const prompt = toEnglish ? word.fr : word.en;
    const optionCount = 4;

    // Never offer a wrong option that is also a right answer: same French meaning
    // (e.g. "Entrée" = Entrance and Starter), overlapping wording ("Bonjour" / "Bonjour (matin)"),
    // or known English synonyms ("Consequently" / "As a result").
    const pool = bank.words
      .filter(function (w) {
        return w.key !== key && !vocabSameMeaning(word, w);
      })
      .map(function (w) {
        return { w: w, s: vocabLookalikeScore(word, w, answerField, prompt, level, bank.course) + Math.random() * 0.5 };
      })
      .sort(function (a, b) {
        return b.s - a.s;
      });

    // Every wrong option must be a real trap: either from the same topic, or spelt
    // like the answer (or like the word being asked). Fall back to the rest only if
    // a topic is too small to fill the options.
    const ans = vocabShape(word[answerField]);
    const ansKind = vocabKind(word, bank.course);
    function isTrap(w) {
      if (vocabKind(w, bank.course) !== ansKind) return false;
      if (w.deck === word.deck) return true;
      const c = vocabShape(w[answerField]);
      if (ans.main.length >= 4 && c.main.length >= 4) {
        if (ans.main.slice(0, 3) === c.main.slice(0, 3)) return true;
        if (ans.main.slice(-3) === c.main.slice(-3)) return true;
      }
      return (
        vocabSimilarity(ans.main, c.main) >= 0.5 ||
        vocabSimilarity(prompt, w[answerField]) >= 0.5 ||
        (ans.tokens.length > 1 && (ans.first === c.first || ans.last === c.last))
      );
    }
    const traps = pool.filter(function (p) {
      return isTrap(p.w);
    });
    const rest = pool.filter(function (p) {
      return !isTrap(p.w);
    });
    pool.length = 0;
    Array.prototype.push.apply(pool, traps.concat(rest));

    // How many of the closest look-alikes the wrong options are drawn from.
    // Smaller = harder. Tightens across each level as the student moves along the path.
    const windows = {
      beginner: [8, 5],
      intermediate: [5, 4],
      advanced: [3, 3],
    };
    const win = windows[level] || windows.beginner;
    let size = Math.max(optionCount - 1, Math.round(win[0] + (win[1] - win[0]) * t));
    // Same kind first (questions with questions, verbs with verbs…), and never draw from
    // other kinds while there are enough of the right kind to fill the options.
    const sameKind = pool.filter(function (p) {
      return vocabKind(p.w, bank.course) === ansKind;
    });
    if (sameKind.length >= optionCount - 1) {
      const otherKind = pool.filter(function (p) {
        return vocabKind(p.w, bank.course) !== ansKind;
      });
      pool.length = 0;
      Array.prototype.push.apply(pool, sameKind.concat(otherKind));
      size = Math.min(size, sameKind.length);
    }
    const picks = shuffleInPlace(pool.slice(0, size)).concat(pool.slice(size));

    const answer = word[answerField];
    const seen = {};
    seen[vocabNormalize(answer)] = true;
    const options = [answer];
    for (let i = 0; i < picks.length && options.length < optionCount; i += 1) {
      const text = picks[i].w[answerField];
      const norm = vocabNormalize(text);
      if (!norm || seen[norm]) continue;
      seen[norm] = true;
      options.push(text);
    }
    return {
      key: key,
      word: word,
      toEnglish: toEnglish,
      prompt: prompt,
      answer: answer,
      options: shuffleInPlace(options),
      difficulty: t,
    };
  }

  function vocabDifficultyStep(t) {
    return Math.min(5, 1 + Math.floor(t * 5));
  }

  /** Builds the whole Vocabulary panel for one level. Returns a render() to refresh on login/logout. */
  /**
   * Vocabulary intro: "Vocabulary" appears, vines grow up from the bottom of
   * the screen, wrap around it and pull it down, then the game rises in.
   * Click or press a key to skip. Skipped entirely for reduced motion.
   */
  function playVocabIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".vine-intro");
    if (old) old.remove();

    const NS = "http://www.w3.org/2000/svg";
    // Each main vine climbs to the word, then loops up over a letter and wraps back down its front
    const vines = [
      { d: "M110 1060 C 170 900, 70 800, 190 690 S 280 590, 290 545 C 296 510, 276 490, 288 468 C 298 450, 322 458, 316 478 C 310 498, 288 500, 292 520", delay: 0.35 },
      { d: "M330 1070 C 290 930, 390 830, 345 720 S 372 600, 372 550 C 372 515, 360 490, 376 470 C 390 452, 410 470, 398 488 C 388 504, 370 496, 378 482", delay: 0.45 },
      { d: "M500 1070 C 545 930, 455 840, 505 725 S 455 600, 455 550 C 455 515, 470 492, 452 472 C 436 455, 418 474, 430 490 C 442 504, 458 496, 450 482", delay: 0.4 },
      { d: "M700 1060 C 640 905, 730 800, 610 695 S 525 595, 520 545 C 516 510, 536 490, 522 468 C 510 452, 488 460, 492 480 C 496 500, 516 502, 512 520", delay: 0.5 },
      { d: "M220 1060 C 250 960, 200 880, 260 800 S 330 640, 330 560 C 330 520, 345 500, 338 480 c -4 -12 -18 -8 -14 4", delay: 0.6, thin: true },
      { d: "M610 1060 C 580 960, 640 880, 575 800 S 490 650, 490 560 C 490 520, 478 500, 486 482 c 4 -12 18 -8 14 4", delay: 0.65, thin: true }
    ];
    const leafColors = ["#5fb64f", "#4c9e45", "#8fd16e"];

    const overlay = document.createElement("div");
    overlay.className = "vine-intro";
    overlay.setAttribute("aria-hidden", "true");
    const pull = document.createElement("div");
    pull.className = "vine-intro__pull";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "vine-intro__vines");
    svg.setAttribute("viewBox", "0 0 800 1000");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    vines.forEach(function (v) {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", v.d);
      path.setAttribute("pathLength", "1");
      path.setAttribute("class", "vine-intro__vine" + (v.thin ? " vine-intro__vine--thin" : ""));
      path.style.setProperty("--d", v.delay + "s");
      svg.appendChild(path);
    });

    const word = document.createElement("h2");
    word.className = "vine-intro__word";
    const inner = document.createElement("span");
    inner.className = "vine-intro__word-inner";
    Array.from(I18n.t("learning_tab_vocab")).forEach(function (ch, i) {
      const sp = document.createElement("span");
      sp.textContent = ch === " " ? " " : ch;
      sp.style.setProperty("--i", String(i));
      inner.appendChild(sp);
    });
    word.appendChild(inner);

    pull.appendChild(word);
    pull.appendChild(svg);
    overlay.appendChild(pull);
    document.body.appendChild(overlay);

    // Leaves sprout along each vine as it grows past them
    svg.querySelectorAll(".vine-intro__vine").forEach(function (path, vi) {
      const v = vines[vi];
      const len = path.getTotalLength();
      const count = v.thin ? 4 : 7;
      for (let k = 1; k <= count; k += 1) {
        const f = 0.06 + (k / (count + 1)) * 0.66;
        const a = path.getPointAtLength(len * f);
        const b = path.getPointAtLength(Math.min(len, len * f + 2));
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        const side = k % 2 ? 1 : -1;
        const g = document.createElementNS(NS, "g");
        g.setAttribute("transform", "translate(" + a.x + " " + a.y + ") rotate(" + (ang + 90 * side) + ")");
        const leaf = document.createElementNS(NS, "path");
        const size = v.thin ? 0.7 : 1;
        leaf.setAttribute("d", "M0 0 q " + 9 * size + " " + -10 * size + " 0 " + -24 * size + " q " + -9 * size + " " + 10 * size + " 0 " + 24 * size + "z");
        leaf.setAttribute("fill", leafColors[(vi + k) % leafColors.length]);
        leaf.setAttribute("class", "vine-intro__leaf");
        leaf.style.setProperty("--d", (v.delay + f * 0.9).toFixed(2) + "s");
        g.appendChild(leaf);
        svg.appendChild(g);
      }
    });

    const shell = panel && panel.querySelector(".lh-vocab");
    if (shell) {
      shell.classList.remove("vp-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("vp-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /**
   * Word wheel intro: the title appears, a waterfall pours down from the top
   * of the screen, hits it with a splash and washes it down off the screen.
   * Click or press a key to skip. Skipped for reduced motion.
   */
  function playWordsIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".sea-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "sea-intro";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<div class="sea-intro__fall"><div class="sea-intro__lip"></div></div>' +
      '<div class="sea-intro__pool"></div>';

    const word = document.createElement("h2");
    word.className = "sea-intro__word";
    const inner = document.createElement("span");
    inner.className = "sea-intro__word-inner";
    Array.from(I18n.t("learning_tab_words")).forEach(function (ch, i) {
      const sp = document.createElement("span");
      sp.textContent = ch === " " ? "\u00a0" : ch;
      sp.style.setProperty("--i", String(i));
      inner.appendChild(sp);
    });
    word.appendChild(inner);
    overlay.appendChild(word);

    // Spray bursting off the top of the word as the water hits it
    for (let i = 0; i < 18; i += 1) {
      const d = document.createElement("span");
      d.className = "sea-intro__drop";
      const ang = (-160 + Math.random() * 140) * (Math.PI / 180);
      const dist = 40 + Math.random() * 90;
      d.style.left = (30 + Math.random() * 40).toFixed(1) + "%";
      d.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(0) + "px");
      d.style.setProperty("--dy", (Math.sin(ang) * dist).toFixed(0) + "px");
      d.style.setProperty("--d", (0.66 + Math.random() * 0.2).toFixed(2) + "s");
      const size = 5 + Math.round(Math.random() * 8);
      d.style.width = size + "px";
      d.style.height = size + "px";
      overlay.appendChild(d);
    }
    // Bubbles fizzing up in the pool once the word lands
    for (let i = 0; i < 14; i += 1) {
      const b = document.createElement("span");
      b.className = "sea-intro__bubble";
      const size = 8 + Math.round(Math.random() * 16);
      b.style.left = (25 + Math.random() * 50).toFixed(1) + "%";
      b.style.width = size + "px";
      b.style.height = size + "px";
      b.style.setProperty("--d", (1.35 + Math.random() * 0.6).toFixed(2) + "s");
      b.style.setProperty("--x", (Math.random() * 40 - 20).toFixed(0) + "px");
      overlay.appendChild(b);
    }

    document.body.appendChild(overlay);

    const shell = panel;
    if (shell) {
      shell.classList.remove("sea-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("sea-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** Fish and bubbles swimming behind the word wheel. Added once; the game never clears it. */
  function addSeaDecor(panel) {
    if (!panel || panel.querySelector(".sea-decor")) return;
    const decor = document.createElement("div");
    decor.className = "sea-decor";
    decor.setAttribute("aria-hidden", "true");
    const fish = [
      { top: 14, size: 46, dur: 26, delay: -4, color: "#ef7a63", fin: "#f4a08f", left: false },
      { top: 34, size: 30, dur: 19, delay: -12, color: "#2a9fa6", fin: "#6cc6c8", left: true },
      { top: 58, size: 38, dur: 31, delay: -20, color: "#f29a5c", fin: "#f7bf91", left: false },
      { top: 72, size: 26, dur: 22, delay: -2, color: "#1d7f87", fin: "#5fb8bb", left: true },
      { top: 46, size: 22, dur: 17, delay: -9, color: "#ef7a63", fin: "#f4a08f", left: true },
      { top: 86, size: 34, dur: 28, delay: -15, color: "#3fb3a0", fin: "#8ed8cb", left: false }
    ];
    fish.forEach(function (f) {
      const lane = document.createElement("span");
      lane.className = "sea-fish" + (f.left ? " sea-fish--left" : "");
      lane.style.top = f.top + "%";
      lane.style.setProperty("--dur", f.dur + "s");
      lane.style.setProperty("--delay", f.delay + "s");
      lane.innerHTML =
        '<svg width="' + f.size + '" height="' + Math.round(f.size * 0.6) + '" viewBox="0 0 50 30">' +
        '<path d="M2 15 L12 5 L11 15 L12 25 Z" fill="' + f.fin + '"/>' +
        '<ellipse cx="28" cy="15" rx="18" ry="10" fill="' + f.color + '"/>' +
        '<path d="M24 6 q 6 -6 10 1" fill="' + f.fin + '"/>' +
        '<path d="M22 8 q 3 7 0 14" fill="none" stroke="' + f.fin + '" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="38" cy="12" r="2.6" fill="#fff"/><circle cx="38.6" cy="12" r="1.3" fill="#0b3f47"/>' +
        "</svg>";
      decor.appendChild(lane);
    });
    for (let i = 0; i < 14; i += 1) {
      const b = document.createElement("span");
      b.className = "sea-bub";
      const size = 5 + Math.round(Math.random() * 12);
      b.style.left = (Math.random() < 0.5 ? 3 + Math.random() * 22 : 75 + Math.random() * 22).toFixed(1) + "%";
      b.style.width = size + "px";
      b.style.height = size + "px";
      b.style.setProperty("--dur", (7 + Math.random() * 7).toFixed(1) + "s");
      b.style.setProperty("--delay", (-Math.random() * 14).toFixed(1) + "s");
      decor.appendChild(b);
    }
    panel.insertBefore(decor, panel.firstChild);
  }

  /**
   * Flashcards intro: the title appears, a wall of flames rises and engulfs
   * it, the letters glow and burn away into embers. Click or press a key to
   * skip. Skipped for reduced motion.
   */
  function playFlashIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".fire-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "fire-intro";
    overlay.setAttribute("aria-hidden", "true");

    const word = document.createElement("h2");
    word.className = "fire-intro__word";
    const letters = Array.from(I18n.t("learning_tab_flashcards"));
    letters.forEach(function (ch, i) {
      const sp = document.createElement("span");
      sp.textContent = ch === " " ? " " : ch;
      sp.style.setProperty("--i", String(i));
      // Letters burn away in a ragged order, not left to right
      sp.style.setProperty("--b", (1.15 + Math.random() * 0.45).toFixed(2) + "s");
      word.appendChild(sp);
    });

    const flames = document.createElement("div");
    flames.className = "fire-intro__flames";
    const NS = "http://www.w3.org/2000/svg";
    const count = 11;
    for (let i = 0; i < count; i += 1) {
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 100 200");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("class", "fire-intro__flame");
      const w = 14 + Math.random() * 10;
      svg.style.left = ((i / (count - 1)) * 108 - 4 - w / 2).toFixed(1) + "%";
      svg.style.width = w.toFixed(1) + "%";
      svg.style.height = (70 + Math.random() * 30).toFixed(0) + "%";
      svg.style.setProperty("--f", (0.35 + Math.random() * 0.3).toFixed(2) + "s");
      svg.style.setProperty("--fd", (-Math.random()).toFixed(2) + "s");
      svg.innerHTML =
        '<path d="M50 0 C 62 40, 98 70, 92 128 C 88 170, 70 200, 50 200 C 30 200, 12 170, 8 128 C 2 80, 40 60, 50 0 Z" fill="#e2533a"/>' +
        '<path d="M52 50 C 60 80, 82 100, 78 140 C 76 172, 64 200, 50 200 C 36 200, 24 172, 22 142 C 20 108, 46 92, 52 50 Z" fill="#f5843e"/>' +
        '<path d="M50 105 C 56 125, 66 140, 64 165 C 62 186, 56 200, 50 200 C 44 200, 37 186, 36 168 C 35 146, 47 132, 50 105 Z" fill="#ffd9b0"/>';
      flames.appendChild(svg);
    }

    overlay.appendChild(flames);
    overlay.appendChild(word);

    // Embers flying off as the letters burn
    for (let i = 0; i < 26; i += 1) {
      const e = document.createElement("span");
      e.className = "fire-intro__ember";
      const size = 3 + Math.round(Math.random() * 6);
      e.style.left = (28 + Math.random() * 44).toFixed(1) + "%";
      e.style.width = size + "px";
      e.style.height = size + "px";
      e.style.setProperty("--d", (1.1 + Math.random() * 0.7).toFixed(2) + "s");
      e.style.setProperty("--x", (Math.random() * 120 - 60).toFixed(0) + "px");
      overlay.appendChild(e);
    }

    document.body.appendChild(overlay);

    const shell = panel;
    if (shell) {
      shell.classList.remove("fire-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("fire-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** Embers drifting up and flames licking the bottom edge behind the flashcards. */
  function addFireDecor(panel) {
    if (!panel || panel.querySelector(".fire-decor")) return;
    const decor = document.createElement("div");
    decor.className = "fire-decor";
    decor.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 22; i += 1) {
      const e = document.createElement("span");
      e.className = "fire-ember";
      const size = 3 + Math.round(Math.random() * 5);
      // Embers stay in the side strips so the middle stays still for reading
      e.style.left = (i % 2 ? 1 + Math.random() * 12 : 87 + Math.random() * 12).toFixed(1) + "%";
      e.style.width = size + "px";
      e.style.height = size + "px";
      e.style.setProperty("--dur", (6 + Math.random() * 7).toFixed(1) + "s");
      e.style.setProperty("--delay", (-Math.random() * 13).toFixed(1) + "s");
      e.style.setProperty("--x", (Math.random() * 16 - 8).toFixed(0) + "px");
      decor.appendChild(e);
    }
    const edge = document.createElement("div");
    edge.className = "fire-edge";
    decor.appendChild(edge);
    ["left", "right"].forEach(function (side) {
      const f = document.createElement("div");
      f.className = "fire-side fire-side--" + side;
      decor.appendChild(f);
    });
    // Occasional faint sparks that pop and vanish at random spots
    for (let i = 0; i < 10; i += 1) {
      const sp = document.createElement("span");
      sp.className = "fire-spark";
      sp.style.left = (i % 2 ? 2 + Math.random() * 11 : 87 + Math.random() * 11).toFixed(1) + "%";
      sp.style.bottom = (4 + Math.random() * 40).toFixed(1) + "%";
      sp.style.setProperty("--dur", (5 + Math.random() * 6).toFixed(1) + "s");
      sp.style.setProperty("--delay", (-Math.random() * 11).toFixed(1) + "s");
      sp.style.setProperty("--x", (Math.random() * 30 - 15).toFixed(0) + "px");
      decor.appendChild(sp);
    }
    panel.insertBefore(decor, panel.firstChild);
  }

  /** A small music-note SVG (one note, or two beamed notes). */
  function musicNoteSvg(kind, color) {
    if (kind === 2) {
      return '<svg viewBox="0 0 40 40" width="100%" height="100%"><g fill="' + color + '">' +
        '<ellipse cx="9" cy="31" rx="6" ry="4.4" transform="rotate(-20 9 31)"/>' +
        '<ellipse cx="29" cy="27" rx="6" ry="4.4" transform="rotate(-20 29 27)"/>' +
        '<rect x="13.2" y="6" width="2.4" height="25"/><rect x="33.2" y="2" width="2.4" height="25"/>' +
        '<path d="M13.2 6 L35.6 2 L35.6 8 L13.2 12 Z"/></g></svg>';
    }
    return '<svg viewBox="0 0 30 40" width="100%" height="100%"><g fill="' + color + '">' +
      '<ellipse cx="10" cy="31" rx="7" ry="5" transform="rotate(-20 10 31)"/>' +
      '<rect x="15" y="3" width="2.6" height="28"/>' +
      '<path d="M17.6 3 C 22 9, 28 11, 25 20 C 24 14, 21 12, 17.6 11 Z"/></g></svg>';
  }

  /**
   * Dictation intro: staff lines draw across the screen, the title's letters
   * hop along them like a melody, then each letter turns into a note and
   * floats away. Click or press a key to skip. Skipped for reduced motion.
   */
  function playDictIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".music-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "music-intro";
    overlay.setAttribute("aria-hidden", "true");
    const staff = document.createElement("div");
    staff.className = "music-intro__staff";
    for (let i = 0; i < 5; i += 1) {
      const line = document.createElement("span");
      line.style.setProperty("--i", String(i));
      staff.appendChild(line);
    }
    overlay.appendChild(staff);

    const word = document.createElement("h2");
    word.className = "music-intro__word";
    Array.from(I18n.t("learning_tab_dictation")).forEach(function (ch, i) {
      const sp = document.createElement("span");
      sp.textContent = ch === " " ? " " : ch;
      sp.style.setProperty("--i", String(i));
      word.appendChild(sp);
    });
    overlay.appendChild(word);
    document.body.appendChild(overlay);

    // Each letter becomes a note that drifts up and away
    const colors = ["#6a46c2", "#8360d6", "#b05fb8", "#5a6fd0"];
    word.querySelectorAll("span").forEach(function (sp, i) {
      if (!sp.textContent.trim()) return;
      const r = sp.getBoundingClientRect();
      const n = document.createElement("span");
      n.className = "music-intro__note";
      const size = Math.max(30, Math.min(80, r.height * 0.75));
      n.style.width = size + "px";
      n.style.height = size * 1.3 + "px";
      n.style.left = (r.left + r.width / 2 - size / 2).toFixed(0) + "px";
      n.style.top = (r.top + r.height / 2 - size * 0.65).toFixed(0) + "px";
      n.style.setProperty("--d", (1.35 + i * 0.035).toFixed(2) + "s");
      n.style.setProperty("--x", (Math.random() * 80 - 40).toFixed(0) + "px");
      n.style.setProperty("--r", (Math.random() * 50 - 25).toFixed(0) + "deg");
      n.innerHTML = musicNoteSvg(i % 3 === 0 ? 2 : 1, colors[i % colors.length]);
      overlay.appendChild(n);
    });

    const shell = panel;
    if (shell) {
      shell.classList.remove("music-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("music-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** Notes drifting up the sides of the dictation panel; the middle stays still. */
  function addMusicDecor(panel) {
    if (!panel || panel.querySelector(".music-decor")) return;
    const decor = document.createElement("div");
    decor.className = "music-decor";
    decor.setAttribute("aria-hidden", "true");
    const colors = ["#8360d6", "#b05fb8", "#6a46c2", "#5a6fd0"];
    for (let i = 0; i < 10; i += 1) {
      const n = document.createElement("span");
      n.className = "music-note";
      const size = 14 + Math.round(Math.random() * 12);
      n.style.width = size + "px";
      n.style.height = Math.round(size * 1.3) + "px";
      n.style.left = (i % 2 ? 1.5 + Math.random() * 9 : 89 + Math.random() * 8).toFixed(1) + "%";
      n.style.setProperty("--dur", (9 + Math.random() * 7).toFixed(1) + "s");
      n.style.setProperty("--delay", (-Math.random() * 16).toFixed(1) + "s");
      n.style.setProperty("--x", (Math.random() * 14 - 7).toFixed(0) + "px");
      n.innerHTML = musicNoteSvg(i % 3 === 0 ? 2 : 1, colors[i % colors.length]);
      decor.appendChild(n);
    }
    ["left", "right"].forEach(function (side) {
      const eq = document.createElement("div");
      eq.className = "music-side music-side--" + side;
      decor.appendChild(eq);
    });
    panel.insertBefore(decor, panel.firstChild);
  }

  /** A pencil, drawn lying flat with the tip on the left. */
  function pencilSvg() {
    return '<svg viewBox="0 0 160 24" width="100%" height="100%">' +
      '<path d="M0 12 L18 5 L18 19 Z" fill="#f2d9c4"/>' +
      '<path d="M0 12 L7 9.3 L7 14.7 Z" fill="#23272f"/>' +
      '<rect x="18" y="5" width="104" height="14" fill="#e86a5c"/>' +
      '<rect x="18" y="5" width="104" height="4.6" fill="#f0897d"/>' +
      '<rect x="18" y="14.4" width="104" height="4.6" fill="#cf5246"/>' +
      '<rect x="122" y="4" width="14" height="16" fill="#b9c0cc"/>' +
      '<rect x="125" y="4" width="2" height="16" fill="#9aa2b0"/><rect x="131" y="4" width="2" height="16" fill="#9aa2b0"/>' +
      '<rect x="136" y="4" width="22" height="16" rx="4" fill="#f4a3b4"/></svg>';
  }

  /**
   * Homework intro: a notebook page rules itself, a pencil writes the title,
   * the red pen underlines it, then the pencil's eraser rubs it out.
   * Click or press a key to skip. Skipped for reduced motion.
   */
  function playSchoolIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".school-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "school-intro";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<div class="school-intro__rules"></div><div class="school-intro__margin"></div>';

    const word = document.createElement("h2");
    word.className = "school-intro__word";
    const text = document.createElement("span");
    text.className = "school-intro__text";
    text.textContent = I18n.t("learning_tab_homework");
    word.appendChild(text);
    const underline = document.createElement("span");
    underline.className = "school-intro__underline";
    underline.innerHTML =
      '<svg viewBox="0 0 300 20" preserveAspectRatio="none" width="100%" height="100%"><path d="M4 12 C 60 6, 120 16, 180 10 S 270 8, 296 12" fill="none" stroke="#d0453f" stroke-width="4" stroke-linecap="round" pathLength="1"/></svg>';
    word.appendChild(underline);
    const writer = document.createElement("span");
    writer.className = "school-intro__pencil school-intro__pencil--write";
    writer.innerHTML = pencilSvg();
    word.appendChild(writer);
    const eraser = document.createElement("span");
    eraser.className = "school-intro__pencil school-intro__pencil--erase";
    eraser.innerHTML = pencilSvg();
    word.appendChild(eraser);
    overlay.appendChild(word);

    // Eraser crumbs flicking off as it rubs
    for (let i = 0; i < 14; i += 1) {
      const c = document.createElement("span");
      c.className = "school-intro__crumb";
      c.style.left = (10 + (i / 13) * 80).toFixed(1) + "%";
      c.style.setProperty("--d", (1.5 + (i / 13) * 0.45).toFixed(2) + "s");
      c.style.setProperty("--x", (Math.random() * 40 - 20).toFixed(0) + "px");
      word.appendChild(c);
    }

    document.body.appendChild(overlay);

    const shell = panel;
    if (shell) {
      shell.classList.remove("school-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("school-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** School doodles drifting up the sides of the homework panel; the middle stays still. */
  function addSchoolDecor(panel) {
    if (!panel || panel.querySelector(".school-decor")) return;
    const decor = document.createElement("div");
    decor.className = "school-decor";
    decor.setAttribute("aria-hidden", "true");
    const marks = ["+", "÷", "=", "×", "?", "a", "b", "c", "√", "%", "!", "Aa", "1", "2", "3"];
    for (let i = 0; i < 12; i += 1) {
      const m = document.createElement("span");
      m.className = "school-mark";
      m.textContent = marks[Math.floor(Math.random() * marks.length)];
      m.style.left = (i % 2 ? 1.5 + Math.random() * 9 : 89 + Math.random() * 8).toFixed(1) + "%";
      m.style.fontSize = (0.9 + Math.random() * 0.8).toFixed(2) + "rem";
      m.style.setProperty("--dur", (10 + Math.random() * 7).toFixed(1) + "s");
      m.style.setProperty("--delay", (-Math.random() * 17).toFixed(1) + "s");
      m.style.setProperty("--x", (Math.random() * 14 - 7).toFixed(0) + "px");
      if (i % 3 === 0) m.classList.add("is-red");
      decor.appendChild(m);
    }
    const left = document.createElement("div");
    left.className = "school-side school-side--left";
    left.innerHTML = '<span class="school-side__pencil">' + pencilSvg() + "</span>";
    decor.appendChild(left);
    const right = document.createElement("div");
    right.className = "school-side school-side--right";
    decor.appendChild(right);
    panel.insertBefore(decor, panel.firstChild);
  }

  /** A four-point twinkle star. */
  function sparkleSvg(color) {
    return '<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 0 C 11 7, 13 9, 20 10 C 13 11, 11 13, 10 20 C 9 13, 7 11, 0 10 C 7 9, 9 7, 10 0 Z" fill="' + color + '"/></svg>';
  }

  /**
   * Grammar intro: stars twinkle in, the title floats among them, a spiral
   * galaxy opens up behind it and swallows the word in a swirl.
   * Click or press a key to skip. Skipped for reduced motion.
   */
  function playSpaceIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".space-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "space-intro";
    overlay.setAttribute("aria-hidden", "true");

    const starColors = ["#3b3a8c", "#7c6fd8", "#c2408f", "#4fb3c8", "#ffffff"];
    for (let i = 0; i < 46; i += 1) {
      const st = document.createElement("span");
      st.className = "space-intro__star";
      const size = 5 + Math.round(Math.random() * 12);
      st.style.width = size + "px";
      st.style.height = size + "px";
      st.style.left = (Math.random() * 100).toFixed(1) + "%";
      st.style.top = (Math.random() * 100).toFixed(1) + "%";
      st.style.setProperty("--d", (Math.random() * 0.6).toFixed(2) + "s");
      st.style.setProperty("--t", (0.6 + Math.random() * 0.8).toFixed(2) + "s");
      st.innerHTML = sparkleSvg(starColors[i % starColors.length]);
      overlay.appendChild(st);
    }

    const galaxy = document.createElement("div");
    galaxy.className = "space-intro__galaxy";
    galaxy.innerHTML =
      '<svg viewBox="-100 -100 200 200" width="100%" height="100%">' +
      '<defs><radialGradient id="sgCore"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#f6c9e6"/><stop offset="1" stop-color="#b9a8f0" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sgArm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2408f"/><stop offset="0.5" stop-color="#7c6fd8"/><stop offset="1" stop-color="#4fb3c8"/></linearGradient></defs>' +
      '<g fill="none" stroke="url(#sgArm)" stroke-linecap="round" opacity="0.85">' +
      '<path d="M0 0 C 20 -10, 40 0, 45 25 C 50 55, 20 80, -15 80 C -55 80, -85 50, -88 10" stroke-width="7"/>' +
      '<path d="M0 0 C -20 10, -40 0, -45 -25 C -50 -55, -20 -80, 15 -80 C 55 -80, 85 -50, 88 -10" stroke-width="7"/>' +
      '<path d="M0 0 C 12 -18, 34 -24, 52 -10 C 72 6, 70 40, 52 58" stroke-width="3" opacity="0.6"/>' +
      '<path d="M0 0 C -12 18, -34 24, -52 10 C -72 -6, -70 -40, -52 -58" stroke-width="3" opacity="0.6"/>' +
      '</g><circle r="34" fill="url(#sgCore)"/></svg>';
    overlay.appendChild(galaxy);

    const word = document.createElement("h2");
    word.className = "space-intro__word";
    const inner = document.createElement("span");
    inner.className = "space-intro__word-inner";
    Array.from(I18n.t("learning_tab_grammar")).forEach(function (ch, i) {
      const sp = document.createElement("span");
      sp.textContent = ch === " " ? " " : ch;
      sp.style.setProperty("--i", String(i));
      inner.appendChild(sp);
    });
    word.appendChild(inner);
    overlay.appendChild(word);

    const flash = document.createElement("div");
    flash.className = "space-intro__flash";
    overlay.appendChild(flash);

    document.body.appendChild(overlay);

    const shell = panel;
    if (shell) {
      shell.classList.remove("space-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("space-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** Twinkling stars down the sides of the grammar panel, with a planet and moon resting in the corners. */
  function addSpaceDecor(panel) {
    if (!panel || panel.querySelector(".space-decor")) return;
    const decor = document.createElement("div");
    decor.className = "space-decor";
    decor.setAttribute("aria-hidden", "true");
    const colors = ["#7c6fd8", "#c2408f", "#4fb3c8", "#3b3a8c"];
    for (let i = 0; i < 18; i += 1) {
      const st = document.createElement("span");
      st.className = "space-star";
      const size = 9 + Math.round(Math.random() * 12);
      st.style.width = size + "px";
      st.style.height = size + "px";
      st.style.left = (i % 2 ? 1.5 + Math.random() * 9 : 89 + Math.random() * 8).toFixed(1) + "%";
      st.style.top = (4 + Math.random() * 70).toFixed(1) + "%";
      st.style.setProperty("--dur", (2.5 + Math.random() * 3).toFixed(1) + "s");
      st.style.setProperty("--delay", (-Math.random() * 5).toFixed(1) + "s");
      st.innerHTML = sparkleSvg(colors[i % colors.length]);
      decor.appendChild(st);
    }
    const planet = document.createElement("div");
    planet.className = "space-planet";
    decor.appendChild(planet);
    const moon = document.createElement("div");
    moon.className = "space-moon";
    decor.appendChild(moon);
    panel.insertBefore(decor, panel.firstChild);
  }

  /** A tumbleweed: a loose tangle of looping strands. */
  function tumbleweedSvg() {
    return '<svg viewBox="0 0 60 60" width="100%" height="100%"><g fill="none" stroke="#9b8a97" stroke-width="2" stroke-linecap="round" opacity="0.95">' +
      '<circle cx="30" cy="30" r="26"/>' +
      '<path d="M8 22 C 20 8, 44 10, 52 26 C 58 40, 40 56, 24 50 C 10 44, 12 26, 26 24 C 38 22, 44 34, 34 40"/>' +
      '<path d="M14 46 C 6 32, 18 12, 34 12 C 50 12, 56 32, 46 44 C 38 52, 22 48, 22 36"/>' +
      '<path d="M30 4 C 22 18, 40 26, 30 38 C 24 46, 40 54, 44 50"/>' +
      '<path d="M6 32 C 18 30, 26 40, 40 34 C 50 30, 54 22, 56 30"/>' +
      '</g><g fill="none" stroke="#b9a8b3" stroke-width="1.4" stroke-linecap="round">' +
      '<path d="M16 16 C 26 22, 30 14, 40 18"/><path d="M18 40 C 26 34, 34 44, 44 38"/></g></svg>';
  }

  /** A simple saguaro cactus. */
  function cactusSvg() {
    return '<svg viewBox="0 0 60 100" width="100%" height="100%"><g fill="#7fa58a">' +
      '<rect x="24" y="10" width="13" height="90" rx="6.5"/>' +
      '<path d="M24 52 H 14 a 6 6 0 0 1 -6 -6 V 30 a 5 5 0 0 1 10 0 V 42 H 24 Z"/>' +
      '<path d="M37 44 H 46 a 6 6 0 0 0 6 -6 V 22 a 5 5 0 0 0 -10 0 V 34 H 37 Z"/>' +
      '</g><g stroke="#6a917a" stroke-width="1.2" fill="none"><path d="M30.5 16 V 96"/><path d="M13 30 V 44"/><path d="M47 22 V 36"/></g></svg>';
  }

  /**
   * Irregular verbs intro: dunes rise under the title, the wind picks up
   * and a tumbleweed rolls through, blowing the letters away.
   * Click or press a key to skip. Skipped for reduced motion.
   */
  function playDesertIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".desert-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "desert-intro";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<div class="desert-intro__sun"></div>' +
      '<div class="desert-intro__dunes desert-intro__dunes--back"></div>' +
      '<div class="desert-intro__dunes desert-intro__dunes--front"></div>' +
      '<div class="desert-intro__cactus desert-intro__cactus--l">' + cactusSvg() + "</div>" +
      '<div class="desert-intro__cactus desert-intro__cactus--r">' + cactusSvg() + "</div>";

    // Wind streaks
    for (let i = 0; i < 9; i += 1) {
      const w = document.createElement("span");
      w.className = "desert-intro__wind";
      w.style.top = (30 + Math.random() * 40).toFixed(1) + "%";
      w.style.width = (10 + Math.random() * 18).toFixed(0) + "vw";
      w.style.setProperty("--d", (0.75 + Math.random() * 0.5).toFixed(2) + "s");
      overlay.appendChild(w);
    }

    const word = document.createElement("h2");
    word.className = "desert-intro__word";
    const letters = Array.from(I18n.t("learning_tab_verbs"));
    letters.forEach(function (ch, i) {
      const sp = document.createElement("span");
      sp.textContent = ch === " " ? " " : ch;
      sp.style.setProperty("--i", String(i));
      // Letters blow away as the tumbleweed passes them, left to right
      sp.style.setProperty("--b", (1.05 + (i / Math.max(1, letters.length - 1)) * 0.55).toFixed(2) + "s");
      sp.style.setProperty("--y", (Math.random() * 60 - 40).toFixed(0) + "px");
      sp.style.setProperty("--r", (Math.random() * 120 - 30).toFixed(0) + "deg");
      word.appendChild(sp);
    });
    overlay.appendChild(word);

    const weed = document.createElement("div");
    weed.className = "desert-intro__weed";
    weed.innerHTML = tumbleweedSvg();
    overlay.appendChild(weed);

    // Sand kicked up behind the tumbleweed
    for (let i = 0; i < 18; i += 1) {
      const g = document.createElement("span");
      g.className = "desert-intro__grain";
      g.style.left = (5 + (i / 17) * 90).toFixed(1) + "%";
      g.style.setProperty("--d", (0.95 + (i / 17) * 0.8).toFixed(2) + "s");
      g.style.setProperty("--y", (-10 - Math.random() * 40).toFixed(0) + "px");
      overlay.appendChild(g);
    }

    document.body.appendChild(overlay);

    const shell = panel;
    if (shell) {
      shell.classList.remove("desert-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("desert-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** Dunes, cacti and an occasional tumbleweed along the bottom of the verbs panel. */
  function addDesertDecor(panel) {
    if (!panel || panel.querySelector(".desert-decor")) return;
    const decor = document.createElement("div");
    decor.className = "desert-decor";
    decor.setAttribute("aria-hidden", "true");
    decor.innerHTML =
      '<div class="desert-sun"></div>' +
      '<div class="desert-dunes"></div>' +
      '<div class="desert-cactus desert-cactus--l">' + cactusSvg() + "</div>" +
      '<div class="desert-cactus desert-cactus--r">' + cactusSvg() + "</div>" +
      '<div class="desert-weed">' + tumbleweedSvg() + "</div>";
    panel.insertBefore(decor, panel.firstChild);
  }

  // Animal silhouettes from game-icons.net, CC BY 3.0: deer & fox by Caro Asercion,
  // elephant & gorilla by Delapouite, eagle-emblem, lion, paw-print & claw-slashes by Lorc.
  const GAME_ANIMALS = {
    'deer': '<path fill="currentColor" d="m139.3 20.25l-16.1 4.5c9.4 33.5 22.3 51.1 37 60.3c14.9 9.4 32.1 10.2 50.9 8.5c25-2.3 53.2-9.6 82 1.1c7.8 3.5 16 7.95 24.7 13.85c4.6-1.4 8.6-3.2 12.6-4.5c0 0 3.2-10.25-2-23.35c-4.5-11.5-15.7-26-44-36.2l-5.6 15.6c17.4 6.4 26.8 14.3 31.6 21.8c.7 1.1 1.2 2.1 1.7 3.1c-3.8-2-7.7-3.8-11.5-5.2c-28.1-13-50.6-13.8-68.6-15.8c-9.6-1-17.7-2.2-24.4-7c-6.7-4.9-11.7-13.4-16-28.2l-16 4.7c5.7 19.6 13.3 30.4 22.2 36.9c4 2.9 8.3 5 12.9 6.5c-15.8.85-30.7.67-41.7-5.9c-12.2-7.7-21.9-22.9-29.7-50.7m89.5 3.6c-.9 11.2 1.1 20.3 4.4 27.7c7.7.96 14.4 1.1 21.4 2.3c-5.4-6-10.2-15.2-9.2-28.8zm120.3 13.5l-10.9 12.5c8.2 7.2 10.5 15.8 10.5 23.1c-4.4-3.92-8.4-6.53-13.1-8.9c7.2 8.42 8.2 23.36 8.7 31.4l15.5 1.7s17.6-35.2-10.7-59.8m-80.7 69.35c-17.5 2-26.8-2.6-32.4 13.8c0 0 18.8 27.9 68.9 27.2c-2.8 11.4-1.5 19.8-1.5 29.9c0 33.6-27 62.9-86.5 62.9c-30.2 0-66.9 5.4-94.9 20.5c-19.9 10.7-35.47 26.2-42.36 47.7l7.81 10.9l14.95.2v61.7l-18.24 28.3l5.24 82h17.3l1.5-66c8.6-5 28.3-18 45.1-38c22.8-26.9 40.3-66 19.7-114.4l15.4-6.5c16.9 39.7 11 74.1-3.8 101.8c28.3-.9 52.6-2.7 73.2-6.1l-4.7-56.3l16.6-1.4l15.8 186.9h17.2l2.9-121.7c13.7-5.8 44.9-27.1 59.5-101.1c1.8-9 2.8-16.6 3.3-23.1c2.3-16.5 3.6-35.1 4-56.3l-24.5-7.7h75.3l7.3-16.5c-7.1.3-15.6-3.4-15.6-3.4l1.7-8h15.8l-85.5-44.3c-9.5 3.6-19.5 8.3-26.5 14c-5.6-4-25-16.5-52-17m95.5 226.6c-9.7 18.1-20.1 31.6-29.1 41.2l47.1 20.8l-20.9 47.5l15 7l33.4-64.8l-44.3-37.4c-.4-2.3-.9-6.8-1.2-14.3m-153.8 50.8c-11.3.7-23.3 1.2-36.1 1.4c-8.7 11.5-18.7 22.6-29.1 31.2l8.7 75h17.1v-65c7.3-6 24.9-21.3 39.4-42.6"/>',
    'elephant': '<path fill="currentColor" d="M236.422 98.393c-126.642-1.276-206.07 46.77-212.058 83.93c-2.977 41.18-4.165 83.628-4.016 124.617l4.31 3.796c3.963-15.315 6.47-31.843 14.122-44.085c1.3 27.18 5.068 58.562 11.369 82.067c-2.477 24.988-2.118 47.99-3.436 72.978c21.158 12.726 60.485 10.65 67.541 1.986c2.936-20.695 4.981-42.58 3.973-68.535l7.592-35.355c6.418-14.587 25.29-17.243 23.406-31.799l17.828-2.467c.355 25.196-14.375 27.1-24.713 41.653c12.994 5.357 14.676 3.886 24.059 5.124c23.848 2.742 45.234 3.774 67.802-8.175l-3.101-17.541l17.723-3.135l3.064 17.328c4.22 14.097 11.996 104.392 18.559 108.361c13.411 6.417 53.823 6.417 55.472-5.312c1.647-45.786 3.861-90.1-5.07-133.242c3.702-4.1 7.34-8.112 10.928-12.096c-20.178-10.157-44.214-25.838-57.62-41.797c-9.037-17.21-13.75-38.688-17.304-56.256c-2.546-12.943-4.3-26.074-3.81-37.486c.244-5.706 1.003-11.018 2.982-15.938c19.848-20.186 56.606-35.68 79.58-46.503c-33.273-7.269-71.55 7.386-99.182 17.882m128.934-9.931c-29.757 10.977-72.215 22.174-92.633 45.267c-.807 2.008-1.51 5.563-1.7 9.994c-.38 8.863 1.097 21.093 3.487 33.243s5.644 24.32 8.53 33.642c1.442 4.662 2.797 8.624 3.865 11.44c15.216 22.215 45.646 39.625 67.966 44.959l14.495-28.713c-11.574-15.04-13.779-35.226-4.59-50.352c4.932-6.143 9.727-10.553 16.982-10.416c4.545.109 9.194 1.996 12.856 5.045c25.905 21.572 49.481 48.69 83.37 70.66c-.136-6.626-.26-12.94-.243-18.761c.026-9.03-18.924-97.759-50.614-139.553c-22.918-5.83-40.343-9.14-61.771-6.455m68.883 76.232c4.327-.07 8.421.563 11.857 2.319c.061 4.922-.298 10.035-10.887 16.152c-4.501-4.72-11.239-10.838-17.908-15.627c5.427-1.506 11.374-2.754 16.938-2.844m-54.233 32.838c-2.263 3.593-3.912 11.657-2.703 17.531c1.402 6.812 9.062 16.901 21.55 26.47c12.49 9.567 29.242 18.77 46.753 26.087c15.609 6.522 31.748 11.435 46.058 14.19c-49.78-25.118-79.482-61.19-108.566-85.409c-1.548-1.595-2.387.034-3.092 1.131m58.914 86.797c.526 23.427-2.416 50.265-17.086 59.894c-11.128 7.306-33.235 1.34-38.41-10.925c-3.657-8.667 15.567-15.677 13.408-24.832c-1.718-7.287-11.033-14.374-18.375-12.912c-17.881 3.558-34.905 28.836-29.3 46.185c10.14 31.387 62.177 51.105 91.875 36.75c27.49-13.288 35.058-46.714 36.808-81.19c-12.704-3.13-25.983-7.579-38.92-12.97m-200.681 52.52a129 129 0 0 1-9.993 4.34l-8.67 77.603c1.22 8.802 15.819 12.647 30.385 12.81zm-100.65 4.519c-1.341 10.733-2.367 21.785-3.073 30.953c-1.545 20.225-2.483 41.562-2.496 51.49c18.869 11.927 54.798 4.533 53.105-2.005c-.656-27.278-6.002-49.806-12.58-73.717c-11.983-1.258-23.524-3.864-34.957-6.721z"/>',
    'gorilla': '<path fill="currentColor" d="M426.353 45.894c-8.969.095-19.91 4.567-31.41 9.43c-25.134 10.628-30.824 23.015-37.95 37.133c8.482 4.036 15.74 10.27 21.727 17.762c8.672 10.848 15.098 24.363 20.451 39.345c9.563 26.764 15.67 58.434 21.848 88.18l28.812 3.615s38.02-28.257 40.22-47.99c.65-5.84-9.27-14.992-9.27-14.992s5.937-6.614 4.83-11.323c-1.252-5.326-10.38-14.755-10.38-14.755s2.699-6.325.099-10.178c-3.468-5.14-18.98-8.572-18.98-8.572c-1.734-1.69-1.576-8.596-.006-10.287c0 0 14.776-12.887 10.903-17.684c-7.036-8.714-18.633-19.625-18.633-19.625c-.26-30.99-9.153-40.198-22.261-40.059m-102.4 58.86c-47.7.281-69.23 71.742-94.848 86.466c-43.488 23.83-109.511-11.463-145.203 22.045c-36.712 34.467-47.593 68.766-32.047 135.63L32.918 405.23c-7.483 37.268-14.09 30.759-9.463 60.877c38.011-.97 75.93-1.63 113.888 0l2.664-16.361l-26.021-16.215c2.142-13.369 6.033-31.024 20.459-51.959c14.426-20.934 21.727-36.387 21.836-48.713l17.998.158c-.155 17.545-8.409 34.347-18.783 50.23c47.235 15.354 119.223 7.67 173.01-47c-9.46-29.17-21.687-58.052-37.315-79.72l14.598-10.53c35.673 51.447 55.01 132.403 65.963 186.274c-6.292 2.041-11.578 3.946-17.47 6.602c.338 9.09 1.043 18.16 1.65 27.234c31.173-2.124 62.215-.722 93.612 0c17.246-68.035-10.26-117.857-38.76-187.59c-20.847-73.492-18.395-161.324-74.122-172.496c-4.437-.89-8.667-1.291-12.71-1.267zm10.12 249.748c-5.42 5.297-12.046 10.358-19.609 15.297c-5.077 3.315-10.599 6.528-16.472 9.584L284.37 442.32l-10.905 4.906l-1.091 18.881h65.113l-1.73-38.625l14.767-6.658c-4.007-18.973-9.748-42.998-16.451-66.322m-186.929 42.72l15.645 68.885h92.91l-1.543-18.615l-24.672-5.783l-4.56-38.51c-26.065 3.93-53.18 3.051-77.78-5.977"/>',
    'fox': '<path fill="currentColor" d="m214.5 23.24l-1 8.1c-14 61.5 21 88.66 21 88.66l11-13s-24-19.76-18-63.56c41 11.6 58 36.6 64 48.8c-44 15.76-56 57.26-80 87.96l21-3.9l-2 31.3s44-8.7 69 17.7c5-8.6 8-18.9 6-29.2l-3-28.2c-3-1.1-7-3-11-5.4c-12-7.3-25-19.1-25-19.1c-2-1.9-2-5.2-1-7.8c2-2.5 5-3.7 7-2.7c0 0 11 3.5 21 6.7c11 3.9 20 14.3 21 26.6c1 8.4 3 18.9 4 28.3c2 15.4-3 30.8-12 42.7l7 18.3h38l7-18.3c-9-11.9-14-27.3-12-42.7c1-9.4 3-19.9 4-28.3c1-12.3 10-22.7 21-26.6c10-3.2 21-6.7 21-6.7c2-1 5 .2 7 2.7c1 2.6 1 5.9-1 7.8c0 0-13 11.8-25 19.1c-4 2.4-8 4.3-11 5.4l-3 28.2c-2 10.3 1 20.6 6 29.2c25-26.4 69-17.7 69-17.7l-2-31.3l21 3.9c-24-30.7-36-72.2-80-87.96c6-12.2 23-37.2 64-48.8c6 43.8-18 63.56-18 63.56l11 13s35-27.16 21-88.66l-1-8.1c-43.3 7.32-85.9 35.37-110 62.9c-5.5-.13-10.5-.52-16 0c-42.8-34.75-61.3-56.12-110-62.9m24.7 205.26c38.2 53.2-87.7 46.6-153.61 119.5c-26.11 28-32.53 56.3-25.95 80.3c12.23 44 71.86 73 144.06 55c49.8-13 96-32 134.8-40c35.1-8 63.8-5 82.3 24l15.3-5c-2.9-38-14.4-68.8-36.5-87.5c-16.8-14.2-39.9-22-70.9-21.1c-29.3.8-65.9 9.3-111.2 27.3c-27 9.5-76.5 27.7-102.4 12.6c-9.1-5.6-11.9-15-11.2-24.3c34.4 52 124.1-27 198.5-35.7c0 0 6.6-88.3-63.2-105.1m188.6 0c-53.1 12.4-64.1 54.1-65.2 105.1c26.5-.2 49.9 23.7 49.9 23.7s-27-98.6 15.3-128.8m-100.3 1.3h10c3 0 6 2.8 6 6.3c0 3.4-3 6.2-6 6.2h-10c-3 0-6-2.8-6-6.2c0-3.5 3-6.3 6-6.3m61.4 157.7c13.7 11.6 22.2 28.8 26.8 49.8c-15.8-12-35-16-57.1-14c-24.1 2-51.9 10-82.3 20l26.1-25c-28.3 14-53.1 17-75.4 12l80.9-40.2l-61.2 11.2c23.8-20.2 95.2-52.2 142.2-13.8"/>',
    'eagle-emblem': '<path fill="currentColor" d="M35.31 22.3C27.498 42.766 22.138 64.643 20 87.378l103.705 27.79l-4.838 18.052l-99.873-26.763c-.012.954-.035 1.905-.035 2.86a245 245 0 0 0 3.48 41.23h94.146v18.687H26.393a241.5 241.5 0 0 0 13.29 38.547l79.184-21.216l4.838 18.05l-75.64 20.27a243 243 0 0 0 20.396 31.636l61.933-35.756l9.343 16.183l-59.22 34.192a243 243 0 0 0 25.132 24.4l44.73-44.726l13.214 13.215l-43.055 43.052a240 240 0 0 0 28.186 17.357l28.734-49.772l16.186 9.346l-27.987 48.472a237.3 237.3 0 0 0 39.156 12.87c.99 3.566 2.08 7.103 3.25 10.593c-12.36 9.993-24.163 20.49-35.12 31.728a33.7 33.7 0 0 0-14.75-3.373c-18.707 0-33.874 15.164-33.874 33.873c0 1.715.13 3.402.377 5.05c2.02-11.514 12.06-20.265 24.153-20.265c3.103 0 6.068.582 8.8 1.633c-10.103 12.102-19.193 25.08-26.906 39.23c13.897-7.544 27.684-15.755 41.15-24.764a24.5 24.5 0 0 1 1.485 8.43c0 12.122-8.796 22.184-20.352 24.168a34 34 0 0 0 5.168.393c18.71 0 33.873-15.168 33.873-33.875c0-4.17-.757-8.16-2.134-11.848c10.033-7.467 19.823-15.43 29.26-23.984c2.978 5.705 6.203 11.034 9.65 15.818l-43.53 87.17c48.267 22.47 115.7 22.76 157.872 0l-42.13-84.36c3.722-4.81 7.21-10.25 10.426-16.14c8.577 7.617 17.428 14.77 26.483 21.508a33.8 33.8 0 0 0-2.13 11.836c0 18.707 15.165 33.873 33.874 33.873c1.758 0 3.486-.132 5.172-.39c-11.56-1.983-20.355-12.045-20.355-24.168c0-2.964.525-5.805 1.49-8.435c13.464 9.006 27.247 17.223 41.143 24.767c-7.71-14.148-16.78-27.136-26.877-39.238a24.5 24.5 0 0 1 8.775-1.623c12.09 0 22.13 8.75 24.15 20.262c.246-1.647.377-3.332.377-5.047c0-18.71-15.166-33.873-33.875-33.873a33.76 33.76 0 0 0-14.72 3.355c-10.007-10.27-20.74-19.908-31.946-29.12a209 209 0 0 0 5.132-16.886a238 238 0 0 0 23.2-8.283l-28.497-49.356l16.186-9.346l29.34 50.816c9.98-5.11 19.555-10.9 28.672-17.308l-44.146-44.147l13.215-13.216l45.926 45.922a243 243 0 0 0 25.666-24.6l-60.95-35.19l9.343-16.182l63.748 36.804a243 243 0 0 0 20.87-32.07l-77.93-20.883l4.837-18.05l81.534 21.847a241.7 241.7 0 0 0 13.584-39.178h-92.836v-18.687h96.777a245.4 245.4 0 0 0 3.48-41.23c0-1.19-.025-2.376-.044-3.563L397.652 133.22l-4.836-18.054L499.09 86.69c-2.18-22.49-7.52-44.13-15.254-64.39h-.004c-26.517 41.51-83.592 73.934-154.764 87.02c12.67 15.603 20.442 35.52 20.442 57.233c0 31.196-15.723 58.718-39.604 75c-21.27-12.407-42.907-28.878-45.52-43.814l17.653-3.81l-2.235-10.352c15.67-11.335 33.936-9.138 53.433-.01l-18.302-40.414l-41.903 9.04l-2.846-13.188V139l-80.87 17.453l20.458 30.266c-8.595 19.678-2.717 41.68 5.45 58.56c-27.204-15.57-45.592-44.998-45.592-78.73c0-21.713 7.772-41.63 20.44-57.232C118.904 96.234 61.83 63.81 35.312 22.3zm216.45 132.567c5.244-.056 9.98 3.573 11.13 8.9c1.312 6.085-2.557 12.084-8.644 13.397s-12.085-2.556-13.398-8.643c-1.314-6.085 2.556-12.086 8.642-13.4c.76-.163 1.52-.245 2.27-.253z"/>',
    'lion': '<path fill="currentColor" d="M123.885 20.447c-10.348.467-21.337 3.146-32.194 5.366l62.492 65.628l-21.645.188c-29.376.187-75.695 6.154-103.555 22.303l31.756 51.576l-40.625 21.098v56.577l46.54 26.32l-46.54 40.076v32.268c28.217-1.233 60.63.636 89.135-8.907l31.902-10.658l-21.828 25.586c-18.76 22-29.782 55.133-50.736 87.713c31.91-2.394 63.352-7.65 96.8-25.81l16.026-8.683l-9.746 77.124c26.333-12.19 52.103-28.923 71.178-49.055c22.683-23.94 35.713-50.49 33.36-72.71l-.074-.75c-18.488-12.687-32.26-31.173-39.236-54.18c-8.414-27.753-5.867-62.33 6.643-101.145c-26.406-4.04-46.536-14.637-57.307-30.11c-12.33-17.716-14.222-39.26-7.738-57.018s22.29-32.165 43.437-33.4c20.558-1.195 44.48 10.033 69.972 36.102c11.368 4.11 21.73 8.034 31.14 11.94c2.434-21.395-1.46-38.033-10.408-52.9c-8.41-13.975-23.217-26.43-41.1-38.582l4.27 42.888l-16.425-10.985C222.37 43.57 168.973 18.49 123.885 20.597l.002-.225zm100.387 77.997c-.436.008-.866 0-1.29 0h-.002c-13.54.785-22.545 9.105-26.937 21.135c-4.393 12.03-3.243 27.353 5.51 39.93c8.755 12.576 25.128 23.158 53.548 24.784l12.595.69l-4.344 11.827c-14.837 40.46-16.242 73.928-8.577 99.212c7.66 25.267 24.04 42.795 47.305 52.56h.037l108.59 38.474c5.65-11.9 11.672-23.813 17.988-35.71a40.6 40.6 0 0 1-16.32 3.41c-22.52 0-40.78-18.262-40.78-40.782c0-22.518 18.26-40.78 40.78-40.78c20.66 0 37.697 15.373 40.373 35.3c10.666-18.062 21.885-36 33.48-53.683l-103.224-52.377l-4.746-5.732c-3.93-13.556-11.515-23.32-26.39-33.324c-14.876-10.002-37.034-19.57-67.784-30.623l-2.08-.767l-1.53-1.607c-23.283-24.532-42.7-32.278-56.202-32.024zm119.04 89.93c8.272 0 14.657 6.387 14.657 14.657c0 8.274-6.387 14.688-14.658 14.688c-8.27 0-14.687-6.414-14.687-14.687c0-8.27 6.416-14.655 14.687-14.655z"/>',
    'paw-print': '<path fill="currentColor" d="m258.53 16.727l-7.553 10.367s-14.79 20.28-29.64 44.75c-7.424 12.236-14.9 25.517-20.622 38.108c-5.722 12.588-9.965 24.188-9.965 35.076c0 37.323 30.458 67.783 67.78 67.783c37.327 0 67.784-30.46 67.784-67.782c0-10.888-4.242-22.488-9.964-35.076c-5.723-12.59-13.162-25.872-20.586-38.108c-14.85-24.47-29.676-44.75-29.676-44.75zm0 32.778c4.848 6.853 10.65 14.592 21.245 32.05c7.185 11.838 14.33 24.617 19.565 36.133c5.235 11.518 8.285 22.092 8.285 27.34c0 14.03-5.816 26.627-15.172 35.553a36.4 36.4 0 0 0 2.662-13.698c0-20.197-36.57-70.364-36.57-70.364s-36.572 50.167-36.572 70.364c0 4.86.955 9.492 2.675 13.734c-9.377-8.928-15.21-21.54-15.21-35.588c0-5.248 3.087-15.822 8.322-27.34c5.234-11.516 12.38-24.295 19.564-36.133c10.594-17.457 16.36-25.195 21.207-32.05zM60.66 79.365l-3.285 12.374s-6.49 24.27-11.496 52.45c-2.503 14.09-4.652 29.19-5.44 42.998c-.786 13.807-.538 26.13 3.395 36.28c13.484 34.803 52.873 52.214 87.676 38.73c34.803-13.486 52.21-52.913 38.728-87.713c-3.933-10.153-12.09-19.383-21.974-29.055c-9.884-9.67-21.653-19.38-32.996-28.105C92.578 99.875 71.463 86.3 71.463 86.3l-10.805-6.936zm394.725 0L444.578 86.3s-21.114 13.574-43.8 31.025c-11.344 8.726-23.114 18.434-33 28.105c-9.883 9.672-18.002 18.902-21.936 29.055c-13.483 34.8 3.888 74.227 38.69 87.713c34.804 13.484 74.23-3.927 87.714-38.73c3.934-10.15 4.145-22.473 3.358-36.28s-2.935-28.907-5.438-42.998c-5.006-28.18-11.498-52.45-11.498-52.45l-3.285-12.376zm-11.826 30.55c2.042 8.137 4.64 17.446 8.213 37.56c2.42 13.636 4.46 28.142 5.18 40.772s-.255 23.576-2.15 28.47c-5.067 13.076-15.038 22.716-26.98 27.66a36.5 36.5 0 0 0 7.412-11.788c7.298-18.834-8.68-78.824-8.68-78.824s-52.227 33.564-59.523 52.395a36.4 36.4 0 0 0-2.467 13.725c-5.504-11.706-6.38-25.56-1.31-38.648c1.897-4.893 8.553-13.598 17.595-22.445c9.042-8.85 20.34-18.203 31.316-26.647c16.206-12.465 24.41-17.6 31.393-22.23zm-371.035.037c6.997 4.64 15.17 9.745 31.355 22.193c10.977 8.444 22.276 17.798 31.318 26.647c9.042 8.847 15.696 17.552 17.592 22.445c5.068 13.082 4.197 26.932-1.3 38.635c.063-4.557-.722-9.2-2.47-13.71c-7.295-18.832-59.523-52.396-59.523-52.396s-15.975 59.99-8.678 78.823a36.5 36.5 0 0 0 7.415 11.79c-11.945-4.942-21.92-14.583-26.988-27.663c-1.896-4.894-2.872-15.84-2.152-28.47s2.797-27.137 5.22-40.772c3.568-20.096 6.167-29.375 8.212-37.523zm184.294 122.39c-43.658 0-79.31 28.473-87.347 66.686c-22.89 8.593-43.324 19.73-57.71 34.275c-15.516 15.688-25.112 34.84-25.112 55.518c0 30.856 20.97 57.578 52.124 75.997s73.17 29.38 119.322 29.38s87.99-10.95 118.994-29.38s51.832-45.18 51.832-75.996c0-20.867-9.736-40.188-25.48-55.99c-14.613-14.672-35.395-25.875-58.692-34.423c-8.38-37.994-44.513-66.066-87.932-66.066zm0 18.686c37.094 0 66.64 24.44 71.178 54.936l.838 5.656l5.44 1.832c23.44 7.892 42.783 19.37 55.92 32.557c13.136 13.187 20.04 27.7 20.04 42.817c0 14.93-6.83 29.376-19.52 42.178c3.65-7.606 5.618-15.66 5.618-24.004c0-25.25-31.607-64.705-89.514-79.745q.259-2.356.26-4.774c0-25.574-22.076-46.31-49.308-46.31c-27.233 0-49.31 20.736-49.31 46.31c0 1.543.085 3.065.24 4.568c-58.223 14.926-89.483 54.81-89.483 79.953h-.002c0 8.25 1.937 16.215 5.533 23.743c-12.622-12.743-19.41-27.096-19.41-41.916c0-14.955 6.777-29.303 19.71-42.38C137.982 333.37 157.032 321.95 180.09 314l5.402-1.868l.805-5.694c4.324-30.847 33.236-55.41 70.52-55.41z"/>',
    'claw-slashes': '<path fill="currentColor" d="M182.338 22.55c152.455 20.22 254.7 176.264 228.928 258.163c-34.76-89.215-143.516-189.588-300.207-196.15C255.855 103.772 355.365 245.5 342.92 329.856c-9.85.97-20.79.927-32.852-.24c-41.436-84.32-146.004-172.382-292.437-178.513c142.546 18.907 241.2 156.557 232.36 241.316c-15.664-.633-33.447-3.34-53.48-8.46c18.37 8.188 35.514 14.817 51.502 20.067c-10.614 44.085-55.285 69.374-144.93 46.47C250 515.968 319.647 483.338 328.736 419.743c56.24 1.254 85.915-24.86 92.856-63.008c164.112-19.88 36.806-322.627-239.254-334.185m132.808 318.083c7.97 2.704 15.666 5.077 23.07 7.11c-3.122 7.893-7.546 14.993-13.35 21.095c-2.393-9.222-5.635-18.663-9.72-28.205"/>'
  };

  /** A detailed animal silhouette (game-icons.net), coloured with `color`. */
  function animalSvg(kind, color) {
    const body = GAME_ANIMALS[kind] || GAME_ANIMALS.deer;
    return '<svg viewBox="0 0 512 512" width="100%" height="100%" style="color:' + (color || "#2f2a33") + '">' + body + "</svg>";
  }

  /** A clawed paw print. */
  function pawSvg(color) {
    return animalSvg("paw-print", color);
  }

  /**
   * Leaderboard intro: wild animals stand on the horizon, three claw marks
   * rip across the title and it splits apart.
   * Click or press a key to skip. Skipped for reduced motion.
   */
  function playAnimalIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".zoo-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "zoo-intro";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = '<div class="zoo-intro__ground"></div>';

    [["elephant", 4, 0.1], ["deer", 26, 0.18], ["gorilla", 58, 0.26], ["fox", 80, 0.34]].forEach(function (a, i) {
      const el = document.createElement("div");
      el.className = "zoo-intro__animal" + (i === 1 ? " is-flipped" : "");
      el.style.left = a[1] + "%";
      el.style.setProperty("--d", a[2] + "s");
      el.innerHTML = animalSvg(a[0], "#3a3240");
      overlay.appendChild(el);
    });
    const eagle = document.createElement("div");
    eagle.className = "zoo-intro__eagle";
    eagle.innerHTML = animalSvg("eagle-emblem", "#3a3240");
    overlay.appendChild(eagle);

    const word = document.createElement("h2");
    word.className = "zoo-intro__word";
    const label = I18n.t("lb_title");
    word.innerHTML =
      '<span class="zoo-intro__half zoo-intro__half--top"></span><span class="zoo-intro__half zoo-intro__half--bottom"></span>';
    word.querySelectorAll(".zoo-intro__half").forEach(function (h) {
      h.textContent = label;
    });
    overlay.appendChild(word);

    const claws = document.createElement("div");
    claws.className = "zoo-intro__claws";
    claws.innerHTML = animalSvg("claw-slashes", "#b8324a");
    overlay.appendChild(claws);

    document.body.appendChild(overlay);

    const shell = panel;
    if (shell) {
      shell.classList.remove("zoo-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("zoo-reveal");
    }
    const revealTimer = setTimeout(reveal, 2250);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2850);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** Wild silhouettes in the bottom corners and clawed tracks walking up the sides of the leaderboard. */
  function addAnimalDecor(panel) {
    if (!panel || panel.querySelector(".zoo-decor")) return;
    const decor = document.createElement("div");
    decor.className = "zoo-decor";
    decor.setAttribute("aria-hidden", "true");
    ["left", "right"].forEach(function (side) {
      const trail = document.createElement("div");
      trail.className = "zoo-trail zoo-trail--" + side;
      for (let i = 0; i < 6; i += 1) {
        const p = document.createElement("span");
        p.className = "zoo-step";
        p.style.bottom = (10 + i * 13) + "%";
        p.style.setProperty("--k", String(i));
        p.style.setProperty("--off", (i % 2 ? 1 : -1) * 9 + "px");
        p.innerHTML = pawSvg("#3a3240");
        trail.appendChild(p);
      }
      decor.appendChild(trail);
    });
    const left = document.createElement("div");
    left.className = "zoo-peek zoo-peek--left";
    left.innerHTML = '<span class="zoo-peek__a">' + animalSvg("deer", "#3a3240") + "</span>";
    decor.appendChild(left);
    const right = document.createElement("div");
    right.className = "zoo-peek zoo-peek--right";
    right.innerHTML = '<span class="zoo-peek__a is-flipped">' + animalSvg("elephant", "#3a3240") + "</span>";
    decor.appendChild(right);
    panel.insertBefore(decor, panel.firstChild);
    const credit = document.createElement("p");
    credit.className = "zoo-credit";
    credit.innerHTML =
      'Animal illustrations by Lorc, Delapouite &amp; Caro Asercion, <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>)';
    panel.appendChild(credit);
  }

  /** A leaf caught in the wind. */
  function leafSvg(color) {
    return '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M3 21 C 3 11, 9 4, 21 3 C 20 15, 13 21, 3 21 Z" fill="' + color + '"/><path d="M4 20 C 9 15, 13 11, 18 6" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" stroke-linecap="round"/></svg>';
  }

  /** A curling gust of wind. */
  function gustSvg() {
    return '<svg viewBox="0 0 120 40" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
      '<path d="M4 14 H 78 C 92 14, 96 2, 86 2 C 78 2, 78 10, 84 10"/><path d="M14 26 H 98 C 112 26, 116 38, 106 38 C 98 38, 98 30, 104 30"/></svg>';
  }

  /** Builds a twisting tornado out of stacked rings. */
  function buildTornado(cls, rings) {
    const t = document.createElement("div");
    t.className = cls;
    const body = document.createElement("i");
    body.className = "twister-body";
    t.appendChild(body);
    const dust = document.createElement("i");
    dust.className = "twister-dust";
    t.appendChild(dust);
    for (let i = 0; i < rings; i += 1) {
      const r = document.createElement("span");
      r.className = "twister-ring";
      const f = i / (rings - 1);
      r.style.setProperty("--w", (100 - Math.pow(f, 0.7) * 88).toFixed(1) + "%");
      r.style.setProperty("--top", (f * 92).toFixed(1) + "%");
      r.style.setProperty("--sway", (6 + f * f * 26).toFixed(1));
      r.style.setProperty("--ph", (-i * 0.09).toFixed(2) + "s");
      t.appendChild(r);
    }
    return t;
  }

  /**
   * "Blown Away" intro (the section that replaced Progress): gusts sweep across the screen,
   * the title settles in, then the wind blows its letters away one by one, with leaves.
   * Click or press a key to skip. Skipped for reduced motion.
   */
  function playWindIntro(panel) {
    if (window.__andQuietIntro) return; // switching level inside a game: no replay
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = document.querySelector(".breeze-intro");
    if (old) old.remove();

    const overlay = document.createElement("div");
    overlay.className = "breeze-intro";
    overlay.setAttribute("aria-hidden", "true");

    for (let i = 0; i < 12; i += 1) {
      const g = document.createElement("span");
      g.className = "breeze-intro__gust";
      g.style.top = (8 + Math.random() * 80).toFixed(1) + "%";
      g.style.width = (14 + Math.random() * 16).toFixed(0) + "vw";
      g.style.setProperty("--d", (Math.random() * 1.1).toFixed(2) + "s");
      g.innerHTML = gustSvg();
      overlay.appendChild(g);
    }

    const word = document.createElement("h2");
    word.className = "breeze-intro__word";
    const letters = Array.from(I18n.t("learning_tab_progress"));
    letters.forEach(function (ch, i) {
      const sp = document.createElement("span");
      sp.textContent = ch === " " ? "\u00a0" : ch;
      sp.style.setProperty("--i", String(i));
      // Blown away from the left-hand letters first, each on its own path.
      sp.style.setProperty("--b", (1.05 + i * 0.045).toFixed(2) + "s");
      sp.style.setProperty("--tx", (55 + Math.random() * 45).toFixed(0) + "vw");
      sp.style.setProperty("--ty", (-30 + Math.random() * 40).toFixed(0) + "vh");
      sp.style.setProperty("--spin", (200 + Math.random() * 360).toFixed(0) + "deg");
      word.appendChild(sp);
    });
    overlay.appendChild(word);

    const leafColors = ["#6cc48e", "#9bd37a", "#4fa874"];
    for (let i = 0; i < 14; i += 1) {
      const l = document.createElement("span");
      l.className = "breeze-intro__leaf";
      l.style.top = (10 + Math.random() * 75).toFixed(1) + "%";
      l.style.setProperty("--d", (0.5 + Math.random() * 1.2).toFixed(2) + "s");
      l.style.setProperty("--dy", (-20 + Math.random() * 40).toFixed(0) + "vh");
      l.innerHTML = leafSvg(leafColors[i % 3]);
      overlay.appendChild(l);
    }

    document.body.appendChild(overlay);

    const shell = panel;
    if (shell) {
      shell.classList.remove("wind-reveal");
      shell.style.opacity = "0";
    }
    let finished = false;
    function reveal() {
      if (!shell) return;
      shell.style.opacity = "";
      void shell.offsetWidth;
      shell.classList.add("wind-reveal");
    }
    const revealTimer = setTimeout(reveal, 2000);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(revealTimer);
      clearTimeout(endTimer);
      document.removeEventListener("keydown", finish);
      overlay.remove();
      if (shell && shell.style.opacity === "0") reveal();
    }
    const endTimer = setTimeout(finish, 2600);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
  }

  /** Gusts and leaves swirling up the sides of the progress panel, with a small twister in each corner. */
  function addWindDecor(panel) {
    if (!panel || panel.querySelector(".wind-decor")) return;
    const decor = document.createElement("div");
    decor.className = "wind-decor";
    decor.setAttribute("aria-hidden", "true");
    const leafColors = ["#7fa58a", "#9cbf86", "#5f8f6e"];
    for (let i = 0; i < 10; i += 1) {
      const l = document.createElement("span");
      l.className = "wind-leaf";
      const size = 10 + Math.round(Math.random() * 8);
      l.style.width = size + "px";
      l.style.height = size + "px";
      l.style.left = (i % 2 ? 1.5 + Math.random() * 8 : 90 + Math.random() * 7).toFixed(1) + "%";
      l.style.setProperty("--dur", (7 + Math.random() * 6).toFixed(1) + "s");
      l.style.setProperty("--delay", (-Math.random() * 13).toFixed(1) + "s");
      l.style.setProperty("--x", ((i % 2 ? 1 : -1) * (8 + Math.random() * 14)).toFixed(0) + "px");
      l.innerHTML = leafSvg(leafColors[i % 3]);
      decor.appendChild(l);
    }
    for (let i = 0; i < 6; i += 1) {
      const g = document.createElement("span");
      g.className = "wind-gust";
      g.style.top = (8 + i * 13).toFixed(0) + "%";
      g.style.left = (i % 2 ? "0.4rem" : "auto");
      g.style.right = (i % 2 ? "auto" : "0.4rem");
      if (i % 2 === 0) g.classList.add("is-right");
      g.style.setProperty("--delay", (i * 1.3).toFixed(1) + "s");
      g.innerHTML = gustSvg();
      decor.appendChild(g);
    }
    panel.insertBefore(decor, panel.firstChild);
  }

  function mountVocabPath(root, level, panel, onLevelProgressChange) {
    const bank = buildVocabBank(level);
    const total = bank.order.length;

    panel.innerHTML = "";
    const shell = document.createElement("div");
    shell.className = "lh-vocab vp";

    const header = document.createElement("div");
    header.className = "lh-vocab__header";
    // Answer streak: correct answers in a row (resets on a mistake). Days-in-a-row shown beside it.
    const stBox = document.createElement("div");
    stBox.className = "lh-chip lh-chip--streak vp-run";
    stBox.innerHTML =
      '<span class="vp-run__icon" aria-hidden="true">' + AndIcon("flame") + "</span>" +
      '<span class="lh-chip__lab vp-run__lab"></span> <span class="vp-run__val">0</span>' +
      '<span class="vp-run__best"></span>';
    header.appendChild(stBox);
    const daysBox = document.createElement("div");
    daysBox.className = "lh-chip vp-days hidden";
    header.appendChild(daysBox);
    shell.appendChild(header);

    const card = document.createElement("section");
    card.className = "vp-card";
    card.innerHTML =
      '<div class="vp-top">' +
      '  <div class="vp-top__text">' +
      '    <h3 class="vp-title"></h3>' +
      '    <p class="vp-meta"></p>' +
      "  </div>" +
      '  <div class="vp-level"></div>' +
      "</div>" +
      '<div class="vp-bar"><div class="vp-bar__fill"></div></div>' +
      '<div class="vp-river vp-scene" aria-hidden="true">' +
      '  <div class="vp-sky"><span class="vp-sun"></span><span class="vp-cloud vp-cloud--a"></span><span class="vp-cloud vp-cloud--b"></span><span class="vp-stars"></span></div>' +
      '  <div class="vp-farbank"></div>' +
      '  <div class="vp-water"><span class="vp-flow"></span><span class="vp-flow vp-flow--slow"></span>' +
      '    <span class="vp-glint" style="left:12%;top:30%"></span><span class="vp-glint" style="left:38%;top:68%;animation-delay:-1.3s"></span>' +
      '    <span class="vp-glint" style="left:63%;top:40%;animation-delay:-2.1s"></span><span class="vp-glint" style="left:86%;top:72%;animation-delay:-0.6s"></span>' +
      '    <span class="vp-pad vp-pad--a"><i class="vp-lotus"></i></span><span class="vp-pad vp-pad--b"></span><span class="vp-pad vp-pad--c"></span>' +
      '  </div>' +
      '  <div class="vp-stones"></div>' +
      '  <div class="vp-nearbank"></div>' +
      '  <span class="vp-dragonfly"><i></i></span>' +
      '  <span class="vp-firefly" style="left:18%;top:38%"></span><span class="vp-firefly" style="left:52%;top:30%;animation-delay:-2s"></span><span class="vp-firefly" style="left:80%;top:44%;animation-delay:-3.4s"></span>' +
      "</div>" +
      '<p class="vp-pending hidden"></p>' +
      '<div class="vp-play">' +
      '  <p class="vp-instruction"></p>' +
      '  <p class="vp-word"></p>' +
      '  <div class="vp-options" role="group"></div>' +
      '  <p class="vp-feedback" aria-live="polite"></p>' +
      '  <button type="button" class="btn-primary vp-continue hidden"></button>' +
      '  <button type="button" class="vp-lookback-btn hidden"></button>' +
      "</div>" +
      '<div class="vp-look hidden" aria-live="polite">' +
      '  <p class="vp-look__tag"></p>' +
      '  <p class="vp-look__q"></p>' +
      '  <span class="vp-look__arrow" aria-hidden="true"></span>' +
      '  <p class="vp-look__a"></p>' +
      '  <div class="vp-look__nav">' +
      '    <button type="button" class="vp-look__step vp-look__prev"></button>' +
      '    <span class="vp-look__count"></span>' +
      '    <button type="button" class="vp-look__step vp-look__next"></button>' +
      "  </div>" +
      '  <button type="button" class="btn-primary vp-look__close"></button>' +
      "</div>" +
      '<div class="vp-done hidden">' +
      '  <p class="vp-done__badge"></p>' +
      '  <h3 class="vp-done__title"></h3>' +
      '  <p class="vp-done__text"></p>' +
      '  <button type="button" class="btn-primary vp-next-lap"></button>' +
      "</div>" +
      '<p class="vp-foot"></p>';
    shell.appendChild(card);
    panel.appendChild(shell);

    /* The river scene: light follows the time of day, and now and then a fish jumps. */
    const scene = card.querySelector(".vp-scene");
    (function setDaylight() {
      const h = new Date().getHours();
      scene.classList.remove("is-day", "is-dusk", "is-night");
      scene.classList.add(h >= 21 || h < 6 ? "is-night" : h >= 18 || h < 8 ? "is-dusk" : "is-day");
    })();
    function vpFishJump() {
      if (vpReducedMotionScene() || !scene.isConnected || !scene.offsetParent || document.hidden) return;
      const water = scene.querySelector(".vp-water");
      if (!water || !water.animate) return;
      const fish = document.createElement("span");
      fish.className = "vp-fish";
      const fromLeft = Math.random() < 0.5;
      const x = 8 + Math.random() * 80;
      fish.style.left = x + "%";
      water.appendChild(fish);
      const dir = fromLeft ? 1 : -1;
      fish.animate(
        [
          { transform: "translate(0, 0) rotate(" + -40 * dir + "deg) scaleX(" + dir + ")", opacity: 0 },
          { transform: "translate(" + 14 * dir + "px, -34px) rotate(" + -10 * dir + "deg) scaleX(" + dir + ")", opacity: 1, offset: 0.4 },
          { transform: "translate(" + 30 * dir + "px, -38px) rotate(" + 20 * dir + "deg) scaleX(" + dir + ")", opacity: 1, offset: 0.6 },
          { transform: "translate(" + 44 * dir + "px, 4px) rotate(" + 60 * dir + "deg) scaleX(" + dir + ")", opacity: 0 },
        ],
        { duration: 1100, easing: "ease-in-out" }
      ).onfinish = function () {
        fish.remove();
      };
      vpSplashAt(water, x, 62, 5, 0);
      const splash2 = setTimeout(function () {
        vpSplashAt(water, x + (44 / Math.max(1, water.offsetWidth)) * 100 * dir, 62, 6, 0);
      }, 1000);
      void splash2;
    }
    function vpReducedMotionScene() {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
    /** Little drops of water thrown up at (x%, y%) of a box. */
    function vpSplashAt(box, xPct, yPct, n, delay) {
      if (vpReducedMotionScene() || !box.animate) return;
      for (let i = 0; i < n; i += 1) {
        const d = document.createElement("span");
        d.className = "vp-drop";
        d.style.left = xPct + "%";
        d.style.top = yPct + "%";
        box.appendChild(d);
        const ang = Math.PI * (0.15 + (0.7 * i) / Math.max(1, n - 1)) + (Math.random() - 0.5) * 0.3;
        const dist = 14 + Math.random() * 16;
        const dx = -Math.cos(ang) * dist;
        const dy = -Math.sin(ang) * dist;
        d.animate(
          [
            { transform: "translate(-50%, -50%) scale(1)", opacity: 0.95 },
            { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(0.9)", opacity: 0.9, offset: 0.5 },
            { transform: "translate(calc(-50% + " + dx * 1.4 + "px), calc(-50% + " + (dy + 18) + "px)) scale(0.5)", opacity: 0 },
          ],
          { duration: 620, delay: delay || 0, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)", fill: "backwards" }
        ).onfinish = function () {
          d.remove();
        };
      }
    }
    /** 5, 15, 25… in a row: a rainbow, a big fish leaping over the stones, the stones lighting up. */
    function vpStreakShow(run) {
      if (!scene.isConnected) return;
      const old = scene.querySelector(".vp-show");
      if (old) old.remove();
      const show = document.createElement("div");
      show.className = "vp-show";
      show.innerHTML =
        '<span class="vp-rainbow"></span>' +
        '<span class="vp-banner"><b></b><small></small></span>' +
        '<span class="vp-bigfish"></span>';
      show.querySelector("b").textContent = I18n.t("cele_streak", { n: String(run) });
      show.querySelector("small").textContent = I18n.t("vp_roll_sub");
      for (let i = 0; i < 16; i += 1) {
        const sp = document.createElement("i");
        sp.className = "vp-spark";
        sp.style.left = 6 + Math.random() * 88 + "%";
        sp.style.top = 6 + Math.random() * 50 + "%";
        sp.style.animationDelay = (0.3 + Math.random() * 1.4).toFixed(2) + "s";
        show.appendChild(sp);
      }
      scene.appendChild(show);
      haptic([8, 40, 8]);
      const reduce = vpReducedMotionScene();
      // The stones light up one after another, left to right.
      el.stones.querySelectorAll(".vp-stone").forEach(function (s, i) {
        if (reduce || !s.animate) return;
        const base = stoneBase(s);
        s.animate(
          [
            { transform: base, filter: "brightness(1)" },
            { transform: base + " translateY(-6px)", filter: "brightness(1.35) saturate(1.3)", offset: 0.4 },
            { transform: base, filter: "brightness(1)" },
          ],
          { duration: 520, delay: 350 + i * 90, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
        );
      });
      // A big fish leaps from one bank of the river to the other.
      const fish = show.querySelector(".vp-bigfish");
      if (!reduce && fish.animate) {
        const w = scene.offsetWidth;
        const h = scene.offsetHeight;
        fish.animate(
          [
            { transform: "translate(" + (w * 0.08) + "px," + (h * 0.78) + "px) rotate(-55deg)", opacity: 0 },
            { transform: "translate(" + (w * 0.2) + "px," + (h * 0.45) + "px) rotate(-35deg)", opacity: 1, offset: 0.15 },
            { transform: "translate(" + (w * 0.5) + "px," + (h * 0.12) + "px) rotate(0deg)", opacity: 1, offset: 0.5 },
            { transform: "translate(" + (w * 0.8) + "px," + (h * 0.45) + "px) rotate(35deg)", opacity: 1, offset: 0.85 },
            { transform: "translate(" + (w * 0.9) + "px," + (h * 0.78) + "px) rotate(55deg)", opacity: 0 },
          ],
          { duration: 1500, delay: 250, easing: "cubic-bezier(0.35, 0.1, 0.65, 0.9)", fill: "both" }
        );
        const water = scene.querySelector(".vp-water");
        if (water) {
          vpSplashAt(water, 12, 55, 8, 300);
          vpSplashAt(water, 88, 55, 10, 1650);
        }
      }
      setTimeout(function () {
        show.classList.add("is-leaving");
        setTimeout(function () {
          show.remove();
        }, 600);
      }, 3200);
    }

    (function fishLoop() {
      setTimeout(function () {
        if (!scene.isConnected) return; // this game was closed and rebuilt
        vpFishJump();
        fishLoop();
      }, 6000 + Math.random() * 7000);
    })();

    const el = {
      title: card.querySelector(".vp-title"),
      meta: card.querySelector(".vp-meta"),
      level: card.querySelector(".vp-level"),
      barFill: card.querySelector(".vp-bar__fill"),
      stones: card.querySelector(".vp-stones"),
      pending: card.querySelector(".vp-pending"),
      play: card.querySelector(".vp-play"),
      instruction: card.querySelector(".vp-instruction"),
      word: card.querySelector(".vp-word"),
      options: card.querySelector(".vp-options"),
      feedback: card.querySelector(".vp-feedback"),
      cont: card.querySelector(".vp-continue"),
      done: card.querySelector(".vp-done"),
      doneBadge: card.querySelector(".vp-done__badge"),
      doneTitle: card.querySelector(".vp-done__title"),
      doneText: card.querySelector(".vp-done__text"),
      nextLap: card.querySelector(".vp-next-lap"),
      foot: card.querySelector(".vp-foot"),
      lookBtn: card.querySelector(".vp-lookback-btn"),
      look: card.querySelector(".vp-look"),
      lookTag: card.querySelector(".vp-look__tag"),
      lookQ: card.querySelector(".vp-look__q"),
      lookA: card.querySelector(".vp-look__a"),
      lookPrev: card.querySelector(".vp-look__prev"),
      lookNext: card.querySelector(".vp-look__next"),
      lookCount: card.querySelector(".vp-look__count"),
      lookClose: card.querySelector(".vp-look__close"),
    };
    el.look.querySelector(".vp-look__arrow").innerHTML =
      '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5v14.6M6.4 13.6l5.6 5.6 5.6-5.6"/></svg>';

    /* Look back at words already answered correctly — only shows them, never changes progress. */
    let lookIdx = -1; // index in st.recent while looking, -1 when on the path

    function recentList() {
      const st = getVocabPathState(level);
      if (!Array.isArray(st.recent)) st.recent = [];
      return st.recent;
    }

    function renderLookBtn() {
      const n = recentList().length;
      el.lookBtn.classList.toggle("hidden", !n || lookIdx >= 0);
      el.lookBtn.innerHTML = "";
      el.lookBtn.appendChild(document.createTextNode("‹ " + I18n.t("vocab_look_open")));
    }

    function renderLook() {
      const list = recentList();
      const item = list[lookIdx];
      if (!item) return closeLook();
      el.lookTag.textContent = I18n.t("vocab_look_tag", { n: String(item.n) });
      el.lookQ.textContent = item.q;
      el.lookA.textContent = item.a;
      el.lookPrev.textContent = "‹ " + I18n.t("vocab_look_older");
      el.lookNext.textContent = I18n.t("vocab_look_newer") + " ›";
      el.lookPrev.disabled = lookIdx <= 0;
      el.lookNext.disabled = lookIdx >= list.length - 1;
      el.lookCount.textContent = I18n.t("vocab_look_count", {
        n: String(list.length - lookIdx),
        t: String(list.length),
      });
      el.lookClose.textContent = I18n.t("vocab_look_close");
      el.stones.querySelectorAll(".vp-stone").forEach(function (s) {
        s.classList.toggle("is-looking", Number(s.getAttribute("data-n")) === item.n);
      });
    }

    function openLook(idx) {
      const list = recentList();
      if (!list.length) return;
      lookIdx = Math.max(0, Math.min(list.length - 1, idx == null ? list.length - 1 : idx));
      el.play.classList.add("hidden");
      el.done.classList.add("hidden");
      el.look.classList.remove("hidden");
      renderLookBtn();
      renderLook();
      el.lookClose.focus({ preventScroll: true });
    }

    function closeLook() {
      lookIdx = -1;
      el.look.classList.add("hidden");
      el.stones.querySelectorAll(".is-looking").forEach(function (s) {
        s.classList.remove("is-looking");
      });
      if (getVocabPathState(level).lapDone) el.done.classList.remove("hidden");
      else el.play.classList.remove("hidden");
      renderLookBtn();
      if (!el.cont.classList.contains("hidden")) el.cont.focus({ preventScroll: true });
    }

    el.lookBtn.addEventListener("click", function () {
      openLook();
    });
    el.lookClose.addEventListener("click", closeLook);
    el.lookPrev.addEventListener("click", function () {
      if (lookIdx > 0) {
        lookIdx -= 1;
        renderLook();
      }
    });
    el.lookNext.addEventListener("click", function () {
      if (lookIdx < recentList().length - 1) {
        lookIdx += 1;
        renderLook();
      }
    });
    el.stones.addEventListener("click", function (e) {
      const stone = e.target.closest(".vp-stone.is-viewable");
      if (!stone) return;
      const n = Number(stone.getAttribute("data-n"));
      const list = recentList();
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].n === n) return openLook(i);
      }
    });

    let current = null; // question on screen
    let answered = false;
    let busy = false;

    function refreshStreakChip(change) {
      const st = getVocabPathState(level);
      const run = st.run || 0;
      stBox.querySelector(".vp-run__lab").textContent = I18n.t("learning_hub_streak");
      stBox.querySelector(".vp-run__val").textContent = String(run);
      stBox.querySelector(".vp-run__best").textContent = st.bestRun
        ? I18n.t("vocab_run_best", { n: String(st.bestRun) })
        : "";
      stBox.classList.toggle("is-hot", run >= 5);
      if (change === "up") {
        stBox.classList.remove("is-bump", "is-reset");
        void stBox.offsetWidth;
        stBox.classList.add("is-bump");
      } else if (change === "reset") {
        stBox.classList.remove("is-bump", "is-reset");
        void stBox.offsetWidth;
        stBox.classList.add("is-reset");
      }
      const user = getActiveUser();
      const days = user ? ensureLearningHub(ensureStats(user)).streak || 0 : 0;
      daysBox.classList.toggle("hidden", !days);
      daysBox.textContent = I18n.t(days === 1 ? "vocab_days_one" : "vocab_days", { n: String(days) });
    }

    /* Base transform of a stone (each slab is set at its own tilt), so animations add to it. */
    function stoneBase(node) {
      const t = getComputedStyle(node).transform;
      return t && t !== "none" ? t : "";
    }

    let oldLeftsCache = {};
    let oldMeRectCache = null;

    function vpReducedMotion() {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }

    /** Rings spreading out across the water from a stone. */
    function vpRipple(stone, delay) {
      for (let r = 0; r < 2; r += 1) {
        const ring = document.createElement("span");
        ring.className = "vp-ripple";
        stone.appendChild(ring);
        const a = ring.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.6)", opacity: 0.75 },
            { transform: "translate(-50%, -50%) scale(2.1)", opacity: 0 },
          ],
          { duration: 750, delay: (delay || 0) + r * 160, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" }
        );
        a.onfinish = function () {
          ring.remove();
        };
      }
    }

    /** Wrong answer: the marker loses its footing for a moment. */
    function vpWobble() {
      if (vpReducedMotion()) return;
      const me = el.stones.querySelector(".vp-me");
      const stone = me && me.parentElement;
      if (!me || !me.animate) return;
      me.animate(
        [
          { transform: "translate(0, 0) rotate(0)" },
          { transform: "translate(-5px, 1px) rotate(-14deg)" },
          { transform: "translate(5px, 2px) rotate(12deg)" },
          { transform: "translate(-3px, 1px) rotate(-6deg)" },
          { transform: "translate(0, 0) rotate(0)" },
        ],
        { duration: 520, easing: "ease-in-out" }
      );
      if (stone) {
        const base = stoneBase(stone);
        stone.animate(
          [
            { transform: base + " translateY(0)" },
            { transform: base + " translateY(3px) rotate(-2deg)" },
            { transform: base + " translateY(0)" },
          ],
          { duration: 420, easing: "ease-out" }
        );
        vpRipple(stone, 60);
        vpSplashAt(stone, 50, 30, 9, 120);
      }
    }

    function renderStones(st, hop) {
      // Where everything was before this redraw, so the jump can start from there.
      const animate = hop && !vpReducedMotion() && !!el.stones.animate;
      const oldMe = animate ? el.stones.querySelector(".vp-me") : null;
      const oldMeRect = oldMe ? oldMe.getBoundingClientRect() : null;
      const oldLefts = {};
      if (animate) {
        Array.from(el.stones.children).forEach(function (s) {
          oldLefts[s.getAttribute("data-n")] = s.getBoundingClientRect().left + s.offsetWidth / 2;
        });
      }
      el.stones.innerHTML = "";
      const here = st.lapDone ? total : st.correct;
      /* Phones show fewer, bigger stones so the path fits without clipping. */
      const narrow = window.innerWidth < 560;
      const before = narrow ? 2 : VOCAB_PATH_WINDOW_BEFORE;
      const after = narrow ? 3 : VOCAB_PATH_WINDOW_AFTER;
      const from = Math.max(0, here - before);
      const to = Math.min(total, here + after);
      const viewable = {};
      (Array.isArray(st.recent) ? st.recent : []).forEach(function (r) {
        viewable[r.n] = true;
      });
      for (let i = from; i <= to; i += 1) {
        const stone = document.createElement("div");
        let cls = "vp-stone";
        if (i < here) cls += " is-crossed";
        else if (i === here) cls += " is-here";
        if (i === total) cls += " is-goal";
        stone.setAttribute("data-n", String(i + 1));
        if (i < here && viewable[i + 1]) {
          cls += " is-viewable";
          stone.setAttribute("title", I18n.t("vocab_look_stone"));
        }
        stone.className = cls;
        const num = document.createElement("span");
        num.className = "vp-stone__num";
        if (i === total) num.innerHTML = AndIcon("flag");
        else num.textContent = String(i + 1);
        stone.appendChild(num);
        if (i === here) {
          const me = document.createElement("span");
          me.className = "vp-me" + (hop && !animate ? " is-landing" : "");
          const face = document.createElement("span");
          face.className = "vp-me__face";
          let av = null;
          try {
            const u = getActiveUser();
            if (u) av = getProfile(u).avatar || window.AndAvatar.forName(u.fullName || "");
          } catch (e) {}
          face.innerHTML = window.AndAvatar ? window.AndAvatar.svg(av || {}) : "";
          me.appendChild(face);
          stone.appendChild(me);
        }
        el.stones.appendChild(stone);
      }
      if (animate && oldMeRect) {
        oldLeftsCache = oldLefts;
        oldMeRectCache = oldMeRect;
        playHop(here);
      }
    }

    /* The river glides along by one stone while the marker leaps in an arc onto the
     * next one; the stone dips under it, ripples spread, and the stone just crossed
     * turns green with a little bounce. */
    function playHop(here) {
      const stones = Array.from(el.stones.children);
      // 1. Slide the row from where it was.
      let shift = 0;
      for (let i = 0; i < stones.length; i += 1) {
        const n = stones[i].getAttribute("data-n");
        if (oldLeftsCache[n] != null) {
          shift = oldLeftsCache[n] - (stones[i].getBoundingClientRect().left + stones[i].offsetWidth / 2);
          break;
        }
      }
      const glide = { duration: 620, easing: "cubic-bezier(0.45, 0, 0.2, 1)" };
      if (Math.abs(shift) > 1) {
        el.stones.animate([{ transform: "translateX(" + shift + "px)" }, { transform: "translateX(0)" }], glide);
      }
      // Stones floating in at the edge fade up out of the water.
      stones.forEach(function (s) {
        if (oldLeftsCache[s.getAttribute("data-n")] == null) {
          s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 200, easing: "ease-out", fill: "backwards" });
        }
      });
      // 2. The leap.
      const me = el.stones.querySelector(".vp-me");
      if (me) {
        const r = me.getBoundingClientRect();
        const dx = oldMeRectCache.left - r.left - shift;
        const dy = oldMeRectCache.top - r.top;
        const lift = 26 + Math.min(14, Math.abs(dx) * 0.08);
        me.animate(
          [
            { transform: "translate(" + dx + "px," + dy + "px) scale(1, 1)", offset: 0, easing: "ease-out" },
            // crouch
            { transform: "translate(" + dx + "px," + (dy + 3) + "px) scale(1.2, 0.78)", offset: 0.16, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
            // top of the arc, stretched
            { transform: "translate(" + dx * 0.5 + "px," + (dy * 0.5 - lift) + "px) scale(0.9, 1.14)", offset: 0.5, easing: "cubic-bezier(0.6, 0, 0.8, 0.4)" },
            // land with a squash
            { transform: "translate(0, 3px) scale(1.25, 0.72)", offset: 0.8, easing: "cubic-bezier(0.3, 1.6, 0.6, 1)" },
            { transform: "translate(0, 0) scale(1, 1)", offset: 1 },
          ],
          { duration: 700, easing: "linear" }
        );
        // 3. Landing: the stone takes the weight, the water ripples.
        const land = me.parentElement;
        const base = stoneBase(land);
        land.animate(
          [
            { transform: base + " translateY(0)", offset: 0 },
            { transform: base + " translateY(0)", offset: 0.55 },
            { transform: base + " translateY(5px) scale(1.04, 0.95)", offset: 0.72 },
            { transform: base + " translateY(-1px)", offset: 0.88 },
            { transform: base + " translateY(0)", offset: 1 },
          ],
          { duration: 900, easing: "ease-out" }
        );
        vpRipple(land, 540);
        vpSplashAt(land, 50, 40, 7, 520);
      }
      // 4. The stone just left behind turns green with a bounce.
      const crossed = el.stones.querySelector('.vp-stone[data-n="' + here + '"]');
      if (crossed) {
        const b = stoneBase(crossed);
        crossed.animate(
          [
            { transform: b + " scale(1)", filter: "brightness(1.25)" },
            { transform: b + " scale(1.12)", filter: "brightness(1.15)", offset: 0.4 },
            { transform: b + " scale(1)", filter: "brightness(1)" },
          ],
          { duration: 520, delay: 120, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
        );
      }
    }

    function renderHeader(st) {
      el.title.textContent = I18n.t("vocab_path_title");
      const shown = Math.min(st.correct + (st.lapDone ? 0 : 1), total);
      el.meta.textContent =
        (st.lapDone
          ? I18n.t("vocab_path_meta_done", { t: String(total) })
          : I18n.t("vocab_path_meta", { n: String(shown), t: String(total) })) +
        " · " +
        I18n.t("vocab_path_lap", { n: String(st.lap) });
      el.barFill.style.width = (total ? Math.round((st.correct / total) * 100) : 0) + "%";
      // The "missed words waiting at the back of the line" note is no longer shown.
      el.pending.classList.add("hidden");
      card.classList.toggle("is-complete", st.completedLaps > 0);
      el.foot.textContent = getActiveUser()
        ? I18n.t("vocab_path_autosave")
        : I18n.t("vocab_path_guest");
    }

    // Top right of the card: change level without leaving the game.
    el.level.appendChild(
      buildLevelSwitch(level, function () {
        return "vocab";
      })
    );
    function renderLevelDots() {}

    let restartTimer = null;
    function startNextLap() {
      clearTimeout(restartTimer);
      restartTimer = null;
      const st = getVocabPathState(level);
      if (!st.lapDone) return;
      st.lap = (st.lap || 1) + 1;
      st.pos = 0;
      st.back = [];
      st.correct = 0;
      st.wrong = 0;
      st.lapDone = false;
      st.recent = [];
      if (getActiveUser()) saveUsers();
      render();
    }

    function showDone(st) {
      // "Complete", then the path starts again by itself (once the celebration is over).
      if (!restartTimer) {
        restartTimer = setTimeout(function () {
          restartTimer = null;
          if (panel.classList.contains("hidden") || !panel.offsetParent) {
            // Not on screen: restart next time the game is shown instead.
            return;
          }
          startNextLap();
        }, 5000);
      }
      current = null;
      el.play.classList.add("hidden");
      el.done.classList.remove("hidden");
      el.doneBadge.textContent = I18n.t("vocab_path_done_badge");
      el.doneTitle.textContent = I18n.t("vocab_path_done_title", { t: String(total) });
      el.doneText.textContent = I18n.t("vocab_path_done_text");
      el.nextLap.textContent = I18n.t("vocab_path_next_lap", { n: String(st.lap + 1) });
      renderLevelDots(1);
    }

    function render(opts) {
      const st = getVocabPathState(level);
      refreshStreakChip();
      renderHeader(st);
      renderStones(st, opts && opts.hop);
      if (!total) {
        el.play.classList.add("hidden");
        el.done.classList.add("hidden");
        return;
      }
      if (st.lapDone) {
        showDone(st);
        renderLookBtn();
        if (lookIdx >= 0) {
          el.done.classList.add("hidden");
          renderLook();
        }
        return;
      }
      el.done.classList.add("hidden");
      el.play.classList.remove("hidden");
      const head = vocabPathHeadKey(st, bank);
      if (!head) return;
      current = buildVocabPathQuestion(bank, head.key, st.lap);
      current.from = head.from;
      answered = false;
      busy = false;
      renderLevelDots(current.difficulty);
      el.instruction.textContent = I18n.t(
        current.toEnglish ? "vocab_path_ask_en" : "vocab_path_ask_fr"
      );
      el.word.textContent = current.prompt;
      el.word.classList.toggle("is-review", head.from === "back");
      el.feedback.textContent =
        head.from === "back" ? I18n.t("vocab_path_review_hint") : "";
      el.feedback.className = "vp-feedback";
      el.cont.classList.add("hidden");
      el.options.innerHTML = "";
      current.options.forEach(function (opt, i) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "vp-option";
        const k = document.createElement("span");
        k.className = "vp-option__key";
        k.textContent = String(i + 1);
        const tx = document.createElement("span");
        tx.className = "vp-option__text";
        tx.textContent = opt;
        b.appendChild(k);
        b.appendChild(tx);
        b.addEventListener("click", function () {
          choose(opt, b);
        });
        el.options.appendChild(b);
      });
      renderLookBtn();
      if (lookIdx >= 0) {
        el.play.classList.add("hidden");
        renderLook();
      }
    }

    function recordProgressSession(st) {
      if (st.sessionAnswered < VOCAB_PATH_SESSION_SIZE) return;
      const c = st.sessionCorrect;
      const n = st.sessionAnswered;
      st.sessionCorrect = 0;
      st.sessionAnswered = 0;
      recordQuizSummary(level, "path", c, n);
    }

    function trackTopic(deck, ok) {
      const user = getActiveUser();
      if (!user) return;
      const lh = ensureLearningHub(ensureStats(user));
      if (!lh.vocabTopic[deck]) lh.vocabTopic[deck] = { c: 0, w: 0 };
      if (ok) lh.vocabTopic[deck].c += 1;
      else lh.vocabTopic[deck].w += 1;
    }

    function choose(opt, btn) {
      if (answered || !current) return;
      answered = true;
      haptic(4);
      const st = getVocabPathState(level);
      const ok = vocabNormalize(opt) === vocabNormalize(current.answer);
      const user = getActiveUser();
      if (user && !vocabStreakBumped[level + "|" + activeUsername]) {
        vocabStreakBumped[level + "|" + activeUsername] = true;
        bumpLearningStreak(level);
      }

      Array.from(el.options.querySelectorAll(".vp-option")).forEach(function (b) {
        b.disabled = true;
        const text = b.querySelector(".vp-option__text").textContent;
        if (vocabNormalize(text) === vocabNormalize(current.answer)) b.classList.add("is-correct");
      });

      st.answered = (st.answered || 0) + 1;
      st.sessionAnswered = (st.sessionAnswered || 0) + 1;
      trackTopic(current.word.deck, ok);

      if (ok) {
        addVocabPoint();
        if (current.from === "main") st.pos += 1;
        else st.back.shift();
        st.correct += 1;
        st.run = (st.run || 0) + 1;
        const newBest = st.run > (st.bestRun || 0);
        if (newBest) st.bestRun = st.run;
        refreshStreakChip("up");
        if (newBest && st.run >= 5 && st.run % 5 === 0) stBox.classList.add("is-record");
        if (!Array.isArray(st.recent)) st.recent = [];
        st.recent.push({ n: st.correct, q: current.prompt, a: current.answer });
        if (st.recent.length > 40) st.recent = st.recent.slice(-40);
        st.sessionCorrect = (st.sessionCorrect || 0) + 1;
        playElementAnimation(btn, "answer-correct-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)");
        el.feedback.textContent = I18n.t("vocab_path_correct");
        el.feedback.className = "vp-feedback vp-feedback--ok";
        let finishedLap = false;
        if (st.pos >= total && !st.back.length) {
          finishedLap = true;
          st.lapDone = true;
          st.completedLaps = (st.completedLaps || 0) + 1;
          if (!st.completedAt) st.completedAt = new Date().toISOString();
        }
        recordProgressSession(st);
        if (user) saveUsers();
        busy = true;
        let totalStones;
        if (user) {
          totalStones = vocabPointsFromStats(ensureStats(user));
        } else {
          vocabGuestStonesTotal += 1;
          totalStones = vocabGuestStonesTotal;
        }
        const runNow = st.run;
        setTimeout(function () {
          render({ hop: true });
          if (finishedLap) {
            celebrateVocabLap(card);
            if (onLevelProgressChange) onLevelProgressChange();
          } else {
            const forest = celebrateVocabMilestone(runNow, totalStones);
            if (!forest && runNow >= 5 && runNow % 5 === 0) setTimeout(function () {
              vpStreakShow(runNow);
            }, 500);
          }
        }, 650);
      } else {
        btn.classList.add("is-wrong");
        playElementAnimation(btn, "shake 0.35s ease");
        vpWobble();
        const hadRun = (st.run || 0) > 0;
        st.run = 0;
        stBox.classList.remove("is-record");
        refreshStreakChip(hadRun ? "reset" : null);
        if (current.from === "main") {
          st.pos += 1;
          st.back.push(current.key);
        } else {
          st.back.push(st.back.shift());
        }
        st.wrong = (st.wrong || 0) + 1;
        if (user) {
          const lh = ensureLearningHub(ensureStats(user));
          lh.savedWords = lh.savedWords || [];
          lh.savedWords.push({
            q: current.prompt,
            a: current.answer,
            topic: current.word.deck,
            at: new Date().toISOString(),
          });
          if (lh.savedWords.length > 24) lh.savedWords = lh.savedWords.slice(-24);
        }
        recordProgressSession(st);
        if (user) saveUsers();
        el.feedback.textContent = I18n.t("vocab_path_wrong", {
          prompt: current.prompt,
          answer: current.answer,
        });
        el.feedback.className = "vp-feedback vp-feedback--wrong";
        el.cont.textContent = I18n.t("vocab_path_continue");
        el.cont.classList.remove("hidden");
        el.cont.focus();
        renderHeader(st);
      }
    }

    el.cont.addEventListener("click", function () {
      render();
    });

    el.nextLap.addEventListener("click", startNextLap);

    // Number keys pick an answer, Enter continues — only while this panel is on screen.
    document.addEventListener("keydown", function (e) {
      if (panel.classList.contains("hidden") || !panel.offsetParent) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (lookIdx >= 0) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          el.lookPrev.click();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          if (lookIdx >= recentList().length - 1) closeLook();
          else el.lookNext.click();
        } else if (e.key === "Escape" || (e.key === "Enter" && document.activeElement !== el.lookClose)) {
          e.preventDefault();
          closeLook();
        }
        return;
      }
      if (e.key === "ArrowLeft" && recentList().length) {
        e.preventDefault();
        openLook();
        return;
      }
      if (!answered && current && /^[1-4]$/.test(e.key)) {
        const btns = el.options.querySelectorAll(".vp-option");
        const b = btns[Number(e.key) - 1];
        if (b) {
          e.preventDefault();
          b.click();
        }
      } else if (e.key === "Enter" && !el.cont.classList.contains("hidden") && document.activeElement !== el.cont) {
        e.preventDefault();
        el.cont.click();
      }
    });

    window.addEventListener("andronicus:streakchange", function (ev) {
      if (ev.detail && ev.detail.level === level) refreshStreakChip();
    });

    render();
    return {
      render: function () {
        if (busy) return;
        render();
      },
    };
  }

  /* ---------- Level switch inside every game ----------
   * Beginner / Intermediate / Advanced, shown at the top right of each game, so a
   * student can change level without leaving the game. Keeps the course (EN or FR). */
  function switchLevelKeepTool(newLevel, tool) {
    if (!document.getElementById("content-" + newLevel)) return;
    window.__andQuietIntro = true;
    try {
      openContentLevel(newLevel);
      const card = document.querySelector(
        "#content-" + newLevel + ' .level-landing__card[data-tool="' + tool + '"]'
      );
      if (card) card.click();
    } finally {
      window.__andQuietIntro = false;
    }
  }

  /**
   * getTool() says which game is open when a level is picked.
   * Collapsed to one small "Level ›" button (current level + meter); tapping it opens the
   * three levels, so the choice doesn't take up space in the game.
   */
  function buildLevelSwitch(level, getTool) {
    const wrap = document.createElement("div");
    wrap.className = "lvl-switch";
    const prefix = courseOfLevel(level) === "fr" ? "fr-" : "";
    const here = baseLevelOf(level);
    const hereIdx = Math.max(0, EN_LEVELS.indexOf(here));

    function makeMeter(idx) {
      const meter = document.createElement("span");
      meter.className = "lvl-switch__meter";
      meter.setAttribute("aria-hidden", "true");
      for (let k = 0; k < 3; k += 1) {
        const bar = document.createElement("i");
        if (k <= idx) bar.className = "is-on";
        meter.appendChild(bar);
      }
      return meter;
    }

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "lvl-switch__toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("data-i18n-aria", "level_switch_aria");
    toggle.setAttribute("aria-label", I18n.t("level_switch_aria"));
    const tLab = document.createElement("span");
    tLab.className = "lvl-switch__toggle-lab";
    tLab.setAttribute("data-i18n", "level_switch_btn");
    tLab.textContent = I18n.t("level_switch_btn");
    const tCur = document.createElement("span");
    tCur.className = "lvl-switch__toggle-cur";
    tCur.setAttribute("data-i18n", "level_" + here);
    tCur.textContent = I18n.t("level_" + here);
    const chev = document.createElement("span");
    chev.className = "lvl-switch__chev";
    chev.setAttribute("aria-hidden", "true");
    chev.innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    toggle.appendChild(tLab);
    toggle.appendChild(makeMeter(hereIdx));
    toggle.appendChild(tCur);
    toggle.appendChild(chev);
    wrap.appendChild(toggle);

    const menu = document.createElement("div");
    menu.className = "lvl-switch__menu";
    menu.setAttribute("role", "group");
    menu.setAttribute("data-i18n-aria", "level_switch_aria");
    menu.setAttribute("aria-label", I18n.t("level_switch_aria"));
    EN_LEVELS.forEach(function (base, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lvl-switch__btn" + (base === here ? " is-on" : "");
      b.setAttribute("aria-pressed", base === here ? "true" : "false");
      const txt = document.createElement("span");
      txt.setAttribute("data-i18n", "level_" + base);
      txt.textContent = I18n.t("level_" + base);
      b.appendChild(makeMeter(i));
      b.appendChild(txt);
      b.addEventListener("click", function () {
        setOpen(false);
        if (base === here) return;
        switchLevelKeepTool(prefix + base, getTool());
      });
      menu.appendChild(b);
    });
    wrap.appendChild(menu);

    function onDoc(e) {
      if (!wrap.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    function setOpen(on) {
      wrap.classList.toggle("is-open", on);
      toggle.setAttribute("aria-expanded", on ? "true" : "false");
      if (on) {
        document.addEventListener("pointerdown", onDoc, true);
        document.addEventListener("keydown", onKey);
      } else {
        document.removeEventListener("pointerdown", onDoc, true);
        document.removeEventListener("keydown", onKey);
      }
    }
    toggle.addEventListener("click", function () {
      setOpen(!wrap.classList.contains("is-open"));
    });
    return wrap;
  }

  /* Woodland animals for the stepping stones: streaks of 10, 20, 30… in a row, and
   * milestones of stones crossed in total. Each one a different animal and entrance. */
  const VOCAB_TOTAL_MILESTONES = { 10: "owl", 50: "badger", 100: "fox", 500: "bear", 1000: "stag" };
  const VOCAB_STREAK_ANIMALS = ["hedgehog", "rabbit", "squirrel"];
  let vocabGuestStonesTotal = 0;

  /** Called after each right answer. Returns true if an animal turned up. */
  function celebrateVocabMilestone(run, totalStones) {
    if (!window.AndForestCele) return false;
    let animal = null;
    let title = "";
    const big = totalStones > 1000 && totalStones % 1000 === 0;
    if (VOCAB_TOTAL_MILESTONES[totalStones] || big) {
      animal = big ? "stag" : VOCAB_TOTAL_MILESTONES[totalStones];
      title = I18n.t("cele_total", { n: String(totalStones) });
    } else if (run > 0 && run % 10 === 0) {
      animal = VOCAB_STREAK_ANIMALS[(run / 10 - 1) % VOCAB_STREAK_ANIMALS.length];
      title = I18n.t("cele_streak", { n: String(run) });
    }
    if (!animal) return false;
    window.AndForestCele.play({ animal: animal, title: title, sub: I18n.t("cele_" + animal) });
    return true;
  }

  function celebrateVocabLap(container) {
    const overlay = document.createElement("div");
    overlay.className = "streak-celebration";
    for (let i = 0; i < 28; i += 1) {
      const particle = document.createElement("span");
      particle.className = "confetti-particle";
      particle.style.left = 5 + Math.random() * 90 + "%";
      particle.style.animationDelay = Math.random() * 0.6 + "s";
      particle.style.background =
        STREAK_CONFETTI_COLORS[Math.floor(Math.random() * STREAK_CONFETTI_COLORS.length)];
      overlay.appendChild(particle);
    }
    const emoji = document.createElement("div");
    emoji.className = "streak-celebration__emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.innerHTML = AndIcon("flag", "big");
    const heading = document.createElement("h2");
    heading.textContent = I18n.t("vocab_path_celebrate");
    overlay.appendChild(emoji);
    overlay.appendChild(heading);
    document.body.appendChild(overlay);
    haptic([6, 30, 6, 30, 6]);
    setTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 2800);
    if (container && container.scrollIntoView) container.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ------------------------------------------------------------------
   * Writing homework: students type answers, the teacher corrects them.
   * Stored in Supabase table writing_submissions (see supabase/migrations).
   * ------------------------------------------------------------------ */

  const WRITING_LOCAL_PREFIX = "andronicus_writing_draft_v1|";
  /** Largest single insertion we accept from the keyboard (predictive text inserts whole words). */
  const WRITING_MAX_KEYBOARD_INSERT = 24;


  function writingLevelLabel(level) {
    const key = "level_" + String(level || "");
    const label = I18n.t(key);
    return label === key ? String(level || "") : label;
  }

  function writingTaskText(item) {
    if (!item) return "";
    return I18n.getLang() === "fr" && item.fr ? item.fr : item.en || item.fr || "";
  }

  function writingWordCount(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    return words.length;
  }

  function writingWordsLabel(n) {
    return n === 1 ? I18n.t("writing_words_one") : I18n.t("writing_words", { n: String(n) });
  }

  function writingFormatDate(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString(I18n.getLang() === "fr" ? "fr-FR" : "en-IE", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return String(iso);
    }
  }

  function escapeHtmlText(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function plainTextToCorrectionHtml(text) {
    return escapeHtmlText(text).replace(/\r\n?/g, "\n").replace(/\n/g, "<br>");
  }

  /**
   * Keep only text, line breaks and the two correction marks. Everything else is unwrapped,
   * so student text or anything pasted into the teacher editor can never become live HTML.
   */
  function sanitizeCorrectionHtml(html) {
    const tpl = document.createElement("template");
    tpl.innerHTML = String(html || "");
    const out = document.createElement("div");

    function lastIsBreak(parent) {
      const last = parent.lastChild;
      return !last || (last.nodeType === 1 && last.tagName === "BR");
    }

    function walk(src, parent) {
      Array.prototype.forEach.call(src.childNodes, function (child) {
        if (child.nodeType === 3) {
          parent.appendChild(document.createTextNode(child.nodeValue));
          return;
        }
        if (child.nodeType !== 1) return;
        const tag = child.tagName.toLowerCase();
        if (tag === "script" || tag === "style" || tag === "template") return;
        if (tag === "br") {
          parent.appendChild(document.createElement("br"));
          return;
        }
        if (tag === "span" && (child.classList.contains("wc-err") || child.classList.contains("wc-fix"))) {
          const span = document.createElement("span");
          span.className = child.classList.contains("wc-err") ? "wc-err" : "wc-fix";
          walk(child, span);
          if (span.childNodes.length) parent.appendChild(span);
          return;
        }
        if (tag === "div" || tag === "p") {
          if (!lastIsBreak(parent)) parent.appendChild(document.createElement("br"));
          walk(child, parent);
          return;
        }
        walk(child, parent);
      });
    }

    walk(tpl.content, out);
    return out.innerHTML;
  }

  function buildCorrectionLegend() {
    const legend = document.createElement("p");
    legend.className = "wr-legend";
    const err = document.createElement("span");
    err.className = "wc-err";
    err.textContent = I18n.t("writing_legend_err");
    const fix = document.createElement("span");
    fix.className = "wc-fix";
    fix.textContent = I18n.t("writing_legend_fix");
    legend.appendChild(err);
    legend.appendChild(document.createTextNode("  "));
    legend.appendChild(fix);
    return legend;
  }

  /* ---------- Student data ---------- */

  function writingLocalKey(username, taskId) {
    return WRITING_LOCAL_PREFIX + username + "|" + taskId;
  }

  function readWritingLocal(username, taskId) {
    try {
      const raw = localStorage.getItem(writingLocalKey(username, taskId));
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed.text === "string" ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function writeWritingLocal(username, taskId, text) {
    try {
      localStorage.setItem(
        writingLocalKey(username, taskId),
        JSON.stringify({ text: String(text || ""), at: new Date().toISOString() })
      );
    } catch (e) {}
  }

  function clearWritingLocal(username, taskId) {
    try {
      localStorage.removeItem(writingLocalKey(username, taskId));
    } catch (e) {}
  }

  function writingAttemptsFor(taskId) {
    if (!activeUsername || writingState.user !== activeUsername) return [];
    return writingState.byTask[taskId] || [];
  }

  function writingTaskSummary(taskId) {
    const attempts = writingAttemptsFor(taskId);
    let draft = null;
    let lastSent = null;
    attempts.forEach(function (a) {
      if (a.status === "draft") draft = a;
      else lastSent = a;
    });
    return { attempts: attempts, draft: draft, lastSent: lastSent };
  }

  async function loadStudentWriting(force) {
    const user = getActiveUser();
    if (!user || !activeUsername) {
      writingState = { user: null, loading: false, loaded: false, error: "", byTask: {} };
      return;
    }
    if (
      !force &&
      writingState.user === activeUsername &&
      (writingState.loaded || writingState.loading)
    ) {
      return;
    }
    const username = activeUsername;
    if (writingState.user !== username) {
      writingState = { user: username, loading: false, loaded: false, error: "", byTask: {} };
    }
    if (!isSupabaseConfigured() || !getSupabaseClient()) {
      writingState.loaded = true;
      writingState.error = "offline";
      return;
    }
    writingState.loading = true;
    try {
      const { data, error } = await getSupabaseClient().rpc("student_list_writing", {
        p_username: username,
        p_password: String(user.password || ""),
      });
      if (error) throw error;
      if (activeUsername !== username) return;
      const byTask = {};
      (data || []).forEach(function (row) {
        if (!byTask[row.task_id]) byTask[row.task_id] = [];
        byTask[row.task_id].push(row);
      });
      Object.keys(byTask).forEach(function (k) {
        byTask[k].sort(function (a, b) {
          return a.attempt - b.attempt;
        });
      });
      writingState.byTask = byTask;
      writingState.error = "";
    } catch (err) {
      console.error(err);
      if (activeUsername === username) writingState.error = "load";
    }
    if (activeUsername !== username) return;
    writingState.loading = false;
    writingState.loaded = true;
    refreshAllHomeworkPanels();
    if (writingEditor && writingEditor.isOpen()) writingEditor.refresh();
  }

  async function saveStudentWriting(level, item, text, submit) {
    const user = getActiveUser();
    if (!user || !activeUsername) throw new Error("signin");
    if (!isSupabaseConfigured() || !getSupabaseClient()) throw new Error("offline");
    const { data, error } = await getSupabaseClient().rpc("student_save_writing", {
      p_username: activeUsername,
      p_password: String(user.password || ""),
      p_level: level,
      p_task_id: item.id,
      p_task_text: item.en || item.fr || "",
      p_body: text,
      p_submit: !!submit,
    });
    if (error) throw error;
    return Array.isArray(data) ? data[0] : data;
  }

  /** Extra row under each Writing homework item: status badge + open button. */
  function buildWritingHomeworkRow(level, item) {
    const row = document.createElement("div");
    row.className = "lh-writing-row";
    const user = getActiveUser();
    const summary = writingTaskSummary(item.id);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lh-writing-row__btn";
    btn.disabled = !user;
    if (summary.draft) btn.textContent = I18n.t("writing_btn_continue");
    else if (summary.lastSent) btn.textContent = I18n.t("writing_btn_open");
    else btn.textContent = I18n.t("writing_btn_start");
    btn.addEventListener("click", function () {
      openWritingEditor(level, item);
    });
    row.appendChild(btn);

    let badgeKey = "";
    let badgeMod = "";
    if (summary.draft) {
      badgeKey = "writing_badge_draft";
      badgeMod = "draft";
    } else if (summary.lastSent && summary.lastSent.status === "corrected") {
      badgeKey = "writing_badge_corrected";
      badgeMod = "corrected";
    } else if (summary.lastSent) {
      badgeKey = "writing_badge_submitted";
      badgeMod = "submitted";
    }
    if (badgeKey) {
      const badge = document.createElement("span");
      badge.className = "lh-writing-row__badge lh-writing-row__badge--" + badgeMod;
      badge.textContent = I18n.t(badgeKey);
      row.appendChild(badge);
    }
    if (!user) {
      const hint = document.createElement("span");
      hint.className = "lh-writing-row__hint";
      hint.textContent = I18n.t("writing_signin");
      row.appendChild(hint);
    }
    return row;
  }

  /* ---------- Paste protection ---------- */

  function guardAgainstPaste(textarea, onBlocked) {
    const blockedTypes = {
      insertFromPaste: 1,
      insertFromPasteAsQuotation: 1,
      insertFromDrop: 1,
      insertFromYank: 1,
      insertReplacementText: 1,
    };
    let lastValue = textarea.value;
    let lastSelStart = textarea.selectionStart;
    let lastSelEnd = textarea.selectionEnd;

    function remember() {
      lastValue = textarea.value;
      lastSelStart = textarea.selectionStart;
      lastSelEnd = textarea.selectionEnd;
    }

    textarea.addEventListener("paste", function (e) {
      e.preventDefault();
      onBlocked();
    });
    textarea.addEventListener("drop", function (e) {
      e.preventDefault();
      onBlocked();
    });
    textarea.addEventListener("dragover", function (e) {
      e.preventDefault();
    });
    textarea.addEventListener("contextmenu", function (e) {
      e.preventDefault();
    });
    textarea.addEventListener("beforeinput", function (e) {
      if (blockedTypes[e.inputType]) {
        e.preventDefault();
        onBlocked();
        return;
      }
      remember();
    });
    textarea.addEventListener("keydown", remember);
    // Safety net for browsers or extensions that slip text in without a paste event.
    textarea.addEventListener("input", function (e) {
      const grew = textarea.value.length - lastValue.length + (lastSelEnd - lastSelStart);
      const isTyping =
        !e.inputType || e.inputType === "insertText" || e.inputType === "insertCompositionText";
      if (grew > WRITING_MAX_KEYBOARD_INSERT && (isTyping || blockedTypes[e.inputType] || e.inputType === "insertFromPaste")) {
        textarea.value = lastValue;
        try {
          textarea.setSelectionRange(lastSelStart, lastSelStart);
        } catch (err) {}
        onBlocked();
        return;
      }
      remember();
    });
    return { reset: remember };
  }

  /* ---------- Student editor overlay ---------- */

  function createWritingEditor() {
    const overlay = document.createElement("div");
    overlay.className = "wr-overlay hidden";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML =
      '<div class="wr-shell">' +
      '  <header class="wr-top">' +
      '    <div class="wr-top__text">' +
      '      <p class="wr-kicker"></p>' +
      '      <h2 class="wr-task" id="wr-task-title"></h2>' +
      "    </div>" +
      '    <button type="button" class="wr-close"></button>' +
      "  </header>" +
      '  <p class="wr-banner hidden" role="status"></p>' +
      '  <section class="wr-history hidden">' +
      '    <h3 class="wr-history__title"></h3>' +
      '    <div class="wr-history__list"></div>' +
      "  </section>" +
      '  <section class="wr-waiting hidden">' +
      '    <p class="wr-waiting__title"></p>' +
      '    <p class="wr-waiting__text"></p>' +
      '    <button type="button" class="btn-primary wr-new-attempt"></button>' +
      "  </section>" +
      '  <section class="wr-compose hidden">' +
      '    <div class="wr-compose__head">' +
      '      <span class="wr-attempt"></span>' +
      '      <span class="wr-count"></span>' +
      "    </div>" +
      '    <textarea class="wr-paper" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false" aria-labelledby="wr-task-title"></textarea>' +
      '    <p class="wr-hint"></p>' +
      '    <p class="wr-msg" aria-live="polite"></p>' +
      '    <div class="wr-actions">' +
      '      <button type="button" class="flashcard-btn wr-save"></button>' +
      '      <button type="button" class="btn-primary wr-submit"></button>' +
      "    </div>" +
      "  </section>" +
      "</div>";
    document.body.appendChild(overlay);

    const el = {
      kicker: overlay.querySelector(".wr-kicker"),
      task: overlay.querySelector(".wr-task"),
      close: overlay.querySelector(".wr-close"),
      banner: overlay.querySelector(".wr-banner"),
      history: overlay.querySelector(".wr-history"),
      historyTitle: overlay.querySelector(".wr-history__title"),
      historyList: overlay.querySelector(".wr-history__list"),
      waiting: overlay.querySelector(".wr-waiting"),
      waitingTitle: overlay.querySelector(".wr-waiting__title"),
      waitingText: overlay.querySelector(".wr-waiting__text"),
      newAttempt: overlay.querySelector(".wr-new-attempt"),
      compose: overlay.querySelector(".wr-compose"),
      attempt: overlay.querySelector(".wr-attempt"),
      count: overlay.querySelector(".wr-count"),
      paper: overlay.querySelector(".wr-paper"),
      hint: overlay.querySelector(".wr-hint"),
      msg: overlay.querySelector(".wr-msg"),
      save: overlay.querySelector(".wr-save"),
      submit: overlay.querySelector(".wr-submit"),
    };

    let ctx = null; // { level, item, username, composing, dirty, busy }
    let autosaveTimer = null;
    let msgTimer = null;

    function setMsg(text, kind) {
      if (msgTimer) clearTimeout(msgTimer);
      el.msg.textContent = text || "";
      el.msg.className = "wr-msg" + (kind ? " wr-msg--" + kind : "");
    }

    const pasteGuard = guardAgainstPaste(el.paper, function () {
      setMsg(I18n.t("writing_paste_blocked"), "warn");
      msgTimer = setTimeout(function () {
        if (el.msg.classList.contains("wr-msg--warn")) setMsg("");
      }, 3500);
    });

    function updateCount() {
      el.count.textContent = writingWordsLabel(writingWordCount(el.paper.value));
    }

    function nextAttemptNumber(summary) {
      if (summary.draft) return summary.draft.attempt;
      let max = 0;
      summary.attempts.forEach(function (a) {
        if (a.attempt > max) max = a.attempt;
      });
      return max + 1;
    }

    function renderHistory(summary) {
      const sent = summary.attempts.filter(function (a) {
        return a.status !== "draft";
      });
      el.historyList.innerHTML = "";
      el.history.classList.toggle("hidden", sent.length === 0);
      if (!sent.length) return;
      el.historyTitle.textContent = I18n.t("writing_history_title");
      const newest = sent[sent.length - 1];
      sent
        .slice()
        .reverse()
        .forEach(function (a) {
          const det = document.createElement("details");
          det.className = "wr-attempt-card wr-attempt-card--" + a.status;
          if (a === newest) det.open = true;
          const sum = document.createElement("summary");
          const name = document.createElement("strong");
          name.textContent = I18n.t("writing_attempt", { n: String(a.attempt) });
          const st = document.createElement("span");
          st.className = "wr-attempt-card__status";
          st.textContent = I18n.t(
            a.status === "corrected" ? "writing_status_corrected" : "writing_status_submitted"
          );
          const when = document.createElement("span");
          when.className = "wr-attempt-card__when";
          when.textContent = a.submitted_at
            ? I18n.t("writing_sent_on", { date: writingFormatDate(a.submitted_at) })
            : "";
          sum.appendChild(name);
          sum.appendChild(st);
          sum.appendChild(when);
          const earned = a.status === "corrected" ? pointsForSubmission(pointsState.awards, a.id) : 0;
          if (earned) {
            const chip = document.createElement("span");
            chip.className = "wr-attempt-card__pts";
            chip.textContent = "★ " + formatSignedPoints(earned);
            sum.appendChild(chip);
          }
          det.appendChild(sum);

          const page = document.createElement("div");
          page.className = "wr-sheet";
          if (a.status === "corrected" && a.correction_html) {
            page.innerHTML = sanitizeCorrectionHtml(a.correction_html);
            det.appendChild(page);
            det.appendChild(buildCorrectionLegend());
          } else {
            page.textContent = a.body || "";
            det.appendChild(page);
          }
          if (a.status === "corrected" && a.teacher_note) {
            const note = document.createElement("div");
            note.className = "wr-note";
            const h = document.createElement("p");
            h.className = "wr-note__title";
            h.textContent = I18n.t("writing_teacher_note");
            const p = document.createElement("p");
            p.className = "wr-note__text";
            p.textContent = a.teacher_note;
            note.appendChild(h);
            note.appendChild(p);
            det.appendChild(note);
          }
          el.historyList.appendChild(det);
        });
    }

    function showCompose(summary, initialText) {
      ctx.composing = true;
      el.waiting.classList.add("hidden");
      el.compose.classList.remove("hidden");
      el.attempt.textContent = I18n.t("writing_attempt", { n: String(nextAttemptNumber(summary)) });
      el.paper.value = initialText || "";
      pasteGuard.reset();
      updateCount();
    }

    function showWaiting(summary) {
      ctx.composing = false;
      el.compose.classList.add("hidden");
      el.waiting.classList.remove("hidden");
      const last = summary.lastSent;
      const corrected = last && last.status === "corrected";
      el.waitingTitle.textContent = I18n.t(
        corrected ? "writing_corrected_title" : "writing_sent_title",
        { n: String(last ? last.attempt : 1) }
      );
      el.waitingText.textContent = corrected ? "" : I18n.t("writing_sent_waiting");
      el.waitingText.classList.toggle("hidden", corrected);
      el.newAttempt.textContent = I18n.t("writing_new_attempt");
    }

    function showBanner(text) {
      el.banner.textContent = text || "";
      el.banner.classList.toggle("hidden", !text);
    }

    /** Re-read state from writingState. Keeps whatever the student is currently typing. */
    function render(opts) {
      if (!ctx) return;
      const summary = writingTaskSummary(ctx.item.id);
      el.kicker.textContent = I18n.t("writing_kicker", { level: writingLevelLabel(ctx.level) });
      el.task.textContent = writingTaskText(ctx.item);
      el.close.textContent = I18n.t("writing_close");
      el.hint.textContent = I18n.t("writing_no_paste");
      el.paper.placeholder = I18n.t("writing_placeholder");
      el.save.textContent = I18n.t("writing_save");
      el.submit.textContent = I18n.t("writing_submit");
      renderHistory(summary);

      if (writingState.error === "offline") showBanner(I18n.t("writing_offline"));
      else if (writingState.error === "load") showBanner(I18n.t("writing_load_failed"));
      else if (!opts || !opts.keepBanner) showBanner("");

      if (ctx.composing && opts && opts.keepText) {
        el.attempt.textContent = I18n.t("writing_attempt", { n: String(nextAttemptNumber(summary)) });
        return;
      }

      const local = readWritingLocal(ctx.username, ctx.item.id);
      if (summary.draft) {
        let text = summary.draft.body || "";
        const draftAt = summary.draft.updated_at ? Date.parse(summary.draft.updated_at) : 0;
        if (local && local.text && local.text !== text && Date.parse(local.at) > draftAt) {
          text = local.text;
          ctx.dirty = true;
          showBanner(I18n.t("writing_restored_local"));
        }
        showCompose(summary, text);
      } else if (summary.lastSent && !(local && local.text.trim())) {
        if (ctx.composing) showCompose(summary, el.paper.value);
        else showWaiting(summary);
      } else {
        const text = local ? local.text : "";
        if (text) {
          ctx.dirty = true;
          showBanner(I18n.t("writing_restored_local"));
        }
        showCompose(summary, text);
      }
    }

    async function save(submit) {
      if (!ctx || ctx.busy) return false;
      const text = el.paper.value;
      if (submit && !text.trim()) {
        setMsg(I18n.t("writing_submit_empty"), "warn");
        return false;
      }
      if (submit) {
        const n = nextAttemptNumber(writingTaskSummary(ctx.item.id));
        if (!window.confirm(I18n.t("writing_submit_confirm", { n: String(n) }))) return false;
      }
      ctx.busy = true;
      el.save.disabled = true;
      el.submit.disabled = true;
      setMsg(I18n.t("writing_saving"));
      const thisCtx = ctx;
      try {
        await saveStudentWriting(thisCtx.level, thisCtx.item, text, submit);
        if (submit) {
          clearWritingLocal(thisCtx.username, thisCtx.item.id);
          markWritingHomeworkDone(thisCtx.level, thisCtx.item.id);
          thisCtx.composing = false;
        }
        thisCtx.dirty = false;
        if (ctx === thisCtx) {
          setMsg(
            I18n.t("writing_saved_at", {
              time: new Date().toLocaleTimeString(I18n.getLang() === "fr" ? "fr-FR" : "en-IE", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            }),
            "ok"
          );
        }
        await loadStudentWriting(true);
        return true;
      } catch (err) {
        console.error(err);
        if (ctx === thisCtx) setMsg(I18n.t("writing_save_failed"), "error");
        return false;
      } finally {
        thisCtx.busy = false;
        el.save.disabled = false;
        el.submit.disabled = false;
      }
    }

    function scheduleAutosave() {
      if (autosaveTimer) clearTimeout(autosaveTimer);
      autosaveTimer = setTimeout(function () {
        if (ctx && ctx.dirty && el.paper.value.trim()) void save(false);
      }, 20000);
    }

    async function close() {
      if (!ctx) return;
      if (autosaveTimer) clearTimeout(autosaveTimer);
      if (ctx.composing && ctx.dirty && el.paper.value.trim()) {
        await save(false);
      }
      ctx = null;
      overlay.classList.add("hidden");
      document.body.classList.remove("wr-open");
      refreshAllHomeworkPanels();
    }

    el.paper.addEventListener("input", function () {
      if (!ctx) return;
      ctx.dirty = true;
      updateCount();
      writeWritingLocal(ctx.username, ctx.item.id, el.paper.value);
      scheduleAutosave();
    });
    el.save.addEventListener("click", function () {
      void save(false);
    });
    el.submit.addEventListener("click", function () {
      void save(true);
    });
    el.close.addEventListener("click", function () {
      void close();
    });
    el.newAttempt.addEventListener("click", function () {
      if (!ctx) return;
      setMsg("");
      showCompose(writingTaskSummary(ctx.item.id), "");
      el.paper.focus();
    });
    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        void close();
      }
    });
    window.addEventListener("beforeunload", function (e) {
      if (ctx && ctx.dirty && el.paper.value.trim()) {
        e.preventDefault();
        e.returnValue = "";
      }
    });

    return {
      open: function (level, item) {
        if (!getActiveUser() || !activeUsername) return;
        ctx = { level: level, item: item, username: activeUsername, composing: false, dirty: false, busy: false };
        setMsg("");
        overlay.classList.remove("hidden");
        document.body.classList.add("wr-open");
        overlay.scrollTop = 0;
        render();
        if (ctx.composing) el.paper.focus();
        else el.close.focus();
        void loadStudentWriting(false);
      },
      refresh: function () {
        render({ keepText: true, keepBanner: true });
      },
      isOpen: function () {
        return !!ctx;
      },
      close: close,
    };
  }

  function openWritingEditor(level, item) {
    if (!writingEditor) writingEditor = createWritingEditor();
    writingEditor.open(level, item);
  }

  function markWritingHomeworkDone(level, taskId) {
    const user = getActiveUser();
    if (!user) return;
    const hub = ensureLearningHub(ensureStats(user));
    if (!hub.homeworkChecklist[level]) hub.homeworkChecklist[level] = {};
    if (hub.homeworkChecklist[level][taskId]) return;
    hub.homeworkChecklist[level][taskId] = true;
    hub.homeworkChecklistDates[level + "|" + taskId] = new Date().toISOString();
    saveUsers();
  }

  /* ---------- Admin: Writing corrections tab ---------- */


  function adminWritingCounts() {
    let todo = 0;
    let done = 0;
    adminWriting.rows.forEach(function (r) {
      if (r.status === "corrected") done += 1;
      else todo += 1;
    });
    return { todo: todo, done: done, all: adminWriting.rows.length };
  }

  function updateAdminWritingTabBadge() {
    const btn = document.querySelector('#admin-dashboard [data-admin-tab="writing"]');
    if (!btn) return;
    const n = adminWritingCounts().todo;
    let badge = btn.querySelector(".admin-tab-badge");
    if (!n) {
      if (badge) badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "admin-tab-badge";
      btn.appendChild(badge);
    }
    badge.textContent = String(n);
  }

  function adminWritingSecret() {
    return String(getSupabaseConfig().adminApiSecret || "");
  }

  async function fetchAdminWriting() {
    if (!adminUnlocked) return;
    if (!isSupabaseConfigured() || !hasAdminApiSecret() || !getSupabaseClient()) {
      adminWriting.loaded = true;
      adminWriting.error = I18n.t("admin_writing_no_cloud");
      renderAdminWriting();
      return;
    }
    if (adminWriting.loading) return;
    adminWriting.loading = true;
    if (!adminWriting.openId) renderAdminWriting();
    try {
      const { data, error } = await getSupabaseClient().rpc("admin_list_writing", {
        p_secret: adminWritingSecret(),
      });
      if (error) throw error;
      adminWriting.rows = data || [];
      adminWriting.error = "";
    } catch (err) {
      console.error(err);
      adminWriting.error = I18n.t("admin_writing_failed", { err: (err && err.message) || String(err) });
    }
    adminWriting.loading = false;
    adminWriting.loaded = true;
    updateAdminWritingTabBadge();
    // Never rebuild the screen under the teacher while a correction is open.
    if (!adminWriting.openId) renderAdminWriting();
  }

  function adminWritingStudentName(r) {
    return (r.full_name || "").trim() || r.username;
  }

  function renderAdminWriting() {
    const host = document.getElementById("admin-writing-content");
    if (!host) return;
    if (adminWriting.openId) {
      const row = adminWriting.rows.find(function (r) {
        return r.id === adminWriting.openId;
      });
      if (row) {
        renderAdminWritingCorrection(host, row);
        return;
      }
      adminWriting.openId = null;
    }
    renderAdminWritingList(host);
  }

  function renderAdminWritingList(host) {
    host.innerHTML = "";
    const card = document.createElement("div");
    card.className = "account-card account-card--admin";
    const h = document.createElement("h3");
    h.textContent = I18n.t("admin_writing_heading");
    card.appendChild(h);

    if (adminWriting.error) {
      const err = document.createElement("p");
      err.className = "form-error";
      err.textContent = adminWriting.error;
      card.appendChild(err);
    }

    const counts = adminWritingCounts();
    const filters = document.createElement("div");
    filters.className = "admin-writing-filters";
    [
      ["todo", "admin_writing_filter_todo", counts.todo],
      ["done", "admin_writing_filter_done", counts.done],
      ["all", "admin_writing_filter_all", counts.all],
    ].forEach(function (f) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "admin-writing-filter" + (adminWriting.filter === f[0] ? " is-active" : "");
      b.textContent = I18n.t(f[1], { n: String(f[2]) });
      b.addEventListener("click", function () {
        adminWriting.filter = f[0];
        renderAdminWriting();
      });
      filters.appendChild(b);
    });
    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "btn-text admin-writing-refresh";
    refresh.textContent = I18n.t("admin_refresh_cloud");
    refresh.addEventListener("click", function () {
      void fetchAdminWriting();
    });
    filters.appendChild(refresh);
    card.appendChild(filters);

    const rows = adminWriting.rows.filter(function (r) {
      if (adminWriting.filter === "todo") return r.status !== "corrected";
      if (adminWriting.filter === "done") return r.status === "corrected";
      return true;
    });

    if (adminWriting.loading && !adminWriting.rows.length) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("admin_writing_loading");
      card.appendChild(p);
      host.appendChild(card);
      return;
    }
    if (!rows.length) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("admin_writing_empty");
      card.appendChild(p);
      host.appendChild(card);
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = "admin-table-scroll";
    const table = document.createElement("table");
    table.className = "admin-table admin-writing-table";
    const thead = document.createElement("thead");
    const htr = document.createElement("tr");
    [
      "admin_writing_col_student",
      "admin_col_level",
      "admin_writing_col_task",
      "admin_writing_col_attempt",
      "admin_writing_col_sent",
      "admin_writing_col_status",
      "admin_col_actions",
    ].forEach(function (k) {
      const th = document.createElement("th");
      th.textContent = I18n.t(k);
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    rows.forEach(function (r) {
      const tr = document.createElement("tr");
      const cells = [
        adminWritingStudentName(r),
        writingLevelLabel(r.level),
        r.task_text || r.task_id,
        String(r.attempt),
        writingFormatDate(r.submitted_at),
      ];
      cells.forEach(function (txt, i) {
        const td = document.createElement("td");
        td.textContent = txt;
        if (i === 2) td.className = "admin-writing-table__task";
        tr.appendChild(td);
      });
      const stTd = document.createElement("td");
      const st = document.createElement("span");
      st.className = "admin-writing-status admin-writing-status--" + r.status;
      st.textContent = I18n.t(
        r.status === "corrected" ? "writing_status_corrected" : "writing_status_submitted"
      );
      stTd.appendChild(st);
      tr.appendChild(stTd);
      const actTd = document.createElement("td");
      const open = document.createElement("button");
      open.type = "button";
      open.className = r.status === "corrected" ? "flashcard-btn" : "flashcard-btn admin-writing-open--todo";
      open.textContent = I18n.t(
        r.status === "corrected" ? "admin_writing_open_view" : "admin_writing_open_correct"
      );
      open.addEventListener("click", function () {
        adminWriting.openId = r.id;
        adminWriting.dirty = false;
        renderAdminWriting();
        const top = document.getElementById("admin-writing-tab");
        if (top && top.scrollIntoView) top.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      actTd.appendChild(open);
      tr.appendChild(actTd);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    host.appendChild(card);
  }

  function unwrapCorrectionMarks(root) {
    root.querySelectorAll(".wc-fix").forEach(function (n) {
      n.remove();
    });
    root.querySelectorAll(".wc-err").forEach(function (n) {
      while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n);
      n.remove();
    });
  }

  function renderAdminWritingCorrection(host, row) {
    host.innerHTML = "";
    const card = document.createElement("div");
    card.className = "account-card account-card--admin admin-writing-correct";

    const back = document.createElement("button");
    back.type = "button";
    back.className = "btn-text";
    back.textContent = "← " + I18n.t("admin_writing_back");
    back.addEventListener("click", function () {
      if (adminWriting.dirty && !window.confirm(I18n.t("admin_writing_unsaved_confirm"))) return;
      adminWriting.openId = null;
      adminWriting.dirty = false;
      renderAdminWriting();
    });
    card.appendChild(back);

    const h = document.createElement("h3");
    h.textContent = adminWritingStudentName(row) + " · " + I18n.t("writing_attempt", { n: String(row.attempt) });
    card.appendChild(h);

    const meta = document.createElement("p");
    meta.className = "field-hint";
    meta.textContent =
      writingLevelLabel(row.level) +
      " · " +
      I18n.t("writing_sent_on", { date: writingFormatDate(row.submitted_at) }) +
      " · " +
      writingWordsLabel(writingWordCount(row.body));
    card.appendChild(meta);

    const task = document.createElement("p");
    task.className = "admin-writing-task";
    task.textContent = row.task_text || row.task_id;
    card.appendChild(task);

    const others = adminWriting.rows.filter(function (r) {
      return r.username === row.username && r.task_id === row.task_id && r.id !== row.id;
    });
    if (others.length) {
      const o = document.createElement("p");
      o.className = "admin-writing-others";
      o.appendChild(document.createTextNode(I18n.t("admin_writing_other_attempts") + " "));
      others
        .sort(function (a, b) {
          return a.attempt - b.attempt;
        })
        .forEach(function (r) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn-text";
          b.textContent =
            I18n.t("writing_attempt", { n: String(r.attempt) }) +
            (r.status === "corrected" ? " ✓" : "");
          b.addEventListener("click", function () {
            if (adminWriting.dirty && !window.confirm(I18n.t("admin_writing_unsaved_confirm"))) return;
            adminWriting.openId = r.id;
            adminWriting.dirty = false;
            renderAdminWriting();
          });
          o.appendChild(b);
        });
      card.appendChild(o);
    }

    const orig = document.createElement("details");
    orig.className = "admin-writing-original";
    const origSum = document.createElement("summary");
    origSum.textContent = I18n.t("admin_writing_original");
    const origSheet = document.createElement("div");
    origSheet.className = "wr-sheet";
    origSheet.textContent = row.body || "";
    orig.appendChild(origSum);
    orig.appendChild(origSheet);
    card.appendChild(orig);

    const help = document.createElement("p");
    help.className = "field-hint";
    help.textContent = I18n.t("admin_writing_help");
    card.appendChild(help);

    // Toolbar
    const bar = document.createElement("div");
    bar.className = "admin-writing-toolbar";
    const markBtn = document.createElement("button");
    markBtn.type = "button";
    markBtn.className = "flashcard-btn admin-writing-tool--err";
    markBtn.textContent = I18n.t("admin_writing_mark");
    const fixInput = document.createElement("input");
    fixInput.type = "text";
    fixInput.className = "admin-writing-fix-input";
    fixInput.placeholder = I18n.t("admin_writing_fix_placeholder");
    const fixBtn = document.createElement("button");
    fixBtn.type = "button";
    fixBtn.className = "flashcard-btn admin-writing-tool--fix";
    fixBtn.textContent = I18n.t("admin_writing_mark_fix");
    const unmarkBtn = document.createElement("button");
    unmarkBtn.type = "button";
    unmarkBtn.className = "flashcard-btn";
    unmarkBtn.textContent = I18n.t("admin_writing_unmark");
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn-text";
    resetBtn.textContent = I18n.t("admin_writing_reset");
    [markBtn, fixInput, fixBtn, unmarkBtn, resetBtn].forEach(function (n) {
      bar.appendChild(n);
    });
    card.appendChild(bar);

    const toolMsg = document.createElement("p");
    toolMsg.className = "admin-writing-toolmsg";
    toolMsg.setAttribute("aria-live", "polite");
    card.appendChild(toolMsg);

    // Editable sheet
    const editor = document.createElement("div");
    editor.className = "wr-sheet wr-sheet--edit";
    editor.contentEditable = "true";
    editor.spellcheck = false;
    editor.setAttribute("role", "textbox");
    editor.setAttribute("aria-multiline", "true");
    editor.innerHTML = sanitizeCorrectionHtml(
      row.correction_html || plainTextToCorrectionHtml(row.body)
    );
    card.appendChild(editor);
    card.appendChild(buildCorrectionLegend());

    const noteLabel = document.createElement("label");
    noteLabel.className = "admin-writing-note-label";
    noteLabel.textContent = I18n.t("admin_writing_note_label");
    const note = document.createElement("textarea");
    note.className = "admin-writing-note";
    note.rows = 4;
    note.value = row.teacher_note || "";
    noteLabel.appendChild(note);
    card.appendChild(noteLabel);

    const ptsLabel = document.createElement("label");
    ptsLabel.className = "admin-writing-points-label";
    ptsLabel.textContent = I18n.t("admin_writing_points_label");
    const ptsInput = document.createElement("input");
    ptsInput.type = "number";
    ptsInput.step = "1";
    ptsInput.min = "0";
    ptsInput.max = "10000";
    ptsInput.className = "admin-writing-points";
    ptsInput.placeholder = "0";
    let ptsTouched = false;
    function fillPoints() {
      if (ptsTouched) return;
      const existing = pointsForSubmission(adminPoints.awards, row.id);
      ptsInput.value = existing ? String(existing) : "";
    }
    fillPoints();
    if (!adminPoints.loaded) void fetchAdminPoints().then(fillPoints);
    ptsInput.addEventListener("input", function () {
      ptsTouched = true;
      markDirty();
    });
    ptsLabel.appendChild(ptsInput);
    card.appendChild(ptsLabel);
    const ptsHint = document.createElement("p");
    ptsHint.className = "field-hint";
    ptsHint.textContent = I18n.t("admin_writing_points_hint");
    card.appendChild(ptsHint);

    const actions = document.createElement("div");
    actions.className = "admin-writing-actions";
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "flashcard-btn";
    saveBtn.textContent = I18n.t("admin_writing_save");
    const sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "btn-primary";
    sendBtn.textContent = I18n.t(row.status === "corrected" ? "admin_writing_resend" : "admin_writing_send");
    actions.appendChild(saveBtn);
    actions.appendChild(sendBtn);
    card.appendChild(actions);
    const status = document.createElement("p");
    status.className = "field-hint admin-writing-status-msg";
    status.setAttribute("aria-live", "polite");
    card.appendChild(status);

    // A saved correction that is still private shows its state.
    if (row.status !== "corrected" && row.correction_html) {
      status.textContent = I18n.t("admin_writing_saved");
    }

    host.appendChild(card);

    // --- behaviour ---
    let savedRange = null;
    function rememberSelection() {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const r = sel.getRangeAt(0);
      if (editor.contains(r.commonAncestorContainer)) savedRange = r.cloneRange();
    }
    document.addEventListener("selectionchange", function onSel() {
      if (!editor.isConnected) {
        document.removeEventListener("selectionchange", onSel);
        return;
      }
      rememberSelection();
    });
    function markDirty() {
      adminWriting.dirty = true;
      status.textContent = "";
    }
    editor.addEventListener("input", markDirty);
    editor.addEventListener("paste", function (e) {
      e.preventDefault();
      const text = (e.clipboardData && e.clipboardData.getData("text/plain")) || "";
      if (!text) return;
      if (!document.execCommand || !document.execCommand("insertText", false, text)) {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;
        const r = sel.getRangeAt(0);
        r.deleteContents();
        r.insertNode(document.createTextNode(text));
        r.collapse(false);
      }
      markDirty();
    });
    // Keep the editor's selection when pressing toolbar buttons.
    [markBtn, fixBtn, unmarkBtn].forEach(function (b) {
      b.addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
    });

    function flash(text) {
      toolMsg.textContent = text || "";
    }

    function usableRange() {
      rememberSelection();
      if (!savedRange || savedRange.collapsed) return null;
      if (!editor.contains(savedRange.commonAncestorContainer)) return null;
      return savedRange;
    }

    function placeCaretAfter(node) {
      const sel = window.getSelection();
      if (!sel) return;
      const r = document.createRange();
      r.setStartAfter(node);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
      savedRange = null;
    }

    function mark(withFix) {
      const range = usableRange();
      if (!range) {
        flash(I18n.t("admin_writing_select_first"));
        return;
      }
      const fixText = fixInput.value.trim();
      if (withFix && !fixText) {
        flash(I18n.t("admin_writing_fix_needed"));
        fixInput.focus();
        return;
      }
      // Don't nest marks: if the selection sits inside one, mark the whole existing one.
      const inside = range.commonAncestorContainer.nodeType === 1
        ? range.commonAncestorContainer.closest(".wc-err, .wc-fix")
        : range.commonAncestorContainer.parentElement && range.commonAncestorContainer.parentElement.closest(".wc-err, .wc-fix");
      if (inside && editor.contains(inside)) {
        range.selectNode(inside);
      }
      const frag = range.extractContents();
      const tmp = document.createElement("div");
      tmp.appendChild(frag);
      unwrapCorrectionMarks(tmp);
      const err = document.createElement("span");
      err.className = "wc-err";
      while (tmp.firstChild) err.appendChild(tmp.firstChild);
      if (!err.textContent) {
        flash(I18n.t("admin_writing_select_first"));
        return;
      }
      range.insertNode(err);
      let last = err;
      if (withFix) {
        const fix = document.createElement("span");
        fix.className = "wc-fix";
        fix.textContent = fixText;
        err.parentNode.insertBefore(fix, err.nextSibling);
        last = fix;
        fixInput.value = "";
      }
      editor.normalize();
      placeCaretAfter(last);
      flash("");
      markDirty();
    }

    markBtn.addEventListener("click", function () {
      mark(false);
    });
    fixBtn.addEventListener("click", function () {
      mark(true);
    });
    fixInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        mark(true);
      }
    });
    unmarkBtn.addEventListener("click", function () {
      const range = usableRange();
      if (!range) {
        flash(I18n.t("admin_writing_select_first"));
        return;
      }
      let changed = false;
      editor.querySelectorAll(".wc-err, .wc-fix").forEach(function (n) {
        if (!range.intersectsNode(n)) return;
        changed = true;
        if (n.classList.contains("wc-fix")) {
          n.remove();
        } else {
          while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n);
          n.remove();
        }
      });
      editor.normalize();
      if (changed) markDirty();
      flash("");
    });
    resetBtn.addEventListener("click", function () {
      if (!window.confirm(I18n.t("admin_writing_reset_confirm"))) return;
      editor.innerHTML = plainTextToCorrectionHtml(row.body);
      markDirty();
    });
    note.addEventListener("input", markDirty);

    async function persist(send) {
      if (send && !window.confirm(I18n.t("admin_writing_send_confirm", { name: adminWritingStudentName(row) }))) {
        return;
      }
      const sb = getSupabaseClient();
      if (!sb || !hasAdminApiSecret()) {
        status.textContent = I18n.t("admin_writing_no_cloud");
        return;
      }
      const html = sanitizeCorrectionHtml(editor.innerHTML);
      saveBtn.disabled = true;
      sendBtn.disabled = true;
      status.textContent = I18n.t("writing_saving");
      try {
        const { error } = await sb.rpc("admin_save_writing_correction", {
          p_secret: adminWritingSecret(),
          p_id: row.id,
          p_correction_html: html,
          p_teacher_note: note.value,
          p_send: !!send,
        });
        if (error) throw error;
        row.correction_html = html;
        row.teacher_note = note.value;
        if (send) {
          row.status = "corrected";
          row.corrected_at = new Date().toISOString();
          sendBtn.textContent = I18n.t("admin_writing_resend");
          if (ptsTouched) {
            const n = Math.max(0, Math.min(10000, Math.trunc(Number(ptsInput.value) || 0)));
            const taskNote = String(row.task_text || row.task_id || "").slice(0, 160);
            await adminAwardPoints(row.username, n, taskNote, row.id);
            ptsTouched = false;
            void fetchAdminPoints();
          }
        }
        adminWriting.dirty = false;
        status.textContent = I18n.t(send ? "admin_writing_sent" : "admin_writing_saved");
        updateAdminWritingTabBadge();
      } catch (err) {
        console.error(err);
        status.textContent = I18n.t("admin_writing_failed", { err: (err && err.message) || String(err) });
      } finally {
        saveBtn.disabled = false;
        sendBtn.disabled = false;
      }
    }
    saveBtn.addEventListener("click", function () {
      void persist(false);
    });
    sendBtn.addEventListener("click", function () {
      void persist(true);
    });
  }

  function bumpLearningStreak(levelKey) {
    const user = getActiveUser();
    if (!user) return;
    const stats = ensureStats(user);
    const lh = ensureLearningHub(stats);
    const today = isoDay(new Date());
    if (lh.lastActiveDay !== today) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const ystr = isoDay(y);
      if (lh.lastActiveDay === ystr) lh.streak = (lh.streak || 0) + 1;
      else lh.streak = lh.lastActiveDay ? 1 : Math.max(1, lh.streak || 1);
      lh.lastActiveDay = today;
      if (
        STREAK_MILESTONES.indexOf(lh.streak) !== -1 &&
        lh.lastCelebratedStreak !== lh.streak
      ) {
        lh.lastCelebratedStreak = lh.streak;
        saveUsers();
        showStreakCelebration(lh.streak);
      }
    }
    lh.activityByDay[today] = (lh.activityByDay[today] || 0) + 1;
    saveUsers();
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("andronicus:streakchange", {
          detail: { level: levelKey },
        })
      );
    }
  }

  function breadcrumbToolLabel(tool) {
    const key = {
      flashcards: "learning_tab_flashcards",
      vocab: "learning_tab_vocab",
      grammar: "learning_tab_grammar",
      homework: "learning_tab_homework",
      progress: "learning_tab_progress",
      verbs: "learning_tab_verbs",
      words: "learning_tab_words",
      dictation: "learning_tab_dictation",
      leaderboard: "lb_title",
    }[tool];
    return key ? I18n.t(key) : tool;
  }

  /** Game zones: vocab is a forest, the word wheel is the ocean. The whole learning screen re-themes while one is open. */
  function syncVocabZone() {
    function panelOpen(name) {
      if (!document.body.classList.contains("content-panel-open")) return false;
      let on = false;
      document.querySelectorAll('[data-tool-panel="' + name + '"]').forEach(function (p) {
        if (!p.classList.contains("hidden") && p.getClientRects().length) on = true;
      });
      return on;
    }
    document.body.classList.toggle("vocab-zone", panelOpen("vocab"));
    document.body.classList.toggle("ocean-zone", panelOpen("words"));
    document.body.classList.toggle("fire-zone", panelOpen("flashcards"));
    document.body.classList.toggle("music-zone", panelOpen("dictation"));
    document.body.classList.toggle("school-zone", panelOpen("homework"));
    document.body.classList.toggle("space-zone", panelOpen("grammar"));
    document.body.classList.toggle("desert-zone", panelOpen("verbs"));
    document.body.classList.toggle("zoo-zone", panelOpen("leaderboard"));
    document.body.classList.toggle("wind-zone", panelOpen("progress"));
    /* Any game open: lets the phone layout give the game the whole screen. */
    document.body.classList.toggle(
      "game-open",
      ["vocab", "words", "flashcards", "dictation", "homework", "grammar", "verbs", "leaderboard", "progress"].some(panelOpen)
    );
  }

  function updateContentBreadcrumb() {
    syncVocabZone();
    if (!contentBreadcrumb) return;
    const panelContent = document.getElementById("panel-content");
    if (
      !panelContent ||
      panelContent.classList.contains("hidden") ||
      !levelPicker ||
      (languagePicker && !languagePicker.classList.contains("hidden"))
    ) {
      contentBreadcrumb.classList.add("hidden");
      contentBreadcrumb.innerHTML = "";
      return;
    }
    if (contentPasswordOverlay && !contentPasswordOverlay.classList.contains("hidden")) {
      contentBreadcrumb.classList.add("hidden");
      contentBreadcrumb.innerHTML = "";
      return;
    }

    let openLevel = null;
    let openArticle = null;
    document.querySelectorAll(".level-article").forEach(function (art) {
      if (!art.classList.contains("hidden")) {
        openLevel = art.id.replace("content-", "");
        openArticle = art;
      }
    });
    const onLevelPicker = !levelPicker.classList.contains("hidden");
    if (!onLevelPicker && (!openLevel || !openArticle)) {
      contentBreadcrumb.classList.add("hidden");
      contentBreadcrumb.innerHTML = "";
      return;
    }

    const hub = openArticle && openArticle.querySelector(".learning-hub");
    const landingEl = hub && hub.querySelector("[data-level-landing]");
    const onLanding = landingEl && !landingEl.classList.contains("hidden");

    contentBreadcrumb.classList.remove("hidden");
    contentBreadcrumb.innerHTML = "";
    contentBreadcrumb.setAttribute("aria-label", I18n.t("content_breadcrumb_aria"));

    function appendSep() {
      const sep = document.createElement("span");
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "›";
      contentBreadcrumb.appendChild(sep);
    }

    function appendLink(text, handler) {
      const link = document.createElement("span");
      link.className = "content-breadcrumb__link";
      link.textContent = text;
      link.setAttribute("role", "link");
      link.tabIndex = 0;
      link.addEventListener("click", handler);
      link.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handler();
        }
      });
      contentBreadcrumb.appendChild(link);
    }

    function appendCurrent(text) {
      const cur = document.createElement("span");
      cur.className = "content-breadcrumb__current";
      cur.textContent = text;
      cur.setAttribute("aria-current", "page");
      contentBreadcrumb.appendChild(cur);
    }

    appendLink(I18n.t("nav_content_label"), showLanguagePicker);
    appendSep();
    const course = onLevelPicker ? activeCourse || "en" : courseOfLevel(openLevel);
    const courseLabel = I18n.t(course === "fr" ? "course_fr_name" : "course_en_name");
    if (onLevelPicker) {
      appendCurrent(courseLabel);
      return;
    }
    appendLink(courseLabel, function () {
      showLevelPicker(course);
    });
    appendSep();
    const levelLabel = I18n.t("level_" + baseLevelOf(openLevel));
    if (onLanding) {
      appendCurrent(levelLabel);
      return;
    }
    appendLink(levelLabel, function () {
      if (hub) resetHubToLanding(hub);
    });
    const activeTab = hub && hub.querySelector(".learning-hub__tab.is-active");
    const tool = activeTab && activeTab.getAttribute("data-tool");
    if (tool) {
      appendSep();
      appendCurrent(breadcrumbToolLabel(tool));
    }
  }

  /* Remember where the student is in Learn English (level + game) so a reload brings them back there. */
  var LEARN_POS_KEY = "andronicus_learn_pos";
  var savedLearnPos = (function () {
    try {
      return JSON.parse(sessionStorage.getItem(LEARN_POS_KEY) || "null");
    } catch (e) {
      return null;
    }
  })();
  function saveLearnPos(pos) {
    try {
      if (pos) sessionStorage.setItem(LEARN_POS_KEY, JSON.stringify(pos));
      else sessionStorage.removeItem(LEARN_POS_KEY);
    } catch (e) {}
  }

  function resetHubToLanding(hub) {
    if (!hub) return;
    hub.classList.remove("is-locked");
    const landing = hub.querySelector("[data-level-landing]");
    const workspace = hub.querySelector("[data-hub-workspace]");
    const backBtn = hub.querySelector(".lh-back-to-menu");
    const hubArticle = hub.closest(".level-article");
    if (hubArticle && !hubArticle.classList.contains("hidden")) {
      saveLearnPos({ level: hub.getAttribute("data-learning-level") });
    }
    if (landing) landing.classList.remove("hidden");
    if (workspace) workspace.classList.add("hidden");
    if (backBtn) backBtn.classList.add("hidden");
    hub.querySelectorAll(".tool-panel").forEach(function (panel) {
      panel.classList.add("hidden");
    });
    const lvl = hub.getAttribute("data-learning-level");
    const data = learningData[lvl];
    if (data) refreshLandingCardProgress(hub, lvl, data);
    updateContentBreadcrumb();
  }

  function resetAllLearningHubsToLanding() {
    document.querySelectorAll(".learning-hub").forEach(resetHubToLanding);
  }

  function homeworkCategoryLabel(category) {
    if (!category) return "";
    const keys = {
      Vocab: "learning_hw_cat_vocab",
      Reading: "learning_hw_cat_reading",
      Grammar: "learning_hw_cat_grammar",
      Writing: "learning_hw_cat_writing",
      Listening: "learning_hw_cat_listening",
      Speaking: "learning_hw_cat_speaking",
    };
    const key = keys[category];
    return key ? I18n.t(key) : category;
  }

  function vocabMasteryLabel(correct, wrong) {
    const c = correct || 0;
    const w = wrong || 0;
    const t = c + w;
    if (t < 4) return "learning";
    if (t < 12 || c / t < 0.65) return "practicing";
    return "mastered";
  }

  function buildFlashcardSessionIndices(deckLen, rotationKey) {
    if (deckLen <= 0) return [];
    if (deckLen <= FLASHCARD_SESSION_CAP) {
      const arr = [];
      for (let i = 0; i < deckLen; i += 1) arr.push(i);
      return arr;
    }
    // Big decks: each session takes the next 48 cards of a shuffled order, so the whole
    // deck is seen before any card comes back.
    return rotatingPick("fc|" + (rotationKey || deckLen), deckLen, FLASHCARD_SESSION_CAP).sort(function (a, b) {
      return a - b;
    });
  }

  function flashcardCardKey(card) {
    return String(card.front) + "\t" + String(card.back);
  }

  function recordFlashcardSessionComplete(payload) {
    const user = getActiveUser();
    if (!user) return;
    const stats = ensureStats(user);
    stats.flashcardSessions.push({
      at: new Date().toISOString(),
      level: payload.level,
      topic: payload.topic,
      correct: payload.correct,
      wrong: payload.wrong,
      total: payload.total,
      mode: payload.mode || "full",
    });
    if (stats.flashcardSessions.length > 48) {
      stats.flashcardSessions = stats.flashcardSessions.slice(-48);
    }
    bumpLearningStreak(payload.level);
    saveUsers();
  }

  function setAuthFeedback(message, isError) {
    if (!accountAuthFeedback) return;
    accountAuthFeedback.textContent = message;
    accountAuthFeedback.classList.toggle("hidden", !message);
    accountAuthFeedback.style.color = isError ? "#b74848" : "";
  }

  function wirePasswordToggle(button, input) {
    if (!button || !input || button.dataset.wired === "1") return;
    button.dataset.wired = "1";
    const iconMasked = button.querySelector(".account-password-toggle__icon--masked");
    const iconShown = button.querySelector(".account-password-toggle__icon--shown");
    function sync() {
      const hidden = input.type === "password";
      button.setAttribute("aria-pressed", hidden ? "false" : "true");
      button.setAttribute(
        "aria-label",
        hidden ? I18n.t("account_password_show") : I18n.t("account_password_hide")
      );
      if (iconMasked) iconMasked.classList.toggle("hidden", !hidden);
      if (iconShown) iconShown.classList.toggle("hidden", hidden);
    }
    button.addEventListener("click", function () {
      input.type = input.type === "password" ? "text" : "password";
      sync();
    });
    sync();
  }

  function syncPasswordToggleAria() {
    [
      ["account-register-password-toggle", "account-register-password"],
      ["account-login-password-toggle", "account-login-password"],
    ].forEach(function (ids) {
      const btn = document.getElementById(ids[0]);
      const inp = document.getElementById(ids[1]);
      if (!btn || !inp) return;
      const hidden = inp.type === "password";
      btn.setAttribute(
        "aria-label",
        hidden ? I18n.t("account_password_show") : I18n.t("account_password_hide")
      );
      btn.setAttribute("aria-pressed", hidden ? "false" : "true");
      const iconMasked = btn.querySelector(".account-password-toggle__icon--masked");
      const iconShown = btn.querySelector(".account-password-toggle__icon--shown");
      if (iconMasked) iconMasked.classList.toggle("hidden", !hidden);
      if (iconShown) iconShown.classList.toggle("hidden", hidden);
    });
  }

  function initAccountPasswordUi() {
    wirePasswordToggle(
      document.getElementById("account-register-password-toggle"),
      document.getElementById("account-register-password")
    );
    wirePasswordToggle(
      document.getElementById("account-login-password-toggle"),
      document.getElementById("account-login-password")
    );
    if (accountForgotOpen && accountForgotDialog && !accountForgotOpen.dataset.wired) {
      accountForgotOpen.dataset.wired = "1";
      accountForgotOpen.addEventListener("click", function () {
        if (typeof accountForgotDialog.showModal === "function") {
          accountForgotDialog.showModal();
        }
      });
    }
  }

  const FR_MONTHS_ADMIN = [
    "janvier", "f\u00e9vrier", "mars", "avril", "mai", "juin",
    "juillet", "ao\u00fbt", "septembre", "octobre", "novembre", "d\u00e9cembre",
  ];

  function buildDraftMailto(username, user, stats) {
    const parentEmail = (user.parentEmail || "").trim();
    const fullName = user.fullName || username;
    const now = new Date();
    const frMonth = FR_MONTHS_ADMIN[now.getMonth()];
    const year = now.getFullYear();
    const firstName = fullName.trim().split(/\s+/)[0] || "\u00c9l\u00e8ve";

    const subject = "Andronicus \u2013 R\u00e9sultats de " + frMonth + " " + year + " | " + firstName;

    const lh = (stats && stats.learningHub) || {};
    const level = (lh.lastLevel && ["beginner", "intermediate", "advanced"].indexOf(lh.lastLevel) >= 0)
      ? lh.lastLevel : null;
    const accuracy = formatPct(stats.flashcards.correct, stats.flashcards.attempts);
    const quizSessions = String(stats.quizSessions || 0);
    const exercisesDone = String((stats.completedExercises || []).length);
    const hwDoneIds = studentHomeworkDoneIds(stats, level || "");
    const hwDone = String(hwDoneIds.length);

    const body = [
      "Bonjour,",
      "",
      "Voici le r\u00e9sum\u00e9 mensuel de progression de " + fullName + " pour le mois de " + frMonth + ".",
      "",
      "Flashcards\u00a0: " + accuracy + " de pr\u00e9cision",
      "Sessions de quiz\u00a0: " + quizSessions,
      "Exercices compl\u00e9t\u00e9s\u00a0: " + exercisesDone,
      "Devoirs coch\u00e9s\u00a0: " + hwDone,
      "",
      "[Ajoutez votre note personnelle ici]",
      "",
      "\u00c0 bient\u00f4t,",
      "Louis",
      "Andronicus \u2013 English Grinds",
      "andronicus-two.vercel.app",
    ].join("\n");

    return "mailto:" + encodeURIComponent(parentEmail) +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
  }

  function formatPct(correct, attempts) {
    if (!attempts) return "0%";
    return String(Math.round((correct / attempts) * 100)) + "%";
  }

  function appendAdminBarRow(host, label, pct) {
    const row = document.createElement("div");
    row.className = "admin-chart-row";
    const lab = document.createElement("div");
    lab.className = "admin-chart-row__label";
    lab.textContent = label;
    const pctRounded = Math.round(Math.min(100, Math.max(0, pct)));
    const track = document.createElement("div");
    track.className = "admin-chart-row__track";
    const fill = document.createElement("div");
    fill.className = "admin-chart-row__fill";
    fill.style.width = String(pctRounded) + "%";
    track.appendChild(fill);
    const pctEl = document.createElement("div");
    pctEl.className = "admin-chart-row__pct";
    pctEl.textContent = String(pctRounded) + "%";
    row.appendChild(lab);
    row.appendChild(track);
    row.appendChild(pctEl);
    host.appendChild(row);
  }

  function renderAdminStudentDetail(username) {
    if (!adminStudentDetailInner) return;
    const user = users[username];
    if (!user) return;
    const stats = ensureStats(user);
    console.log("[admin] full stats for " + username, JSON.parse(JSON.stringify(stats)));
    adminStudentDetailInner.innerHTML = "";

    const lh = stats.learningHub || {};

    const header = document.createElement("div");
    header.className = "admin-student-detail__header";
    const h = document.createElement("h3");
    h.textContent = I18n.t("admin_student_detail_title", {
      name: user.fullName || username,
    });
    if (lh.lastLevel && CONTENT_LEVELS.indexOf(lh.lastLevel) >= 0) {
      const badge = document.createElement("span");
      badge.className = "admin-level-badge admin-level-badge--" + lh.lastLevel;
      badge.textContent = I18n.t("level_" + lh.lastLevel);
      h.appendChild(badge);
    }
    const sub = document.createElement("p");
    sub.className = "admin-student-detail__sub";
    sub.textContent = I18n.t("admin_student_detail_username", { user: username });
    header.appendChild(h);
    header.appendChild(sub);
    // Parent email display + inline editor
    const parentEmailWrap = document.createElement("div");
    parentEmailWrap.className = "admin-parent-email-wrap";
    const currentParentEmail = user.parentEmail || "";
    const pEmailDisplay = document.createElement("p");
    pEmailDisplay.className = "admin-student-detail__sub";
    pEmailDisplay.innerHTML = "<strong>" + I18n.t("admin_parent_email_label") + ":</strong> " +
      (currentParentEmail ? '<a href="mailto:' + currentParentEmail + '">' + currentParentEmail + "</a>" : "<em>" + I18n.t("admin_parent_email_none") + "</em>");
    const pEmailEditWrap = document.createElement("div");
    pEmailEditWrap.className = "admin-parent-email-edit hidden";
    const pEmailInput = document.createElement("input");
    pEmailInput.type = "email";
    pEmailInput.className = "admin-parent-email-input";
    pEmailInput.value = currentParentEmail;
    pEmailInput.placeholder = "parent@example.com";
    const pEmailSaveBtn = document.createElement("button");
    pEmailSaveBtn.type = "button";
    pEmailSaveBtn.className = "btn-primary btn-sm";
    pEmailSaveBtn.textContent = I18n.t("admin_parent_email_save");
    const pEmailCancelBtn = document.createElement("button");
    pEmailCancelBtn.type = "button";
    pEmailCancelBtn.className = "btn-secondary btn-sm";
    pEmailCancelBtn.textContent = I18n.t("admin_parent_email_cancel");
    pEmailEditWrap.appendChild(pEmailInput);
    pEmailEditWrap.appendChild(pEmailSaveBtn);
    pEmailEditWrap.appendChild(pEmailCancelBtn);
    const pEmailEditBtn = document.createElement("button");
    pEmailEditBtn.type = "button";
    pEmailEditBtn.className = "btn-secondary btn-sm";
    pEmailEditBtn.style.marginLeft = "0.5rem";
    pEmailEditBtn.textContent = I18n.t("admin_parent_email_edit");
    pEmailEditBtn.addEventListener("click", function () {
      pEmailDisplay.classList.add("hidden");
      pEmailEditBtn.classList.add("hidden");
      pEmailEditWrap.classList.remove("hidden");
      pEmailInput.focus();
    });
    pEmailCancelBtn.addEventListener("click", function () {
      pEmailDisplay.classList.remove("hidden");
      pEmailEditBtn.classList.remove("hidden");
      pEmailEditWrap.classList.add("hidden");
      pEmailInput.value = user.parentEmail || "";
    });
    pEmailSaveBtn.addEventListener("click", async function () {
      const newEmail = pEmailInput.value.trim();
      if (newEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        pEmailInput.style.outline = "2px solid red";
        return;
      }
      pEmailInput.style.outline = "";
      user.parentEmail = newEmail;
      if (isSupabaseConfigured()) {
        const sb = getSupabaseClient();
        if (sb) {
          const { error } = await sb
            .from("student_accounts")
            .update({ parent_email: newEmail || null })
            .eq("username", username);
          if (error) console.error("parent_email update failed", error);
        }
      }
      pEmailDisplay.innerHTML = "<strong>" + I18n.t("admin_parent_email_label") + ":</strong> " +
        (newEmail ? '<a href="mailto:' + newEmail + '">' + newEmail + "</a>" : "<em>" + I18n.t("admin_parent_email_none") + "</em>");
      pEmailDisplay.classList.remove("hidden");
      pEmailEditBtn.classList.remove("hidden");
      pEmailEditWrap.classList.add("hidden");
    });
    parentEmailWrap.appendChild(pEmailDisplay);
    parentEmailWrap.appendChild(pEmailEditBtn);
    parentEmailWrap.appendChild(pEmailEditWrap);
    header.appendChild(parentEmailWrap);
    adminStudentDetailInner.appendChild(header);

    const att = stats.flashcards.attempts || 0;
    const cor = stats.flashcards.correct || 0;

    const statRow = document.createElement("div");
    statRow.className = "admin-stat-row";
    function appendStatCard(label, value) {
      const card = document.createElement("div");
      card.className = "admin-stat-card";
      const v = document.createElement("div");
      v.className = "admin-stat-card__value";
      v.textContent = value;
      const lab = document.createElement("div");
      lab.className = "admin-stat-card__label";
      lab.textContent = label;
      card.appendChild(v);
      card.appendChild(lab);
      statRow.appendChild(card);
    }
    appendStatCard(I18n.t("admin_student_stat_cards_reviewed"), String(att));
    appendStatCard(I18n.t("admin_student_stat_accuracy"), formatPct(cor, att));
    appendStatCard(I18n.t("admin_student_stat_quiz_sessions"), String(stats.quizSessions || 0));
    appendStatCard(
      I18n.t("admin_student_stat_exercises"),
      String(stats.completedExercises.length)
    );
    appendStatCard(I18n.t("admin_student_stat_streak"), String(lh.streak || 0));
    adminStudentDetailInner.appendChild(statRow);

    const secDeck = document.createElement("section");
    secDeck.className = "admin-detail-section";
    const hDeck = document.createElement("h4");
    hDeck.textContent = I18n.t("admin_student_by_deck");
    secDeck.appendChild(hDeck);
    const deckKeys = Object.keys(stats.flashcardsByDeck || {}).sort();
    if (!deckKeys.length) {
      const p = document.createElement("p");
      p.className = "admin-detail-empty";
      p.textContent = I18n.t("admin_student_no_deck_stats");
      secDeck.appendChild(p);
    } else {
      deckKeys.forEach(function (dk) {
        const row = stats.flashcardsByDeck[dk];
        const a = row.attempts || 0;
        const c = row.correct || 0;
        const p = a ? (c / a) * 100 : 0;
        appendAdminBarRow(secDeck, dk.split("|").join(" → "), p);
      });
    }
    adminStudentDetailInner.appendChild(secDeck);

    const secSess = document.createElement("section");
    secSess.className = "admin-detail-section";
    const hSess = document.createElement("h4");
    hSess.textContent = I18n.t("admin_student_flash_sessions");
    secSess.appendChild(hSess);
    const sessions = (stats.flashcardSessions || []).slice(-12).reverse();
    if (!sessions.length) {
      const p = document.createElement("p");
      p.className = "admin-detail-empty";
      p.textContent = I18n.t("admin_student_no_sessions");
      secSess.appendChild(p);
    } else {
      const ul = document.createElement("ul");
      ul.className = "admin-detail-list";
      sessions.forEach(function (s) {
        const total = s.total || 0;
        const sessPct = total ? Math.round(((s.correct || 0) / total) * 100) : 0;
        const deckName = [s.level, s.topic].filter(Boolean).join(" → ");
        const li = document.createElement("li");
        li.textContent =
          (s.at ? new Date(s.at).toLocaleString() : "") +
          " · " +
          deckName +
          " · " +
          I18n.t("admin_student_session_cards", { n: String(total) }) +
          " · " +
          String(sessPct) +
          "%" +
          (s.mode === "wrong_retry" ? " · " + I18n.t("admin_student_mode_wrong_retry") : "");
        ul.appendChild(li);
      });
      secSess.appendChild(ul);
    }
    adminStudentDetailInner.appendChild(secSess);

    const secQuiz = document.createElement("section");
    secQuiz.className = "admin-detail-section";
    const hQuiz = document.createElement("h4");
    hQuiz.textContent = I18n.t("admin_student_quiz_title");
    secQuiz.appendChild(hQuiz);
    const qlog = (stats.quizSessionLog || []).slice(-12).reverse();
    if (!qlog.length) {
      const p = document.createElement("p");
      p.className = "admin-detail-empty";
      p.textContent = I18n.t("admin_student_no_quiz_log");
      secQuiz.appendChild(p);
    } else {
      const ul = document.createElement("ul");
      ul.className = "admin-detail-list";
      qlog.forEach(function (q) {
        const li = document.createElement("li");
        li.textContent =
          (q.at ? new Date(q.at).toLocaleString() : "") +
          " · " +
          q.level +
          " " +
          q.mode +
          " · " +
          String(q.score) +
          "/" +
          String(q.total) +
          " (" +
          String(q.pct) +
          "%)";
        ul.appendChild(li);
      });
      secQuiz.appendChild(ul);
    }
    const bestKeys = Object.keys(stats.quizBest || {});
    if (bestKeys.length) {
      const hBest = document.createElement("h4");
      hBest.textContent = I18n.t("admin_student_quiz_best");
      hBest.className = "admin-detail-subheading";
      secQuiz.appendChild(hBest);
      bestKeys.sort().forEach(function (k) {
        appendAdminBarRow(secQuiz, k, stats.quizBest[k]);
      });
    }
    adminStudentDetailInner.appendChild(secQuiz);

    const secEx = document.createElement("section");
    secEx.className = "admin-detail-section";
    const hEx = document.createElement("h4");
    hEx.textContent = I18n.t("admin_student_exercises");
    secEx.appendChild(hEx);
    if (!stats.completedExercises.length) {
      const p = document.createElement("p");
      p.className = "admin-detail-empty";
      p.textContent = I18n.t("account_no_exercises_done");
      secEx.appendChild(p);
    } else {
      const exDates = {};
      (stats.exerciseCompletionLog || []).forEach(function (entry) {
        if (entry && entry.topic && entry.at) exDates[entry.topic] = entry.at;
      });
      const ul = document.createElement("ul");
      ul.className = "admin-detail-list";
      stats.completedExercises.forEach(function (item) {
        const li = document.createElement("li");
        const when = exDates[item] ? " · " + new Date(exDates[item]).toLocaleDateString() : "";
        li.textContent = item + when;
        ul.appendChild(li);
      });
      secEx.appendChild(ul);
    }
    adminStudentDetailInner.appendChild(secEx);

    const studentLevel = lh.lastLevel || null;
    const hwAllItems =
      studentLevel && learningData[studentLevel] && learningData[studentLevel].homeworkChecklist
        ? learningData[studentLevel].homeworkChecklist
        : [];
    const hwKnownIds = Object.create(null);
    hwAllItems.forEach(function (item) {
      if (item && item.id) hwKnownIds[item.id] = true;
    });
    const hwDoneIds = studentHomeworkDoneIds(stats, studentLevel || "").filter(function (id) {
      return hwKnownIds[id];
    });
    const secHw = document.createElement("section");
    secHw.className = "admin-detail-section";
    const hHw = document.createElement("h4");
    hHw.textContent = I18n.t("admin_student_homework");
    secHw.appendChild(hHw);
    if (!hwAllItems.length) {
      const p = document.createElement("p");
      p.className = "admin-detail-empty";
      p.textContent = I18n.t("admin_student_homework_none_for_level");
      secHw.appendChild(p);
    } else {
      const summary = document.createElement("p");
      summary.className = "admin-detail-empty";
      summary.style.marginBottom = "0.45rem";
      summary.textContent = I18n.t("admin_student_homework_summary", {
        done: String(hwDoneIds.length),
        total: String(hwAllItems.length),
      });
      secHw.appendChild(summary);
      if (hwDoneIds.length) {
        const idToLabel = Object.create(null);
        hwAllItems.forEach(function (item) {
          if (item && item.id)
            idToLabel[item.id] =
              (item.week ? I18n.t("learning_homework_week", { n: String(item.week) }) + " · " : "") +
              (I18n.getLang() === "fr" ? item.fr || item.en : item.en || item.fr) ||
              item.id;
        });
        const ul = document.createElement("ul");
        ul.className = "admin-detail-list";
        hwDoneIds.forEach(function (id) {
          const li = document.createElement("li");
          li.textContent = idToLabel[id] || id;
          ul.appendChild(li);
        });
        secHw.appendChild(ul);
      }
    }
    adminStudentDetailInner.appendChild(secHw);
  }

  function studentHomeworkDoneIds(stats, lvl) {
    var lh = (stats && stats.learningHub) || {};
    var done = (lh.homeworkChecklist && lh.homeworkChecklist[lvl]) || {};
    return Object.keys(done).filter(function (k) { return done[k]; });
  }

  function markAccountOnboardingShown() {
    const user = getActiveUser();
    if (!user) return;
    const lh = ensureLearningHub(ensureStats(user));
    lh.onboardingShown = true;
    saveUsers();
  }

  const CONTENT_LEVELS = ALL_LEVELS;

  function recordLastLevel(level) {
    if (!level || CONTENT_LEVELS.indexOf(level) < 0) return;
    const user = getActiveUser();
    if (!user) return;
    const lh = ensureLearningHub(ensureStats(user));
    lh.lastLevel = level;
    saveUsers();
    renderAccountPanel();
  }

  function navigateToContentLevel(level) {
    window.scrollTo({ top: 0, behavior: "instant" });
    setContentPanelOpen(true);
    panelHome.classList.add("hidden");
    panels.forEach(function (p) {
      p.classList.toggle("hidden", p.id !== "panel-content");
    });
    mainNav.classList.add("hidden");
    btnHome.classList.remove("hidden");
    pendingLevel = null;
    levelPicker.classList.add("hidden");
    if (languagePicker) languagePicker.classList.add("hidden");
    setActiveCourse(courseOfLevel(level));
    document.body.setAttribute("data-open-level", baseLevelOf(level));
    contentPasswordOverlay.classList.add("hidden");
    contentPasswordInput.value = "";
    contentPasswordError.classList.add("hidden");
    document.querySelectorAll(".btn-level").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-level") === level);
    });
    document.querySelectorAll(".level-article").forEach(function (art) {
      art.classList.toggle("hidden", art.id !== "content-" + level);
    });
    const article = document.getElementById("content-" + level);
    if (article) {
      resetHubToLanding(article.querySelector(".learning-hub"));
    }
    recordLastLevel(level);
  }

  function renderAccountContinue(lh) {
    const existing = accountDashboard.querySelector(".account-continue");
    if (existing) existing.remove();
    const level = lh && lh.lastLevel;
    if (!level || CONTENT_LEVELS.indexOf(level) < 0) return;

    const card = document.createElement("div");
    card.className = "account-continue";

    const textWrap = document.createElement("div");
    const heading = document.createElement("h3");
    heading.className = "account-continue__heading";
    heading.textContent = I18n.t("account_continue_heading");
    const levelLine = document.createElement("p");
    levelLine.className = "account-continue__level";
    levelLine.textContent = I18n.t("level_" + level);
    textWrap.appendChild(heading);
    textWrap.appendChild(levelLine);

    const goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "btn-primary account-continue__btn";
    goBtn.textContent = I18n.t("account_continue_btn", { level: I18n.t("level_" + level) });
    goBtn.addEventListener("click", function () {
      navigateToContentLevel(level);
    });

    card.appendChild(textWrap);
    card.appendChild(goBtn);
    accountDashboard.insertBefore(card, accountProgressCards);
  }

  function renderAccountOnboarding(user, lh) {
    const existing = accountDashboard.querySelector(".account-onboarding");
    if (existing) existing.remove();
    if (!user || lh.onboardingShown) return;

    const card = document.createElement("div");
    card.className = "account-onboarding";
    card.setAttribute("role", "region");
    card.setAttribute("aria-labelledby", "account-onboarding-title");

    const dismissBtn = document.createElement("button");
    dismissBtn.type = "button";
    dismissBtn.className = "btn-icon-close account-onboarding__dismiss";
    dismissBtn.setAttribute("aria-label", I18n.t("account_onboarding_dismiss"));
    dismissBtn.textContent = "×";

    const title = document.createElement("h3");
    title.className = "account-onboarding__title";
    title.id = "account-onboarding-title";
    title.textContent = I18n.t("account_onboarding_welcome", {
      name: user.fullName || activeUsername,
    });

    const bodyEn = document.createElement("p");
    bodyEn.className = "account-onboarding__body";
    bodyEn.lang = "en";
    bodyEn.textContent = I18n.t("account_onboarding_start_en");

    const bodyFr = document.createElement("p");
    bodyFr.className = "account-onboarding__body";
    bodyFr.lang = "fr";
    bodyFr.textContent = I18n.t("account_onboarding_start_fr");

    const goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "btn-primary account-onboarding__go";
    goBtn.textContent = I18n.t("account_onboarding_btn");

    dismissBtn.addEventListener("click", function () {
      markAccountOnboardingShown();
      renderAccountPanel();
    });
    goBtn.addEventListener("click", function () {
      markAccountOnboardingShown();
      navigateToContentLevel("beginner");
    });

    card.appendChild(dismissBtn);
    card.appendChild(title);
    card.appendChild(bodyEn);
    card.appendChild(bodyFr);
    card.appendChild(goBtn);
    accountDashboard.insertBefore(card, accountProgressCards);
  }

  /* ---------- Account: leaderboard name + character builder ---------- */
  let profileDraft = null; // unsaved choices while the student is editing

  function renderAccountProfile(user) {
    const host = document.getElementById("account-profile");
    if (!host || !user) return;
    const lang = I18n.getLang();
    const saved = getProfile(user);
    if (!profileDraft || profileDraft.user !== activeUsername) {
      profileDraft = {
        user: activeUsername,
        name: saved.displayName,
        avatar: saved.avatar || window.AndAvatar.forName(user.fullName || activeUsername),
        msg: "",
        msgBad: false,
      };
    }
    const d = profileDraft;
    host.innerHTML = "";

    const head = document.createElement("div");
    head.className = "profile-head";
    const big = document.createElement("div");
    big.className = "profile-avatar";
    big.innerHTML = window.AndAvatar.svg(d.avatar, I18n.t("profile_avatar_aria"));
    const headText = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.textContent = I18n.t("profile_heading");
    const intro = document.createElement("p");
    intro.className = "profile-intro";
    intro.textContent = I18n.t("profile_intro");
    headText.appendChild(h3);
    headText.appendChild(intro);
    head.appendChild(big);
    head.appendChild(headText);
    host.appendChild(head);

    const nameLab = document.createElement("label");
    nameLab.className = "profile-name";
    const nameText = document.createElement("span");
    nameText.className = "profile-label";
    nameText.textContent = I18n.t("profile_name_label");
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.maxLength = DISPLAY_NAME_MAX;
    nameInput.autocomplete = "off";
    nameInput.spellcheck = false;
    nameInput.value = d.name;
    nameInput.placeholder = I18n.t("profile_name_ph");
    nameInput.addEventListener("input", function () {
      d.name = nameInput.value;
    });
    const nameHint = document.createElement("span");
    nameHint.className = "profile-hint";
    nameHint.textContent = I18n.t("profile_name_hint", { n: String(DISPLAY_NAME_MAX) });
    nameLab.appendChild(nameText);
    nameLab.appendChild(nameInput);
    nameLab.appendChild(nameHint);
    host.appendChild(nameLab);

    function choiceRow(labelKey, group, keys, current, onPick, isColour) {
      const row = document.createElement("div");
      row.className = "profile-row";
      const lab = document.createElement("span");
      lab.className = "profile-label";
      lab.textContent = I18n.t(labelKey);
      row.appendChild(lab);
      const opts = document.createElement("div");
      opts.className = "profile-options";
      opts.setAttribute("role", "group");
      opts.setAttribute("aria-label", I18n.t(labelKey));
      keys.forEach(function (k) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "profile-opt" + (isColour ? " profile-opt--colour" : "") + (k === current ? " is-on" : "");
        b.setAttribute("aria-pressed", k === current ? "true" : "false");
        if (isColour) {
          b.style.background = k;
          b.setAttribute("aria-label", I18n.t("profile_bg") + " " + (keys.indexOf(k) + 1));
        } else {
          const preview = Object.assign({}, d.avatar);
          preview[group] = k;
          b.innerHTML = window.AndAvatar.svg(preview);
          const title = window.AndAvatar.label(group, k, lang);
          b.title = title;
          b.setAttribute("aria-label", title);
        }
        b.addEventListener("click", function () {
          onPick(k);
          d.msg = "";
          renderAccountProfile(user);
        });
        opts.appendChild(b);
      });
      row.appendChild(opts);
      host.appendChild(row);
    }

    choiceRow("profile_animal", "animal", window.AndAvatar.animals, d.avatar.animal, function (k) {
      d.avatar.animal = k;
    });
    choiceRow("profile_hat", "hat", window.AndAvatar.hats, d.avatar.hat, function (k) {
      d.avatar.hat = k;
    });
    choiceRow("profile_eyes", "eyes", window.AndAvatar.eyes, d.avatar.eyes, function (k) {
      d.avatar.eyes = k;
    });
    choiceRow("profile_neck", "neck", window.AndAvatar.necks, d.avatar.neck, function (k) {
      d.avatar.neck = k;
    });
    choiceRow("profile_bg", "bg", window.AndAvatar.bgs, d.avatar.bg, function (k) {
      d.avatar.bg = k;
    }, true);

    const actions = document.createElement("div");
    actions.className = "profile-actions";
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn-primary";
    saveBtn.textContent = I18n.t("profile_save");
    saveBtn.addEventListener("click", function () {
      const res = cleanDisplayName(d.name);
      if (res.error) {
        d.msg = I18n.t(res.error, { n: String(DISPLAY_NAME_MAX) });
        d.msgBad = true;
      } else {
        d.name = res.name;
        saveProfile(res.name, d.avatar);
        d.msg = I18n.t("profile_saved");
        d.msgBad = false;
      }
      renderAccountProfile(user);
    });
    actions.appendChild(saveBtn);
    if (d.msg) {
      const msg = document.createElement("p");
      msg.className = "profile-msg" + (d.msgBad ? " is-bad" : " is-good");
      msg.setAttribute("role", "status");
      msg.textContent = d.msg;
      actions.appendChild(msg);
    }
    host.appendChild(actions);
  }

  function renderAccountPanel() {
    syncPointsForActiveUser();
    if (!accountAuth || !accountDashboard) return;
    const user = getActiveUser();
    if (!user) {
      accountAuth.classList.remove("hidden");
      accountDashboard.classList.add("hidden");
      return;
    }
    const stats = ensureStats(user);
    const lh = ensureLearningHub(stats);
    accountAuth.classList.add("hidden");
    accountDashboard.classList.remove("hidden");
    accountWelcome.textContent = I18n.t("account_welcome_logged_in", { user: activeUsername });
    const existingBadge = accountWelcome.querySelector(".account-level-badge");
    if (existingBadge) existingBadge.remove();
    if (lh.lastLevel && CONTENT_LEVELS.indexOf(lh.lastLevel) >= 0) {
      const levelBadge = document.createElement("span");
      levelBadge.className = "account-level-badge account-level-badge--" + lh.lastLevel;
      levelBadge.textContent = I18n.t("level_" + lh.lastLevel);
      accountWelcome.appendChild(levelBadge);
    }
    renderAccountContinue(lh);
    renderAccountProfile(user);
    renderAccountOnboarding(user, lh);
    accountProgressCards.innerHTML = "";
    const metrics = [
      I18n.t("account_metric_flash_accuracy", {
        correct: String(stats.flashcards.correct),
        attempts: String(stats.flashcards.attempts),
        pct: formatPct(stats.flashcards.correct, stats.flashcards.attempts),
      }),
      I18n.t("account_metric_quiz_sessions", { n: String(stats.quizSessions) }),
      I18n.t("account_metric_exercises_done", { n: String(stats.completedExercises.length) }),
    ];
    Object.keys(stats.quizBest).forEach(function (k) {
      metrics.push(
        I18n.t("account_metric_quiz_best", { mode: k, pct: String(stats.quizBest[k]) })
      );
    });
    metrics.forEach(function (txt) {
      const card = document.createElement("div");
      card.className = "account-progress-metric";
      card.textContent = txt;
      accountProgressCards.appendChild(card);
    });
    accountCompletedExercises.innerHTML = "";
    if (!stats.completedExercises.length) {
      const li = document.createElement("li");
      li.textContent = I18n.t("account_no_exercises_done");
      accountCompletedExercises.appendChild(li);
      return;
    }
    stats.completedExercises.slice(-20).forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      accountCompletedExercises.appendChild(li);
    });
  }

  function renderAdminLeaderboard() {
    if (!adminLeaderboardTbody) return;
    adminLeaderboardTbody.innerHTML = "";
    var rows = Object.keys(users).map(function (username) {
      var user = users[username];
      var stats = ensureStats(user);
      var lh = stats.learningHub || {};
      var cards = (stats.flashcards && stats.flashcards.attempts) || 0;
      var quizzes = stats.quizSessions || 0;
      var exercises = (stats.completedExercises || []).length;
      var lvl = lh.lastLevel || "";
      var hwIds = studentHomeworkDoneIds(stats, lvl);
      var hw = hwIds.length;
      var score = cards * 1 + quizzes * 5 + exercises * 10 + hw * 3;
      return {
        username: username,
        name: user.fullName || username,
        level: lvl,
        score: score,
        cards: cards,
        quizzes: quizzes,
        exercises: exercises,
        hw: hw,
      };
    });
    rows.sort(function (a, b) { return b.score - a.score; });
    var topScore = rows.length ? rows[0].score : -1;
    rows.forEach(function (row, idx) {
      var tr = document.createElement("tr");
      var rankTd = document.createElement("td");
      rankTd.textContent = String(idx + 1);
      if (row.score === topScore && topScore > 0) rankTd.insertBefore(AndIcon.el("trophy"), rankTd.firstChild);
      var nameTd = document.createElement("td");
      nameTd.textContent = row.name;
      var levelTd = document.createElement("td");
      if (row.level && CONTENT_LEVELS.indexOf(row.level) >= 0) {
        var badge = document.createElement("span");
        badge.className = "admin-level-badge admin-level-badge--" + row.level;
        badge.textContent = I18n.t("level_" + row.level);
        levelTd.appendChild(badge);
      } else {
        levelTd.textContent = "—";
      }
      var scoreTd = document.createElement("td");
      scoreTd.textContent = String(row.score);
      scoreTd.style.fontWeight = "700";
      var cardsTd = document.createElement("td");
      cardsTd.textContent = String(row.cards);
      var quizzesTd = document.createElement("td");
      quizzesTd.textContent = String(row.quizzes);
      var exTd = document.createElement("td");
      exTd.textContent = String(row.exercises);
      var hwTd = document.createElement("td");
      hwTd.textContent = String(row.hw);
      tr.appendChild(rankTd);
      tr.appendChild(nameTd);
      tr.appendChild(levelTd);
      tr.appendChild(scoreTd);
      tr.appendChild(cardsTd);
      tr.appendChild(quizzesTd);
      tr.appendChild(exTd);
      tr.appendChild(hwTd);
      if (row.score === topScore && topScore > 0) {
        tr.style.background = "var(--accent-soft)";
      }
      adminLeaderboardTbody.appendChild(tr);
    });
    if (!rows.length) {
      var emptyTr = document.createElement("tr");
      var emptyTd = document.createElement("td");
      emptyTd.colSpan = 8;
      emptyTd.className = "admin-detail-empty";
      emptyTd.textContent = I18n.t("admin_leaderboard_empty");
      emptyTr.appendChild(emptyTd);
      adminLeaderboardTbody.appendChild(emptyTr);
    }
  }

  // ── Class Planner ─────────────────────────────────────────────────────────
  var PLANNER_KEY = "andronicus_planner_v1";

  var PLANNER_CURRICULUM = {
    beginner: {
      label: "Beginner",
      colour: "#2d6ba8",
      topics: [
        "Introductions — greetings, name, age, where you're from",
        "Numbers, dates and times",
        "The alphabet — spelling and pronunciation",
        "Present Simple — to be (am / is / are)",
        "Present Simple — have / has",
        "Present Simple — regular verbs (positive sentences)",
        "Present Simple — negatives and questions",
        "Describing people — physical appearance and personality",
        "Family vocabulary and relationships",
        "My home — rooms, furniture and prepositions",
        "Food and drink — vocabulary",
        "Food and drink — likes, dislikes and opinions",
        "Daily routines — adverbs of frequency (always, usually…)",
        "Days of the week, months and seasons",
        "Colours, shapes and sizes",
        "Present Continuous — what are you doing right now?",
        "Can / Can't — ability and permission",
        "Telling the time — quarter past, half past, etc.",
        "Shopping — prices, quantities and polite requests",
        "Directions — asking and giving (turn left, go straight on…)",
        "Transport and getting around",
        "Past Simple — verb to be (was / were)",
        "Past Simple — regular verbs (-ed endings)",
        "Past Simple — irregular verbs (group 1: go/went, come/came…)",
        "Past Simple — irregular verbs (group 2: buy/bought, think/thought…)",
        "Question words — who, what, where, when, why, how",
        "Going to — talking about future plans",
        "The weather — adjectives and describing conditions",
        "Hobbies and free time activities",
        "Animals and nature — vocabulary",
        "Writing a short paragraph about yourself",
        "Dialogue practice — at the café / restaurant / shop",
        "Reading comprehension — short simple texts",
        "Revision and year-end test practice"
      ]
    },
    intermediate: {
      label: "Intermediate",
      colour: "#1a5090",
      topics: [
        "Narrative tenses review — past simple, past continuous, past perfect",
        "Present Perfect — experiences and recent events (have you ever…?)",
        "Present Perfect vs Past Simple — choosing the right tense",
        "Future forms — will, going to, present continuous for plans",
        "First Conditional — real and likely situations",
        "Second Conditional — imaginary / unlikely situations",
        "Third Conditional — regrets and impossible past hypotheticals",
        "Mixed Conditionals — combining 2nd and 3rd",
        "Passive Voice — present simple and past simple",
        "Passive Voice — advanced forms and when to use passive",
        "Modal Verbs — obligation and advice (must, have to, should, ought to)",
        "Modal Verbs — deduction and speculation (must be, can't be, might be)",
        "Reported Speech — statements and tense changes",
        "Reported Speech — questions, commands and time expressions",
        "Relative Clauses — defining vs non-defining",
        "Articles — a / an / the / zero article rules",
        "Countable and uncountable nouns",
        "Comparatives and superlatives — review and extension",
        "Adjective order (size, colour, origin, material…)",
        "Linking words — addition, contrast, reason and result",
        "Formal vs informal writing — register and tone",
        "Writing a formal email",
        "Essay writing — argumentative structure (intro, argument, counter, conclusion)",
        "Writing a letter of complaint",
        "Reading comprehension — newspaper articles",
        "Vocabulary — idioms and phrasal verbs (part 1)",
        "Vocabulary — idioms and phrasal verbs (part 2)",
        "Speaking — discussion and debate techniques",
        "Listening skills — inference, gist and detail",
        "Prepositions — time, place and movement",
        "Gerunds and infinitives — verb patterns",
        "Wish / If Only — expressing regrets and wishes",
        "So / Such / Too / Enough",
        "Revision and exam technique session"
      ]
    },
    advanced: {
      label: "Advanced",
      colour: "#0f3d7a",
      topics: [
        "Complex tense review — all forms in context",
        "Advanced Conditionals — 3rd and mixed in depth",
        "Inversion — formal and literary use (Not only… / Rarely…)",
        "Cleft sentences — emphasis and focus (It was… / What I need is…)",
        "Advanced Passive — causative have / get",
        "Subjunctive — formal register and fixed phrases",
        "Discourse Markers — cohesion and coherence in academic writing",
        "Academic Vocabulary — AWL word families",
        "Hedging language — expressing certainty, doubt and probability",
        "Argumentative Essay — planning, structure and academic style",
        "Discursive Essay — presenting a balanced argument",
        "Descriptive Writing — literary style and sensory detail",
        "Narrative Writing — opening, tension, climax and resolution",
        "Literary Analysis — themes, motifs and symbolism",
        "Poetry Analysis — form, structure, language and imagery",
        "Short Story Analysis — character, setting and narrative voice",
        "Drama Analysis — Shakespeare extracts and theatrical techniques",
        "Comparative Analysis — comparing two texts",
        "Language Register — formal, informal, academic, colloquial",
        "Newspaper Editorial — language analysis and bias",
        "Advertisement Analysis — persuasive techniques and rhetoric",
        "Speeches and Rhetoric — ethos, pathos, logos",
        "Advanced Reading — inference, tone and author's purpose",
        "Speed Reading and Summarising",
        "Paraphrasing and Avoiding Plagiarism",
        "Vocabulary in Context — advanced collocations and connotations",
        "Idioms and Figurative Language in literary texts",
        "False Friends — common English/French confusions",
        "Pronunciation — word stress, weak forms and connected speech",
        "Interview and Presentation Skills",
        "Oral Examination Technique and Strategies",
        "Past Papers — comprehension section",
        "Past Papers — composition section",
        "Final Revision and Exam Strategy Session"
      ]
    }
  };

  function loadPlannerState() {
    try {
      return JSON.parse(localStorage.getItem(PLANNER_KEY)) || {};
    } catch (e) { return {}; }
  }

  function savePlannerState(state) {
    try { localStorage.setItem(PLANNER_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function renderAdminPlanner() {
    if (!adminPlannerContent) return;
    var state = loadPlannerState();
    var html = '<div class="planner-header"><h3 class="planner-title">Class Planner — September to May</h3><p class="planner-subtitle">Tick off topics as you teach them. Progress saves automatically.</p></div>';

    Object.keys(PLANNER_CURRICULUM).forEach(function (levelKey) {
      var level = PLANNER_CURRICULUM[levelKey];
      var done = level.topics.filter(function (_, i) { return state[levelKey] && state[levelKey][i]; }).length;
      var total = level.topics.length;
      var pct = Math.round((done / total) * 100);

      html += '<div class="planner-level">';
      html += '<div class="planner-level__header">';
      html += '<span class="planner-level__label" style="border-left:4px solid ' + level.colour + '">' + level.label + '</span>';
      html += '<span class="planner-level__count">' + done + ' / ' + total + ' topics</span>';
      html += '</div>';
      html += '<div class="planner-progress-bar"><div class="planner-progress-bar__fill" style="width:' + pct + '%;background:' + level.colour + '"></div></div>';
      html += '<ul class="planner-topic-list">';

      level.topics.forEach(function (topic, i) {
        var checked = state[levelKey] && state[levelKey][i] ? true : false;
        var itemId = "planner-" + levelKey + "-" + i;
        html += '<li class="planner-topic-item' + (checked ? " planner-topic-item--done" : "") + '">';
        html += '<label class="planner-topic-label" for="' + itemId + '">';
        html += '<input type="checkbox" id="' + itemId + '" class="planner-checkbox" data-level="' + levelKey + '" data-idx="' + i + '"' + (checked ? " checked" : "") + '>';
        html += '<span class="planner-topic-num">Week ' + (i + 1) + '</span>';
        html += '<span class="planner-topic-text">' + topic + '</span>';
        html += '</label>';
        html += '</li>';
      });

      html += '</ul></div>';
    });

    adminPlannerContent.innerHTML = html;

    // Attach checkbox listeners
    adminPlannerContent.querySelectorAll(".planner-checkbox").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var levelKey = cb.getAttribute("data-level");
        var idx = parseInt(cb.getAttribute("data-idx"), 10);
        var state = loadPlannerState();
        if (!state[levelKey]) state[levelKey] = {};
        if (cb.checked) {
          state[levelKey][idx] = true;
        } else {
          delete state[levelKey][idx];
        }
        savePlannerState(state);
        renderAdminPlanner();
      });
    });
  }
  // ──────────────────────────────────────────────────────────────────────────

  function renderAdminReminderBanner() {
    if (!adminReminderBanner) return;
    adminReminderBanner.innerHTML = "";
    adminReminderBanner.className = "admin-reminder-banner";

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    lastDay.setHours(0, 0, 0, 0);
    const daysLeft = Math.round((lastDay - today) / 86400000);

    const dateStr = lastDay.toLocaleDateString("en-IE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    let countdownText;
    if (daysLeft <= 0) {
      countdownText = "Due today!";
      adminReminderBanner.classList.add("admin-reminder-banner--urgent");
    } else if (daysLeft <= 5) {
      countdownText = "in " + daysLeft + " day" + (daysLeft === 1 ? "" : "s");
      adminReminderBanner.classList.add("admin-reminder-banner--warning");
    } else {
      countdownText = "in " + daysLeft + " day" + (daysLeft === 1 ? "" : "s");
    }

    const row1 = document.createElement("p");
    row1.className = "admin-reminder-banner__line";
    row1.innerHTML =
      "<span class='admin-reminder-banner__icon'>" + AndIcon("mail") + "</span>" +
      "<span>Next progress email due: <strong>" + dateStr + "</strong> — <em>" + countdownText + "</em></span>";

    const row2 = document.createElement("p");
    row2.className = "admin-reminder-banner__line";
    row2.innerHTML =
      "<span class='admin-reminder-banner__icon'>" + AndIcon("euro") + "</span>" +
      "<span>Payment collection due: <strong>" + dateStr + "</strong> — <em>" + countdownText + "</em></span>";

    const row3 = document.createElement("p");
    row3.className = "admin-reminder-banner__note";
    row3.innerHTML =
      "Don't forget to send progress emails to students — use the <strong>Send monthly progress emails</strong> button in the Payments tab.";

    adminReminderBanner.appendChild(row1);
    adminReminderBanner.appendChild(row2);
    adminReminderBanner.appendChild(row3);
  }

  function renderAdminPanel() {
    if (!adminLoginWrap || !adminDashboard || !adminStudentsTableBody) return;
    adminLoginWrap.classList.toggle("hidden", adminUnlocked);
    adminDashboard.classList.toggle("hidden", !adminUnlocked);
    if (!adminUnlocked) return;
    renderAdminReminderBanner();
    if (adminBookingsTableBody) {
      adminBookingsTableBody.innerHTML = "";
      bookings
        .slice()
        .reverse()
        .forEach(function (b) {
          const tr = document.createElement("tr");
          [bookingDisplayName(b), b.phone, b.level, (b.slots || []).join(", "), b.createdAt].forEach(
            function (txt) {
            const td = document.createElement("td");
            td.textContent = txt || I18n.t("admin_table_empty");
            tr.appendChild(td);
            }
          );
          const actionTd = document.createElement("td");
          const removeBtn = document.createElement("button");
          removeBtn.type = "button";
          removeBtn.className = "flashcard-btn";
          removeBtn.textContent = I18n.t("admin_booking_remove");
          removeBtn.addEventListener("click", async function () {
            const ok = window.confirm(
              I18n.t("admin_booking_remove_confirm", { name: bookingDisplayName(b) || "…" })
            );
            if (!ok) return;
            if (isSupabaseConfigured() && hasAdminApiSecret() && b.id) {
              const sb = getSupabaseClient();
              if (!sb) return;
              const { error } = await sb.rpc("admin_delete_booking", {
                p_secret: getSupabaseConfig().adminApiSecret,
                p_id: b.id,
              });
              if (error) {
                console.error(error);
                return;
              }
              await refreshAdminCloudData();
              return;
            }
            bookings = bookings.filter(function (x) {
              if (b.id != null && x.id != null) return x.id !== b.id;
              return x !== b;
            });
            saveBookings();
            renderAdminPanel();
          });
          actionTd.appendChild(removeBtn);
          tr.appendChild(actionTd);
          adminBookingsTableBody.appendChild(tr);
        });
    }
    const progressTabVisible = adminProgressTab && !adminProgressTab.classList.contains("hidden");
    if (
      progressTabVisible &&
      adminViewingStudent &&
      users[adminViewingStudent] &&
      adminStudentListWrap &&
      adminStudentDetail &&
      adminStudentDetailInner
    ) {
      adminStudentListWrap.classList.add("hidden");
      adminStudentDetail.classList.remove("hidden");
      renderAdminStudentDetail(adminViewingStudent);
    } else {
      if (adminViewingStudent && !users[adminViewingStudent]) adminViewingStudent = null;
      if (adminStudentListWrap) adminStudentListWrap.classList.remove("hidden");
      if (adminStudentDetail) adminStudentDetail.classList.add("hidden");
      adminStudentsTableBody.innerHTML = "";
      if (!adminStudentsFetched && !adminStudentsLoading) {
        void fetchAdminStudents();
      }
      if (adminStudentsLoading) {
        const loadingTr = document.createElement("tr");
        const loadingTd = document.createElement("td");
        loadingTd.colSpan = 6;
        loadingTd.textContent = I18n.t("admin_cloud_syncing");
        loadingTr.appendChild(loadingTd);
        adminStudentsTableBody.appendChild(loadingTr);
      } else if (adminStudentsError) {
        const errorTr = document.createElement("tr");
        const errorTd = document.createElement("td");
        errorTd.colSpan = 6;
        errorTd.style.color = "#b74848";
        errorTd.textContent = I18n.t("admin_cloud_fail_prefix") + " " + adminStudentsError;
        errorTr.appendChild(errorTd);
        adminStudentsTableBody.appendChild(errorTr);
      }
      const studentUsernames = adminStudentsLoading ? [] : Object.keys(users);
      studentUsernames.forEach(function (username) {
        const user = users[username];
        const stats = ensureStats(user);
        const tr = document.createElement("tr");
        const nameTd = document.createElement("td");
        nameTd.textContent = user.fullName || username;
        const userTd = document.createElement("td");
        userTd.textContent = username;
        const flashTd = document.createElement("td");
        flashTd.textContent =
          String(stats.flashcards.correct) +
          "/" +
          String(stats.flashcards.attempts) +
          " (" +
          formatPct(stats.flashcards.correct, stats.flashcards.attempts) +
          ")";
        const quizTd = document.createElement("td");
        quizTd.textContent = String(stats.quizSessions);
        const doneTd = document.createElement("td");
        doneTd.textContent = String(stats.completedExercises.length);
        const actionTd = document.createElement("td");
        const viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.className = "flashcard-btn";
        viewBtn.textContent = I18n.t("admin_student_view");
        viewBtn.addEventListener("click", function () {
          adminViewingStudent = username;
          renderAdminPanel();
        });
        const editNameBtn = document.createElement("button");
        editNameBtn.type = "button";
        editNameBtn.className = "flashcard-btn";
        editNameBtn.textContent = I18n.t("admin_edit_name");
        editNameBtn.addEventListener("click", function () {
          const next = window.prompt(
            I18n.t("admin_edit_name_prompt", { user: username }),
            user.fullName || username
          );
          if (!next) return;
          user.fullName = next.trim();
          saveUsers();
          renderAdminPanel();
        });
        const resetPassBtn = document.createElement("button");
        resetPassBtn.type = "button";
        resetPassBtn.className = "flashcard-btn";
        resetPassBtn.textContent = I18n.t("admin_reset_password");
        resetPassBtn.addEventListener("click", function () {
          const next = window.prompt(I18n.t("admin_reset_password_prompt", { user: username }));
          if (!next) return;
          user.password = next.trim();
          saveUsers();
        });
        actionTd.appendChild(viewBtn);
        actionTd.appendChild(editNameBtn);
        actionTd.appendChild(resetPassBtn);
        tr.appendChild(nameTd);
        tr.appendChild(userTd);
        tr.appendChild(flashTd);
        tr.appendChild(quizTd);
        tr.appendChild(doneTd);
        tr.appendChild(actionTd);
        adminStudentsTableBody.appendChild(tr);
      });
    }

    if (adminPaymentList) {
      adminPaymentList.innerHTML = "";
      paymentChecklist.forEach(function (item) {
        const li = document.createElement("li");
        li.className = "admin-payment-item";
        const left = document.createElement("div");
        left.className = "admin-payment-item__left";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = !!item.paid;
        cb.addEventListener("change", async function () {
          const nextPaid = cb.checked;
          if (isSupabaseConfigured() && hasAdminApiSecret()) {
            const sb = getSupabaseClient();
            if (!sb) return;
            const { error } = await sb.rpc("admin_set_payment_paid", {
              p_secret: getSupabaseConfig().adminApiSecret,
              p_id: item.id,
              p_paid: nextPaid,
            });
            if (error) {
              console.error(error);
              cb.checked = !nextPaid;
              return;
            }
            item.paid = nextPaid;
          } else {
            item.paid = nextPaid;
            savePayments();
          }
          renderAdminPanel();
        });
        const name = document.createElement("span");
        name.textContent =
          item.name + I18n.t(item.paid ? "admin_payment_paid_badge" : "admin_payment_unpaid_badge");
        left.appendChild(cb);
        left.appendChild(name);
        const owedWrap = document.createElement("label");
        owedWrap.className = "admin-payment-owed";
        const owedText = document.createElement("span");
        owedText.textContent = I18n.t("admin_payment_owed_short");
        const owedInput = document.createElement("input");
        owedInput.type = "number";
        owedInput.min = "0";
        owedInput.step = "0.01";
        owedInput.value = String(
          Number.isFinite(Number(item.owedAmount)) ? Number(item.owedAmount).toFixed(2) : "0.00"
        );
        owedInput.addEventListener("change", async function () {
          const nextAmount = Math.max(0, Number(owedInput.value || 0));
          owedInput.value = nextAmount.toFixed(2);
          if (isSupabaseConfigured() && hasAdminApiSecret() && item.id) {
            const sb = getSupabaseClient();
            if (!sb) return;
            const { error } = await sb.rpc("admin_set_payment_owed", {
              p_secret: getSupabaseConfig().adminApiSecret,
              p_id: item.id,
              p_owed_amount: nextAmount,
            });
            if (error) {
              console.error(error);
              owedInput.value = Number(item.owedAmount || 0).toFixed(2);
              return;
            }
            item.owedAmount = nextAmount;
          } else {
            item.owedAmount = nextAmount;
            savePayments();
          }
          renderAdminPanel();
        });
        owedWrap.appendChild(owedText);
        owedWrap.appendChild(owedInput);
        left.appendChild(owedWrap);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "flashcard-btn";
        remove.textContent = I18n.t("admin_payment_remove");
        remove.addEventListener("click", async function () {
          if (isSupabaseConfigured() && hasAdminApiSecret()) {
            const sb = getSupabaseClient();
            if (!sb) return;
            const { error } = await sb.rpc("admin_delete_payment", {
              p_secret: getSupabaseConfig().adminApiSecret,
              p_id: item.id,
            });
            if (error) {
              console.error(error);
              return;
            }
            await refreshAdminCloudData();
            return;
          }
          paymentChecklist = paymentChecklist.filter(function (x) {
            return x.id !== item.id;
          });
          savePayments();
          renderAdminPanel();
        });
        li.appendChild(left);
        li.appendChild(remove);
        adminPaymentList.appendChild(li);
      });
    }
    if (adminCloudRefreshBtn) {
      adminCloudRefreshBtn.classList.toggle(
        "hidden",
        !(adminUnlocked && isSupabaseConfigured() && hasAdminApiSecret())
      );
    }
  }

  if (adminStudentBackBtn) {
    adminStudentBackBtn.addEventListener("click", function () {
      adminViewingStudent = null;
      renderAdminPanel();
    });
  }

  function recordExerciseCompletion(level, topic) {
    const user = getActiveUser();
    if (!user) return { ok: false, reason: "auth" };
    const stats = ensureStats(user);
    const key = level + " - " + topic;
    if (stats.completedExercises.includes(key)) return { ok: false, reason: "exists" };
    stats.completedExercises.push(key);
    stats.exerciseCompletionLog.push({
      at: new Date().toISOString(),
      topic: key,
    });
    bumpLearningStreak(level);
    saveUsers();
    renderAccountPanel();
    return { ok: true };
  }

  function undoExerciseCompletion(level, topic) {
    const user = getActiveUser();
    if (!user) return { ok: false, reason: "auth" };
    const stats = ensureStats(user);
    const key = level + " - " + topic;
    const before = (stats.completedExercises || []).length;
    stats.completedExercises = (stats.completedExercises || []).filter(function (k) {
      return k !== key;
    });
    stats.exerciseCompletionLog = (stats.exerciseCompletionLog || []).filter(function (entry) {
      return !entry || entry.topic !== key;
    });
    if (stats.completedExercises.length === before) return { ok: false, reason: "missing" };
    saveUsers();
    renderAccountPanel();
    return { ok: true };
  }

  function recordFlashcardResult(wasCorrect, meta) {
    const user = getActiveUser();
    if (!user) return;
    const stats = ensureStats(user);
    stats.flashcards.attempts += 1;
    if (wasCorrect) stats.flashcards.correct += 1;
    if (meta && meta.level && meta.topic) {
      const dk = meta.level + "|" + meta.topic;
      if (!stats.flashcardsByDeck[dk]) {
        stats.flashcardsByDeck[dk] = { attempts: 0, correct: 0 };
      }
      stats.flashcardsByDeck[dk].attempts += 1;
      if (wasCorrect) stats.flashcardsByDeck[dk].correct += 1;
    }
    saveUsers();
  }

  function recordQuizSummary(level, mode, score, total) {
    const user = getActiveUser();
    if (!user) return;
    const stats = ensureStats(user);
    stats.quizSessions += 1;
    const pct = total ? Math.round((score / total) * 100) : 0;
    const key = level + " " + mode;
    stats.quizBest[key] = Math.max(stats.quizBest[key] || 0, pct);
    stats.quizSessionLog.push({
      at: new Date().toISOString(),
      level: level,
      mode: mode,
      score: score,
      total: total,
      pct: pct,
    });
    if (stats.quizSessionLog.length > 48) {
      stats.quizSessionLog = stats.quizSessionLog.slice(-48);
    }
    bumpLearningStreak(level);
    saveUsers();
    renderAccountPanel();
  }

  function refreshPasswordHint() {
    const intro = document.getElementById("content-password-intro");
    if (intro) intro.textContent = I18n.t("content_password_intro");
    if (!contentPasswordOverlay.classList.contains("hidden") && pendingLevel) {
      contentPasswordForLevel.textContent = I18n.t("content_opening", {
        level: I18n.t("level_" + pendingLevel),
      });
    }
  }

  /* ---------- Booking: payment plans (Stripe payment links) ---------- */

  // Set when a parent comes back from Stripe (/?paiement=pack). Read once, then the
  // query is removed from the address bar so a refresh doesn't show the message again.
  var paymentReturnPlan = (function () {
    try {
      const v = new URLSearchParams(window.location.search).get("paiement");
      if (v !== "pack") return "";
      const url = new URL(window.location.href);
      url.searchParams.delete("paiement");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      return v;
    } catch (err) {
      return "";
    }
  })();

  function paymentLinks() {
    const cfg = window.ANDRONICUS_PAYMENTS || {};
    return {
      pack: String(cfg.classPackLink || "").trim(),
    };
  }

  /** Adds the parent's email from the booking form, if typed, so Stripe pre-fills it. */
  function withPrefilledEmail(url) {
    const emailInput = document.getElementById("booking-parent-email");
    const email = emailInput ? String(emailInput.value || "").trim() : "";
    if (!url || !email || email.indexOf("@") < 1) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "prefilled_email=" + encodeURIComponent(email);
  }

  /** A pay button only works once its "I understand" box is ticked and its Stripe link is set. */
  function renderPaymentPlans() {
    const root = document.getElementById("pay-plans");
    if (!root) return;
    const links = paymentLinks();
    ["pack"].forEach(function (plan) {
      const btn = root.querySelector('[data-pay="' + plan + '"]');
      const box = root.querySelector('.pay-confirm[data-for="' + plan + '"]');
      const hint = root.querySelector('[data-hint="' + plan + '"]');
      if (!btn || !box) return;
      const hasLink = !!links[plan];
      const ready = hasLink && box.checked;
      btn.classList.toggle("is-disabled", !ready);
      btn.setAttribute("aria-disabled", ready ? "false" : "true");
      btn.setAttribute("href", ready ? withPrefilledEmail(links[plan]) : "#");
      box.disabled = !hasLink;
      if (hint) hint.textContent = !hasLink ? I18n.t("pay_soon") : box.checked ? "" : I18n.t("pay_tick_first");
    });
  }

  function initPaymentPlans() {
    const root = document.getElementById("pay-plans");
    if (!root) return;
    root.addEventListener("change", function (e) {
      if (e.target && e.target.classList.contains("pay-confirm")) renderPaymentPlans();
    });
    root.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-pay]");
      if (!btn) return;
      if (btn.getAttribute("aria-disabled") === "true") {
        e.preventDefault();
        const plan = btn.getAttribute("data-pay");
        const box = root.querySelector('.pay-confirm[data-for="' + plan + '"]');
        if (box && !box.disabled) box.focus();
        return;
      }
      // Refresh the link at click time so a just-typed email is included
      btn.setAttribute("href", withPrefilledEmail(paymentLinks()[btn.getAttribute("data-pay")]));
    });
    const emailInput = document.getElementById("booking-parent-email");
    if (emailInput) emailInput.addEventListener("change", renderPaymentPlans);

    // Back from Stripe: the payment link redirects to /?paiement=pack
    if (paymentReturnPlan) {
      const msg = document.getElementById("pay-return");
      if (msg) {
        msg.textContent = I18n.t("pay_return_pack");
        msg.classList.remove("hidden");
      }
    }
    renderPaymentPlans();
  }

  initPaymentPlans();

  window.addEventListener("andronicus:langchange", function () {
    renderPaymentPlans();
    I18n.apply();
    refreshStaticPageCopy();
    buildBookingCalendar();
    refreshPasswordHint();
    syncPasswordToggleAria();
    refreshAllLandingCardProgress();
    renderAccountPanel();
    if (adminUnlocked) renderAdminPanel();
    learningToolsLangRefreshers.forEach(function (fn) {
      try {
        fn();
      } catch (err) {
        console.error(err);
      }
    });
    updateContentBreadcrumb();
  });

  /* Phones: the language pill slides away while scrolling down and comes back on scrolling up,
     so it never sits on top of the text being read. */
  (function () {
    let lastY = window.scrollY;
    let ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          const y = window.scrollY;
          if (Math.abs(y - lastY) > 6) {
            document.body.classList.toggle("scrolling-down", y > lastY && y > 80);
            lastY = y;
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  })();

  function setContentPanelOpen(on) {
    document.body.classList.toggle("content-panel-open", on);
    syncVocabZone();
  }

  /* Which course is open in Learn a language: "en" (English for French speakers),
     "fr" (French for English speakers) or null on the language picker.
     The French course is for English speakers, so its screens switch to English;
     leaving it switches the site back to French if that's what it was showing. */
  function setActiveCourse(course) {
    activeCourse = course === "en" || course === "fr" ? course : null;
    const courseChanged = I18n.setCourse(activeCourse === "fr" ? "fr" : "en");
    if (activeCourse === "fr" && I18n.getLang() === "fr") {
      rememberAutoEnglishUi(true);
      I18n.setLang("en");
      return;
    }
    if (activeCourse !== "fr" && autoEnglishUi) {
      rememberAutoEnglishUi(false);
      if (I18n.getLang() === "en") {
        I18n.setLang("fr");
        return;
      }
    }
    if (courseChanged) window.dispatchEvent(new CustomEvent("andronicus:langchange"));
  }

  function showLanguagePicker() {
    pendingLevel = null;
    if (languagePicker) languagePicker.classList.remove("hidden");
    levelPicker.classList.add("hidden");
    contentPasswordOverlay.classList.add("hidden");
    document.querySelectorAll(".level-article").forEach((el) => el.classList.add("hidden"));
    document.body.removeAttribute("data-open-level");
    document.querySelectorAll(".btn-level").forEach((b) => b.classList.remove("is-active"));
    resetAllLearningHubsToLanding();
    saveLearnPos(null);
    setActiveCourse(null);
    updateContentBreadcrumb();
  }

  function showLevelPicker(course) {
    if (course !== "en" && course !== "fr") course = activeCourse || "en";
    pendingLevel = null;
    if (languagePicker) languagePicker.classList.add("hidden");
    levelPicker.querySelectorAll(".level-buttons[data-course]").forEach(function (group) {
      group.classList.toggle("hidden", group.getAttribute("data-course") !== course);
    });
    levelPicker.classList.remove("hidden");
    contentPasswordOverlay.classList.add("hidden");
    contentPasswordInput.value = "";
    contentPasswordError.classList.add("hidden");
    document.querySelectorAll(".level-article").forEach((el) => el.classList.add("hidden"));
    document.body.removeAttribute("data-open-level");
    document.querySelectorAll(".btn-level").forEach((b) => b.classList.remove("is-active"));
    resetAllLearningHubsToLanding();
    saveLearnPos({ course: course });
    setActiveCourse(course);
    updateContentBreadcrumb();
  }

  function getVisibleTopLevelPanel() {
    if (panelHome && !panelHome.classList.contains("hidden")) {
      return panelHome;
    }
    for (let i = 0; i < panels.length; i++) {
      if (!panels[i].classList.contains("hidden")) return panels[i];
    }
    return null;
  }

  const PANEL_FADE_MS = 150;
  let panelTransitioning = false;

  function transitionTopLevelPanel(applyView) {
    if (panelTransitioning) return;
    const current = getVisibleTopLevelPanel();
    if (!current) {
      applyView();
      return;
    }
    panelTransitioning = true;
    current.classList.add("panel--fading");
    setTimeout(function () {
      current.classList.remove("panel--fading");
      applyView();
      const next = getVisibleTopLevelPanel();
      if (!next) {
        panelTransitioning = false;
        return;
      }
      next.classList.add("panel--fading");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          next.classList.remove("panel--fading");
          panelTransitioning = false;
        });
      });
    }, PANEL_FADE_MS);
  }

  /* ---------- Browser history: Back/Forward move between sections ---------- */
  var restoringHistory = false;
  var HISTORY_DEEP_LINK_SKIP = ["admin", "teacher"];

  function sectionUrl(id) {
    const base = window.location.pathname + window.location.search;
    return id && id !== "home" ? base + "#" + id : base;
  }

  function recordSection(id) {
    if (restoringHistory) return;
    try {
      const current = window.history.state && window.history.state.andronicusSection;
      if (current === id) return;
      window.history.pushState({ andronicusSection: id }, "", sectionUrl(id));
    } catch (e) {}
  }

  window.addEventListener("popstate", function (e) {
    let id = e.state && e.state.andronicusSection;
    if (!id) {
      const hash = (window.location.hash || "").replace("#", "");
      id = hash && document.getElementById("panel-" + hash) ? hash : "home";
    }
    restoringHistory = true;
    try {
      if (id === "home") showHome();
      else openSection(id);
    } finally {
      restoringHistory = false;
    }
  });

  function showHome(animate) {
    const alreadyHome = getVisibleTopLevelPanel() === panelHome;
    if (!alreadyHome) recordSection("home");
    if (animate !== false && alreadyHome) {
      animate = false;
    }

    function applyHomeView() {
      panelHome.classList.remove("hidden");
      panels.forEach((p) => p.classList.add("hidden"));
      document.body.classList.remove("section-open");
      mainNav.classList.remove("hidden");
      btnHome.classList.add("hidden");
      setContentPanelOpen(false);
      resetContentPanel();
      updateMobileNav("home");
    }

    if (animate === false) {
      applyHomeView();
      return;
    }
    transitionTopLevelPanel(applyHomeView);
  }

  var historyInitialised = false;

  /** Shows the section the current history entry points at, without adding entries. */
  function syncViewToHistory() {
    const id = (window.history.state && window.history.state.andronicusSection) || "home";
    restoringHistory = true;
    try {
      if (id === "home" || HISTORY_DEEP_LINK_SKIP.indexOf(id) !== -1) showHome(false);
      else openSection(id, false);
    } finally {
      restoringHistory = false;
    }
  }

  function forceInitialHomeView() {
    if (historyInitialised) {
      syncViewToHistory();
      return;
    }
    historyInitialised = true;
    if (paymentReturnPlan) {
      try {
        window.history.replaceState({ andronicusSection: "home" }, "", sectionUrl("home"));
      } catch (e) {}
      openSection("booking", false);
      const msg = document.getElementById("pay-return");
      if (msg) {
        requestAnimationFrame(function () {
          msg.scrollIntoView({ block: "center" });
        });
      }
      return;
    }
    // Start the history at the home page, then open a linked section (#booking etc.)
    const startHash = (window.location.hash || "").replace("#", "");
    try {
      window.history.replaceState({ andronicusSection: "home" }, "", sectionUrl("home"));
    } catch (e) {}
    showHome(false);
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    if (
      startHash &&
      HISTORY_DEEP_LINK_SKIP.indexOf(startHash) === -1 &&
      document.getElementById("panel-" + startHash)
    ) {
      openSection(startHash, false);
    }
  }

  function resetContentPanel() {
    showLanguagePicker();
  }

  function openSection(id, animate) {
    const target = id === "home" ? panelHome : document.getElementById("panel-" + id);
    if (!target) return;
    if (getVisibleTopLevelPanel() === target) return;
    recordSection(id);

    function applySectionView() {
      setContentPanelOpen(id === "content");
      // Lets phones shrink the big header while About, Booking, Account… are open.
      document.body.classList.toggle("section-open", id !== "home");
      panelHome.classList.add("hidden");
      panels.forEach((p) => {
        p.classList.toggle("hidden", p.id !== "panel-" + id);
      });
      mainNav.classList.add("hidden");
      btnHome.classList.remove("hidden");

      if (id === "content") {
        window.scrollTo({ top: 0, behavior: "instant" });
        resetContentPanel();
      }
      if (id === "account") {
        renderAccountPanel();
      }
      if (id === "admin") {
        renderAdminPanel();
      }
      if (id === "teacher") {
        renderTeacherPanel();
      }
      if (id === "booking") {
        if (bookingForm) bookingForm.classList.remove("hidden");
        if (bookingSuccess) bookingSuccess.classList.add("hidden");
        if (bookingSubmitError) {
          bookingSubmitError.textContent = "";
          bookingSubmitError.classList.add("hidden");
        }
        if (bookingSuccessWarning) {
          bookingSuccessWarning.textContent = "";
          bookingSuccessWarning.classList.add("hidden");
        }
      }
      updateMobileNav(MOBILE_NAV_SECTIONS.includes(id) ? id : null);
    }

    if (animate === false) {
      applySectionView();
      return;
    }
    transitionTopLevelPanel(applySectionView);
  }

  mainNav.addEventListener("click", (e) => {
    const card = e.target.closest("[data-section]");
    if (!card) return;
    openSection(card.getAttribute("data-section"));
  });

  /** The single back arrow: steps back one level from wherever the user is. */
  function goBackOneStep() {
    const contentPanel = document.getElementById("panel-content");
    if (contentPanel && getVisibleTopLevelPanel() === contentPanel) {
      const article = contentPanel.querySelector(".level-article:not(.hidden)");
      if (article) {
        const lessonBack = article.querySelector(".lh-lesson-view__back");
        if (lessonBack && !lessonBack.closest(".hidden, .is-hidden-panel")) {
          lessonBack.click();
          return;
        }
        const menuBack = article.querySelector(".lh-back-to-menu:not(.hidden)");
        if (menuBack && !menuBack.closest(".hidden")) {
          menuBack.click();
          return;
        }
        window.scrollTo({ top: 0, behavior: "instant" });
        showLevelPicker();
        return;
      }
      if (!levelPicker.classList.contains("hidden")) {
        window.scrollTo({ top: 0, behavior: "instant" });
        showLanguagePicker();
        return;
      }
    }
    showHome();
  }

  btnHome.addEventListener("click", goBackOneStep);

  if (mobileBottomNav) {
    mobileBottomNav.addEventListener("click", function (e) {
      const btn = e.target.closest(".mobile-bottom-nav__btn");
      if (!btn) return;
      const section = btn.getAttribute("data-section");
      if (section === "home") showHome();
      else openSection(section);
    });
  }

  const btnHomeContactBooking = document.getElementById("btn-home-contact-booking");
  if (btnHomeContactBooking) {
    btnHomeContactBooking.addEventListener("click", function () {
      openSection("booking");
    });
  }

  const btnProcessOpenBooking = document.getElementById("btn-process-open-booking");
  if (btnProcessOpenBooking) {
    btnProcessOpenBooking.addEventListener("click", function () {
      openSection("booking");
    });
  }

  if (accountRegisterForm) {
    accountRegisterForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = (document.getElementById("account-register-name").value || "").trim();
      const fullName = (document.getElementById("account-register-fullname").value || "").trim();
      const pass = (document.getElementById("account-register-password").value || "").trim();
      if (!name || !pass || !fullName) {
        setAuthFeedback(I18n.t("account_err_register_fields"), true);
        return;
      }
      if (users[name]) {
        setAuthFeedback(I18n.t("account_err_register_exists"), true);
        return;
      }
      users[name] = { fullName: fullName, password: pass, stats: {} };
      saveUsers();
      await upsertCloudUser(name, users[name]);
      activeUsername = name;
      persistActiveUser();
      setAuthFeedback(I18n.t("account_ok_register"), false);
      renderAccountPanel();
      refreshAllLandingCardProgress();
      refreshAllHomeworkPanels();
      accountRegisterForm.reset();
      syncPasswordToggleAria();
    });
  }

  if (accountLoginForm) {
    accountLoginForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = (document.getElementById("account-login-name").value || "").trim();
      const pass = (document.getElementById("account-login-password").value || "").trim();
      let localUser = users[name];
      if (!localUser || localUser.password !== pass) {
        const cloudUser = await fetchCloudUser(name, pass);
        if (cloudUser) {
          users[name] = cloudUser;
          localUser = cloudUser;
          saveUsers();
        }
      }
      if (!localUser || localUser.password !== pass) {
        setAuthFeedback(I18n.t("account_err_login"), true);
        return;
      }
      activeUsername = name;
      persistActiveUser();
      const latestCloudUser = await fetchCloudUser(name, pass);
      if (latestCloudUser) {
        users[name] = keepFurthestVocabPath(users[name], latestCloudUser);
        saveUsers();
      } else {
        scheduleActiveUserCloudSync();
      }
      setAuthFeedback(I18n.t("account_ok_login"), false);
      renderAccountPanel();
      refreshAllLandingCardProgress();
      refreshAllHomeworkPanels();
      accountLoginForm.reset();
      syncPasswordToggleAria();
    });
  }

  if (accountLogoutBtn) {
    accountLogoutBtn.addEventListener("click", function () {
      activeUsername = null;
      persistActiveUser();
      setAuthFeedback("", false);
      renderAccountPanel();
      refreshAllLandingCardProgress();
      refreshAllHomeworkPanels();
    });
  }

  if (adminLoginBtn) {
    adminLoginBtn.addEventListener("click", function () {
      const val = (adminPasswordInput.value || "").trim();
      if (val !== ADMIN_PASSWORD) {
        adminLoginFeedback.textContent = I18n.t("admin_login_fail");
        adminLoginFeedback.classList.remove("hidden");
        return;
      }
      adminUnlocked = true;
      adminLoginFeedback.classList.add("hidden");
      refreshAdminCloudData();
    });
  }

  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener("click", function () {
      adminUnlocked = false;
      adminViewingStudent = null;
      adminWriting = { loading: false, loaded: false, error: "", rows: [], filter: "todo", openId: null, dirty: false };
      adminPoints = { loading: false, loaded: false, error: "", awards: [], flash: "" };
      if (adminPasswordInput) adminPasswordInput.value = "";
      renderAdminPanel();
    });
  }

  /* ---------- Admin: prepaid class credits (filled by Stripe payments) ---------- */

  var adminCredits = { loading: false, loaded: false, rows: [], error: "" };

  async function fetchAdminCredits() {
    if (!adminUnlocked || adminCredits.loading) return;
    if (!isSupabaseConfigured() || !hasAdminApiSecret()) {
      adminCredits.error = I18n.t("admin_credits_no_cloud");
      adminCredits.loaded = true;
      renderAdminCredits();
      return;
    }
    const sb = getSupabaseClient();
    if (!sb) return;
    adminCredits.loading = true;
    try {
      const { data, error } = await sb.rpc("admin_list_class_credits", {
        p_secret: getSupabaseConfig().adminApiSecret,
      });
      if (error) throw error;
      adminCredits.rows = data || [];
      adminCredits.error = "";
    } catch (err) {
      adminCredits.error = isMissingFunctionError(err)
        ? I18n.t("admin_credits_missing_sql")
        : I18n.t("admin_cloud_fail_prefix") + " " + (err.message || String(err));
      if (!isMissingFunctionError(err)) console.error(err);
    }
    adminCredits.loading = false;
    adminCredits.loaded = true;
    renderAdminCredits();
  }

  async function adminCreditsCall(fn, params) {
    const sb = getSupabaseClient();
    if (!sb) return false;
    const { error } = await sb.rpc(fn, Object.assign({ p_secret: getSupabaseConfig().adminApiSecret }, params));
    if (error) {
      console.error(error);
      adminCredits.error = I18n.t("admin_cloud_fail_prefix") + " " + (error.message || String(error));
      renderAdminCredits();
      return false;
    }
    return true;
  }

  async function setAdminCredit(row, value) {
    const prev = row.classes_owed;
    row.classes_owed = value;
    renderAdminCredits();
    const ok = await adminCreditsCall("admin_set_class_credits", { p_id: row.id, p_classes: value });
    if (!ok) {
      row.classes_owed = prev;
      renderAdminCredits();
    }
  }

  function renderAdminCredits() {
    const host = document.getElementById("admin-credits-content");
    if (!host || !adminUnlocked) return;
    if (adminCreditsTab && adminCreditsTab.classList.contains("hidden")) return;
    host.innerHTML = "";

    const card = document.createElement("div");
    card.className = "account-card account-card--admin admin-credits";
    const h = document.createElement("h3");
    h.textContent = I18n.t("admin_credits_heading");
    card.appendChild(h);
    const intro = document.createElement("p");
    intro.className = "field-hint";
    intro.textContent = I18n.t("admin_credits_intro");
    card.appendChild(intro);

    if (adminCredits.error) {
      const err = document.createElement("p");
      err.className = "form-error";
      err.textContent = adminCredits.error;
      card.appendChild(err);
    }

    if (!adminCredits.loaded) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("admin_credits_loading");
      card.appendChild(p);
    } else if (!adminCredits.rows.length && !adminCredits.error) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("admin_credits_empty");
      card.appendChild(p);
    }

    const list = document.createElement("ul");
    list.className = "admin-credits__list";
    adminCredits.rows.forEach(function (row) {
      const owed = Number(row.classes_owed) || 0;
      const li = document.createElement("li");
      li.className = "admin-credits__row" + (owed <= 0 ? " is-empty" : owed === 1 ? " is-low" : "");

      const info = document.createElement("div");
      info.className = "admin-credits__info";
      const name = document.createElement("strong");
      name.className = "admin-credits__name";
      name.textContent = row.student_name;
      info.appendChild(name);
      const meta = document.createElement("span");
      meta.className = "admin-credits__meta small-print";
      const bits = [];
      if (row.parent_email) bits.push(row.parent_email);
      if (Number(row.total_purchased) > 0) bits.push(I18n.t("admin_credits_total") + " " + row.total_purchased);
      if (row.last_payment_at) {
        bits.push(I18n.t("admin_credits_last_paid") + " " + new Date(row.last_payment_at).toLocaleDateString());
      }
      meta.textContent = bits.join(" · ");
      info.appendChild(meta);
      li.appendChild(info);

      const ctrl = document.createElement("div");
      ctrl.className = "admin-credits__ctrl";
      const minus = document.createElement("button");
      minus.type = "button";
      minus.className = "admin-credits__step";
      minus.textContent = "−1";
      minus.setAttribute("aria-label", I18n.t("admin_credits_minus") + " " + row.student_name);
      minus.addEventListener("click", function () {
        void setAdminCredit(row, owed - 1);
      });
      const count = document.createElement("input");
      count.type = "number";
      count.className = "admin-credits__count";
      count.value = String(owed);
      count.setAttribute("aria-label", I18n.t("admin_credits_owed") + " " + row.student_name);
      count.addEventListener("change", function () {
        const v = parseInt(count.value, 10);
        if (Number.isFinite(v) && v !== owed) void setAdminCredit(row, v);
        else count.value = String(owed);
      });
      const plus = document.createElement("button");
      plus.type = "button";
      plus.className = "admin-credits__step";
      plus.textContent = "+1";
      plus.setAttribute("aria-label", I18n.t("admin_credits_plus") + " " + row.student_name);
      plus.addEventListener("click", function () {
        void setAdminCredit(row, owed + 1);
      });
      const label = document.createElement("span");
      label.className = "admin-credits__label small-print";
      label.textContent = owed < 0 ? I18n.t("admin_credits_owes") : I18n.t("admin_credits_left");
      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn-text admin-credits__del";
      del.textContent = I18n.t("admin_credits_delete");
      del.addEventListener("click", async function () {
        if (!window.confirm(I18n.t("admin_credits_delete_confirm") + " " + row.student_name + " ?")) return;
        if (await adminCreditsCall("admin_delete_class_credit", { p_id: row.id })) {
          adminCredits.rows = adminCredits.rows.filter(function (r) {
            return r.id !== row.id;
          });
          renderAdminCredits();
        }
      });
      ctrl.appendChild(minus);
      ctrl.appendChild(count);
      ctrl.appendChild(plus);
      ctrl.appendChild(label);
      ctrl.appendChild(del);
      li.appendChild(ctrl);
      list.appendChild(li);
    });
    card.appendChild(list);

    // Add a student by hand (e.g. someone who paid in cash)
    const form = document.createElement("form");
    form.className = "admin-credits__add";
    const nameIn = document.createElement("input");
    nameIn.type = "text";
    nameIn.required = true;
    nameIn.placeholder = I18n.t("admin_credits_add_name");
    const numIn = document.createElement("input");
    numIn.type = "number";
    numIn.value = "0";
    numIn.setAttribute("aria-label", I18n.t("admin_credits_owed"));
    const addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.className = "btn-primary";
    addBtn.textContent = I18n.t("admin_credits_add_btn");
    form.appendChild(nameIn);
    form.appendChild(numIn);
    form.appendChild(addBtn);
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const n = nameIn.value.trim();
      if (!n) return;
      const ok = await adminCreditsCall("admin_add_class_credit_student", {
        p_name: n,
        p_classes: parseInt(numIn.value, 10) || 0,
      });
      if (ok) void fetchAdminCredits();
    });
    card.appendChild(form);

    host.appendChild(card);
  }

  if (adminTabs.length) {
    adminTabs.forEach(function (tabBtn) {
      tabBtn.addEventListener("click", function () {
        const tab = tabBtn.getAttribute("data-admin-tab");
        if (
          tab !== "writing" &&
          adminWriting.dirty &&
          !window.confirm(I18n.t("admin_writing_unsaved_confirm"))
        ) {
          return;
        }
        if (tab !== "writing") {
          adminWriting.openId = null;
          adminWriting.dirty = false;
        }
        if (tab !== "progress") adminViewingStudent = null;
        adminTabs.forEach(function (b) {
          b.classList.toggle("is-active", b === tabBtn);
        });
        if (adminAccountsTab) adminAccountsTab.classList.toggle("hidden", tab !== "accounts");
        if (adminBookingsTab) adminBookingsTab.classList.toggle("hidden", tab !== "bookings");
        if (adminProgressTab) adminProgressTab.classList.toggle("hidden", tab !== "progress");
        if (adminPaymentsTab) adminPaymentsTab.classList.toggle("hidden", tab !== "payments");
        if (adminLeaderboardTab) adminLeaderboardTab.classList.toggle("hidden", tab !== "leaderboard");
        if (adminPlannerTab)     adminPlannerTab.classList.toggle("hidden",     tab !== "planner");
        if (adminWritingTab)     adminWritingTab.classList.toggle("hidden",     tab !== "writing");
        if (adminPointsTab)      adminPointsTab.classList.toggle("hidden",      tab !== "points");
        if (adminCreditsTab)     adminCreditsTab.classList.toggle("hidden",     tab !== "credits");
        if (tab === "credits") {
          renderAdminCredits();
          void fetchAdminCredits();
        }
        if (tab === "points") {
          renderAdminPoints();
          if (!adminStudentsFetched && !adminStudentsLoading) void fetchAdminStudents();
          void fetchAdminPoints();
        }
        if (tab === "accounts") {
          renderAdminAccounts();
          void fetchAdminAccounts();
        }
        if (tab === "leaderboard") renderAdminLeaderboard();
        if (tab === "planner")     renderAdminPlanner();
        if (tab === "writing") {
          renderAdminWriting();
          void fetchAdminWriting();
          void fetchAdminPoints();
        }
      });
    });
  }

  if (adminPaymentForm) {
    adminPaymentForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = (adminPaymentNameInput.value || "").trim();
      const owedAmount = Math.max(0, Number((adminPaymentOwedInput && adminPaymentOwedInput.value) || 0));
      if (!name) return;
      if (isSupabaseConfigured() && hasAdminApiSecret()) {
        const sb = getSupabaseClient();
        if (!sb) return;
        let addError = null;
        const addWithAmount = await sb.rpc("admin_add_payment", {
          p_secret: getSupabaseConfig().adminApiSecret,
          p_name: name,
          p_owed_amount: owedAmount,
        });
        addError = addWithAmount.error || null;
        if (addError) {
          const fallback = await sb.rpc("admin_add_payment", {
            p_secret: getSupabaseConfig().adminApiSecret,
            p_name: name,
          });
          addError = fallback.error || null;
          if (!addError && owedAmount > 0 && fallback.data) {
            const setRes = await sb.rpc("admin_set_payment_owed", {
              p_secret: getSupabaseConfig().adminApiSecret,
              p_id: fallback.data,
              p_owed_amount: owedAmount,
            });
            if (setRes.error) addError = setRes.error;
          }
        }
        if (addError) {
          console.error(addError);
          return;
        }
        adminPaymentForm.reset();
        if (adminPaymentOwedInput) adminPaymentOwedInput.value = "0";
        await refreshAdminCloudData();
        return;
      }
      paymentChecklist.push({
        id: Date.now() + Math.random(),
        name: name,
        paid: false,
        owedAmount: owedAmount,
      });
      savePayments();
      adminPaymentForm.reset();
      if (adminPaymentOwedInput) adminPaymentOwedInput.value = "0";
      renderAdminPanel();
    });
  }

  if (adminCloudRefreshBtn) {
    adminCloudRefreshBtn.addEventListener("click", function () {
      refreshAdminCloudData();
    });
  }

  /* ---------- Teachers: admin "Students & teachers" tab + teacher area ---------- */
  const adminAccountsTab = document.getElementById("admin-accounts-tab");
  const adminAccountsContent = document.getElementById("admin-accounts-content");
  const adminAccounts = { list: [], loading: false, error: "", fetched: false, query: "" };

  function levelLabel(lvl) {
    const v = String(lvl || "");
    if (!v) return I18n.t("admin_table_empty");
    const base = v.replace(/^fr-/, "");
    const label = I18n.t("level_" + base);
    const shown = label === "level_" + base ? v : label;
    return v.indexOf("fr-") === 0 ? shown + " (FR)" : shown;
  }

  async function fetchAdminAccounts() {
    if (!adminUnlocked || adminAccounts.loading) return;
    const sb = getSupabaseClient();
    if (!sb || !hasAdminApiSecret()) {
      adminAccounts.error = I18n.t("teacher_cloud_needed");
      adminAccounts.fetched = true;
      renderAdminAccounts();
      return;
    }
    adminAccounts.loading = true;
    adminAccounts.error = "";
    renderAdminAccounts();
    try {
      const { data, error } = await sb.rpc("admin_list_accounts", {
        p_secret: getSupabaseConfig().adminApiSecret,
      });
      if (error) throw error;
      adminAccounts.list = Array.isArray(data) ? data : [];
    } catch (err) {
      console.error(err);
      adminAccounts.error = err && err.message ? err.message : String(err);
    }
    adminAccounts.loading = false;
    adminAccounts.fetched = true;
    renderAdminAccounts();
  }

  async function adminAccountsRpc(fn, params) {
    const sb = getSupabaseClient();
    if (!sb) return false;
    const { error } = await sb.rpc(
      fn,
      Object.assign({ p_secret: getSupabaseConfig().adminApiSecret }, params)
    );
    if (error) {
      console.error(error);
      window.alert(I18n.t("teacher_action_failed") + " " + (error.message || ""));
      return false;
    }
    await fetchAdminAccounts();
    return true;
  }

  function askTeacherPassword(name) {
    const pw = window.prompt(I18n.t("teacher_set_password_prompt", { name: name }));
    if (pw == null) return null;
    const clean = pw.trim();
    if (clean.length < 3) {
      window.alert(I18n.t("teacher_password_too_short"));
      return null;
    }
    return clean;
  }

  function renderAdminAccounts() {
    if (!adminAccountsContent) return;
    adminAccountsContent.innerHTML = "";
    const card = document.createElement("div");
    card.className = "account-card account-card--admin";

    const h = document.createElement("h3");
    h.textContent = I18n.t("admin_accounts_heading");
    card.appendChild(h);
    const intro = document.createElement("p");
    intro.className = "field-hint";
    intro.textContent = I18n.t("admin_accounts_intro");
    card.appendChild(intro);

    const search = document.createElement("input");
    search.type = "search";
    search.className = "admin-accounts-search";
    search.placeholder = I18n.t("admin_accounts_search_ph");
    search.setAttribute("aria-label", I18n.t("admin_accounts_search_ph"));
    search.value = adminAccounts.query;
    card.appendChild(search);

    if (adminAccounts.loading || adminAccounts.error) {
      const status = document.createElement("p");
      status.className = "field-hint";
      if (adminAccounts.error) {
        status.style.color = "#b74848";
        status.textContent = I18n.t("admin_cloud_fail_prefix") + " " + adminAccounts.error;
      } else {
        status.textContent = I18n.t("admin_cloud_syncing");
      }
      card.appendChild(status);
    }

    const teachers = adminAccounts.list.filter(function (a) {
      return a.role === "teacher";
    });

    const scroll = document.createElement("div");
    scroll.className = "table-scroll";
    const table = document.createElement("table");
    table.className = "admin-table admin-accounts-table";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    [
      "admin_col_name",
      "admin_col_username",
      "admin_col_level",
      "admin_accounts_col_role",
      "admin_accounts_col_teacher",
      "admin_col_actions",
    ].forEach(function (key) {
      const th = document.createElement("th");
      th.textContent = I18n.t(key);
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");

    if (adminAccounts.fetched && !adminAccounts.loading && !adminAccounts.list.length && !adminAccounts.error) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 6;
      td.textContent = I18n.t("admin_accounts_empty");
      tr.appendChild(td);
      tbody.appendChild(tr);
    }

    adminAccounts.list.forEach(function (acc) {
      const isTeacher = acc.role === "teacher";
      const name = acc.full_name || acc.username;
      const tr = document.createElement("tr");
      tr.setAttribute("data-search", (acc.full_name + " " + acc.username).toLowerCase());
      if (isTeacher) tr.className = "admin-accounts-row--teacher";

      const nameTd = document.createElement("td");
      nameTd.textContent = name;
      const userTd = document.createElement("td");
      userTd.textContent = acc.username;
      const levelTd = document.createElement("td");
      levelTd.textContent = isTeacher ? I18n.t("admin_table_empty") : levelLabel(acc.level);

      const roleTd = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "role-badge" + (isTeacher ? " role-badge--teacher" : "");
      badge.textContent = I18n.t(isTeacher ? "admin_accounts_role_teacher" : "admin_accounts_role_student");
      roleTd.appendChild(badge);

      const teacherTd = document.createElement("td");
      if (isTeacher) {
        const count = adminAccounts.list.filter(function (a) {
          return a.teacher_username === acc.username;
        }).length;
        teacherTd.textContent = I18n.t("admin_accounts_student_count", { n: count });
      } else {
        const select = document.createElement("select");
        select.className = "admin-accounts-select";
        select.setAttribute("aria-label", I18n.t("admin_accounts_col_teacher") + " – " + name);
        const none = document.createElement("option");
        none.value = "";
        none.textContent = I18n.t("admin_accounts_no_teacher");
        select.appendChild(none);
        teachers.forEach(function (t) {
          const opt = document.createElement("option");
          opt.value = t.username;
          opt.textContent = t.full_name || t.username;
          select.appendChild(opt);
        });
        select.value = acc.teacher_username || "";
        select.disabled = !teachers.length;
        select.addEventListener("change", function () {
          select.disabled = true;
          void adminAccountsRpc("admin_assign_teacher", {
            p_student: acc.username,
            p_teacher: select.value,
          }).then(function (ok) {
            if (!ok) renderAdminAccounts();
          });
        });
        teacherTd.appendChild(select);
      }

      const actionTd = document.createElement("td");
      if (isTeacher) {
        const pwBtn = document.createElement("button");
        pwBtn.type = "button";
        pwBtn.className = "flashcard-btn";
        pwBtn.textContent = I18n.t("admin_accounts_change_password");
        pwBtn.addEventListener("click", function () {
          const pw = askTeacherPassword(name);
          if (!pw) return;
          void adminAccountsRpc("admin_make_teacher", { p_username: acc.username, p_password: pw }).then(
            function (ok) {
              if (ok) window.alert(I18n.t("admin_accounts_password_changed", { name: name }));
            }
          );
        });
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "flashcard-btn";
        removeBtn.textContent = I18n.t("admin_accounts_remove_teacher");
        removeBtn.addEventListener("click", function () {
          if (!window.confirm(I18n.t("admin_accounts_remove_confirm", { name: name }))) return;
          void adminAccountsRpc("admin_remove_teacher", { p_username: acc.username });
        });
        actionTd.appendChild(pwBtn);
        actionTd.appendChild(removeBtn);
      } else {
        const makeBtn = document.createElement("button");
        makeBtn.type = "button";
        makeBtn.className = "flashcard-btn";
        makeBtn.textContent = I18n.t("admin_accounts_make_teacher");
        makeBtn.addEventListener("click", function () {
          const pw = askTeacherPassword(name);
          if (!pw) return;
          void adminAccountsRpc("admin_make_teacher", { p_username: acc.username, p_password: pw }).then(
            function (ok) {
              if (ok) window.alert(I18n.t("admin_accounts_now_teacher", { name: name, user: acc.username }));
            }
          );
        });
        actionTd.appendChild(makeBtn);
      }

      [nameTd, userTd, levelTd, roleTd, teacherTd, actionTd].forEach(function (td) {
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    scroll.appendChild(table);
    card.appendChild(scroll);
    adminAccountsContent.appendChild(card);

    function applyFilter() {
      const q = adminAccounts.query.trim().toLowerCase();
      tbody.querySelectorAll("tr[data-search]").forEach(function (row) {
        row.classList.toggle("hidden", !!q && row.getAttribute("data-search").indexOf(q) === -1);
      });
    }
    search.addEventListener("input", function () {
      adminAccounts.query = search.value;
      applyFilter();
    });
    applyFilter();
  }

  /* ---- Teacher area ---- */
  const TEACHER_SESSION_KEY = "andronicus_teacher_session";
  const teacherCornerBtn = document.getElementById("teacher-corner-btn");
  const teacherLoginForm = document.getElementById("teacher-login-form");
  const teacherLoginName = document.getElementById("teacher-login-name");
  const teacherLoginPassword = document.getElementById("teacher-login-password");
  const teacherLoginFeedback = document.getElementById("teacher-login-feedback");
  const teacherDashboard = document.getElementById("teacher-dashboard");
  const teacherWelcome = document.getElementById("teacher-welcome");
  const teacherLogoutBtn = document.getElementById("teacher-logout-btn");
  const teacherStudentsContent = document.getElementById("teacher-students-content");
  const teacherState = { students: [], loading: false, error: "" };

  function loadTeacherSession() {
    try {
      const raw = window.sessionStorage.getItem(TEACHER_SESSION_KEY);
      const s = raw ? JSON.parse(raw) : null;
      return s && s.username && s.password ? s : null;
    } catch (e) {
      return null;
    }
  }
  let teacherSession = loadTeacherSession();

  function saveTeacherSession() {
    try {
      if (teacherSession) window.sessionStorage.setItem(TEACHER_SESSION_KEY, JSON.stringify(teacherSession));
      else window.sessionStorage.removeItem(TEACHER_SESSION_KEY);
    } catch (e) {}
  }

  function showTeacherFeedback(msg) {
    if (!teacherLoginFeedback) return;
    teacherLoginFeedback.textContent = msg || "";
    teacherLoginFeedback.classList.toggle("hidden", !msg);
  }

  async function fetchTeacherStudents() {
    if (!teacherSession || teacherState.loading) return;
    const sb = getSupabaseClient();
    if (!sb) return;
    teacherState.loading = true;
    teacherState.error = "";
    renderTeacherStudents();
    try {
      const { data, error } = await sb.rpc("teacher_list_students", {
        p_username: teacherSession.username,
        p_password: teacherSession.password,
      });
      if (error) throw error;
      teacherState.students = Array.isArray(data) ? data : [];
    } catch (err) {
      console.error(err);
      if (err && /Unauthorized/i.test(err.message || "")) {
        // Password changed or teacher access removed: back to the login form.
        teacherSession = null;
        saveTeacherSession();
        teacherState.loading = false;
        renderTeacherPanel();
        showTeacherFeedback(I18n.t("teacher_session_expired"));
        return;
      }
      teacherState.error = err && err.message ? err.message : String(err);
    }
    teacherState.loading = false;
    renderTeacherStudents();
  }

  function renderTeacherStudents() {
    if (!teacherStudentsContent) return;
    teacherStudentsContent.innerHTML = "";
    if (teacherState.loading) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("admin_cloud_syncing");
      teacherStudentsContent.appendChild(p);
      return;
    }
    if (teacherState.error) {
      const p = document.createElement("p");
      p.className = "form-error";
      p.textContent = I18n.t("admin_cloud_fail_prefix") + " " + teacherState.error;
      teacherStudentsContent.appendChild(p);
      return;
    }
    if (!teacherState.students.length) {
      const p = document.createElement("p");
      p.className = "field-hint";
      p.textContent = I18n.t("teacher_no_students");
      teacherStudentsContent.appendChild(p);
      return;
    }
    const scroll = document.createElement("div");
    scroll.className = "table-scroll";
    const table = document.createElement("table");
    table.className = "admin-table";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["admin_col_name", "admin_col_username", "admin_col_level", "teacher_col_parent_email", "teacher_col_last_active"].forEach(
      function (key) {
        const th = document.createElement("th");
        th.textContent = I18n.t(key);
        headRow.appendChild(th);
      }
    );
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    teacherState.students.forEach(function (st) {
      const tr = document.createElement("tr");
      const nameTd = document.createElement("td");
      nameTd.textContent = st.full_name || st.username;
      const userTd = document.createElement("td");
      userTd.textContent = st.username;
      const levelTd = document.createElement("td");
      levelTd.textContent = levelLabel(st.level);
      const emailTd = document.createElement("td");
      if (st.parent_email) {
        const a = document.createElement("a");
        a.href = "mailto:" + st.parent_email;
        a.textContent = st.parent_email;
        emailTd.appendChild(a);
      } else {
        emailTd.textContent = I18n.t("admin_table_empty");
      }
      const activeTd = document.createElement("td");
      activeTd.textContent = st.updated_at
        ? new Date(st.updated_at).toLocaleDateString(I18n.getLang && I18n.getLang() === "en" ? "en-IE" : "fr-FR")
        : I18n.t("admin_table_empty");
      [nameTd, userTd, levelTd, emailTd, activeTd].forEach(function (td) {
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroll.appendChild(table);
    teacherStudentsContent.appendChild(scroll);
  }

  function renderTeacherPanel() {
    if (!teacherLoginForm || !teacherDashboard) return;
    const loggedIn = !!teacherSession;
    teacherLoginForm.classList.toggle("hidden", loggedIn);
    teacherDashboard.classList.toggle("hidden", !loggedIn);
    if (!loggedIn) return;
    if (teacherWelcome) {
      teacherWelcome.textContent = I18n.t("teacher_welcome", {
        name: teacherSession.fullName || teacherSession.username,
      });
    }
    renderTeacherStudents();
  }

  if (teacherLoginForm) {
    teacherLoginForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      showTeacherFeedback("");
      const username = (teacherLoginName.value || "").trim();
      const password = teacherLoginPassword.value || "";
      const sb = getSupabaseClient();
      if (!sb) {
        showTeacherFeedback(I18n.t("teacher_cloud_needed"));
        return;
      }
      const btn = teacherLoginForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        const { data, error } = await sb.rpc("teacher_login", { p_username: username, p_password: password });
        if (error) throw error;
        const row = Array.isArray(data) ? data[0] : data;
        if (!row) throw new Error("Unauthorized");
        teacherSession = { username: row.username, password: password, fullName: row.full_name || "" };
        saveTeacherSession();
        teacherLoginForm.reset();
        renderTeacherPanel();
        void fetchTeacherStudents();
      } catch (err) {
        console.error(err);
        showTeacherFeedback(I18n.t("teacher_login_fail"));
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  if (teacherLogoutBtn) {
    teacherLogoutBtn.addEventListener("click", function () {
      teacherSession = null;
      teacherState.students = [];
      saveTeacherSession();
      showTeacherFeedback("");
      renderTeacherPanel();
    });
  }

  if (teacherCornerBtn) {
    teacherCornerBtn.addEventListener("click", function () {
      openSection("teacher");
      renderTeacherPanel();
      if (teacherSession) void fetchTeacherStudents();
    });
  }

  window.addEventListener("andronicus:langchange", function () {
    renderAdminAccounts();
    renderTeacherPanel();
  });

  if (adminCornerBtn) {
    adminCornerBtn.addEventListener("click", function () {
      openSection("admin");
    });
  }

  if (adminSendEmailsBtn) {
    adminSendEmailsBtn.addEventListener("click", async function () {
      if (!adminSendEmailsStatus) return;
      const secret = getSupabaseConfig().adminApiSecret;
      if (!secret) {
        adminSendEmailsStatus.textContent = I18n.t("admin_send_emails_no_secret");
        adminSendEmailsStatus.style.color = "#b74848";
        adminSendEmailsStatus.classList.remove("hidden");
        return;
      }
      adminSendEmailsBtn.disabled = true;
      adminSendEmailsStatus.textContent = I18n.t("admin_send_emails_sending");
      adminSendEmailsStatus.style.color = "";
      adminSendEmailsStatus.classList.remove("hidden");
      try {
        const res = await fetch("/api/send-progress-emails", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secret }),
        });
        const data = await res.json();
        if (!res.ok) {
          adminSendEmailsStatus.textContent =
            I18n.t("admin_send_emails_error") + " " + (data.error || String(res.status));
          adminSendEmailsStatus.style.color = "#b74848";
        } else {
          const errNote =
            data.errors && data.errors.length
              ? " (" + data.errors.length + " failed)"
              : "";
          adminSendEmailsStatus.textContent = I18n.t("admin_send_emails_ok", {
            sent: String(data.sent || 0),
            skipped: String(data.skipped || 0),
          }) + errNote;
          adminSendEmailsStatus.style.color = "#166534";
        }
      } catch (err) {
        adminSendEmailsStatus.textContent = I18n.t("admin_send_emails_error") + " " + err.message;
        adminSendEmailsStatus.style.color = "#b74848";
      }
      adminSendEmailsBtn.disabled = false;
    });
  }

  window.addEventListener("pageshow", function () {
    forceInitialHomeView();
  });

  /* The content section is open to everyone: choosing a level opens it straight away. */
  function openContentLevel(level) {
    window.scrollTo({ top: 0, behavior: "instant" });
    pendingLevel = null;
    contentPasswordOverlay.classList.add("hidden");
    levelPicker.classList.add("hidden");
    if (languagePicker) languagePicker.classList.add("hidden");
    setActiveCourse(courseOfLevel(level));
    document.querySelectorAll(".btn-level").forEach((b) => b.classList.remove("is-active"));
    document.querySelectorAll(".level-article").forEach((art) => art.classList.add("hidden"));
    const btn = document.querySelector('.btn-level[data-level="' + level + '"]');
    if (btn) btn.classList.add("is-active");
    const article = document.getElementById("content-" + level);
    if (article) {
      article.classList.remove("hidden");
      document.body.setAttribute("data-open-level", baseLevelOf(level));
      resetHubToLanding(article.querySelector(".learning-hub"));
      recordLastLevel(level);
    }
    updateContentBreadcrumb();
  }

  contentPasswordForm.addEventListener("submit", (e) => {
    e.preventDefault();
  });

  document.querySelectorAll(".btn-level").forEach((btn) => {
    btn.addEventListener("click", () => {
      const level = btn.getAttribute("data-level");
      if (level) openContentLevel(level);
    });
  });

  document.querySelectorAll(".btn-course[data-course]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "instant" });
      showLevelPicker(btn.getAttribute("data-course"));
    });
  });

  document.querySelectorAll(".btn-level-back").forEach((btn) => {
    btn.addEventListener("click", showLevelPicker);
  });

  contentPasswordClose.addEventListener("click", showLevelPicker);

  document.querySelectorAll(".btn-level-close").forEach((btn) => {
    btn.addEventListener("click", showLevelPicker);
  });

  function bookingHourRange(hour) {
    return I18n.t("booking_hour_range", { start: String(hour), end: String(hour + 1) });
  }

  function bookingFormatSlot(dayIndex, hour) {
    return bookingDayLabels[dayIndex] + " " + bookingHourRange(hour);
  }

  function bookingDayHours(dayIndex) {
    const day = BOOKING_SCHEDULE[dayIndex] || {};
    return Object.keys(day)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });
  }

  function bookingSlotOpen(dayIndex, hour) {
    return !!(BOOKING_SCHEDULE[dayIndex] && BOOKING_SCHEDULE[dayIndex][hour] === "open");
  }

  function bookingDayHasOpenSlot(dayIndex) {
    return bookingDayHours(dayIndex).some(function (h) {
      return bookingSlotOpen(dayIndex, h);
    });
  }

  function bookingTimesUnknownSelected() {
    return !!(bookingTimesUnknownInput && bookingTimesUnknownInput.checked);
  }

  function getBookingMissingFields() {
    const missing = [];
    const parentName = (bookingParentNameInput && bookingParentNameInput.value.trim()) || "";
    const parentEmail = (bookingParentEmailInput && bookingParentEmailInput.value.trim()) || "";
    const studentName = (bookingStudentNameInput && bookingStudentNameInput.value.trim()) || "";
    const phone = (bookingPhoneInput && bookingPhoneInput.value.trim()) || "";
    const level = (bookingLevelInput && bookingLevelInput.value) || "";
    const timesUnknown = bookingTimesUnknownSelected();

    if (!parentName) missing.push(I18n.t("booking_missing_parent_name"));
    if (!parentEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail)) {
      missing.push(I18n.t("booking_missing_parent_email"));
    }
    if (!studentName) missing.push(I18n.t("booking_missing_student_name"));
    if (!phone) missing.push(I18n.t("booking_missing_phone"));
    if (!level) missing.push(I18n.t("booking_missing_level"));
    if (!timesUnknown && bookingSlotSelections.length === 0) {
      missing.push(I18n.t("booking_missing_times"));
    }
    return missing;
  }

  function bookingDisplayName(row) {
    if (!row) return "";
    if (row.studentName && row.parentName) {
      return row.studentName + " (" + row.parentName + ")";
    }
    return row.name || "";
  }

  function bookingIsSelected(dayIndex, hour) {
    return bookingSlotSelections.some(function (s) {
      return s.dayIndex === dayIndex && s.hour === hour;
    });
  }

  function bookingSortSelections(a, b) {
    if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
    return a.hour - b.hour;
  }

  function bookingSyncHiddenInputs() {
    bookingHiddenSlots.innerHTML = "";
    bookingSlotSelections.slice().sort(bookingSortSelections).forEach(function (sel) {
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "slots";
      input.value = bookingFormatSlot(sel.dayIndex, sel.hour);
      input.checked = true;
      input.tabIndex = -1;
      input.setAttribute("aria-hidden", "true");
      bookingHiddenSlots.appendChild(input);
    });
  }

  function bookingRenderDays() {
    if (!bookingDayGrid) return;
    bookingDayGrid.innerHTML = "";
    if (bookingTimesUnknownSelected()) return;
    bookingDayLabels.forEach(function (label, i) {
      if (!bookingDayHours(i).length) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "booking-day-btn";
      btn.dataset.dayIndex = String(i);
      const name = document.createElement("span");
      name.className = "booking-day-btn__name";
      name.textContent = label;
      btn.appendChild(name);
      if (!bookingDayHasOpenSlot(i)) {
        btn.classList.add("is-full");
        const tag = document.createElement("span");
        tag.className = "booking-day-btn__tag";
        tag.textContent = I18n.t("booking_sold_out");
        btn.appendChild(tag);
      }
      if (bookingActiveDayIndex === i) btn.classList.add("is-active");
      btn.addEventListener("click", function () {
        bookingActiveDayIndex = i;
        bookingRenderDays();
        bookingRenderHours();
        bookingHoursWrap.classList.remove("hidden");
        bookingTimesHeading.textContent = I18n.t("booking_times_for", { day: bookingDayLabels[i] });
      });
      bookingDayGrid.appendChild(btn);
    });
  }

  function bookingRenderHours() {
    if (!bookingHoursGrid) return;
    bookingHoursGrid.innerHTML = "";
    if (bookingTimesUnknownSelected()) return;
    if (bookingActiveDayIndex === null) return;
    bookingDayHours(bookingActiveDayIndex).forEach(function (h) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "booking-hour-btn";
      const range = document.createElement("span");
      range.className = "booking-hour-btn__range";
      range.textContent = bookingHourRange(h);
      btn.appendChild(range);
      if (!bookingSlotOpen(bookingActiveDayIndex, h)) {
        btn.classList.add("is-full");
        btn.disabled = true;
        const tag = document.createElement("span");
        tag.className = "booking-hour-btn__tag";
        tag.textContent = I18n.t("booking_sold_out");
        btn.appendChild(tag);
        btn.setAttribute(
          "aria-label",
          bookingHourRange(h) + " – " + I18n.t("booking_sold_out")
        );
        bookingHoursGrid.appendChild(btn);
        return;
      }
      if (bookingIsSelected(bookingActiveDayIndex, h)) btn.classList.add("is-selected");
      (function (hour) {
        btn.addEventListener("click", function () {
          const di = bookingActiveDayIndex;
          const idx = bookingSlotSelections.findIndex(function (s) {
            return s.dayIndex === di && s.hour === hour;
          });
          if (idx >= 0) bookingSlotSelections.splice(idx, 1);
          else bookingSlotSelections.push({ dayIndex: di, hour: hour });
          bookingRenderHours();
          bookingRenderSummary();
          bookingSyncHiddenInputs();
          bookingSlotsWarning.classList.add("hidden");
        });
      })(h);
      bookingHoursGrid.appendChild(btn);
    });
    if (!bookingDayHasOpenSlot(bookingActiveDayIndex)) {
      const note = document.createElement("p");
      note.className = "booking-hours-full-note";
      note.textContent = I18n.t("booking_day_full_note");
      bookingHoursGrid.appendChild(note);
    }
  }

  function bookingRenderSummary() {
    if (!bookingSelectedList || !bookingSelectedEmpty) return;
    bookingSelectedList.innerHTML = "";
    bookingSlotSelections
      .slice()
      .sort(bookingSortSelections)
      .forEach(function (sel) {
        const li = document.createElement("li");
        li.className = "booking-selected-item";
        const span = document.createElement("span");
        span.textContent = bookingFormatSlot(sel.dayIndex, sel.hour);
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "booking-selected-remove";
        rm.textContent = I18n.t("ui_remove_symbol");
        rm.setAttribute(
          "aria-label",
          I18n.t("booking_remove_aria", { slot: bookingFormatSlot(sel.dayIndex, sel.hour) })
        );
        rm.addEventListener("click", function () {
          bookingSlotSelections = bookingSlotSelections.filter(function (s) {
            return !(s.dayIndex === sel.dayIndex && s.hour === sel.hour);
          });
          bookingRenderHours();
          bookingRenderSummary();
          bookingSyncHiddenInputs();
        });
        li.appendChild(span);
        li.appendChild(rm);
        bookingSelectedList.appendChild(li);
      });
    bookingSelectedEmpty.classList.toggle("hidden", bookingSlotSelections.length > 0);
  }

  function buildBookingCalendar() {
    bookingDayLabels = DAY_KEYS.map(function (k) {
      return I18n.t(k);
    });
    if (bookingTimesUnknownSelected()) {
      bookingSlotSelections = [];
      bookingActiveDayIndex = null;
    }
    if (
      bookingActiveDayIndex !== null &&
      (bookingActiveDayIndex >= bookingDayLabels.length || !bookingDayHours(bookingActiveDayIndex).length)
    ) {
      bookingActiveDayIndex = null;
    }
    bookingSlotSelections = bookingSlotSelections.filter(function (sel) {
      return bookingSlotOpen(sel.dayIndex, sel.hour);
    });
    if (bookingCalendar) {
      bookingCalendar.classList.toggle("hidden", bookingTimesUnknownSelected());
    }
    bookingRenderDays();
    if (bookingTimesUnknownSelected()) {
      bookingHoursWrap.classList.add("hidden");
      bookingTimesHeading.textContent = "";
    } else if (bookingActiveDayIndex !== null) {
      bookingHoursWrap.classList.remove("hidden");
      bookingTimesHeading.textContent = I18n.t("booking_times_for", {
        day: bookingDayLabels[bookingActiveDayIndex],
      });
      bookingRenderHours();
    } else {
      bookingHoursWrap.classList.add("hidden");
      bookingTimesHeading.textContent = "";
    }
    bookingRenderSummary();
    bookingSyncHiddenInputs();
  }

  function initLearningTools() {
    homeworkPanelRenderers = [];
    document.querySelectorAll(".learning-tools").forEach(initLearningHubForRoot);
    refreshAllLandingCardProgress();
  }

  function initLearningHubForRoot(root) {
      const LEVEL_COLORS = {
        beginner: {
          accent: "#2f8a5b",
          soft: "rgba(47,138,91,0.12)",
          strong: "#236b46",
        },
        intermediate: {
          accent: "#e07a1f",
          soft: "rgba(224,122,31,0.13)",
          strong: "#b85f12",
        },
        advanced: {
          accent: "#d0453b",
          soft: "rgba(208,69,59,0.12)",
          strong: "#a8332b",
        },
      };
      const level = root.getAttribute("data-learning-level");
      const levelColor = LEVEL_COLORS[baseLevelOf(level)] || LEVEL_COLORS.beginner;
      const data = learningData[level];
      if (!data) return;

      const levelArticle = document.getElementById("content-" + level);
      if (levelArticle) levelArticle.style.borderTopColor = levelColor.accent;
      const levelLandingHeading = root.querySelector(".level-landing__heading");
      if (levelLandingHeading) levelLandingHeading.style.color = levelColor.accent;

      function applyBackToMenuColor() {
        const btn = root.querySelector(".lh-back-to-menu");
        if (btn) btn.style.color = levelColor.accent;
      }

      function homeworkKey(topic) {
        return level + "|hw|" + topic;
      }

      const levelLanding = root.querySelector("[data-level-landing]");
      const hubWorkspace = root.querySelector("[data-hub-workspace]");
      const hubBody = root.querySelector(".learning-hub__body");
      const landingCards = root.querySelectorAll(".level-landing__card[data-tool]");
      applyLandingCardIcons(root);
      const workspaceTabs = root.querySelectorAll(".learning-hub__tab[data-tool]");
      const panels = root.querySelectorAll(".tool-panel");
      const flashcardsPanel = root.querySelector('[data-tool-panel="flashcards"]');
      const vocabPanel = root.querySelector('[data-tool-panel="vocab"]');
      const grammarPanel = root.querySelector('[data-tool-panel="grammar"]');
      const homeworkPanel = root.querySelector('[data-tool-panel="homework"]');
      const progressPanel = root.querySelector('[data-tool-panel="progress"]');
      const verbsPanel = root.querySelector('[data-tool-panel="verbs"]');
      const leaderboardPanel = root.querySelector('[data-tool-panel="leaderboard"]');
      let leaderboardView = null;
      let wordGameView = null;
      let dictationView = null;
      const wordsPanelEl = root.querySelector('[data-tool-panel="words"]');

      let currentTab = null;
      function activateTab(name) {
        if (name === "vocab" && currentTab !== "vocab") {
          playVocabIntro(root.querySelector('[data-tool-panel="vocab"]'));
        }
        if (name === "words") addSeaDecor(root.querySelector('[data-tool-panel="words"]'));
        if (name === "flashcards") addFireDecor(root.querySelector('[data-tool-panel="flashcards"]'));
        if (name === "dictation") addMusicDecor(root.querySelector('[data-tool-panel="dictation"]'));
        if (name === "homework") addSchoolDecor(root.querySelector('[data-tool-panel="homework"]'));
        if (name === "homework" && currentTab !== "homework") {
          playSchoolIntro(root.querySelector('[data-tool-panel="homework"]'));
        }
        if (name === "grammar") addSpaceDecor(root.querySelector('[data-tool-panel="grammar"]'));
        if (name === "verbs") addDesertDecor(root.querySelector('[data-tool-panel="verbs"]'));
        if (name === "leaderboard") addAnimalDecor(root.querySelector('[data-tool-panel="leaderboard"]'));
        // "progress" is the Blown Away game: it draws its own sky; a quick wind intro plays on entry.
        if (name === "progress" && currentTab !== "progress") {
          playWindIntro(root.querySelector('[data-tool-panel="progress"]'));
        }
        if (name === "leaderboard" && currentTab !== "leaderboard") {
          playAnimalIntro(root.querySelector('[data-tool-panel="leaderboard"]'));
        }
        if (name === "verbs" && currentTab !== "verbs") {
          playDesertIntro(root.querySelector('[data-tool-panel="verbs"]'));
        }
        if (name === "grammar" && currentTab !== "grammar") {
          playSpaceIntro(root.querySelector('[data-tool-panel="grammar"]'));
        }
        if (name === "dictation" && currentTab !== "dictation") {
          playDictIntro(root.querySelector('[data-tool-panel="dictation"]'));
        }
        if (name === "flashcards" && currentTab !== "flashcards") {
          playFlashIntro(root.querySelector('[data-tool-panel="flashcards"]'));
        }
        if (name === "words" && currentTab !== "words") {
          playWordsIntro(root.querySelector('[data-tool-panel="words"]'));
        }
        currentTab = name;
        // The leaderboard covers every level; every other game gets the level button in the top bar.
        if (levelRow) levelRow.classList.toggle("hidden", name === "leaderboard");
        workspaceTabs.forEach(function (b) {
          const on = b.getAttribute("data-tool") === name;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.classList.toggle("hidden", panel.getAttribute("data-tool-panel") !== name);
        });
        if (name !== "dictation" && dictationView) dictationView.stop();
        if (name === "dictation" && dictationView) dictationView.render();
        if (name === "progress") renderProgressPanel();
        if (name === "homework") renderHomeworkPanel();
        if (name === "leaderboard" && leaderboardView) void leaderboardView.load(false);
        if (name === "words" && wordGameView) {
          wordGameView.render();
          if (window.innerWidth < 700) {
            setTimeout(function () {
              const top = wordsPanelEl.getBoundingClientRect().top + window.scrollY - 70;
              window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
            }, 0);
          }
        }
        refreshStreakHeader();
        updateContentBreadcrumb();
      }

      function enterSection(tabName) {
        window.scrollTo({ top: 0, behavior: "instant" });
        root.classList.add("is-locked");
        if (levelLanding && !levelLanding.classList.contains("hidden")) currentTab = null;
        if (levelLanding) levelLanding.classList.add("hidden");
        if (hubWorkspace) hubWorkspace.classList.remove("hidden");
        activateTab(tabName || "flashcards");
        saveLearnPos({ level: level, tool: tabName || "flashcards" });
        if (backToMenuBtn) backToMenuBtn.classList.remove("hidden");
      }

      let backToMenuBtn = hubWorkspace && hubWorkspace.querySelector(".lh-back-to-menu");
      if (hubWorkspace && !backToMenuBtn) {
        backToMenuBtn = document.createElement("button");
        backToMenuBtn.type = "button";
        backToMenuBtn.className = "lh-back-to-menu hidden";
        backToMenuBtn.setAttribute("data-learning-chrome", "learning_back_to_menu");
        backToMenuBtn.textContent = I18n.t("learning_back_to_menu");
        if (hubBody) {
          hubBody.insertBefore(backToMenuBtn, hubBody.firstChild);
        } else if (hubWorkspace) {
          hubWorkspace.appendChild(backToMenuBtn);
        }
        backToMenuBtn.addEventListener("click", function () {
          window.scrollTo({ top: 0, behavior: "instant" });
          resetHubToLanding(root);
        });
        backToMenuBtn.style.color = levelColor.accent;
      }
      applyBackToMenuColor();

      // Level switch at the top right of every game (the vocab game has its own in its card).
      let levelRow = null;
      if (hubBody) {
        levelRow = document.createElement("div");
        levelRow.className = "lh-level-row hidden";
        levelRow.appendChild(
          buildLevelSwitch(level, function () {
            return currentTab || "flashcards";
          })
        );
        const firstPanel = hubBody.querySelector(".tool-panel");
        hubBody.insertBefore(levelRow, firstPanel || null);
      }

      landingCards.forEach(function (btn) {
        btn.addEventListener("mouseenter", function () {
          btn.style.borderColor = levelColor.accent;
        });
        btn.addEventListener("mouseleave", function () {
          btn.style.borderColor = "";
        });
        btn.addEventListener("click", function () {
          const tool = btn.getAttribute("data-tool");
          if (tool) enterSection(tool);
        });
      });
      workspaceTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          const tool = tab.getAttribute("data-tool");
          if (tool) enterSection(tool);
        });
      });
      refreshLandingCardProgress(root, level, data);

      window.addEventListener("andronicus:streakchange", function (ev) {
        if (ev.detail && ev.detail.level === level) refreshStreakHeader();
      });

      function refreshStreakHeader() {
        const user = getActiveUser();
        const stEl = root.querySelector(".lh-vocab__streak-val");
        if (!stEl) return;
        if (!user) {
          stEl.textContent = "0";
          return;
        }
        const lh = ensureLearningHub(ensureStats(user));
        stEl.textContent = String(lh.streak || 0);
      }

      function progressDonutColor(pct) {
        const t = Math.max(0, Math.min(100, pct)) / 100;
        const r = Math.round(0x1a + (0x16 - 0x1a) * t);
        const g = Math.round(0x6f + (0xa3 - 0x6f) * t);
        const b = Math.round(0xa3 + (0x4a - 0xa3) * t);
        return (
          "#" +
          [r, g, b]
            .map(function (n) {
              const h = n.toString(16);
              return h.length < 2 ? "0" + h : h;
            })
            .join("")
        );
      }

      function progressDayAbbrev(d) {
        const key = PROGRESS_DAY_KEYS[d.getDay()];
        return key ? I18n.t(key) : "";
      }

      function buildHomeworkDonut(pct, strokeColor) {
        const size = 120;
        const strokeW = 12;
        const r = (size - strokeW) / 2;
        const cx = size / 2;
        const circ = 2 * Math.PI * r;
        const wrap = document.createElement("div");
        wrap.className = "lh-donut-wrap";

        const chart = document.createElement("div");
        chart.className = "lh-donut-chart";

        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "lh-donut");
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));
        svg.setAttribute("viewBox", "0 0 " + size + " " + size);
        svg.setAttribute("aria-hidden", "true");

        const track = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        track.setAttribute("class", "lh-donut__track");
        track.setAttribute("cx", String(cx));
        track.setAttribute("cy", String(cx));
        track.setAttribute("r", String(r));
        track.setAttribute("fill", "none");
        track.setAttribute("stroke", "var(--border)");
        track.setAttribute("stroke-width", String(strokeW));

        const arc = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        arc.setAttribute("class", "lh-donut__arc");
        arc.setAttribute("cx", String(cx));
        arc.setAttribute("cy", String(cx));
        arc.setAttribute("r", String(r));
        arc.setAttribute("fill", "none");
        arc.setAttribute("stroke", strokeColor);
        arc.setAttribute("stroke-width", String(strokeW));
        arc.setAttribute("stroke-linecap", "round");
        arc.setAttribute("transform", "rotate(-90 " + cx + " " + cx + ")");
        arc.style.strokeDasharray = String(circ);
        arc.style.strokeDashoffset = String(circ);
        arc.style.transition = "stroke-dashoffset 0.65s ease";

        svg.appendChild(track);
        svg.appendChild(arc);

        const center = document.createElement("div");
        center.className = "lh-donut__center";
        center.textContent = String(pct) + "%";

        chart.appendChild(svg);
        chart.appendChild(center);
        wrap.appendChild(chart);

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            arc.style.strokeDashoffset = String(circ * (1 - pct / 100));
          });
        });

        return wrap;
      }

      function streakHintHtml() {
        return I18n.t("learning_streak_hint_html");
      }

      /* The Progress section is now "Emporté par le vent" (Blown Away), a daily rare-answer game. */
      let diveView = null;
      function renderProgressPanel() {
        if (window.AndDive && progressPanel) {
          if (!diveView) {
            progressPanel.innerHTML = "";
            diveView = window.AndDive.mount(progressPanel, {
              course: courseOfLevel(level),
              level: baseLevelOf(level),
              lang: uiLang,
              signedIn: function () {
                return !!getActiveUser();
              },
              avatar: function () {
                const user = getActiveUser();
                if (!user) return null;
                return getProfile(user).avatar || window.AndAvatar.forName(user.fullName || "");
              },
              load: function () {
                return readDiveState(courseOfLevel(level));
              },
              save: function (st) {
                writeDiveState(courseOfLevel(level), st);
              },
              award: function (n) {
                const user = getActiveUser();
                if (!user) return false;
                const stats = ensureStats(user);
                const lh = ensureLearningHub(stats);
                lh.vocabPoints = Math.max(0, vocabPointsFromStats(stats) + n);
                renderPointsBadge({ bump: true });
                saveUsers();
                return true;
              },
            });
            learningToolsLangRefreshers.push(diveView.render);
          }
          return;
        }
        legacyRenderProgressPanel();
      }

      function legacyRenderProgressPanel() {
        Array.from(progressPanel.children).forEach(function (c) {
          if (!c.classList.contains("wind-decor")) c.remove();
        });
        const wrap = document.createElement("div");
        wrap.className = "lh-progress";
        const user = getActiveUser();
        if (!user) {
          const p = document.createElement("p");
          p.className = "lh-muted";
          p.textContent = I18n.t("learning_progress_no_user");
          wrap.appendChild(p);
          progressPanel.appendChild(wrap);
          return;
        }
        const stats = ensureStats(user);
        const lh = ensureLearningHub(stats);
        const exercises = Array.isArray(data.exercises) ? data.exercises : [];
        const hwList = Array.isArray(data.homeworkChecklist) ? data.homeworkChecklist : [];
        const grammarDone = countGrammarCompleted(stats, level, exercises);
        const grammarTotal = exercises.length;
        const hwDone = countHomeworkCompleted(lh, level, hwList);
        const hwTotal = hwList.length;
        const grid = document.createElement("div");
        grid.className = "lh-stat-grid";
        function statCard(label, val, accentColor) {
          const c = document.createElement("div");
          c.className = "lh-stat-card";
          const stripe = document.createElement("div");
          stripe.className = "lh-stat-card__stripe";
          stripe.style.backgroundColor = accentColor;
          const content = document.createElement("div");
          content.className = "lh-stat-card__content";
          const lab = document.createElement("div");
          lab.className = "lh-stat-card__label";
          lab.textContent = label;
          const v = document.createElement("div");
          v.className = "lh-stat-card__value";
          v.textContent = val;
          content.appendChild(lab);
          content.appendChild(v);
          c.appendChild(stripe);
          c.appendChild(content);
          grid.appendChild(c);
        }
        statCard(
          I18n.t("learning_progress_stat_grammar_label"),
          I18n.t("learning_progress_stat_grammar", {
            n: String(grammarDone),
            t: String(grammarTotal),
          }),
          "#1a6fa3"
        );
        if (hwTotal > 0) {
          statCard(
            I18n.t("learning_progress_stat_homework_label"),
            I18n.t("learning_progress_stat_homework", {
              n: String(hwDone),
              t: String(hwTotal),
            }),
            "#d97706"
          );
        }
        const fa = stats.flashcards.attempts || 0;
        const fc = stats.flashcards.correct || 0;
        statCard(
          I18n.t("learning_progress_flash_accuracy"),
          fa ? String(Math.round((fc / fa) * 100)) + "%" : I18n.t("learning_progress_not_applicable"),
          "#7c3aed"
        );
        const streakCard = document.createElement("div");
        streakCard.className = "lh-stat-card lh-stat-card--streak";
        const streakLab = document.createElement("div");
        streakLab.className = "lh-stat-card__label";
        streakLab.textContent = I18n.t("learning_progress_streak");
        const streakVal = document.createElement("div");
        streakVal.className = "lh-stat-card__value";
        streakVal.textContent = String(lh.streak || 0);
        streakCard.appendChild(streakLab);
        streakCard.appendChild(streakVal);
        const streakHint = document.createElement("p");
        streakHint.className = "lh-streak-hint";
        streakHint.innerHTML = streakHintHtml();
        const streakWrap = document.createElement("div");
        streakWrap.className = "lh-streak-stat-wrap";
        streakWrap.appendChild(streakCard);
        streakWrap.appendChild(streakHint);
        grid.appendChild(streakWrap);
        wrap.appendChild(grid);

        const weekTitle = document.createElement("h4");
        weekTitle.className = "lh-subheading";
        weekTitle.textContent = I18n.t("learning_progress_week_activity");
        wrap.appendChild(weekTitle);
        const chart = document.createElement("div");
        chart.className = "lh-week-chart";
        const dayCounts = {};
        function bumpDay(iso) {
          if (!iso) return;
          const d = String(iso).slice(0, 10);
          dayCounts[d] = (dayCounts[d] || 0) + 1;
        }
        (stats.flashcardSessions || []).forEach(function (s) {
          bumpDay(s.at);
        });
        (stats.quizSessionLog || []).forEach(function (s) {
          bumpDay(s.at);
        });
        const exerciseLogByTopic = {};
        (stats.exerciseCompletionLog || []).forEach(function (entry) {
          if (entry && entry.topic) exerciseLogByTopic[entry.topic] = entry.at;
        });
        (stats.completedExercises || []).forEach(function (key) {
          bumpDay(exerciseLogByTopic[key]);
        });
        const hwChecked = (lh.homeworkChecklist && lh.homeworkChecklist[level]) || {};
        const hwDates = lh.homeworkChecklistDates || {};
        Object.keys(hwChecked).forEach(function (itemId) {
          if (hwChecked[itemId]) {
            bumpDay(hwDates[level + "|" + itemId]);
          }
        });
        let weekMax = 0;
        for (let wi = 6; wi >= 0; wi -= 1) {
          const wd = new Date();
          wd.setDate(wd.getDate() - wi);
          const wn = dayCounts[isoDay(wd)] || 0;
          if (wn > weekMax) weekMax = wn;
        }
        for (let i = 6; i >= 0; i -= 1) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = isoDay(d);
          const col = document.createElement("div");
          col.className = "lh-week-chart__col";
          const n = dayCounts[key] || 0;
          const bar = document.createElement("div");
          bar.className = "lh-week-chart__bar";
          const barH =
            n === 0 ? 0 : weekMax > 0 ? Math.max(10, Math.round((n / weekMax) * 100)) : 10;
          bar.style.height = String(Math.min(100, barH)) + "px";
          bar.title = key + ": " + String(n);
          const lab = document.createElement("span");
          lab.className = "lh-week-chart__lab";
          lab.textContent = progressDayAbbrev(d);
          col.appendChild(bar);
          col.appendChild(lab);
          chart.appendChild(col);
        }
        wrap.appendChild(chart);

        const hwPct = hwTotal ? Math.round((hwDone / hwTotal) * 100) : 0;
        const completedKeys = stats.completedExercises || [];

        const progressGrid = document.createElement("div");
        progressGrid.className = "lh-progress-grid";

        const hwSec = document.createElement("section");
        hwSec.className = "lh-progress-section";
        const hwTitle = document.createElement("h4");
        hwTitle.className = "lh-subheading";
        hwTitle.textContent = I18n.t("learning_progress_homework_title");
        hwSec.appendChild(hwTitle);
        const hwDonutWrap = buildHomeworkDonut(hwPct, progressDonutColor(hwPct));
        const hwCaption = document.createElement("p");
        hwCaption.className = "lh-donut-wrap__caption lh-muted";
        hwCaption.textContent = I18n.t("learning_progress_tasks_caption", {
          n: String(hwDone),
          t: String(hwTotal),
        });
        hwDonutWrap.appendChild(hwCaption);
        hwSec.appendChild(hwDonutWrap);
        if (hwTotal > 0) progressGrid.appendChild(hwSec); // the French course has no homework

        const grammarSec = document.createElement("section");
        grammarSec.className = "lh-progress-section";
        const grammarTitle = document.createElement("h4");
        grammarTitle.className = "lh-subheading";
        grammarTitle.textContent = I18n.t("learning_progress_grammar_title");
        grammarSec.appendChild(grammarTitle);
        const grammarList = document.createElement("ul");
        grammarList.className = "lh-grammar-list";
        exercises.forEach(function (ex) {
          const li = document.createElement("li");
          li.className = "lh-grammar-list__row";
          const name = document.createElement("span");
          name.className = "lh-grammar-list__topic";
          name.textContent = exerciseTopicLabel(ex);
          const done = completedKeys.includes(level + " - " + ex.topic);
          const check = document.createElement("span");
          check.className = "lh-grammar-list__check" + (done ? " is-complete" : "");
          if (done) {
            check.textContent = "✓";
            check.style.background = levelColor.accent;
            check.style.borderColor = levelColor.accent;
          }
          check.setAttribute("aria-hidden", "true");
          li.appendChild(name);
          li.appendChild(check);
          grammarList.appendChild(li);
        });
        grammarSec.appendChild(grammarList);
        const grammarSummary = document.createElement("p");
        grammarSummary.className = "lh-grammar-list__summary lh-muted";
        grammarSummary.textContent = I18n.t("learning_progress_grammar_summary", {
          n: String(grammarDone),
          t: String(grammarTotal),
        });
        grammarSec.appendChild(grammarSummary);
        if (grammarTotal > 0 && grammarDone >= grammarTotal) {
          const grammarCongrats = document.createElement("p");
          grammarCongrats.className = "lh-grammar-list__congrats";
          grammarCongrats.textContent = I18n.t("learning_progress_grammar_all_done");
          grammarSec.appendChild(grammarCongrats);
        }
        progressGrid.appendChild(grammarSec);

        wrap.appendChild(progressGrid);
        progressPanel.appendChild(wrap);
      }

      const openHwWeeks = Object.create(null);
      function renderHomeworkPanel() {
        Array.from(homeworkPanel.children).forEach(function (c) {
          if (!c.classList.contains("school-decor")) c.remove();
        });

        if (!hasClassAccess()) {
          renderHomeworkLock(homeworkPanel, renderHomeworkPanel);
          return;
        }

        if (!Array.isArray(data.homeworkChecklist) || data.homeworkChecklist.length === 0) {
          const unavailable = document.createElement("p");
          unavailable.className = "lh-muted";
          unavailable.textContent = I18n.t("learning_homework_unavailable");
          homeworkPanel.appendChild(unavailable);
          return;
        }

        const seenIds = Object.create(null);
        data.homeworkChecklist.forEach(function (item) {
          if (!item || typeof item.id !== "string" || !item.id) {
            console.warn(
              "[Andronicus] homeworkChecklist item missing id field; checklist save will not work for this item.",
              item
            );
            return;
          }
          if (seenIds[item.id]) {
            console.warn(
              "[Andronicus] homeworkChecklist duplicate id field:",
              item.id
            );
          }
          seenIds[item.id] = true;
        });

        const user = getActiveUser();
        const hub = user ? ensureLearningHub(ensureStats(user)) : null;
        const levelDone =
          hub && hub.homeworkChecklist && hub.homeworkChecklist[level]
            ? hub.homeworkChecklist[level]
            : {};
        const cLang = I18n.getLang();
        if (user) void loadStudentWriting(false);

        const weeks = data.homeworkChecklist
          .filter(function (item) {
            return item && item.id;
          })
          .slice()
          .sort(function (x, y) {
            return (x.week || 0) - (y.week || 0);
          });
        const doneCount = weeks.reduce(function (acc, item) {
          return acc + (levelDone[item.id] ? 1 : 0);
        }, 0);
        const total = weeks.length;
        const pct = total ? Math.round((doneCount / total) * 100) : 0;

        const cwrap = document.createElement("section");
        cwrap.className = "lh-hw-checklist lh-hw-weeks";

        const cTitle = document.createElement("h3");
        cTitle.className = "lh-hw-section__title";
        cTitle.textContent = I18n.t("learning_homework_checklist_title");
        cwrap.appendChild(cTitle);

        const cIntro = document.createElement("p");
        cIntro.className = "lh-muted";
        cIntro.textContent = I18n.t("learning_homework_checklist_intro");
        cwrap.appendChild(cIntro);

        const overall = document.createElement("div");
        overall.className = "lh-hw-checklist__overall";
        const track = document.createElement("div");
        track.className = "lh-hw-overall-bar-track";
        const fill = document.createElement("div");
        fill.className = "lh-hw-overall-bar-fill";
        fill.style.width = String(pct) + "%";
        fill.style.backgroundColor = levelColor.accent;
        track.appendChild(fill);
        overall.appendChild(track);
        const stat = document.createElement("p");
        stat.className = "lh-hw-overall-stat";
        stat.textContent = I18n.t("learning_homework_overall_progress", {
          n: String(doneCount),
          t: String(total),
          pct: String(pct),
        });
        overall.appendChild(stat);
        cwrap.appendChild(overall);

        let firstOpen = -1;
        for (let wi = 0; wi < weeks.length; wi++) {
          if (!levelDone[weeks[wi].id]) {
            firstOpen = wi;
            break;
          }
        }

        const list = document.createElement("ol");
        list.className = "lh-hw-week-list";
        weeks.forEach(function (item, idx) {
          const isDone = !!levelDone[item.id];
          const li = document.createElement("li");
          li.className = "lh-hw-week" + (isDone ? " is-done" : "");
          li.setAttribute("data-type", item.type || "class");

          const det = document.createElement("details");
          det.className = "lh-hw-week__details";
          if (idx === firstOpen || openHwWeeks[item.id]) det.open = true;
          det.addEventListener("toggle", function () {
            if (det.open) openHwWeeks[item.id] = true;
            else delete openHwWeeks[item.id];
          });

          const sum = document.createElement("summary");
          sum.className = "lh-hw-week__summary";
          const wk = document.createElement("span");
          wk.className = "lh-hw-week__num";
          wk.textContent = I18n.t("learning_homework_week", { n: String(item.week || idx + 1) });
          sum.appendChild(wk);
          const tag = document.createElement("span");
          tag.className = "lh-hw-week__tag";
          tag.textContent = I18n.t("learning_homework_type_" + (item.type || "class"));
          sum.appendChild(tag);
          if (isDone) {
            const badge = document.createElement("span");
            badge.className = "lh-hw-week__done";
            badge.textContent = "✓ " + I18n.t("learning_homework_done");
            sum.appendChild(badge);
          }
          det.appendChild(sum);

          const body = document.createElement("div");
          body.className = "lh-hw-week__body";
          const text = document.createElement("p");
          text.className = "lh-hw-week__text";
          text.textContent = cLang === "fr" && item.fr ? item.fr : item.en || item.fr || "";
          body.appendChild(text);

          if (item.category === "Writing") {
            body.appendChild(buildWritingHomeworkRow(level, item));
          }

          const label = document.createElement("label");
          label.className = "lh-hw-week__tick";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "lh-hw-checklist__cb";
          cb.checked = isDone;
          cb.disabled = !user;
          cb.addEventListener("change", function () {
            const u = getActiveUser();
            if (!u) {
              cb.checked = false;
              return;
            }
            const h = ensureLearningHub(ensureStats(u));
            if (!h.homeworkChecklist) h.homeworkChecklist = {};
            if (!h.homeworkChecklist[level]) h.homeworkChecklist[level] = {};
            if (!h.homeworkChecklistDates) h.homeworkChecklistDates = {};
            if (cb.checked) {
              h.homeworkChecklist[level][item.id] = true;
              h.homeworkChecklistDates[level + "|" + item.id] = new Date().toISOString();
              delete openHwWeeks[item.id];
            } else {
              delete h.homeworkChecklist[level][item.id];
              delete h.homeworkChecklistDates[level + "|" + item.id];
              openHwWeeks[item.id] = true;
            }
            saveUsers();
            renderHomeworkPanel();
            refreshLandingCardProgress(root, level, data);
          });
          const lt = document.createElement("span");
          lt.textContent = I18n.t("learning_homework_mark_week_done");
          label.appendChild(cb);
          label.appendChild(lt);
          body.appendChild(label);

          det.appendChild(body);
          li.appendChild(det);
          list.appendChild(li);
        });
        cwrap.appendChild(list);

        if (!user) {
          const cNotice = document.createElement("p");
          cNotice.className = "lh-muted";
          cNotice.textContent = I18n.t("learning_homework_checklist_signin");
          cwrap.appendChild(cNotice);
        }

        homeworkPanel.appendChild(cwrap);
      }
      homeworkPanelRenderers.push(renderHomeworkPanel);
      renderHomeworkPanel();

      const vocabPath = mountVocabPath(root, level, vocabPanel, function () {
        refreshLandingCardProgress(root, level, data);
      });
      vocabPathRenderers.push(vocabPath.render);
      learningToolsLangRefreshers.push(vocabPath.render);

      if (verbsPanel) {
        const verbsView = mountTenses(level, verbsPanel, function (deckName) {
          enterSection("flashcards");
          const sel = root.querySelector('[data-tool-panel="flashcards"] select.flashcard-topic');
          if (sel && sel.value !== deckName) {
            sel.value = deckName;
            sel.dispatchEvent(new Event("change"));
          }
        });
        learningToolsLangRefreshers.push(verbsView.render);
      }

      const wordsPanel = root.querySelector('[data-tool-panel="words"]');
      if (wordsPanel && window.AndronicusWordGame) {
        wordGameView = window.AndronicusWordGame.mount(wordsPanel, {
          t: function (k, vars) {
            return I18n.t(k, vars);
          },
          data: wordGameData(courseOfLevel(level)),
          loadState: function () {
            return readWordGameState(courseOfLevel(level));
          },
          saveState: function (st) {
            writeWordGameState(st, courseOfLevel(level));
          },
          signedIn: function () {
            return !!getActiveUser();
          },
          pointsAvailable: function () {
            const user = getActiveUser();
            return user ? vocabPointsFromStats(ensureStats(user)) : 0;
          },
          addPoints: function (n) {
            const user = getActiveUser();
            if (!user) return;
            const stats = ensureStats(user);
            const lh = ensureLearningHub(stats);
            lh.vocabPoints = Math.max(0, vocabPointsFromStats(stats) + n);
            renderPointsBadge({ bump: n > 0 });
          },
        });
        learningToolsLangRefreshers.push(wordGameView.render);
      }

      const dictationPanel = root.querySelector('[data-tool-panel="dictation"]');
      if (dictationPanel && window.AndronicusDictation) {
        dictationView = window.AndronicusDictation.mount(dictationPanel, level, {
          t: function (k, vars) {
            return I18n.t(k, vars);
          },
          loadState: readDictationState,
          saveState: writeDictationState,
          signedIn: function () {
            return !!getActiveUser();
          },
          pointsAvailable: function () {
            const user = getActiveUser();
            return user ? vocabPointsFromStats(ensureStats(user)) : 0;
          },
          addPoints: function (n) {
            const user = getActiveUser();
            if (!user) return;
            const stats = ensureStats(user);
            const lh = ensureLearningHub(stats);
            lh.vocabPoints = Math.max(0, vocabPointsFromStats(stats) + n);
            renderPointsBadge({ bump: n > 0 });
          },
        });
        learningToolsLangRefreshers.push(dictationView.render);
      }

      if (leaderboardPanel) {
        leaderboardView = mountLeaderboard(leaderboardPanel);
        learningToolsLangRefreshers.push(leaderboardView.render);
        vocabPathRenderers.push(function () {
          if (!leaderboardPanel.classList.contains("hidden") && !hubWorkspace.classList.contains("hidden")) {
            void leaderboardView.load(false);
          } else {
            leaderboardView.render();
          }
        });
      }

      function parseGapLine(line) {
        if (!line || line.indexOf("___") < 0) return null;
        const arrow = line.lastIndexOf("->");
        if (arrow < 0) return null;
        const answer = line.slice(arrow + 2).trim();
        const head = line.slice(0, arrow).trim();
        const parts = head.split("___");
        if (parts.length < 2) return null;
        const before = parts[0];
        const after = parts.slice(1).join("___");
        return {
          before: before,
          after: after,
          answer: answer,
        };
      }

      // The hint in brackets stays visible: without it some gaps have several right answers.
      function gapQuestionText(item) {
        return (item.before + " _____ " + item.after).replace(/\s+/g, " ").trim();
      }

      function parseLearnIntro(introFr) {
        if (!introFr) return { prose: "", examples: [] };
        const marker = "|||EXAMPLES|||";
        if (introFr.indexOf(marker) >= 0) {
          const bits = introFr.split(marker);
          const prose = bits[0].trim();
          const examples = (bits[1] || "")
            .split("\n")
            .map(function (l) {
              return l.trim();
            })
            .filter(Boolean);
          return { prose: prose, examples: examples };
        }
        const lines = introFr.trim().split("\n");
        const examples = [];
        while (lines.length > 0) {
          const line = lines[lines.length - 1].trim();
          if (!line) {
            lines.pop();
            continue;
          }
          if (/formule\s*:/i.test(line) || /^(en |on |le |la |les |pour |contrairement)/i.test(line)) {
            break;
          }
          if (/[àâäéèêëïîôùûüçÀÂÄÉÈÊËÏÎÔÙÛÜÇ]/.test(line)) {
            break;
          }
          if (/^[A-Z0-9"']/.test(line) && /[.?!]$/.test(line) && line.length < 140) {
            examples.unshift(line);
            lines.pop();
          } else {
            break;
          }
        }
        return { prose: lines.join("\n").trim(), examples: examples };
      }

      function buildLearnPanel(ex) {
        const parsed = parseLearnIntro(ex.introFr || "");
        const panel = document.createElement("div");
        panel.className = "lh-learn-panel";
        if (parsed.prose) {
          const prose = document.createElement("div");
          prose.className = "lh-learn-panel__prose";
          prose.textContent = parsed.prose;
          panel.appendChild(prose);
        }
        if (parsed.examples.length) {
          const list = document.createElement("ul");
          list.className = "lh-learn-panel__examples";
          parsed.examples.forEach(function (sentence) {
            const li = document.createElement("li");
            li.textContent = sentence;
            list.appendChild(li);
          });
          panel.appendChild(list);
        }
        if (!parsed.prose && !parsed.examples.length) {
          const fallback = document.createElement("p");
          fallback.className = "lh-learn-panel__prose";
          fallback.textContent = I18n.t("learning_exercise_intro_fr_fallback", {
            topic: exerciseTopicLabel(ex),
          });
          panel.appendChild(fallback);
        }
        return panel;
      }

      function exerciseTopicBlurb(ex) {
        if (ex.summary) return ex.summary;
        if (ex.introFr) {
          const bit = ex.introFr.split("|||EXAMPLES|||")[0].split(/[.!?]/)[0].trim();
          if (bit) return bit + ".";
        }
        if (ex.practice) {
          return ex.practice.length > 100 ? ex.practice.slice(0, 97) + "..." : ex.practice;
        }
        return I18n.t("learning_exercise_topic_fallback", { topic: exerciseTopicLabel(ex) });
      }

      function gapItemKey(item) {
        return item.before + "|" + item.after + "|" + item.answer;
      }

      function copyGapItem(item) {
        return { before: item.before, after: item.after, answer: item.answer };
      }

      function shuffleGapItems(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const t = a[i];
          a[i] = a[j];
          a[j] = t;
        }
        return a;
      }

      function buildGapMcRow(item, pool, step, onAnswered) {
        const wrap = document.createElement("div");
        wrap.className = "lh-gap-card";
        const q = document.createElement("p");
        q.className = "lh-gap-q";
        q.textContent = gapQuestionText(item);
        wrap.appendChild(q);
        // Wrong options: other forms of the same verb when the answer is a conjugated verb,
        // otherwise other answers from this lesson, then from the rest of the level. No fillers.
        const opts = [item.answer];
        const seenAns = Object.create(null);
        seenAns[String(item.answer).toLowerCase()] = true;
        function addOpt(o) {
          const k = String(o || "").toLowerCase();
          if (!o || seenAns[k] || opts.length >= 4) return;
          seenAns[k] = true;
          opts.push(o);
        }
        frVerbAlternatives(item.answer, gapQuestionText(item)).forEach(addOpt);
        const lessonAnswers = pool
          .map(function (g) {
            return g.answer;
          })
          .sort(function () {
            return Math.random() - 0.5;
          });
        lessonAnswers.forEach(addOpt);
        if (opts.length < 4) {
          (data.exercises || []).forEach(function (other) {
            (other.examples || []).forEach(function (line) {
              const g = parseGapLine(line);
              if (g && g.answer.split(" ").length === String(item.answer).split(" ").length) addOpt(g.answer);
            });
          });
        }
        opts.sort(function () {
          return Math.random() - 0.5;
        });
        const row = document.createElement("div");
        row.className = "lh-vocab-options lh-gap-card__options";
        const continueBtn = document.createElement("button");
        continueBtn.type = "button";
        continueBtn.className = "btn-primary lh-gap-continue";
        continueBtn.textContent = I18n.t("learning_gap_continue");
        continueBtn.hidden = true;
        let locked = false;
        let pendingOk = false;
        opts.forEach(function (o) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "flashcard-btn lh-option-btn";
          b.textContent = o;
          b.addEventListener("click", function () {
            if (locked) return;
            locked = true;
            pendingOk = o === item.answer;
            Array.from(row.querySelectorAll("button")).forEach(function (btn) {
              btn.disabled = true;
            });
            if (pendingOk) {
              b.classList.add("is-correct");
              playElementAnimation(b, "answer-correct-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)");
              burstParticles(b);
            } else {
              b.classList.add("is-wrong");
              Array.from(row.querySelectorAll("button")).forEach(function (btn) {
                if (btn.textContent === item.answer) btn.classList.add("is-correct");
              });
            }
            continueBtn.hidden = false;
          });
          row.appendChild(b);
        });
        continueBtn.addEventListener("click", function () {
          if (continueBtn.hidden) return;
          haptic(6);
          Array.from(row.querySelectorAll("button")).forEach(function (btn) {
            btn.classList.remove("is-correct", "is-wrong");
          });
          continueBtn.hidden = true;
          onAnswered(item, pendingOk);
        });
        wrap.appendChild(row);
        wrap.appendChild(continueBtn);
        return wrap;
      }

      grammarPanel.innerHTML = "";
      const exFlow = document.createElement("div");
      exFlow.className = "lh-topics-flow lh-ex-flow";
      const exGridWrap = document.createElement("div");
      exGridWrap.className = "lh-topics-grid-wrap";
      const exTopicGrid = document.createElement("div");
      exTopicGrid.className = "lh-topic-grid lh-ex-topic-grid";
      const exTopicSummary = document.createElement("p");
      exTopicSummary.className = "lh-topic-grid-summary lh-muted";
      const exLessonPanel = document.createElement("div");
      exLessonPanel.className =
        "lh-topics-lesson-panel lh-lesson-view lh-ex-lesson-view is-hidden-panel";
      exGridWrap.appendChild(exTopicSummary);
      exGridWrap.appendChild(exTopicGrid);
      exFlow.appendChild(exGridWrap);
      exFlow.appendChild(exLessonPanel);
      grammarPanel.appendChild(exFlow);

      let exLessonOpen = false;
      let activeExIdx = -1;

      function showExGrid() {
        exLessonOpen = false;
        activeExIdx = -1;
        exGridWrap.classList.remove("is-hidden-panel");
        exLessonPanel.classList.add("is-hidden-panel");
        exLessonPanel.innerHTML = "";
      }

      function openExLesson(idx) {
        window.scrollTo({ top: 0, behavior: "instant" });
        exLessonOpen = true;
        activeExIdx = idx;
        exGridWrap.classList.add("is-hidden-panel");
        exLessonPanel.classList.remove("is-hidden-panel");
        renderExLesson(idx);
      }

      function closeExLesson() {
        window.scrollTo({ top: 0, behavior: "instant" });
        showExGrid();
      }

      function isExerciseTopicDone(topic) {
        const user = getActiveUser();
        if (!user) return false;
        const stats = ensureStats(user);
        return (stats.completedExercises || []).includes(level + " - " + topic);
      }

      function renderExTopicCard(ex, i) {
        const done = isExerciseTopicDone(ex.topic);
        const card = document.createElement("button");
        card.type = "button";
        card.className = "lh-topic-card lh-ex-topic-card" + (done ? " lh-topic-card--done" : "");
        if (i < 3 && !done) {
          const startHere = document.createElement("span");
          startHere.className = "lh-topic-card__start-here";
          startHere.textContent = I18n.t("learning_topic_start_here");
          startHere.style.backgroundColor = levelColor.accent;
          card.appendChild(startHere);
        }
        if (done) {
          const statusWrap = document.createElement("span");
          statusWrap.className = "lh-topic-card__status";
          const check = document.createElement("span");
          check.className = "lh-topic-card__check";
          check.textContent = "✓";
          check.style.color = levelColor.accent;
          check.setAttribute("aria-hidden", "true");
          statusWrap.appendChild(check);
          const undoBtn = document.createElement("button");
          undoBtn.type = "button";
          undoBtn.className = "lh-undo-link";
          undoBtn.textContent = I18n.t("learning_ex_undo_done");
          undoBtn.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (!getActiveUser()) return;
            undoExerciseCompletion(level, ex.topic);
            renderExTopicList();
            refreshLandingCardProgress(root, level, data);
            renderProgressPanel();
          });
          statusWrap.appendChild(undoBtn);
          card.appendChild(statusWrap);
        }
        const h = document.createElement("span");
        h.className = "lh-topic-card__title";
        h.textContent = exerciseTopicLabel(ex);
        card.appendChild(h);
        if (ex.q) {
          if (ex.sub) {
            const sub = document.createElement("span");
            sub.className = "lh-topic-card__sub";
            sub.textContent = ex.sub;
            card.appendChild(sub);
          }
          const st = getStars("grammarStars", level + "|" + ex.topic);
          const stars = document.createElement("span");
          stars.className = "lh-topic-card__stars" + (st ? " has-stars" : "");
          stars.textContent = starsText(st);
          stars.setAttribute("aria-label", st + "/3");
          card.appendChild(stars);
        }
        card.addEventListener("click", function () {
          openExLesson(i);
        });
        return card;
      }

      if (courseOfLevel(level) === "en" && root.querySelector('[data-tool-panel="verbs"]')) {
        const tensesBanner = document.createElement("div");
        tensesBanner.className = "lh-tenses-banner";
        const tbText = document.createElement("p");
        tbText.setAttribute("data-i18n", "grammar_tenses_banner");
        tbText.textContent = I18n.t("grammar_tenses_banner");
        const tbBtn = document.createElement("button");
        tbBtn.type = "button";
        tbBtn.className = "flashcard-btn lh-primary-btn";
        tbBtn.setAttribute("data-i18n", "grammar_tenses_btn");
        tbBtn.textContent = I18n.t("grammar_tenses_btn");
        tbBtn.addEventListener("click", function () {
          enterSection("verbs");
        });
        tensesBanner.appendChild(tbText);
        tensesBanner.appendChild(tbBtn);
        exGridWrap.insertBefore(tensesBanner, exGridWrap.firstChild);
      }

      /* ------------------------------------------------------------------
       * Sentence builder game: pick a level and a topic, rebuild 10 sentences from word tiles.
       * 2 points per sentence right first time, +5 for a perfect round (same points as the other games).
       * ------------------------------------------------------------------ */
      const SG_ROUND = 10;
      const SG_POINTS = 2;
      const SG_BONUS = 5;
      const sgCourse = courseOfLevel(level);

      function sgTopics(b) {
        const G = window.AndGrammar;
        const en = uiLang() === "en";
        const out = [];
        if (sgCourse === "en") {
          ((window.ANDRONICUS_GRAMMAR_EN || {})[b] || []).forEach(function (l) {
            out.push({ id: l.topic, label: en ? l.title.en : l.title.fr, sentences: G.sentencesFrom(l) });
          });
          (window.ANDRONICUS_TENSES_EN || []).forEach(function (t) {
            if (t.level !== b) return;
            const qs = [];
            Object.keys(t.sets || {}).forEach(function (k) {
              Array.prototype.push.apply(qs, t.sets[k]);
            });
            out.push({ id: t.id, label: (en ? "Tense: " : "Temps : ") + G.pick(t.name, { lang: uiLang() }), sentences: G.sentencesFrom({ ex: t.ex, q: qs }) });
          });
        } else {
          const lv = learningData["fr-" + b];
          ((lv && lv.exercises) || []).forEach(function (ex) {
            const sentences = [];
            (ex.examples || []).forEach(function (line) {
              const g = parseGapLine(line);
              if (!g) return;
              const sx = (g.before + " " + g.answer + " " + g.after)
                .replace(/\s*\([^)]*\)/g, "")
                .replace(/\s+([.,!?])/g, "$1")
                .replace(/\s+/g, " ")
                .trim();
              const n = sx.split(" ").length;
              if (n >= 3 && n <= 12 && !/___|→|«|…/.test(sx) && sentences.indexOf(sx) < 0) sentences.push(sx);
            });
            out.push({ id: ex.topic, label: exerciseTopicLabel(ex), sentences: sentences });
          });
          (window.ANDRONICUS_TENSES_FR || []).forEach(function (t) {
            if (t.level !== b) return;
            out.push({ id: t.id, label: (en ? "Tense: " : "Temps : ") + G.pick(t.name, { lang: uiLang() }), sentences: G.sentencesFrom({ ex: t.ex }) });
          });
        }
        return out.filter(function (x) {
          return x.sentences.length >= 3;
        });
      }

      function sgAward(n) {
        const user = getActiveUser();
        if (!user || !n) return;
        const stats = ensureStats(user);
        const lh = ensureLearningHub(stats);
        lh.vocabPoints = Math.max(0, vocabPointsFromStats(stats) + n);
        renderPointsBadge({ bump: n > 0 });
        saveUsers();
      }

      let sgLevel = baseLevelOf(level);
      let sgTopic = "mix";

      function openSentenceGame() {
        window.scrollTo({ top: 0, behavior: "instant" });
        exLessonOpen = true;
        activeExIdx = -1;
        exGridWrap.classList.add("is-hidden-panel");
        exLessonPanel.classList.remove("is-hidden-panel");
        renderSentencePicker();
      }

      function sgShell() {
        exLessonPanel.innerHTML = "";
        const en = uiLang() === "en";
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn-text lh-lesson-view__back";
        backBtn.textContent = I18n.t("learning_ex_back");
        backBtn.addEventListener("click", function () {
          renderExTopicList();
          closeExLesson();
        });
        exLessonPanel.appendChild(backBtn);
        const head = document.createElement("div");
        head.className = "sg-head";
        const h = document.createElement("h3");
        h.className = "sg-title";
        h.textContent = en ? "Sentence builder" : "Construis la phrase";
        const sub = document.createElement("p");
        sub.className = "sg-sub";
        sub.textContent = en
          ? "Put the words back in order. " + SG_POINTS + " points for each sentence right first time, +" + SG_BONUS + " for a perfect round."
          : "Remets les mots dans l'ordre. " + SG_POINTS + " points par phrase réussie du premier coup, +" + SG_BONUS + " pour un sans-faute.";
        head.appendChild(h);
        head.appendChild(sub);
        exLessonPanel.appendChild(head);
        return en;
      }

      function renderSentencePicker() {
        const en = sgShell();
        const pick = document.createElement("div");
        pick.className = "sg-pick";

        const lvLab = document.createElement("p");
        lvLab.className = "sg-label";
        lvLab.textContent = en ? "1. Choose your level" : "1. Choisis ton niveau";
        pick.appendChild(lvLab);
        const lvRow = document.createElement("div");
        lvRow.className = "sg-levels";
        EN_LEVELS.forEach(function (b, i) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sg-level" + (b === sgLevel ? " is-on" : "");
          const meter = document.createElement("span");
          meter.className = "lvl-switch__meter";
          for (let k = 0; k < 3; k += 1) {
            const bar = document.createElement("i");
            if (k <= i) bar.className = "is-on";
            meter.appendChild(bar);
          }
          btn.appendChild(meter);
          btn.appendChild(document.createTextNode(I18n.t("level_" + b)));
          btn.addEventListener("click", function () {
            sgLevel = b;
            sgTopic = "mix";
            renderSentencePicker();
          });
          lvRow.appendChild(btn);
        });
        pick.appendChild(lvRow);

        const tpLab = document.createElement("p");
        tpLab.className = "sg-label";
        tpLab.textContent = en ? "2. Choose a topic" : "2. Choisis un thème";
        pick.appendChild(tpLab);
        const topics = sgTopics(sgLevel);
        const tpRow = document.createElement("div");
        tpRow.className = "sg-topics";
        const all = [{ id: "mix", label: en ? "Mix of the whole level" : "Mélange de tout le niveau", sentences: [] }].concat(topics);
        all.forEach(function (tp) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sg-topic" + (tp.id === sgTopic ? " is-on" : "") + (tp.id === "mix" ? " sg-topic--mix" : "");
          btn.textContent = tp.label;
          btn.addEventListener("click", function () {
            sgTopic = tp.id;
            Array.prototype.forEach.call(tpRow.children, function (c) {
              c.classList.toggle("is-on", c === btn);
            });
          });
          tpRow.appendChild(btn);
        });
        pick.appendChild(tpRow);

        const go = document.createElement("button");
        go.type = "button";
        go.className = "sg-go";
        go.textContent = en ? "Launch! 🚀" : "Décollage ! 🚀";
        go.addEventListener("click", function () {
          startSentenceRound(topics);
        });
        pick.appendChild(go);
        exLessonPanel.appendChild(pick);
      }

      function startSentenceRound(topics) {
        const en = sgShell();
        let pool = [];
        topics.forEach(function (tp) {
          if (sgTopic === "mix" || tp.id === sgTopic) pool = pool.concat(tp.sentences);
        });
        pool = pool
          .filter(function (x, i) {
            return pool.indexOf(x) === i;
          })
          .sort();
        // Next sentences of this topic's rotation: none comes back until all have been built.
        const pickIdx = rotatingPick("sg|" + sgLevel + "|" + sgTopic, pool.length, SG_ROUND);
        pool = pickIdx.map(function (i) {
          return pool[i];
        });
        const topicName =
          sgTopic === "mix"
            ? (en ? "Mix · " : "Mélange · ") + I18n.t("level_" + sgLevel)
            : (topics.find(function (x) {
                return x.id === sgTopic;
              }) || {}).label || "";
        const bar = document.createElement("div");
        bar.className = "sg-bar";
        const tName = document.createElement("span");
        tName.className = "sg-bar__topic";
        tName.textContent = topicName;
        const pts = document.createElement("span");
        pts.className = "sg-bar__pts";
        let earned = 0;
        function drawPts() {
          pts.textContent = "★ " + earned + (en ? " points" : " points");
        }
        drawPts();
        bar.appendChild(tName);
        bar.appendChild(pts);
        exLessonPanel.appendChild(bar);

        const change = document.createElement("button");
        change.type = "button";
        change.className = "gm-btn gm-btn--ghost";
        change.textContent = en ? "Change topic" : "Changer de thème";
        change.addEventListener("click", renderSentencePicker);

        exLessonPanel.appendChild(
          window.AndGrammar.practice(
            pool.map(function (x) {
              return ["build", x];
            }),
            {
              lang: uiLang(),
              theme: "space",
              againLabel: en ? "New round" : "Nouvelle partie",
              doneLabel: en ? "Round complete!" : "Partie terminée !",
              onAgain: function () {
                startSentenceRound(topics);
              },
              extraButton: change,
              onAnswer: function (ok, first) {
                if (!ok || !first) return 0;
                earned += SG_POINTS;
                drawPts();
                sgAward(SG_POINTS);
                return SG_POINTS;
              },
              onFinish: function (stars, firstTry, total) {
                bumpLearningStreak(level);
                let note = "";
                if (firstTry === total && total > 0) {
                  earned += SG_BONUS;
                  drawPts();
                  sgAward(SG_BONUS);
                  note = en ? "Perfect round! +" + SG_BONUS + " bonus. " : "Sans-faute ! +" + SG_BONUS + " de bonus. ";
                }
                note += en ? "You earned " + earned + " points." : "Tu as gagné " + earned + " points.";
                if (!getActiveUser()) {
                  note += en ? " Sign in to keep your points." : " Connecte-toi pour garder tes points.";
                }
                return note;
              },
            }
          )
        );
      }

      {
        const gameCard = document.createElement("button");
        gameCard.type = "button";
        gameCard.className = "sg-card";
        gameCard.innerHTML =
          '<span class="sg-card__art" aria-hidden="true"><i></i><i></i><i></i><b>🚀</b></span><span class="sg-card__text"><strong></strong><span></span></span><span class="sg-card__go"></span>';
        function labelGameCard() {
          const en = uiLang() === "en";
          gameCard.querySelector("strong").textContent = en ? "Game: Sentence builder" : "Jeu : Construis la phrase";
          gameCard.querySelector(".sg-card__text span").textContent = en
            ? "Put the words in order, pick your level and topic, win points."
            : "Remets les mots dans l'ordre, choisis ton niveau et ton thème, gagne des points.";
          gameCard.querySelector(".sg-card__go").textContent = en ? "Play →" : "Jouer →";
        }
        labelGameCard();
        learningToolsLangRefreshers.push(labelGameCard);
        gameCard.addEventListener("click", openSentenceGame);
        exGridWrap.insertBefore(gameCard, exGridWrap.firstChild);
      }

      function renderExTopicList() {
        const exercises = data.exercises || [];
        let doneCount = 0;
        exercises.forEach(function (ex) {
          if (isExerciseTopicDone(ex.topic)) doneCount += 1;
        });
        exTopicSummary.textContent = I18n.t("learning_progress_grammar_summary", {
          n: String(doneCount),
          t: String(exercises.length),
        });
        exTopicGrid.innerHTML = "";
        const incomplete = [];
        const completed = [];
        exercises.forEach(function (ex, i) {
          const entry = { ex: ex, i: i };
          if (isExerciseTopicDone(ex.topic)) completed.push(entry);
          else incomplete.push(entry);
        });
        incomplete.forEach(function (entry) {
          exTopicGrid.appendChild(renderExTopicCard(entry.ex, entry.i));
        });
        if (completed.length) {
          const sep = document.createElement("div");
          sep.className = "lh-ex-topic-grid__separator";
          sep.setAttribute("aria-hidden", "true");
          const sepLabel = document.createElement("span");
          sepLabel.className = "lh-ex-topic-grid__separator-label";
          sepLabel.textContent = I18n.t("learning_topics_completed_sep");
          sep.appendChild(sepLabel);
          exTopicGrid.appendChild(sep);
          completed.forEach(function (entry) {
            exTopicGrid.appendChild(renderExTopicCard(entry.ex, entry.i));
          });
        }
      }

      /* New-style lesson (grammar-en.js): rule, formula, French trap, examples, interactive practice. */
      function renderNewLesson(ex) {
        exLessonPanel.innerHTML = "";
        const G = window.AndGrammar;
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn-text lh-lesson-view__back";
        backBtn.setAttribute("data-learning-chrome", "learning_ex_back");
        backBtn.textContent = I18n.t("learning_ex_back");
        backBtn.addEventListener("click", function () {
          renderExTopicList();
          closeExLesson();
        });
        const title = document.createElement("h3");
        title.className = "lh-lesson-view__title";
        title.textContent = exerciseTopicLabel(ex);
        exLessonPanel.appendChild(backBtn);
        exLessonPanel.appendChild(title);
        if (ex.sub) {
          const sub = document.createElement("p");
          sub.className = "gm-lesson__sub";
          sub.textContent = ex.sub;
          exLessonPanel.appendChild(sub);
        }
        exLessonPanel.appendChild(
          G.lessonView(ex, {
            lang: uiLang(),
            onFinish: function (n) {
              saveStars("grammarStars", level + "|" + ex.topic, n);
              if (getActiveUser() && !isExerciseTopicDone(ex.topic)) {
                recordExerciseCompletion(level, ex.topic);
                refreshLandingCardProgress(root, level, data);
                renderProgressPanel();
              } else {
                bumpLearningStreak(level);
              }
            },
          })
        );
      }

      function renderExLesson(idx) {
        const ex = data.exercises[idx];
        if (!ex) return;
        if (ex.q && window.AndGrammar) {
          renderNewLesson(ex);
          return;
        }
        exLessonPanel.innerHTML = "";

        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn-text lh-lesson-view__back";
        backBtn.setAttribute("data-learning-chrome", "learning_ex_back");
        backBtn.textContent = I18n.t("learning_ex_back");
        backBtn.addEventListener("click", closeExLesson);

        const title = document.createElement("h3");
        title.className = "lh-lesson-view__title";
        title.textContent = exerciseTopicLabel(ex);

        const learnSec = document.createElement("section");
        learnSec.className = "lh-lesson-block lh-lesson-section--learn";
        const learnH = document.createElement("h4");
        learnH.className = "lh-lesson-block__title";
        learnH.setAttribute("data-learning-chrome", "learning_ex_learn");
        learnH.textContent = I18n.t("learning_ex_learn");
        learnSec.appendChild(learnH);
        learnSec.appendChild(buildLearnPanel(ex));

        const examplesSec = document.createElement("section");
        examplesSec.className = "lh-lesson-block lh-lesson-section--examples";
        const examplesH = document.createElement("h4");
        examplesH.className = "lh-lesson-block__title";
        examplesH.setAttribute("data-learning-chrome", "learning_ex_examples");
        examplesH.textContent = I18n.t("learning_ex_examples");
        examplesSec.appendChild(examplesH);
        const examplesPlay = document.createElement("div");
        examplesPlay.className = "lh-ex-examples-play";

        const exGapAllItems = [];
        (ex.examples || []).forEach(function (line) {
          const g = parseGapLine(line);
          if (g) exGapAllItems.push(g);
        });
        const exGapOriginalLength = exGapAllItems.length;
        let exGapQueue = shuffleGapItems(exGapAllItems);
        let exGapFirstPassCorrect = 0;
        const exGapFirstSeen = Object.create(null);
        let exGapPosition = 0;
        let exGapWrongAdds = 0;

        function resetGapSession() {
          exGapQueue = shuffleGapItems(exGapAllItems);
          exGapFirstPassCorrect = 0;
          exGapPosition = 0;
          exGapWrongAdds = 0;
          Object.keys(exGapFirstSeen).forEach(function (k) {
            delete exGapFirstSeen[k];
          });
          renderExampleStep();
        }

        function renderGapComplete() {
          examplesPlay.innerHTML = "";
          const card = document.createElement("div");
          card.className = "lh-gap-results";

          const emoji = document.createElement("p");
          emoji.className = "lh-gap-results__emoji";
          emoji.innerHTML = AndIcon("party", "big");

          const fraction = document.createElement("p");
          fraction.className = "lh-gap-results__fraction";
          fraction.textContent =
            String(exGapFirstPassCorrect) + "/" + String(exGapOriginalLength);

          const restartBtn = document.createElement("button");
          restartBtn.type = "button";
          restartBtn.className = "flashcard-btn lh-primary-btn";
          restartBtn.textContent = I18n.t("learning_gap_restart");
          restartBtn.addEventListener("click", resetGapSession);

          card.appendChild(emoji);
          card.appendChild(fraction);
          card.appendChild(restartBtn);
          examplesPlay.appendChild(card);
        }

        function handleGapAnswer(item, ok) {
          const key = gapItemKey(item);
          if (!exGapFirstSeen[key]) {
            exGapFirstSeen[key] = true;
            if (ok) exGapFirstPassCorrect += 1;
          }

          exGapQueue.shift();
          if (!ok) {
            exGapWrongAdds += 1;
            exGapQueue.push(copyGapItem(item));
          }

          if (!exGapQueue.length) renderGapComplete();
          else renderExampleStep();
        }

        function renderExampleStep() {
          examplesPlay.innerHTML = "";
          if (!exGapOriginalLength) {
            const p = document.createElement("p");
            p.className = "lh-muted";
            p.textContent = I18n.t("learning_exercise_no_inline");
            examplesPlay.appendChild(p);
            return;
          }
          if (!exGapQueue.length) {
            renderGapComplete();
            return;
          }
          exGapPosition += 1;
          const item = exGapQueue[0];
          const prog = document.createElement("p");
          prog.className = "lh-muted lh-ex-example-prog";
          prog.textContent = I18n.t("learning_ex_example_progress", {
            current: String(exGapPosition),
            total: String(exGapOriginalLength + exGapWrongAdds),
          });
          const card = buildGapMcRow(item, exGapAllItems, exGapPosition, handleGapAnswer);
          examplesPlay.appendChild(prog);
          examplesPlay.appendChild(card);
        }
        examplesSec.appendChild(examplesPlay);

        const practiceSec = document.createElement("section");
        practiceSec.className = "lh-lesson-block lh-lesson-section--practice";
        const practiceH = document.createElement("h4");
        practiceH.className = "lh-lesson-block__title";
        practiceH.setAttribute("data-learning-chrome", "learning_ex_practice");
        practiceH.textContent = I18n.t("learning_ex_practice");
        const practiceP = document.createElement("p");
        practiceP.className = "lh-lesson-practice";
        practiceP.textContent = ex.practice || I18n.t("learning_exercise_extension_default");
        const selfMarkBtn = document.createElement("button");
        selfMarkBtn.type = "button";
        selfMarkBtn.className = "flashcard-btn lh-primary-btn";
        selfMarkBtn.setAttribute("data-learning-chrome", "learning_ex_mark_done");
        const practiceMsg = document.createElement("p");
        practiceMsg.className = "exercise-complete-msg hidden";

        function syncPracticeMarkBtn() {
          const user = getActiveUser();
          const done = isExerciseTopicDone(ex.topic);
          if (!user) {
            selfMarkBtn.disabled = true;
            selfMarkBtn.className = "flashcard-btn lh-primary-btn";
            selfMarkBtn.textContent = I18n.t("learning_ex_mark_done");
            practiceMsg.classList.add("hidden");
            return;
          }
          selfMarkBtn.disabled = false;
          if (done) {
            selfMarkBtn.className = "lh-undo-link lh-practice-undo-btn";
            selfMarkBtn.textContent = I18n.t("learning_ex_undo_done");
            practiceMsg.textContent = I18n.t("learning_ex_practice_congrats");
            practiceMsg.classList.remove("hidden");
          } else {
            selfMarkBtn.className = "flashcard-btn lh-primary-btn";
            selfMarkBtn.textContent = I18n.t("learning_ex_mark_done");
            practiceMsg.classList.add("hidden");
          }
        }

        selfMarkBtn.addEventListener("click", function () {
          if (!getActiveUser()) return;
          if (isExerciseTopicDone(ex.topic)) {
            undoExerciseCompletion(level, ex.topic);
            renderExTopicList();
            syncPracticeMarkBtn();
            refreshLandingCardProgress(root, level, data);
            renderProgressPanel();
          } else {
            const res = recordExerciseCompletion(level, ex.topic);
            if (res && res.ok) {
              const flash = showTopicCompleteFlash(exLessonPanel, exerciseTopicLabel(ex));
              setTimeout(function () {
                if (flash.parentNode) flash.parentNode.removeChild(flash);
                renderExTopicList();
                refreshLandingCardProgress(root, level, data);
                renderProgressPanel();
                closeExLesson();
              }, 1200);
            } else {
              renderExTopicList();
              syncPracticeMarkBtn();
              refreshLandingCardProgress(root, level, data);
              renderProgressPanel();
            }
          }
        });
        syncPracticeMarkBtn();
        practiceSec.appendChild(practiceH);
        practiceSec.appendChild(practiceP);
        practiceSec.appendChild(selfMarkBtn);
        practiceSec.appendChild(practiceMsg);

        exLessonPanel.appendChild(backBtn);
        exLessonPanel.appendChild(title);
        exLessonPanel.appendChild(learnSec);
        exLessonPanel.appendChild(examplesSec);
        exLessonPanel.appendChild(practiceSec);
        renderExampleStep();
      }

      function refreshExercisesPanel() {
        if (exLessonOpen && activeExIdx >= 0) renderExLesson(activeExIdx);
        else renderExTopicList();
      }
      renderExTopicList();

      flashcardsPanel.innerHTML = "";
      const stage = document.createElement("div");
      stage.className = "flashcard-stage";
      const top = document.createElement("div");
      top.className = "flashcard-trainer__top flashcard-trainer__top--stack";
      const deckRow = document.createElement("div");
      deckRow.className = "flashcard-trainer__top-row";
      const label = document.createElement("label");
      label.setAttribute("for", "flashcard-topic-" + level);
      label.textContent = I18n.t("flashcard_deck_label");
      const topicSelect = document.createElement("select");
      topicSelect.id = "flashcard-topic-" + level;
      topicSelect.className = "flashcard-topic";
      deckRow.appendChild(label);
      deckRow.appendChild(topicSelect);
      top.appendChild(deckRow);
      const deckCountHint = document.createElement("p");
      deckCountHint.className = "flashcard-deck-count";
      deckCountHint.setAttribute("aria-live", "polite");
      const sessionHint = document.createElement("p");
      sessionHint.className = "flashcard-session-hint";
      const sessionProgressTrack = document.createElement("div");
      sessionProgressTrack.className = "flashcard-progress-bar-track";
      const sessionProgressFill = document.createElement("div");
      sessionProgressFill.className = "flashcard-progress-bar-fill";
      sessionProgressTrack.appendChild(sessionProgressFill);
      const sessionProgressLabel = document.createElement("p");
      sessionProgressLabel.className = "flashcard-progress-label";
      const liveScore = document.createElement("p");
      liveScore.className = "flashcard-live-score";
      liveScore.setAttribute("aria-live", "polite");
      const flipBtn = document.createElement("button");
      flipBtn.type = "button";
      flipBtn.className = "flashcard";
      const langToggleBtn = document.createElement("button");
      langToggleBtn.type = "button";
      langToggleBtn.className = "flashcard-lang-toggle";
      function syncLangToggleLabel() {
        const current = readFlashcardFirstLang();
        langToggleBtn.textContent = I18n.t(
          current === "fr" ? "flashcard_lang_toggle_to_en" : "flashcard_lang_toggle_to_fr"
        );
        langToggleBtn.setAttribute(
          "aria-label",
          I18n.t(current === "fr" ? "flashcard_order_en_option" : "flashcard_order_fr_option")
        );
      }
      syncLangToggleLabel();
      langToggleBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        writeFlashcardFirstLang(readFlashcardFirstLang() === "fr" ? "en" : "fr");
      });
      const bookmarkBtn = document.createElement("button");
      bookmarkBtn.type = "button";
      bookmarkBtn.className = "flashcard-bookmark";
      bookmarkBtn.setAttribute("aria-label", I18n.t("flashcard_bookmark_add"));
      const removeSavedBtn = document.createElement("button");
      removeSavedBtn.type = "button";
      removeSavedBtn.className = "flashcard-btn flashcard-remove-saved";
      removeSavedBtn.style.color = "#b74848";
      removeSavedBtn.textContent = I18n.t("flashcard_remove_saved");
      removeSavedBtn.hidden = true;
      const bookmarkSvgOutline =
        '<svg class="flashcard-bookmark__svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="M7 3h10a1 1 0 0 1 1 1v17l-5-3.5L8 21V4a1 1 0 0 1 1-1z"/></svg>';
      const bookmarkSvgFilled =
        '<svg class="flashcard-bookmark__svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M7 3h10a1 1 0 0 1 1 1v17l-5-3.5L8 21V4a1 1 0 0 1 1-1z"/></svg>';
      const front = document.createElement("span");
      front.className = "flashcard__side flashcard__front";
      const back = document.createElement("span");
      back.className = "flashcard__side flashcard__back";
      flipBtn.appendChild(langToggleBtn);
      flipBtn.appendChild(removeSavedBtn);
      flipBtn.appendChild(bookmarkBtn);
      flipBtn.appendChild(front);
      flipBtn.appendChild(back);
      const controls = document.createElement("div");
      controls.className = "flashcard-controls";
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "flashcard-btn";
      prevBtn.textContent = I18n.t("flashcard_prev");
      const progress = document.createElement("span");
      progress.className = "flashcard-progress";
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "flashcard-btn";
      nextBtn.textContent = I18n.t("flashcard_next");
      const againBtn = document.createElement("button");
      againBtn.type = "button";
      againBtn.className = "flashcard-btn flashcard-btn--save-later";
      againBtn.textContent = I18n.t("flashcard_again");
      const gotItBtn = document.createElement("button");
      gotItBtn.type = "button";
      gotItBtn.className = "flashcard-btn flashcard-btn--got-it";
      gotItBtn.textContent = I18n.t("flashcard_got_it");
      controls.appendChild(prevBtn);
      controls.appendChild(progress);
      controls.appendChild(nextBtn);
      controls.appendChild(againBtn);
      controls.appendChild(gotItBtn);
      const completeOverlay = document.createElement("div");
      completeOverlay.className = "flashcard-complete-overlay hidden";
      const completeInner = document.createElement("div");
      completeInner.className = "flashcard-complete-overlay__inner";
      const completeTitle = document.createElement("h4");
      const completePct = document.createElement("div");
      completePct.className = "flashcard-complete-pct";
      const completeStars = document.createElement("div");
      completeStars.className = "flashcard-complete-stars";
      completeStars.setAttribute("aria-hidden", "true");
      const completeStarSpans = [];
      for (let si = 0; si < 3; si += 1) {
        const starSpan = document.createElement("span");
        starSpan.textContent = "★";
        completeStars.appendChild(starSpan);
        completeStarSpans.push(starSpan);
      }
      const completeMsg = document.createElement("p");
      completeMsg.className = "flashcard-complete-msg";
      const completeSummary = document.createElement("p");
      const completeActions = document.createElement("div");
      completeActions.className = "flashcard-complete-actions";
      const btnWrongOnly = document.createElement("button");
      btnWrongOnly.type = "button";
      btnWrongOnly.className = "btn-primary";
      btnWrongOnly.textContent = I18n.t("flashcard_complete_wrong_only");
      const btnFullAgain = document.createElement("button");
      btnFullAgain.type = "button";
      btnFullAgain.className = "flashcard-btn";
      btnFullAgain.textContent = I18n.t("flashcard_complete_full_again");
      completeActions.appendChild(btnWrongOnly);
      completeActions.appendChild(btnFullAgain);
      completeInner.appendChild(completeTitle);
      completeInner.appendChild(completePct);
      completeInner.appendChild(completeStars);
      completeInner.appendChild(completeMsg);
      completeInner.appendChild(completeSummary);
      completeInner.appendChild(completeActions);
      completeOverlay.appendChild(completeInner);
      stage.appendChild(top);
      stage.appendChild(deckCountHint);
      stage.appendChild(sessionHint);
      stage.appendChild(sessionProgressTrack);
      stage.appendChild(sessionProgressLabel);
      stage.appendChild(liveScore);
      stage.appendChild(flipBtn);
      stage.appendChild(controls);
      stage.appendChild(completeOverlay);
      flashcardsPanel.appendChild(stage);

      const decks = data.flashcards;
      const topicNames = Object.keys(decks);
      const SAVED_CARDS_DECK = "__saved_cards__";

      function sortedFlashcardDeckNames(names) {
        const themed = names
          .filter(function (name) {
            return name !== "Master 1000";
          })
          .sort();
        if (names.indexOf("Master 1000") >= 0) {
          themed.push("Master 1000");
        }
        return themed;
      }

      function defaultFlashcardTopic(names) {
        const ordered = sortedFlashcardDeckNames(names);
        return ordered[0] || "";
      }

      function flashcardDeckOptionLabel(name) {
        if (name === "Master 1000") return I18n.t("flashcard_full_deck_name");
        if (name === IRREGULAR_DECK_NAME) return I18n.t("learning_tab_verbs");
        return name;
      }

      let activeTopic = defaultFlashcardTopic(topicNames);
      let sessionIndices = [];
      let sessionPos = 0;
      let sessionCorrect = 0;
      let sessionWrong = 0;
      let wrongKeysThisSession = {};
      let lastSessionWrongKeys = null;
      let lastSessionMode = "full";
      let lastCompleteStats = null;
      let showingBack = false;
      let sessionSummarySaved = false;

      function updateFlashcardSessionProgress() {
        const total = sessionIndices.length;
        const completed = total ? Math.min(sessionPos, total) : 0;
        const pct = total ? (completed / total) * 100 : 0;
        sessionProgressFill.style.width = String(pct) + "%";
        sessionProgressFill.style.backgroundColor = levelColor.accent;
        sessionProgressLabel.textContent = total
          ? I18n.t("flashcard_session_progress", {
              n: String(completed),
              total: String(total),
            })
          : "";
        updateLiveScore();
      }

      function updateLiveScore() {
        const total = sessionIndices.length;
        if (!total) {
          liveScore.textContent = "";
          liveScore.classList.add("hidden");
          return;
        }
        liveScore.classList.remove("hidden");
        liveScore.textContent = I18n.t("flashcard_live_score", {
          correct: String(sessionCorrect),
          total: String(total),
        });
      }

      function flashcardStarFillCount(pct) {
        if (pct > 90) return 3;
        if (pct >= 70) return 2;
        return 1;
      }

      function flashcardCompleteEncouragement(pct) {
        if (pct > 90) return I18n.t("flashcard_complete_msg_excellent");
        if (pct >= 70) return I18n.t("flashcard_complete_msg_good");
        return I18n.t("flashcard_complete_msg_review");
      }

      function updateCompleteOverlay(stats) {
        const total = stats.total || 0;
        const pct =
          stats.pct != null ? stats.pct : total ? Math.round((stats.correct / total) * 100) : 0;
        const filled = flashcardStarFillCount(pct);
        completeTitle.textContent = I18n.t("flashcard_complete_title");
        completePct.textContent = String(pct) + "%";
        completeStarSpans.forEach(function (starSpan, i) {
          starSpan.style.color = i < filled ? "var(--accent)" : "var(--border)";
        });
        completeMsg.textContent = flashcardCompleteEncouragement(pct);
        completeSummary.textContent = I18n.t("flashcard_complete_summary", {
          correct: String(stats.correct),
          wrong: String(stats.wrong),
          total: String(stats.total),
        });
      }

      function applySessionHintFromState() {
        const deck = fullDeck();
        if (!deck.length || !sessionIndices.length) {
          return;
        }
        const totalInDeck = deck.length;
        const n = sessionIndices.length;
        if (totalInDeck > FLASHCARD_SESSION_CAP) {
          sessionHint.textContent = I18n.t("flashcard_session_sample_hint", {
            n: String(n),
            total: String(totalInDeck),
          });
        } else {
          sessionHint.textContent = I18n.t("flashcard_session_full_hint", { n: String(n) });
        }
      }

      const flashMeta = function () {
        return {
          level: level,
          topic: activeTopic === SAVED_CARDS_DECK ? I18n.t("flashcard_saved_deck_name") : activeTopic,
        };
      };

      function savedDeckCards() {
        const user = getActiveUser();
        if (!user) return [];
        const lh = ensureLearningHub(ensureStats(user));
        return (lh.savedFlashcards || [])
          .filter(function (item) {
            return item.level === level;
          })
          .map(function (item) {
            return {
              front: item.front,
              back: item.back,
              _savedDeck: item.deck,
            };
          });
      }

      function currentCardSourceDeck(card) {
        if (activeTopic === SAVED_CARDS_DECK) {
          return (card && card._savedDeck) || I18n.t("flashcard_saved_deck_name");
        }
        return activeTopic;
      }

      function isCardBookmarked(card) {
        const user = getActiveUser();
        if (!user || !card) return false;
        const lh = ensureLearningHub(ensureStats(user));
        const sourceDeck = currentCardSourceDeck(card);
        return (lh.savedFlashcards || []).some(function (item) {
          return (
            item.level === level &&
            item.deck === sourceDeck &&
            item.front === card.front &&
            item.back === card.back
          );
        });
      }

      function updateBookmarkButton(card) {
        if (!card) {
          bookmarkBtn.hidden = true;
          return;
        }
        bookmarkBtn.hidden = false;
        const user = getActiveUser();
        if (!user) {
          bookmarkBtn.disabled = true;
          bookmarkBtn.classList.remove("is-saved");
          bookmarkBtn.innerHTML = bookmarkSvgOutline;
          bookmarkBtn.setAttribute("aria-label", I18n.t("flashcard_bookmark_add"));
          return;
        }
        bookmarkBtn.disabled = false;
        const saved = isCardBookmarked(card);
        bookmarkBtn.classList.toggle("is-saved", saved);
        bookmarkBtn.innerHTML = saved ? bookmarkSvgFilled : bookmarkSvgOutline;
        bookmarkBtn.setAttribute(
          "aria-label",
          saved ? I18n.t("flashcard_bookmark_remove") : I18n.t("flashcard_bookmark_add")
        );
      }

      function updateRemoveSavedButton(card) {
        const onSavedDeck = activeTopic === SAVED_CARDS_DECK;
        if (
          !onSavedDeck ||
          !card ||
          !getActiveUser() ||
          !sessionIndices.length ||
          sessionPos >= sessionIndices.length
        ) {
          removeSavedBtn.hidden = true;
          return;
        }
        removeSavedBtn.hidden = false;
        removeSavedBtn.textContent = I18n.t("flashcard_remove_saved");
      }

      function fullDeck() {
        if (activeTopic === SAVED_CARDS_DECK) {
          return savedDeckCards();
        }
        return decks[activeTopic] || [];
      }

      function startSession(mode, wrongKeyFilter) {
        const deck = fullDeck();
        lastSessionMode = mode || "full";
        wrongKeysThisSession = {};
        sessionCorrect = 0;
        sessionWrong = 0;
        showingBack = false;
        sessionSummarySaved = false;
        completeOverlay.classList.add("hidden");
        lastCompleteStats = null;
        if (!deck.length) {
          sessionIndices = [];
          sessionPos = 0;
          lastSessionWrongKeys = null;
          sessionHint.textContent = "";
          updateFlashcardSessionProgress();
          renderCard();
          return;
        }
        const useWrongFilter =
          wrongKeyFilter &&
          typeof wrongKeyFilter.has === "function" &&
          wrongKeyFilter.size > 0;
        if (useWrongFilter) {
          sessionIndices = [];
          for (let i = 0; i < deck.length; i += 1) {
            if (wrongKeyFilter.has(flashcardCardKey(deck[i]))) sessionIndices.push(i);
          }
        } else {
          sessionIndices = buildFlashcardSessionIndices(deck.length, level + "|" + activeTopic);
        }
        if (!sessionIndices.length) {
          sessionPos = 0;
          lastSessionWrongKeys = null;
          updateFlashcardSessionProgress();
          renderCard();
          return;
        }
        sessionPos = 0;
        lastSessionWrongKeys = null;
        applySessionHintFromState();
        prevBtn.classList.add("hidden");
        nextBtn.classList.add("hidden");
        updateFlashcardSessionProgress();
        renderCard();
      }

      function finishSession() {
        if (sessionSummarySaved) return;
        sessionSummarySaved = true;
        const total = sessionIndices.length;
        const wrongCount = sessionWrong;
        const correctCount = sessionCorrect;
        const accuracyPct = total ? Math.round((sessionCorrect / total) * 100) : 0;
        lastSessionWrongKeys = {};
        Object.keys(wrongKeysThisSession).forEach(function (k) {
          lastSessionWrongKeys[k] = true;
        });
        lastCompleteStats = {
          correct: correctCount,
          wrong: wrongCount,
          total: total,
          pct: accuracyPct,
        };
        recordFlashcardSessionComplete({
          level: level,
          topic: activeTopic,
          correct: correctCount,
          wrong: wrongCount,
          total: total,
          mode: lastSessionMode,
        });
        updateCompleteOverlay(lastCompleteStats);
        const wrongSetSize = Object.keys(lastSessionWrongKeys).length;
        btnWrongOnly.classList.toggle("hidden", wrongSetSize === 0);
        completeOverlay.classList.remove("hidden");
        playElementAnimation(completeInner, "celebrate-bounce 0.4s ease");
      }

      function updateDeckCountHint() {
        const n = fullDeck().length;
        deckCountHint.textContent =
          n === 1 ? I18n.t("flashcard_deck_card_count_one") : I18n.t("flashcard_deck_card_count", { n: String(n) });
      }

      function populateTopicSelect() {
        const prev = activeTopic;
        topicSelect.innerHTML = "";
        const savedOpt = document.createElement("option");
        savedOpt.value = SAVED_CARDS_DECK;
        savedOpt.setAttribute("data-saved-deck-option", "1");
        savedOpt.textContent = I18n.t("flashcard_saved_deck_name");
        topicSelect.appendChild(savedOpt);
        sortedFlashcardDeckNames(topicNames).forEach(function (name) {
          const option = document.createElement("option");
          option.value = name;
          option.textContent = flashcardDeckOptionLabel(name);
          topicSelect.appendChild(option);
        });
        if (prev === SAVED_CARDS_DECK || (prev && topicNames.indexOf(prev) >= 0)) {
          activeTopic = prev;
        } else {
          activeTopic = defaultFlashcardTopic(topicNames);
        }
        topicSelect.value = activeTopic;
      }

      populateTopicSelect();
      updateDeckCountHint();

      function renderCard() {
        const deck = fullDeck();
        if (sessionIndices.length && sessionPos >= sessionIndices.length) {
          if (!sessionSummarySaved) finishSession();
          front.textContent = I18n.t("flashcard_session_done_face");
          back.textContent = I18n.t("flashcard_session_done_back");
          progress.textContent =
            String(sessionIndices.length) + " / " + String(sessionIndices.length);
          flipBtn.classList.remove("is-flipped");
          showingBack = false;
          bookmarkBtn.hidden = true;
          removeSavedBtn.hidden = true;
          updateFlashcardSessionProgress();
          return;
        }
        if (!deck.length) {
          if (activeTopic === SAVED_CARDS_DECK) {
            front.textContent = I18n.t("flashcard_saved_empty");
          } else {
            front.textContent = I18n.t("flashcard_empty_deck");
          }
          back.textContent = "";
          progress.textContent = "0 / 0";
          sessionHint.textContent = "";
          bookmarkBtn.hidden = true;
          removeSavedBtn.hidden = true;
          updateFlashcardSessionProgress();
          return;
        }
        if (!sessionIndices.length) {
          front.textContent = I18n.t("flashcard_pick_deck");
          back.textContent = "";
          progress.textContent = "0 / 0";
          bookmarkBtn.hidden = true;
          removeSavedBtn.hidden = true;
          updateFlashcardSessionProgress();
          return;
        }
        const idx = sessionIndices[sessionPos];
        const card = deck[idx];
        if (!card) return;
        const enLine = I18n.t("flashcard_side_english") + card.front;
        const frLine = I18n.t("flashcard_side_french") + card.back;
        if (readFlashcardFirstLang() === "fr") {
          front.textContent = frLine;
          back.textContent = enLine;
        } else {
          front.textContent = enLine;
          back.textContent = frLine;
        }
        progress.textContent =
          String(sessionPos + 1) + " / " + String(sessionIndices.length);
        flipBtn.classList.toggle("is-flipped", showingBack);
        updateBookmarkButton(card);
        updateRemoveSavedButton(card);
        updateFlashcardSessionProgress();
      }

      removeSavedBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        const user = getActiveUser();
        if (!user || activeTopic !== SAVED_CARDS_DECK) return;
        const deckNow = fullDeck();
        if (!deckNow.length || sessionPos >= sessionIndices.length) return;
        const idx = sessionIndices[sessionPos];
        const card = deckNow[idx];
        if (!card) return;
        const stats = ensureStats(user);
        const lh = ensureLearningHub(stats);
        lh.savedFlashcards = (lh.savedFlashcards || []).filter(function (item) {
          return !(item.front === card.front && item.back === card.back);
        });
        saveUsers();
        updateDeckCountHint();
        startSession("full", null);
      });

      bookmarkBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        const user = getActiveUser();
        if (!user) return;
        const deckNow = fullDeck();
        if (!deckNow.length || sessionPos >= sessionIndices.length) return;
        const idx = sessionIndices[sessionPos];
        const card = deckNow[idx];
        if (!card) return;
        const stats = ensureStats(user);
        const lh = ensureLearningHub(stats);
        if (!lh.savedFlashcards) lh.savedFlashcards = [];
        const sourceDeck = currentCardSourceDeck(card);
        let found = -1;
        for (let si = 0; si < lh.savedFlashcards.length; si += 1) {
          const item = lh.savedFlashcards[si];
          if (
            item.level === level &&
            item.deck === sourceDeck &&
            item.front === card.front &&
            item.back === card.back
          ) {
            found = si;
            break;
          }
        }
        if (found >= 0) {
          lh.savedFlashcards.splice(found, 1);
        } else {
          lh.savedFlashcards.push({
            level: level,
            deck: sourceDeck,
            front: card.front,
            back: card.back,
          });
        }
        saveUsers();
        if (activeTopic === SAVED_CARDS_DECK) {
          updateDeckCountHint();
          startSession("full", null);
        } else {
          updateBookmarkButton(card);
        }
      });

      topicSelect.addEventListener("change", function () {
        activeTopic = topicSelect.value;
        updateDeckCountHint();
        startSession("full", null);
      });

      flipBtn.addEventListener("click", function () {
        haptic(4);
        showingBack = !showingBack;
        renderCard();
      });

      nextBtn.addEventListener("click", function () {
        if (!sessionIndices.length) return;
        sessionPos = Math.min(sessionIndices.length - 1, sessionPos + 1);
        showingBack = false;
        renderCard();
      });

      prevBtn.addEventListener("click", function () {
        if (!sessionIndices.length) return;
        sessionPos = Math.max(0, sessionPos - 1);
        showingBack = false;
        renderCard();
      });

      againBtn.addEventListener("click", function () {
        haptic([8, 40, 8]);
        if (!sessionIndices.length || sessionPos >= sessionIndices.length) return;
        if (!showingBack) showingBack = true;
        const deck = fullDeck();
        const idx = sessionIndices[sessionPos];
        const card = deck[idx];
        const key = flashcardCardKey(card);
        wrongKeysThisSession[key] = true;
        sessionWrong += 1;
        recordFlashcardResult(false, flashMeta());
        playElementAnimation(flipBtn, "card-again 0.3s ease");
        sessionPos += 1;
        showingBack = false;
        if (sessionPos >= sessionIndices.length) {
          renderCard();
        } else {
          renderCard();
        }
      });

      gotItBtn.addEventListener("click", function () {
        haptic(8);
        if (!sessionIndices.length || sessionPos >= sessionIndices.length) return;
        if (!showingBack) showingBack = true;
        sessionCorrect += 1;
        recordFlashcardResult(true, flashMeta());
        playElementAnimation(flipBtn, "card-got-it 0.3s ease");
        sessionPos += 1;
        showingBack = false;
        renderCard();
      });

      btnWrongOnly.addEventListener("click", function () {
        if (!lastSessionWrongKeys) return;
        const filter = new Set(Object.keys(lastSessionWrongKeys));
        startSession("wrong_retry", filter);
      });

      btnFullAgain.addEventListener("click", function () {
        startSession("full", null);
      });

      startSession("full", null);

      flashcardOrderRefreshers.push(function () {
        syncLangToggleLabel();
        showingBack = false;
        renderCard();
      });

      learningToolsLangRefreshers.push(function () {
        root.querySelectorAll(".lh-chip--streak .lh-chip__lab").forEach(function (lab) {
          lab.textContent = I18n.t("learning_hub_streak");
        });
        const streakHintEl = root.querySelector(".lh-streak-hint");
        if (streakHintEl) streakHintEl.innerHTML = streakHintHtml();
        root.querySelectorAll("[data-learning-chrome]").forEach(function (el) {
          const key = el.getAttribute("data-learning-chrome");
          if (key) el.textContent = I18n.t(key);
        });
        const hubLevelLink = root.querySelector("[data-hub-level-link]");
        if (hubLevelLink) hubLevelLink.textContent = I18n.t("level_" + baseLevelOf(level));
        const backMenuBtn = root.querySelector(".lh-back-to-menu");
        if (backMenuBtn) backMenuBtn.textContent = I18n.t("learning_back_to_menu");
        const landingIntro = root.querySelector(".level-landing__intro");
        const landingHeading = root.querySelector(".level-landing__heading");
        if (landingIntro) landingIntro.textContent = I18n.t("learning_level_desc_" + baseLevelOf(level));
        if (landingHeading) {
          landingHeading.textContent = I18n.t("level_" + baseLevelOf(level));
          landingHeading.style.color = levelColor.accent;
        }
        applyBackToMenuColor();
        label.textContent = I18n.t("flashcard_deck_label");
        syncLangToggleLabel();
        const savedDeckOpt = topicSelect.querySelector('[data-saved-deck-option="1"]');
        if (savedDeckOpt) savedDeckOpt.textContent = I18n.t("flashcard_saved_deck_name");
        populateTopicSelect();
        updateDeckCountHint();
        prevBtn.textContent = I18n.t("flashcard_prev");
        nextBtn.textContent = I18n.t("flashcard_next");
        againBtn.textContent = I18n.t("flashcard_again");
        gotItBtn.textContent = I18n.t("flashcard_got_it");
        if (!removeSavedBtn.hidden) {
          removeSavedBtn.textContent = I18n.t("flashcard_remove_saved");
        }
        btnWrongOnly.textContent = I18n.t("flashcard_complete_wrong_only");
        btnFullAgain.textContent = I18n.t("flashcard_complete_full_again");
        applySessionHintFromState();
        updateFlashcardSessionProgress();
        if (!completeOverlay.classList.contains("hidden") && lastCompleteStats) {
          updateCompleteOverlay(lastCompleteStats);
        }
        refreshExercisesPanel();
        renderHomeworkPanel();
        renderProgressPanel();
        refreshLandingCardProgress(root, level, data);
        refreshStreakHeader();
        renderCard();
      });
  }

  if (bookingTimesUnknownInput) {
    bookingTimesUnknownInput.addEventListener("change", function () {
      if (bookingTimesUnknownInput.checked) {
        bookingSlotSelections = [];
        bookingActiveDayIndex = null;
        bookingSlotsWarning.classList.add("hidden");
      }
      buildBookingCalendar();
    });
  }

  bookingForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const missingFields = getBookingMissingFields();
    bookingSlotsWarning.classList.add("hidden");
    if (bookingSubmitError) {
      bookingSubmitError.textContent = "";
      bookingSubmitError.classList.add("hidden");
    }
    if (missingFields.length > 0) {
      if (bookingSubmitError) {
        bookingSubmitError.textContent = I18n.t("booking_err_missing_fields_intro", {
          fields: missingFields.join(", "),
        });
        bookingSubmitError.classList.remove("hidden");
        bookingSubmitError.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    const levelValue = (bookingLevelInput && bookingLevelInput.value) || "";
    const slotLabels = bookingTimesUnknownSelected()
      ? [I18n.t("booking_times_unknown_label")]
      : bookingSlotSelections
          .slice()
          .sort(bookingSortSelections)
          .map(function (s) {
            return bookingFormatSlot(s.dayIndex, s.hour);
          });
    const row = {
      parentName: (bookingParentNameInput && bookingParentNameInput.value.trim()) || "",
      parentEmail: (bookingParentEmailInput && bookingParentEmailInput.value.trim()) || "",
      studentName: (bookingStudentNameInput && bookingStudentNameInput.value.trim()) || "",
      name:
        ((bookingStudentNameInput && bookingStudentNameInput.value.trim()) || "") +
        " (" +
        (((bookingParentNameInput && bookingParentNameInput.value.trim()) || "") ||
          I18n.t("booking_parent_fallback")) +
        ")",
      phone: (bookingPhoneInput && bookingPhoneInput.value.trim()) || "",
      level: levelValue === "unknown" ? I18n.t("booking_level_unknown_badge") : levelValue,
      slots: slotLabels,
      createdAt: new Date().toLocaleString(),
    };
    let cloudSaved = false;
    if (isSupabaseConfigured()) {
      const sb = getSupabaseClient();
      if (sb) {
        const { error } = await sb.from("bookings").insert({
          name: row.name,
          phone: row.phone,
          level: row.level,
          slots: row.slots,
          parent_email: row.parentEmail || null,
        });
        cloudSaved = !error;
        if (error) console.error(error);
      }
    }
    let persisted = cloudSaved;
    if (!cloudSaved) {
      try {
        bookings.push(row);
        saveBookings();
        persisted = true;
      } catch (err) {
        console.error(err);
        persisted = false;
      }
    }
    if (!persisted) {
      if (bookingSubmitError) {
        bookingSubmitError.textContent = I18n.t("booking_error_submit");
        bookingSubmitError.classList.remove("hidden");
        bookingSubmitError.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    if (adminUnlocked) {
      if (cloudSaved && hasAdminApiSecret()) {
        await refreshAdminCloudData();
      } else {
        renderAdminPanel();
      }
    }
    bookingForm.classList.add("hidden");
    bookingSuccess.classList.remove("hidden");
    if (bookingSuccessWarning) {
      const showPartial = isSupabaseConfigured() && !cloudSaved;
      bookingSuccessWarning.classList.toggle("hidden", !showPartial);
      if (showPartial) {
        bookingSuccessWarning.textContent = I18n.t("booking_error_submit_partial");
      }
    }
    if (bookingSuccessDetail) {
      if (cloudSaved) {
        bookingSuccessDetail.textContent = "";
        bookingSuccessDetail.classList.add("hidden");
      } else if (isSupabaseConfigured()) {
        bookingSuccessDetail.textContent = I18n.t("booking_success_local_fallback");
        bookingSuccessDetail.classList.remove("hidden");
      } else {
        bookingSuccessDetail.textContent = I18n.t("booking_success_small");
        bookingSuccessDetail.classList.remove("hidden");
      }
    }
  });

  loadUsers();
  initAccountPasswordUi();
  loadBookings();
  loadPayments();
  (async function bootstrapApp() {
    try {
      activeUsername = localStorage.getItem(ACTIVE_USER_KEY);
    } catch (e) {
      activeUsername = null;
    }
    if (!users[activeUsername]) activeUsername = null;
    if (activeUsername && users[activeUsername] && users[activeUsername].password) {
      const cloudUser = await fetchCloudUser(activeUsername, users[activeUsername].password);
      if (cloudUser) {
        users[activeUsername] = keepFurthestVocabPath(users[activeUsername], cloudUser);
        saveUsers();
      } else {
        scheduleActiveUserCloudSync();
      }
    }
    renderAccountPanel();
    buildBookingCalendar();
    initLearningTools();
    forceInitialHomeView();
    // Reloaded inside Learn English: reopen the same level and game (its intro plays again)
    if (
      savedLearnPos &&
      (savedLearnPos.level || savedLearnPos.course) &&
      getVisibleTopLevelPanel() === document.getElementById("panel-content")
    ) {
      const pos = savedLearnPos;
      savedLearnPos = null;
      if (!pos.level) {
        showLevelPicker(pos.course);
      } else if (document.getElementById("content-" + pos.level)) {
        openContentLevel(pos.level);
        if (pos.tool) {
          const card = document.querySelector(
            "#content-" + pos.level + ' .level-landing__card[data-tool="' + pos.tool + '"]'
          );
          if (card) card.click();
        }
      }
    }

    // ── Cinematic intro sequence ──────────────────────────────────────────
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var introStart = Date.now();
    var introFallback;

    // Fallback: skip everything and show the page immediately
    function endIntroSequence() {
      clearTimeout(introFallback);
      document.body.classList.remove("intro-running");
      document.body.style.overflow = "";
      introOverlay.classList.add("is-done");
      app.style.opacity = "1";
      app.classList.remove("hidden-until-intro");
    }

    // Only play the intro when the site opens on the main page, not when reloading another section
    var openedOnOtherSection = getVisibleTopLevelPanel() !== panelHome;

    if (prefersReducedMotion || paymentReturnPlan || openedOnOtherSection) {
      // Skip entire intro for accessibility, or when a parent is coming back from paying
      endIntroSequence();
    } else {
      document.body.classList.add("intro-running");
      document.body.style.overflow = "hidden";
      introFallback = setTimeout(endIntroSequence, 4000);

      var introTitle = document.querySelector(".intro-title");
      var realH1     = document.querySelector(".site-title");

      // ── Phase 1: title fades in + deblurs (0 ms – 600 ms) ───────────
      // .intro-title starts at opacity:0 filter:blur(8px) from CSS.
      // Two rAF frames let the browser commit the CSS initial state before
      // we apply a transition to it, preventing a single-frame flash.
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (introTitle) {
            introTitle.style.transition =
              "opacity 450ms cubic-bezier(0.25, 0.46, 0.45, 0.94)," +
              "filter  450ms cubic-bezier(0.25, 0.46, 0.45, 0.94)";
            introTitle.style.opacity = "1";
            introTitle.style.filter  = "blur(0px)";
          }
        });
      });

      // ── Phase 3 (1400 ms) and Phase 4 (2200 ms) need accurate metrics ─
      // document.fonts.ready ensures Playfair Display is loaded before we
      // call getBoundingClientRect — fallback-font metrics cause the jump.
      document.fonts.ready.then(function () {
        if (!introTitle || !realH1) { endIntroSequence(); return; }

        // Phase 3 starts at 1400 ms from page-load
        var phase3Wait = Math.max(0, 900 - (Date.now() - introStart));

        setTimeout(function () {
          // ── Phase 3: title relocates to h1 position (800 ms) ──────────
          var iRect = introTitle.getBoundingClientRect();
          var hRect = realH1.getBoundingClientRect();

          var iFs   = parseFloat(window.getComputedStyle(introTitle).fontSize);
          var hFs   = parseFloat(window.getComputedStyle(realH1).fontSize);
          var scale = iFs > 0 ? hFs / iFs : 0.5;

          // transform-origin: 50% 0 (top-center).
          // CSS `scale(s) translate(0, ty)` applied right-to-left:
          //   ① translate(0, ty): top-center moves to (iCenterX, iTop + ty)
          //   ② scale(s) from (iCenterX, iTop): final top-center.y = iTop + ty*s
          // Solve: iTop + ty*s = hRect.top  →  ty = (hRect.top - iTop) / s
          // tx is forced to 0 — both elements are horizontally centred.
          var ty = (hRect.top - iRect.top) / scale;

          introTitle.style.transition = "transform 600ms cubic-bezier(0.76, 0, 0.24, 1)";
          introTitle.style.transform  = "scale(" + scale + ") translate(0," + ty + "px)";

          // ── Phase 4: element entrances (starts 800 ms after Phase 3) ──
          setTimeout(function () {

            // Freeze real h1 chars at their fully-visible end-state (no replay)
            realH1.querySelectorAll(".char").forEach(function (ch) {
              ch.style.animation = "none";
              ch.style.opacity   = "1";
              ch.style.filter    = "none";
              ch.style.transform = "none";
            });

            // Grab all Phase 4 elements
            var stamp    = document.querySelector(".hero-brand-stamp");
            var tagline  = document.querySelector(".tagline");
            var rule     = document.querySelector(".home-hero__rule");
            var banner   = document.querySelector(".home-free-banner");
            var navCards = document.querySelectorAll(".nav-card");

            // ── Tear-down intro state + set every staged element's
            //    initial "from" style in a single synchronous block so the
            //    browser batches them into one render frame ──────────────
            document.body.classList.remove("intro-running");
            document.body.style.overflow = "";
            clearTimeout(introFallback);
            introOverlay.classList.add("is-done");     // overlay fades out (0.4 s)

            // Split stamp into per-character spans for letter-by-letter reveal
            if (stamp) {
              var stampText = stamp.textContent || "";
              stamp.innerHTML = "";
              stampText.split("").forEach(function (ch) {
                var sp = document.createElement("span");
                sp.textContent = ch;
                sp.style.display = ch === " " ? "inline" : "inline-block";
                sp.style.opacity = "0";
                stamp.appendChild(sp);
              });
              stamp.style.animation = "none";
              stamp.style.opacity   = "1"; // container visible; spans animate
            }

            // Hero sub-elements — freeze animations, set "from" transforms
            if (tagline) {
              tagline.style.animation  = "none";
              tagline.style.opacity    = "0";
              tagline.style.transform  = "translateY(12px)";
            }
            if (rule) {
              rule.style.animation       = "none";
              rule.style.opacity         = "0";
              rule.style.transform       = "scaleX(0)";
              rule.style.transformOrigin = "left center";
            }

            // Banner + nav cards are only hidden by .app.hidden-until-intro,
            // so set their initial states BEFORE revealing the app
            if (banner) {
              banner.style.opacity   = "0";
              banner.style.transform = "translateX(-30px)";
            }
            navCards.forEach(function (card) {
              card.style.animation       = "none";
              card.style.opacity         = "0";
              card.style.transform       = "perspective(800px) rotateX(15deg)";
              card.style.transformOrigin = "top center";
            });

            // App becomes instantly visible (staged elements hold their opacity:0)
            app.classList.remove("hidden-until-intro");
            app.style.opacity = "1";

            // Force a layout flush — browser commits the opacity:0 "from" states
            // so subsequent transitions animate FROM 0, not flash from 1→0→1
            void app.offsetHeight;

            // ── Schedule each entrance ────────────────────────────────
            var age = Date.now() - introStart; // ms elapsed since intro began

            // 1. Stamp letters — 30 ms stagger per character (from 2200 ms)
            if (stamp) {
              var spans = stamp.querySelectorAll("span");
              spans.forEach(function (sp, i) {
                setTimeout(function () {
                  sp.style.transition = "opacity 250ms ease";
                  sp.style.opacity    = "1";
                }, Math.max(0, 1500 - age) + i * 20);
              });
            }

            // 2. Tagline — slides up 12 px + fades in (from 2500 ms, 500 ms)
            if (tagline) {
              setTimeout(function () {
                tagline.style.transition =
                  "opacity 400ms ease," +
                  "transform 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)";
                tagline.style.opacity   = "1";
                tagline.style.transform = "translateY(0)";
              }, Math.max(0, 1700 - age));
            }

            // 3. Divider line — draws left to right (from 2700 ms, 400 ms)
            if (rule) {
              setTimeout(function () {
                rule.style.transition =
                  "transform 350ms cubic-bezier(0.4, 0, 0.2, 1)," +
                  "opacity 350ms ease";
                rule.style.opacity   = "1";
                rule.style.transform = "scaleX(1)";
              }, Math.max(0, 1850 - age));
            }

            // 4. Banner — slides in from left (from 2900 ms, 400 ms)
            if (banner) {
              setTimeout(function () {
                banner.style.transition =
                  "opacity 400ms ease," +
                  "transform 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)";
                banner.style.opacity   = "1";
                banner.style.transform = "translateX(0)";
              }, Math.max(0, 1950 - age));
            }

            // 5. Nav cards — flip up from rotateX(15°), 80 ms stagger (from 3000 ms)
            navCards.forEach(function (card, i) {
              setTimeout(function () {
                card.style.transition =
                  "opacity 400ms ease," +
                  "transform 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)";
                card.style.opacity   = "1";
                card.style.transform = "perspective(800px) rotateX(0deg)";
              }, Math.max(0, 2000 - age) + i * 60);
            });
            // ──────────────────────────────────────────────────────────

          }, 600); // Phase 3 animation duration

        }, phase3Wait);
      });
    }
    // ─────────────────────────────────────────────────────────────────────
  })();

  if (scrollTopBtn) {
    window.addEventListener("scroll", function () {
      scrollTopBtn.classList.toggle("is-visible", window.scrollY > 300);
    }, { passive: true });
    scrollTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // --- Scroll-reveal via IntersectionObserver (landing page only) ---
  (function () {
    var REVEAL_SELECTOR = ".reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-bounce";
    var REVEAL_SIBLING_SELECTOR = ":scope > .reveal, :scope > .reveal-left, :scope > .reveal-right";

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(REVEAL_SELECTOR).forEach(function (el) {
        el.classList.add("visible");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;

        // Stagger siblings of the same reveal family in the same direct parent
        // (used for nav cards, FAQ items, why-points, etc.)
        var siblings = Array.prototype.slice.call(
          el.parentElement.querySelectorAll(REVEAL_SIBLING_SELECTOR)
        );
        var idx = siblings.indexOf(el);
        // 80ms stagger, max 6 cards; reveal-scale/bounce use CSS transition-delay so JS delay = 0
        var isScaleOrBounce = el.classList.contains("reveal-scale") || el.classList.contains("reveal-bounce");
        var delay = (!isScaleOrBounce && idx >= 0) ? Math.min(idx, 6) * 80 : 0;

        setTimeout(function () {
          el.classList.add("visible");
        }, delay);

        observer.unobserve(el);
      });
    }, { threshold: 0.1 });

    document.querySelectorAll(REVEAL_SELECTOR).forEach(function (el) {
      observer.observe(el);
    });
  }());
})();

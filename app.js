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

  /** A big moment: a card with a drawn medal, and the zone's own leaves, stars or sparks thrown up. */
  function celebrationCard(zone, icon, title, sub) {
    const old = document.querySelector(".and-moment");
    if (old) old.remove();
    const o = document.createElement("div");
    o.className = "and-moment";
    o.setAttribute("role", "status");
    const c = document.createElement("div");
    c.className = "and-moment__card";
    c.innerHTML = '<span class="and-moment__medal" aria-hidden="true">' + AndIcon(icon, "big") + "</span>";
    const h = document.createElement("strong");
    h.textContent = title;
    c.appendChild(h);
    if (sub) {
      const p = document.createElement("span");
      p.textContent = sub;
      c.appendChild(p);
    }
    o.appendChild(c);
    document.body.appendChild(o);
    if (window.AndScenes) window.AndScenes.shower(zone);
    haptic([6, 30, 6, 30, 6]);
    setTimeout(function () {
      o.classList.add("is-leaving");
    }, 2500);
    setTimeout(function () {
      o.remove();
    }, 2900);
  }

  function showStreakCelebration(days) {
    celebrationCard("forest", "flame", I18n.t("streak_days_title", { n: String(days) }), I18n.t("streak_keep_going"));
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


  /* Words come from the vocabulary files, lessons from the grammar files, tasks from homework.js. */
  const learningData = {
    beginner: { flashcards: {}, exercises: [] },
    intermediate: { flashcards: {}, exercises: [] },
    advanced: { flashcards: {}, exercises: [] },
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

  (function loadVocabulary() {
    // Cards: front = English (French in the French course), back = translation, ex = example sentence.
    const beginner = window.ANDRONICUS_VOCAB_BEGINNER || {};
    Object.keys(beginner).forEach(function (deckName) {
      learningData.beginner.flashcards[deckName] = beginner[deckName]
        .trim()
        .split("\n")
        .map(function (line) {
          const bits = line.split("|");
          return { front: bits[0], back: bits[1], ex: bits[2] };
        })
        .filter(function (c) {
          return c.front.toLowerCase() !== c.back.toLowerCase(); // "Table" = "Table": nothing to learn
        });
    });
    const decks = window.ANDRONICUS_VOCAB_DECKS || {};
    Object.keys(decks).forEach(function (lvl) {
      Object.keys(decks[lvl]).forEach(function (deckName) {
        learningData[lvl].flashcards[deckName] = decks[lvl][deckName].map(function (row) {
          return { front: row[0], back: row[1] };
        });
      });
    });
    const sentences = window.ANDRONICUS_VOCAB_SENTENCES || {};
    Object.keys(sentences).forEach(function (lvl) {
      const byWord = {};
      sentences[lvl].trim().split("\n").forEach(function (line) {
        const cut = line.indexOf("|");
        byWord[line.slice(0, cut)] = line.slice(cut + 1);
      });
      const fc = (learningData[lvl] && learningData[lvl].flashcards) || {};
      Object.keys(fc).forEach(function (deckName) {
        fc[deckName].forEach(function (card) {
          if (byWord[card.front]) card.ex = byWord[card.front];
        });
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
          all.push(c);
        });
      });
      fc["Master 1000"] = all;
    });
  })();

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
  /* The rounds go from five letters to seven. Each level has its own stretch of them, so an
   * advanced student starts with long words instead of working through the short ones first. */
  const WORDGAME_FROM = { en: { beginner: 0, intermediate: 120, advanced: 240 }, fr: { beginner: 0, intermediate: 50, advanced: 100 } };
  function wordGameStore(level) {
    const fr = courseOfLevel(level) === "fr";
    const base = baseLevelOf(level);
    const tail = base === "beginner" ? "" : base === "intermediate" ? "2" : "3";
    return { key: WORDGAME_KEY + (fr ? "_fr" : "") + tail, field: (fr ? "wordGameFr" : "wordGame") + tail };
  }
  const wordGameSlices = {};
  function wordGameData(level) {
    if (wordGameSlices[level]) return wordGameSlices[level];
    const fr = courseOfLevel(level) === "fr";
    const all = (fr ? window.ANDRONICUS_WORDGAME_FR : window.ANDRONICUS_WORDGAME) || { rounds: [], fr: {} };
    const from = WORDGAME_FROM[fr ? "fr" : "en"];
    const base = baseLevelOf(level);
    const end = base === "beginner" ? from.intermediate : base === "intermediate" ? from.advanced : all.rounds.length;
    wordGameSlices[level] = { rounds: all.rounds.slice(from[base], end), fr: all.fr };
    return wordGameSlices[level];
  }
  function readWordGameState(level) {
    const store = wordGameStore(level);
    let local = null;
    try {
      local = JSON.parse(localStorage.getItem(store.key) || "null");
    } catch (e) {
      local = null;
    }
    const user = getActiveUser();
    const remote = user ? ensureLearningHub(ensureStats(user))[store.field] : null;
    if (remote && (!local || (remote.best || 0) >= (local.best || 0))) return remote;
    if (local) return local;
    // Before the levels were separate everyone shared one list: students keep the rounds they had reached.
    if (baseLevelOf(level) !== "beginner") {
      const shared = readWordGameState(courseOfLevel(level) === "fr" ? "fr-beginner" : "beginner");
      const offset = WORDGAME_FROM[courseOfLevel(level)][baseLevelOf(level)];
      const best = Math.max(0, (shared.best || 0) - offset);
      if (best) return { round: best, best: best, paid: Math.max(0, (shared.paid || 0) - offset) };
    }
    return {};
  }
  function writeWordGameState(st, level) {
    const store = wordGameStore(level);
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
      const wg = readWordGameState(lvl);
      const total = window.AndronicusWordGame ? window.AndronicusWordGame.count(wordGameData(lvl)) : 0;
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
    renderGoals(root);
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
            : tool === "summit" || tool === "weeds" || tool === "talk"
            ? playCardText(tool, lvl)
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

  function playCardText(tool, lvl) {
    const st = readPlay(tool + "|" + lvl);
    if (tool === "summit") {
      return st && st.best
        ? I18n.t("summit_card_best", { m: Number(st.best).toLocaleString(I18n.getLang() === "en" ? "en-GB" : "fr-FR") })
        : I18n.t("summit_card_new");
    }
    if (tool === "weeds") {
      const n = (st && st.grown) || 0;
      return n ? I18n.t(n === 1 ? "weeds_card_one" : "weeds_card_n", { n: String(n) }) : I18n.t("weeds_card_new");
    }
    const list = (window.ANDRONICUS_TALK && window.ANDRONICUS_TALK[courseOfLevel(lvl)][baseLevelOf(lvl)]) || [];
    const played = list.filter(function (s) {
      return st && st[s.id];
    }).length;
    return I18n.t("talk_card", { n: String(played), t: String(list.length) });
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

  /** Points won in a game. Returns false for guests, whose points can't be kept. */
  function addPlayPoints(n) {
    const user = getActiveUser();
    if (!user || !n) return false;
    const stats = ensureStats(user);
    const lh = ensureLearningHub(stats);
    lh.vocabPoints = Math.max(0, vocabPointsFromStats(stats) + n);
    renderPointsBadge({ bump: n > 0 });
    return true;
  }

  /** Small saved states (Summit, Weeds, conversations, daily goals): with the account, or in this browser for guests. */
  const PLAY_KEY = "andronicus_play_v1";
  function readPlay(name) {
    const user = getActiveUser();
    if (user) {
      const lh = ensureLearningHub(ensureStats(user));
      return (lh.play && lh.play[name]) || null;
    }
    try {
      return (JSON.parse(localStorage.getItem(PLAY_KEY) || "null") || {})[name] || null;
    } catch (e) {
      return null;
    }
  }
  function writePlay(name, value) {
    const user = getActiveUser();
    if (user) {
      const lh = ensureLearningHub(ensureStats(user));
      if (!lh.play || typeof lh.play !== "object") lh.play = {};
      lh.play[name] = value;
      saveUsers();
      return;
    }
    try {
      const all = JSON.parse(localStorage.getItem(PLAY_KEY) || "null") || {};
      all[name] = value;
      localStorage.setItem(PLAY_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  /* ---------- Daily goals ----------
   * Three small goals a day, the same for everyone: one from the word games, one from the new
   * games, one that works on listening, building or finding words. 5 points each, 10 more for all three. */
  const GOALS = {
    stones: { tool: "vocab", n: 10 },
    words: { tool: "words", n: 1 },
    cards: { tool: "flashcards", n: 1 },
    summit: { tool: "summit", n: 1 },
    weeds: { tool: "weeds", n: 1 },
    talk: { tool: "talk", n: 1 },
    dive: { tool: "progress", n: 1 },
    dictation: { tool: "dictation", n: 3 },
    build: { tool: "grammar", n: 1 },
  };
  const GOAL_GROUPS = [["stones", "words", "cards"], ["talk", "summit", "weeds"], ["build", "dive", "dictation"]];
  const GOAL_POINTS = 5;
  const GOAL_ALL_POINTS = 10;
  function goalDay(offset) {
    const d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function goalsToday() {
    const p = goalDay().split("-").map(Number);
    const day = Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
    return GOAL_GROUPS.map(function (g, i) {
      return g[(day + i * Math.floor(day / 3)) % g.length];
    });
  }
  function goalState() {
    const st = readPlay("goals");
    const today = goalDay();
    if (st && st.day === today) return st;
    // The run of full days lasts as long as yesterday was a full day.
    const run = st && st.full === goalDay(-1) ? st.run || 0 : 0;
    return { day: today, n: {}, run: run, full: st ? st.full || "" : "" };
  }
  function goalBump(name, n) {
    const today = goalsToday();
    if (today.indexOf(name) < 0) return;
    const st = goalState();
    const had = st.n[name] || 0;
    if (had >= GOALS[name].n) return;
    st.n[name] = Math.min(GOALS[name].n, had + n);
    if (st.n[name] >= GOALS[name].n) {
      const all = today.every(function (g) {
        return (st.n[g] || 0) >= GOALS[g].n;
      });
      const pts = GOAL_POINTS + (all ? GOAL_ALL_POINTS : 0);
      if (all) {
        st.full = goalDay();
        st.run = (st.run || 0) + 1;
      }
      const kept = addPlayPoints(pts);
      goalToast(I18n.t(all ? "goal_all_done" : "goal_done"), kept ? I18n.t("goal_pts", { n: String(pts) }) : I18n.t("goal_signin"));
    }
    writePlay("goals", st);
    refreshAllLandingCardProgress();
  }
  function goalToast(title, sub) {
    const old = document.querySelector(".dg-toast");
    if (old) old.remove();
    const o = document.createElement("div");
    o.className = "dg-toast";
    o.setAttribute("role", "status");
    o.innerHTML = '<span class="dg-tick">' + AndIcon("check") + "</span><span><strong></strong><small></small></span>";
    o.querySelector("strong").textContent = title;
    o.querySelector("small").textContent = sub;
    document.body.appendChild(o);
    setTimeout(function () {
      o.classList.add("is-leaving");
    }, 3600);
    setTimeout(function () {
      o.remove();
    }, 4000);
  }
  function renderGoals(root) {
    const landing = root.querySelector("[data-level-landing]");
    const grid = landing && landing.querySelector(".level-landing__grid");
    if (!grid) return;
    let box = landing.querySelector(".dg");
    if (!box) {
      box = document.createElement("section");
      box.className = "dg";
      landing.insertBefore(box, grid);
    }
    const st = goalState();
    const today = goalsToday();
    const done = today.filter(function (g) {
      return (st.n[g] || 0) >= GOALS[g].n;
    }).length;
    box.innerHTML = '<div class="dg__head"><h3></h3><p></p></div><div class="dg__list"></div>';
    box.querySelector("h3").textContent = I18n.t("goal_title");
    box.querySelector("p").textContent =
      done === today.length
        ? st.run > 1 ? I18n.t("goal_run", { n: String(st.run) }) : I18n.t("goal_tomorrow")
        : I18n.t("goal_reward");
    const list = box.querySelector(".dg__list");
    today.forEach(function (g) {
      const n = Math.min(st.n[g] || 0, GOALS[g].n);
      const ok = n >= GOALS[g].n;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dg__goal" + (ok ? " is-done" : "");
      b.setAttribute("data-goal", GOALS[g].tool);
      b.innerHTML = '<span class="dg-tick">' + (ok ? AndIcon("check") : "") + '</span><span class="dg__txt"></span><span class="dg__n"></span>';
      b.querySelector(".dg__txt").textContent = I18n.t("goal_" + g);
      b.querySelector(".dg__n").textContent = n + "/" + GOALS[g].n;
      b.querySelector(".dg-tick").style.setProperty("--p", String(n / GOALS[g].n));
      b.addEventListener("click", function () {
        const card = root.querySelector('.level-landing__card[data-tool="' + GOALS[g].tool + '"]');
        if (card) card.click();
      });
      list.appendChild(b);
    });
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
        // Beginner themes are already in teaching order, so the path follows them theme by theme.
        const score =
          baseLevelOf(level) === "beginner"
            ? deckIndex * 1000 + idx
            : en.length * (1 - 0.6 * sim) + 4 * (wordCount - 1) + deckIndex * 0.8 + idx * 0.01;
        const w = { key: key, en: en, fr: fr, ex: card.ex || "", deck: deckName, len: en.length, score: score };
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
    if (w.deck === "Phrasal Verbs" || w.deck === "Collocations") return "verb";
    if (VOCAB_LINKERS[first]) return "link";
    if (/\?\s*$/.test(t)) return "q";
    if (/^to /.test(t)) return "verb";
    if (/^(the|a|an) /.test(t)) return "noun";
    if (/(!|…|\.\.\.)\s*$/.test(t)) return "phrase";
    if (/^(i|i'm|i'd|i've|i'll|it's|it|let's|let|we|we're|you|you're|he|she|they|that's|there's|there|what|how|where|why|when|who|can|could|do|does|is|are|please|see|have|good|thank|thanks)\b/.test(t) && t.split(" ").length > 1) return "phrase";
    return "other";
  }

  /** Can these two sit next to each other as options? Same kind of item, or everyday words and phrases of one theme. */
  const VOCAB_LOOSE_KINDS = { phrase: 1, other: 1, noun: 1 };
  function vocabSameKind(a, b, course) {
    const ka = vocabKind(a, course);
    const kb = vocabKind(b, course);
    return ka === kb || (a.deck === b.deck && !!VOCAB_LOOSE_KINDS[ka] && !!VOCAB_LOOSE_KINDS[kb]);
  }

  function vocabLookalikeScore(word, cand, answerField, prompt, level, course) {
    const a = vocabShape(word[answerField]);
    const c = vocabShape(cand[answerField]);
    let s = 0;
    if (!vocabSameKind(word, cand, course)) s -= 8;
    if (cand.deck === word.deck) s += level === "beginner" ? 5.5 : 3;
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

  /** "I'll [drop] you [off]." -> [{ t: "I'll " }, { t: "drop", on: true }, …] */
  function sentenceParts(ex) {
    return String(ex || "")
      .split(/(\[[^\]]+\])/)
      .filter(Boolean)
      .map(function (p) {
        return p.charAt(0) === "[" ? { t: p.slice(1, -1), on: true } : { t: p, on: false };
      });
  }

  /** The word on its own, ready to be spelt with letter tiles ("To swim" -> "swim"), or "". */
  function spellable(word) {
    const w = String(word.en).replace(/^To /, "").trim();
    return /^[A-Za-zÀ-ÖØ-öø-ÿ]{3,11}$/.test(w) ? w.toLowerCase() : "";
  }

  /**
   * Which kind of question a word gets. It changes from word to word and from lap to lap:
   *   word    the word alone, choose the translation
   *   context the word in a real sentence, choose what it means there
   *   gap     a sentence with the word missing (its translation is given), choose the word
   *   spell   the translation, build the word with letter tiles
   * A word that was missed comes back in its simplest form.
   */
  function vocabQuestionMode(bank, word, lap, isRetry) {
    if (isRetry) return "word";
    const rank = bank.rank[word.key] || 0;
    if (lap === 1 && rank < 2) return "word"; // the first two are always the plain kind
    const parts = sentenceParts(word.ex);
    const targets = parts.filter(function (p) {
      return p.on;
    });
    const bare = function (x) {
      return vocabNormalize(x).replace(/^to /, "");
    };
    const gapOk =
      targets.length === 1 &&
      !/[?!…]|\.\.\.|\//.test(word.en) &&
      bare(targets[0].t) === bare(word.en) &&
      vocabKind(word, bank.course) !== "phrase";
    const choices = ["word"];
    if (targets.length) choices.push("context", "context");
    if (gapOk) choices.push("gap", "gap");
    if (spellable(word)) choices.push("spell");
    // Walk through the kinds in turn, starting somewhere different for each word and lap.
    return choices[Math.floor(vocabHash(word.key + "#" + lap) * choices.length)];
  }

  function buildVocabPathQuestion(bank, key, lap, isRetry) {
    const word = bank.byKey[key];
    const t = vocabDifficulty(bank, key);
    const level = bank.level || "beginner";
    const mode = vocabQuestionMode(bank, word, lap, isRetry);
    // Early on: see the English, pick the French. Gradually more "say it in English".
    const toEnglish =
      mode === "gap" || mode === "spell"
        ? true
        : mode === "context"
          ? false
          : !vocabFrLookalike[key] && vocabHash(key + "|" + lap) < 0.15 + 0.6 * t;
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
    function isTrap(w) {
      if (!vocabSameKind(word, w, bank.course)) return false;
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
      return vocabSameKind(word, p.w, bank.course);
    });
    if (sameKind.length >= optionCount - 1) {
      const otherKind = pool.filter(function (p) {
        return !vocabSameKind(word, p.w, bank.course);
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
      mode: mode,
      toEnglish: toEnglish,
      prompt: prompt,
      answer: answer,
      options: shuffleInPlace(options),
      difficulty: t,
    };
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








  // Animal silhouettes from game-icons.net, CC BY 3.0: deer by Caro Asercion,
  // elephant & gorilla by Delapouite.
  const GAME_ANIMALS = {
    'deer': '<path fill="currentColor" d="m139.3 20.25l-16.1 4.5c9.4 33.5 22.3 51.1 37 60.3c14.9 9.4 32.1 10.2 50.9 8.5c25-2.3 53.2-9.6 82 1.1c7.8 3.5 16 7.95 24.7 13.85c4.6-1.4 8.6-3.2 12.6-4.5c0 0 3.2-10.25-2-23.35c-4.5-11.5-15.7-26-44-36.2l-5.6 15.6c17.4 6.4 26.8 14.3 31.6 21.8c.7 1.1 1.2 2.1 1.7 3.1c-3.8-2-7.7-3.8-11.5-5.2c-28.1-13-50.6-13.8-68.6-15.8c-9.6-1-17.7-2.2-24.4-7c-6.7-4.9-11.7-13.4-16-28.2l-16 4.7c5.7 19.6 13.3 30.4 22.2 36.9c4 2.9 8.3 5 12.9 6.5c-15.8.85-30.7.67-41.7-5.9c-12.2-7.7-21.9-22.9-29.7-50.7m89.5 3.6c-.9 11.2 1.1 20.3 4.4 27.7c7.7.96 14.4 1.1 21.4 2.3c-5.4-6-10.2-15.2-9.2-28.8zm120.3 13.5l-10.9 12.5c8.2 7.2 10.5 15.8 10.5 23.1c-4.4-3.92-8.4-6.53-13.1-8.9c7.2 8.42 8.2 23.36 8.7 31.4l15.5 1.7s17.6-35.2-10.7-59.8m-80.7 69.35c-17.5 2-26.8-2.6-32.4 13.8c0 0 18.8 27.9 68.9 27.2c-2.8 11.4-1.5 19.8-1.5 29.9c0 33.6-27 62.9-86.5 62.9c-30.2 0-66.9 5.4-94.9 20.5c-19.9 10.7-35.47 26.2-42.36 47.7l7.81 10.9l14.95.2v61.7l-18.24 28.3l5.24 82h17.3l1.5-66c8.6-5 28.3-18 45.1-38c22.8-26.9 40.3-66 19.7-114.4l15.4-6.5c16.9 39.7 11 74.1-3.8 101.8c28.3-.9 52.6-2.7 73.2-6.1l-4.7-56.3l16.6-1.4l15.8 186.9h17.2l2.9-121.7c13.7-5.8 44.9-27.1 59.5-101.1c1.8-9 2.8-16.6 3.3-23.1c2.3-16.5 3.6-35.1 4-56.3l-24.5-7.7h75.3l7.3-16.5c-7.1.3-15.6-3.4-15.6-3.4l1.7-8h15.8l-85.5-44.3c-9.5 3.6-19.5 8.3-26.5 14c-5.6-4-25-16.5-52-17m95.5 226.6c-9.7 18.1-20.1 31.6-29.1 41.2l47.1 20.8l-20.9 47.5l15 7l33.4-64.8l-44.3-37.4c-.4-2.3-.9-6.8-1.2-14.3m-153.8 50.8c-11.3.7-23.3 1.2-36.1 1.4c-8.7 11.5-18.7 22.6-29.1 31.2l8.7 75h17.1v-65c7.3-6 24.9-21.3 39.4-42.6"/>',
    'elephant': '<path fill="currentColor" d="M236.422 98.393c-126.642-1.276-206.07 46.77-212.058 83.93c-2.977 41.18-4.165 83.628-4.016 124.617l4.31 3.796c3.963-15.315 6.47-31.843 14.122-44.085c1.3 27.18 5.068 58.562 11.369 82.067c-2.477 24.988-2.118 47.99-3.436 72.978c21.158 12.726 60.485 10.65 67.541 1.986c2.936-20.695 4.981-42.58 3.973-68.535l7.592-35.355c6.418-14.587 25.29-17.243 23.406-31.799l17.828-2.467c.355 25.196-14.375 27.1-24.713 41.653c12.994 5.357 14.676 3.886 24.059 5.124c23.848 2.742 45.234 3.774 67.802-8.175l-3.101-17.541l17.723-3.135l3.064 17.328c4.22 14.097 11.996 104.392 18.559 108.361c13.411 6.417 53.823 6.417 55.472-5.312c1.647-45.786 3.861-90.1-5.07-133.242c3.702-4.1 7.34-8.112 10.928-12.096c-20.178-10.157-44.214-25.838-57.62-41.797c-9.037-17.21-13.75-38.688-17.304-56.256c-2.546-12.943-4.3-26.074-3.81-37.486c.244-5.706 1.003-11.018 2.982-15.938c19.848-20.186 56.606-35.68 79.58-46.503c-33.273-7.269-71.55 7.386-99.182 17.882m128.934-9.931c-29.757 10.977-72.215 22.174-92.633 45.267c-.807 2.008-1.51 5.563-1.7 9.994c-.38 8.863 1.097 21.093 3.487 33.243s5.644 24.32 8.53 33.642c1.442 4.662 2.797 8.624 3.865 11.44c15.216 22.215 45.646 39.625 67.966 44.959l14.495-28.713c-11.574-15.04-13.779-35.226-4.59-50.352c4.932-6.143 9.727-10.553 16.982-10.416c4.545.109 9.194 1.996 12.856 5.045c25.905 21.572 49.481 48.69 83.37 70.66c-.136-6.626-.26-12.94-.243-18.761c.026-9.03-18.924-97.759-50.614-139.553c-22.918-5.83-40.343-9.14-61.771-6.455m68.883 76.232c4.327-.07 8.421.563 11.857 2.319c.061 4.922-.298 10.035-10.887 16.152c-4.501-4.72-11.239-10.838-17.908-15.627c5.427-1.506 11.374-2.754 16.938-2.844m-54.233 32.838c-2.263 3.593-3.912 11.657-2.703 17.531c1.402 6.812 9.062 16.901 21.55 26.47c12.49 9.567 29.242 18.77 46.753 26.087c15.609 6.522 31.748 11.435 46.058 14.19c-49.78-25.118-79.482-61.19-108.566-85.409c-1.548-1.595-2.387.034-3.092 1.131m58.914 86.797c.526 23.427-2.416 50.265-17.086 59.894c-11.128 7.306-33.235 1.34-38.41-10.925c-3.657-8.667 15.567-15.677 13.408-24.832c-1.718-7.287-11.033-14.374-18.375-12.912c-17.881 3.558-34.905 28.836-29.3 46.185c10.14 31.387 62.177 51.105 91.875 36.75c27.49-13.288 35.058-46.714 36.808-81.19c-12.704-3.13-25.983-7.579-38.92-12.97m-200.681 52.52a129 129 0 0 1-9.993 4.34l-8.67 77.603c1.22 8.802 15.819 12.647 30.385 12.81zm-100.65 4.519c-1.341 10.733-2.367 21.785-3.073 30.953c-1.545 20.225-2.483 41.562-2.496 51.49c18.869 11.927 54.798 4.533 53.105-2.005c-.656-27.278-6.002-49.806-12.58-73.717c-11.983-1.258-23.524-3.864-34.957-6.721z"/>',
    'gorilla': '<path fill="currentColor" d="M426.353 45.894c-8.969.095-19.91 4.567-31.41 9.43c-25.134 10.628-30.824 23.015-37.95 37.133c8.482 4.036 15.74 10.27 21.727 17.762c8.672 10.848 15.098 24.363 20.451 39.345c9.563 26.764 15.67 58.434 21.848 88.18l28.812 3.615s38.02-28.257 40.22-47.99c.65-5.84-9.27-14.992-9.27-14.992s5.937-6.614 4.83-11.323c-1.252-5.326-10.38-14.755-10.38-14.755s2.699-6.325.099-10.178c-3.468-5.14-18.98-8.572-18.98-8.572c-1.734-1.69-1.576-8.596-.006-10.287c0 0 14.776-12.887 10.903-17.684c-7.036-8.714-18.633-19.625-18.633-19.625c-.26-30.99-9.153-40.198-22.261-40.059m-102.4 58.86c-47.7.281-69.23 71.742-94.848 86.466c-43.488 23.83-109.511-11.463-145.203 22.045c-36.712 34.467-47.593 68.766-32.047 135.63L32.918 405.23c-7.483 37.268-14.09 30.759-9.463 60.877c38.011-.97 75.93-1.63 113.888 0l2.664-16.361l-26.021-16.215c2.142-13.369 6.033-31.024 20.459-51.959c14.426-20.934 21.727-36.387 21.836-48.713l17.998.158c-.155 17.545-8.409 34.347-18.783 50.23c47.235 15.354 119.223 7.67 173.01-47c-9.46-29.17-21.687-58.052-37.315-79.72l14.598-10.53c35.673 51.447 55.01 132.403 65.963 186.274c-6.292 2.041-11.578 3.946-17.47 6.602c.338 9.09 1.043 18.16 1.65 27.234c31.173-2.124 62.215-.722 93.612 0c17.246-68.035-10.26-117.857-38.76-187.59c-20.847-73.492-18.395-161.324-74.122-172.496c-4.437-.89-8.667-1.291-12.71-1.267zm10.12 249.748c-5.42 5.297-12.046 10.358-19.609 15.297c-5.077 3.315-10.599 6.528-16.472 9.584L284.37 442.32l-10.905 4.906l-1.091 18.881h65.113l-1.73-38.625l14.767-6.658c-4.007-18.973-9.748-42.998-16.451-66.322m-186.929 42.72l15.645 68.885h92.91l-1.543-18.615l-24.672-5.783l-4.56-38.51c-26.065 3.93-53.18 3.051-77.78-5.977"/>',
  };

  /* Which scene each game lives in (drawn by scenes.js; homework keeps its hand-drawn notebook). */
  const GAME_ZONES = {
    vocab: ["forest", "learning_tab_vocab"],
    words: ["ocean", "learning_tab_words"],
    flashcards: ["fire", "learning_tab_flashcards"],
    dictation: ["music", "learning_tab_dictation"],
    grammar: ["space", "learning_tab_grammar"],
    verbs: ["desert", "learning_tab_verbs"],
    leaderboard: ["zoo", "lb_title"],
    progress: ["wind", "learning_tab_progress"],
    summit: ["peak", "learning_tab_summit"],
    weeds: ["meadow", "learning_tab_weeds"],
    talk: ["town", "learning_tab_talk"],
  };

  /** Wild animals crossing the grassland in single file for the leaderboard's intro. */
  function zooHerd() {
    const herd = document.createElement("div");
    herd.className = "and-herd";
    ["elephant", "deer", "gorilla"].forEach(function (kind, i) {
      const a = document.createElement("span");
      a.className = "and-herd__a and-herd__a--" + kind;
      a.style.setProperty("--k", String(i));
      a.innerHTML = animalSvg(kind, "#3d4a43");
      herd.appendChild(a);
    });
    return herd;
  }

  /** Called whenever a game opens: its short intro (first time in), then its quiet backdrop. */
  function enterZone(tool, panel, entering) {
    const quiet = !!window.__andQuietIntro; // switching level inside a game: no replay
    if (tool === "homework") {
      if (window.AndScenes) window.AndScenes.stop();
      addSchoolDecor(panel);
      if (entering && !quiet) playSchoolIntro(panel);
      return;
    }
    const zone = GAME_ZONES[tool];
    if (!zone || !window.AndScenes) return;
    window.AndScenes.ambient(panel, zone[0]);
    if (tool === "leaderboard" && !panel.querySelector(".zoo-credit")) {
      const credit = document.createElement("p");
      credit.className = "zoo-credit";
      credit.innerHTML =
        'Animal silhouettes by Delapouite &amp; Caro Asercion, <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>)';
      panel.appendChild(credit);
    }
    if (entering && !quiet) {
      window.AndScenes.intro({
        zone: zone[0],
        title: I18n.t(zone[1]),
        panel: panel,
        extra: tool === "leaderboard" ? zooHerd() : null,
      });
    }
  }

  /** A detailed animal silhouette (game-icons.net), coloured with `color`. */
  function animalSvg(kind, color) {
    const body = GAME_ANIMALS[kind] || GAME_ANIMALS.deer;
    return '<svg viewBox="0 0 512 512" width="100%" height="100%" style="color:' + (color || "#2f2a33") + '">' + body + "</svg>";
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

    const card = document.createElement("section");
    card.className = "vp-card";
    card.innerHTML =
      '<div class="vp-top">' +
      '  <div class="vp-top__text">' +
      '    <h3 class="vp-title visually-hidden"></h3>' +
      '    <p class="vp-meta"></p>' +
      "  </div>" +
      '  <div class="vp-level"></div>' +
      "</div>" +
      '<div class="vp-bar"><div class="vp-bar__fill"></div></div>' +
      '<div class="vp-river vp-scene" aria-hidden="true"><div class="vp-water"></div><div class="vp-stones"></div></div>' +
      '<div class="vp-play">' +
      '  <p class="vp-instruction"></p>' +
      '  <p class="vp-word"></p>' +
      '  <p class="vp-sentence hidden"></p>' +
      '  <div class="vp-options" role="group"></div>' +
      '  <div class="vp-after"><p class="vp-feedback" aria-live="polite"></p><p class="vp-example hidden"></p></div>' +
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
    card.querySelector(".vp-top").appendChild(header);
    shell.appendChild(card);
    panel.appendChild(shell);

    /* The river (drawn by scenes.js): its light follows the time of day and the banks drift past with each stone. */
    const scene = card.querySelector(".vp-scene");
    const river =
      window.AndScenes &&
      window.AndScenes.panorama(scene, "river", {
        at: getVocabPathState(level).correct || 0,
        mode: (function () {
          const h = new Date().getHours();
          return h >= 21 || h < 6 ? 1.3 : h >= 18 || h < 8 ? 1 : 0; // evening light, never pitch dark
        })(),
      });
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
    /** 5, 15, 25… in a row: the stones light up one after another under a small banner. */
    function vpStreakShow(run) {
      if (!scene.isConnected) return;
      const old = scene.querySelector(".vp-banner");
      if (old) old.remove();
      const banner = document.createElement("span");
      banner.className = "vp-banner";
      banner.innerHTML = "<b></b><small></small>";
      banner.querySelector("b").textContent = I18n.t("cele_streak", { n: String(run) });
      banner.querySelector("small").textContent = I18n.t("vp_roll_sub");
      scene.appendChild(banner);
      haptic([8, 40, 8]);
      if (!vpReducedMotionScene()) {
        el.stones.querySelectorAll(".vp-stone").forEach(function (s, i) {
          if (!s.animate) return;
          const base = stoneBase(s);
          s.animate(
            [
              { transform: base, filter: "brightness(1)" },
              { transform: base + " translateY(-7px)", filter: "brightness(1.4)", offset: 0.4 },
              { transform: base, filter: "brightness(1)" },
            ],
            { duration: 560, delay: 120 + i * 80, easing: "cubic-bezier(0.3, 1.4, 0.5, 1)" }
          );
          setTimeout(function () {
            if (s.isConnected) vpSplashAt(s, 50, 60, 6, 0);
          }, 420 + i * 80);
        });
      }
      setTimeout(function () {
        banner.classList.add("is-leaving");
        setTimeout(function () {
          banner.remove();
        }, 500);
      }, 2600);
    }

    /* The rapids: every tenth stone, the last five words come back all at once, to be paired up.
     * It never costs progress: a clean run gives two points, a slip just gives the word another look. */
    const RAPIDS_EVERY = 10;
    const RAPIDS_POINTS = 2;
    let rapids = null;
    function rapidsWords(st) {
      const out = [];
      (st.recent || []).slice().reverse().forEach(function (r) {
        const w = r.k && bank.byKey[r.k];
        if (!w || out.length >= 5) return;
        if (!out.some(function (o) { return o.key === w.key || vocabSameMeaning(o, w); })) out.push(w);
      });
      return out.length === 5 ? out : null;
    }
    function showRapids(words) {
      let slips = 0;
      let left = words.length;
      const pool = words.slice();
      const box = document.createElement("div");
      box.className = "vp-rapids";
      const h = document.createElement("p");
      h.className = "vp-rapids__title";
      h.textContent = I18n.t("vp_rapids_title");
      const p = document.createElement("p");
      p.className = "vp-rapids__sub";
      p.textContent = I18n.t("vp_rapids_sub");
      const board = window.AndPairs.board({
        rows: words.length,
        next: function () {
          const w = pool.shift();
          return w ? { id: w.key, a: w.en, b: w.fr } : null;
        },
        ok: function (pair, cell) {
          left -= 1;
          haptic(6);
          if (window.AndScenes) window.AndScenes.burst("forest", cell, 0);
          if (left) return;
          const perfect = !slips;
          if (perfect && getActiveUser()) {
            addPlayPoints(RAPIDS_POINTS);
            saveUsers();
          }
          h.textContent = I18n.t(perfect ? "vp_rapids_perfect" : "vp_rapids_done");
          p.textContent = perfect && getActiveUser() ? I18n.t("vp_rapids_pts", { n: String(RAPIDS_POINTS) }) : "";
          setTimeout(done, 1300);
        },
        bad: function () {
          slips += 1;
          haptic([12, 40, 12]);
        },
      });
      box.appendChild(h);
      box.appendChild(p);
      box.appendChild(board.node);
      rapids = { box: box, board: board };
      el.play.classList.add("hidden");
      el.play.parentNode.insertBefore(box, el.play);
      function done() {
        if (!rapids || rapids.box !== box) return;
        box.remove();
        rapids = null;
        render();
      }
    }
    function dropRapids() {
      if (!rapids) return;
      rapids.board.stop();
      rapids.box.remove();
      rapids = null;
    }

    const el = {
      title: card.querySelector(".vp-title"),
      meta: card.querySelector(".vp-meta"),
      level: card.querySelector(".vp-level"),
      barFill: card.querySelector(".vp-bar__fill"),
      stones: card.querySelector(".vp-stones"),
      play: card.querySelector(".vp-play"),
      instruction: card.querySelector(".vp-instruction"),
      word: card.querySelector(".vp-word"),
      sentence: card.querySelector(".vp-sentence"),
      example: card.querySelector(".vp-example"),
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
      if (rapids) return;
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
      if (river) river.go(here, !hop);
      const rocks = window.AndScenes ? window.AndScenes.rocks() : null;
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
        if (rocks && i !== total) stone.style.setProperty("--rock", rocks[(i * 7 + 3) % rocks.length]);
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
        (st.lap > 1 ? " · " + I18n.t("vocab_path_lap", { n: String(st.lap) }) : "");
      el.barFill.style.width = (total ? Math.round((st.correct / total) * 100) : 0) + "%";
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
    }

    function render(opts) {
      dropRapids();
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
      current = buildVocabPathQuestion(bank, head.key, st.lap, head.from === "back");
      current.from = head.from;
      answered = false;
      busy = false;
      renderQuestion();
      renderLookBtn();
      if (lookIdx >= 0) {
        el.play.classList.add("hidden");
        renderLook();
      }
    }

    const HEAR_ICON =
      '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.4v5.2h3.6l5 4.1V5.3l-5 4.1z"/><path d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.6a7.7 7.7 0 0 1 0 10.8"/></svg>';
    function hear(text) {
      if (window.AndVoice && panel.offsetParent) window.AndVoice.say(text, bank.course);
    }

    /** Writes a sentence, with the word marked, or replaced by a gap. */
    function writeSentence(node, ex, gap) {
      node.innerHTML = "";
      // French puts a space before : ; ! ? and inside « »: keep it from starting a new line.
      sentenceParts(bank.course === "fr" ? ex.replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0") : ex).forEach(function (p) {
        if (!p.on) return node.appendChild(document.createTextNode(p.t));
        const m = document.createElement(gap ? "span" : "mark");
        if (gap) {
          m.className = "vp-gap";
          m.textContent = "\u00a0";
        } else m.textContent = p.t;
        node.appendChild(m);
      });
    }

    function renderQuestion() {
      const q = current;
      const back = q.from === "back";
      const mode = q.mode;
      card.setAttribute("data-mode", mode);
      el.instruction.textContent = back
        ? I18n.t("vocab_path_review_hint")
        : I18n.t(
            mode === "context" ? "vq_context" : mode === "gap" ? "vq_gap" : mode === "spell" ? "vq_spell" : q.toEnglish ? "vocab_path_ask_en" : "vocab_path_ask_fr"
          );
      el.word.textContent = q.prompt;
      el.word.classList.toggle("hidden", mode === "context");
      el.word.classList.toggle("is-small", mode === "gap");
      el.sentence.classList.toggle("hidden", mode !== "context" && mode !== "gap");
      if (mode === "context" || mode === "gap") writeSentence(el.sentence, q.word.ex, mode === "gap");
      el.feedback.textContent = "";
      el.feedback.className = "vp-feedback";
      el.example.classList.add("hidden");
      el.cont.classList.add("hidden");
      el.options.innerHTML = "";
      el.options.classList.toggle("vp-options--tiles", mode === "spell");
      if (mode === "spell") return renderTiles();
      q.options.forEach(function (opt, i) {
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
          if (answered) return;
          const ok = vocabNormalize(opt) === vocabNormalize(current.answer);
          Array.from(el.options.querySelectorAll(".vp-option")).forEach(function (o) {
            o.disabled = true;
            const text = o.querySelector(".vp-option__text").textContent;
            if (vocabNormalize(text) === vocabNormalize(current.answer)) o.classList.add("is-correct");
          });
          if (!ok) b.classList.add("is-wrong");
          settle(ok, b);
        });
        el.options.appendChild(b);
      });
    }

    /* Spelling: tap the letters in order. Every letter of the word is there, plus one or two that aren't in it. */
    let tiles = null;
    function renderTiles() {
      const target = spellable(current.word);
      const letters = target.split("");
      const pool = (bank.course === "fr" ? "aeiouéèlmnprst" : "aeioulmnprsty").split("").filter(function (c) {
        return letters.indexOf(c) < 0;
      });
      shuffleInPlace(pool);
      const bag = shuffleInPlace(letters.concat(pool.slice(0, target.length > 5 ? 1 : 2)));
      const line = document.createElement("div");
      line.className = "vp-spell";
      const slots = letters.map(function () {
        const s = document.createElement("span");
        s.className = "vp-spell__slot";
        line.appendChild(s);
        return s;
      });
      const rack = document.createElement("div");
      rack.className = "vp-rack";
      const picked = [];
      function show() {
        slots.forEach(function (s, i) {
          s.textContent = picked[i] ? picked[i].textContent : "";
          s.classList.toggle("is-filled", !!picked[i]);
        });
        undo.disabled = !picked.length;
      }
      function put(btn) {
        if (answered || btn.disabled || picked.length >= target.length) return;
        btn.disabled = true;
        picked.push(btn);
        haptic(3);
        show();
        if (picked.length < target.length) return;
        const said = picked
          .map(function (b) {
            return b.textContent;
          })
          .join("");
        const ok = said === target;
        line.classList.add(ok ? "is-correct" : "is-wrong");
        rack.querySelectorAll("button").forEach(function (b) {
          b.disabled = true;
        });
        settle(ok, line);
      }
      function takeBack() {
        if (answered || !picked.length) return;
        picked.pop().disabled = false;
        show();
      }
      bag.forEach(function (c) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "vp-tile";
        b.textContent = c;
        b.addEventListener("click", function () {
          put(b);
        });
        rack.appendChild(b);
      });
      const undo = document.createElement("button");
      undo.type = "button";
      undo.className = "vp-tile vp-tile--undo";
      undo.setAttribute("aria-label", I18n.t("vq_undo"));
      undo.innerHTML =
        '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';
      undo.addEventListener("click", takeBack);
      rack.appendChild(undo);
      el.options.appendChild(line);
      el.options.appendChild(rack);
      show();
      tiles = {
        key: function (k) {
          if (k === "Backspace") return takeBack();
          const hit = Array.from(rack.querySelectorAll(".vp-tile:not(.vp-tile--undo)")).find(function (b) {
            return !b.disabled && vocabNormalize(b.textContent) === vocabNormalize(k);
          });
          if (hit) put(hit);
        },
      };
    }

    /** After an answer: the word at work in a sentence, with a button to hear it. */
    function showExample() {
      const w = current.word;
      const voice = window.AndVoice && window.AndVoice.natural(bank.course);
      if (!w.ex) return;
      el.example.innerHTML = "";
      if (voice) {
        const h = document.createElement("button");
        h.type = "button";
        h.className = "vp-hear";
        h.innerHTML = HEAR_ICON;
        h.setAttribute("aria-label", I18n.t("vq_hear"));
        h.addEventListener("click", function (e) {
          e.stopPropagation();
          hear(w.ex.replace(/[[\]]/g, ""));
        });
        el.example.appendChild(h);
      }
      const s = document.createElement("span");
      writeSentence(s, w.ex, false);
      el.example.appendChild(s);
      el.example.classList.remove("hidden");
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

    /** Moves on after a right answer: by itself after a moment, or at once with a tap or a key. */
    let advance = null;
    function settle(ok, btn) {
      if (answered || !current) return;
      answered = true;
      tiles = null;
      haptic(ok ? 6 : [12, 40, 12]);
      const st = getVocabPathState(level);
      const user = getActiveUser();
      if (user && !vocabStreakBumped[level + "|" + activeUsername]) {
        vocabStreakBumped[level + "|" + activeUsername] = true;
        bumpLearningStreak(level);
      }
      if (current.mode === "gap") {
        el.sentence.querySelectorAll(".vp-gap").forEach(function (g) {
          g.textContent = sentenceParts(current.word.ex).filter(function (p) {
            return p.on;
          })[0].t;
          g.classList.add(ok ? "is-right" : "is-fixed");
        });
      } else if (current.mode !== "context") showExample();

      st.answered = (st.answered || 0) + 1;
      st.sessionAnswered = (st.sessionAnswered || 0) + 1;
      trackTopic(current.word.deck, ok);

      if (ok) {
        addVocabPoint();
        goalBump("stones", 1);
        if (current.from === "main") st.pos += 1;
        else st.back.shift();
        st.correct += 1;
        st.run = (st.run || 0) + 1;
        const newBest = st.run > (st.bestRun || 0);
        if (newBest) st.bestRun = st.run;
        refreshStreakChip("up");
        if (newBest && st.run >= 5 && st.run % 5 === 0) stBox.classList.add("is-record");
        if (!Array.isArray(st.recent)) st.recent = [];
        st.recent.push({ n: st.correct, k: current.key, q: current.toEnglish ? current.word.fr : current.word.en, a: current.answer });
        if (st.recent.length > 40) st.recent = st.recent.slice(-40);
        st.sessionCorrect = (st.sessionCorrect || 0) + 1;
        playElementAnimation(btn, "answer-correct-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)");
        if (window.AndScenes) window.AndScenes.burst("forest", btn, Math.min(3, 1 + Math.floor(st.run / 5)));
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
        let moved = false;
        advance = function () {
          if (moved) return;
          moved = true;
          advance = null;
          clearTimeout(timer);
          render({ hop: true });
          if (finishedLap) {
            celebrateVocabLap(card);
            if (onLevelProgressChange) onLevelProgressChange();
          } else {
            const crossed = getVocabPathState(level);
            const five = window.AndPairs && crossed.correct % RAPIDS_EVERY === 0 ? rapidsWords(crossed) : null;
            if (five) showRapids(five);
            const forest = celebrateVocabMilestone(runNow, totalStones, scene);
            if (!forest && runNow >= 5 && runNow % 5 === 0) setTimeout(function () {
              vpStreakShow(runNow);
            }, 500);
          }
        };
        const timer = setTimeout(function () {
          if (advance) advance();
        }, el.example.classList.contains("hidden") ? 900 : 1900);
      } else {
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
          prompt: current.mode === "context" ? current.word.en : current.prompt,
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
    el.play.addEventListener("click", function (e) {
      if (advance && !e.target.closest(".vp-hear, .vp-lookback-btn")) advance();
    });

    el.nextLap.addEventListener("click", startNextLap);

    // Number keys pick an answer, Enter continues — only while this panel is on screen.
    document.addEventListener("keydown", function (e) {
      if (panel.classList.contains("hidden") || !panel.offsetParent) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (rapids) {
        if (/^[1-5]$/.test(e.key)) {
          e.preventDefault();
          rapids.board.key(Number(e.key));
        }
        return;
      }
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
      if (advance && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        advance();
      } else if (!answered && tiles && (e.key === "Backspace" || e.key.length === 1)) {
        e.preventDefault();
        tiles.key(e.key);
      } else if (!answered && current && /^[1-4]$/.test(e.key)) {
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
  const VOCAB_TOTAL_MILESTONES = { 10: "squirrel", 50: "badger", 100: "fox", 500: "bear", 1000: "stag" };
  const VOCAB_STREAK_ANIMALS = ["hedgehog", "rabbit", "fox"];
  let vocabGuestStonesTotal = 0;

  /** Called after each right answer. Returns true if an animal turned up. */
  function celebrateVocabMilestone(run, totalStones, over) {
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
    window.AndForestCele.play({ animal: animal, title: title, sub: I18n.t("cele_" + animal), over: over });
    return true;
  }

  function celebrateVocabLap(container) {
    celebrationCard("forest", "flag", I18n.t("vocab_path_celebrate"));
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
      summit: "learning_tab_summit",
      weeds: "learning_tab_weeds",
      talk: "learning_tab_talk",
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
    document.body.classList.toggle("peak-zone", panelOpen("summit"));
    document.body.classList.toggle("meadow-zone", panelOpen("weeds"));
    document.body.classList.toggle("town-zone", panelOpen("talk"));
    /* Any game open: lets the phone layout give the game the whole screen. */
    document.body.classList.toggle(
      "game-open",
      ["vocab", "words", "flashcards", "dictation", "homework", "grammar", "verbs", "leaderboard", "progress", "summit", "weeds", "talk"].some(panelOpen)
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


  /* Theme names in French (they are written in English in the vocabulary files). */
  const DECK_NAMES_FR = {
    "First words": "Premiers mots", "Questions and little words": "Questions et petits mots", "Family and people": "La famille et les gens",
    "At school": "À l'école", "Body and health": "Le corps et la santé", "Clothes and colours": "Vêtements et couleurs",
    "Food and drink": "Manger et boire", "At home": "À la maison", "In town": "En ville", "Transport and travel": "Transports et voyages",
    "Shopping and money": "Achats et argent", "Animals and nature": "Animaux et nature", "Weather and time": "La météo et le temps",
    "Everyday verbs": "Verbes de tous les jours", "Describing words": "Décrire", "Jobs, sport and free time": "Métiers, sport et loisirs",
    "Collocations": "Collocations", "Phrasal Verbs": "Verbes à particule", "Opinions and discussion": "Opinions et discussion",
    "Work and careers": "Travail et carrières", "Sport and free time": "Sport et temps libre", "Home and everyday life": "Maison et vie quotidienne",
    "Opinions and argument": "Opinions et arguments", "Work and business": "Travail et entreprise", "News and society": "Actualité et société",
    "Precise verbs": "Verbes précis", "Adjectives and nuance": "Adjectifs et nuances", "Idioms and expressions": "Expressions idiomatiques",
    "Irregular verbs": "Verbes irréguliers", "Greetings and basics": "Saluer et se présenter", "School and classroom": "L'école et la classe",
    "Town and transport": "Ville et transports", "Time, days and weather": "Jours, heures et météo", "Hobbies and sport": "Loisirs et sport",
    "Daily routine": "La routine", "Travel and holidays": "Voyages et vacances", "Work and jobs": "Travail et métiers",
    "Health and the body": "Le corps et la santé", "Feelings and opinions": "Sentiments et opinions", "Media and technology": "Médias et technologie",
    "Useful expressions": "Expressions utiles", "Society and current affairs": "Société et actualité", "The environment": "L'environnement",
    "Work and the economy": "Travail et économie", "Culture and the arts": "Culture et arts",
  };
  function flashcardDeckLabel(name) {
    if (window.AndFlash && name === window.AndFlash.SAVED) return I18n.t("flashcard_saved_deck_name");
    return I18n.getLang() === "fr" ? DECK_NAMES_FR[name] || name : name;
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
  var HISTORY_DEEP_LINK_SKIP = ["admin"];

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
      let flashcardsView = null;
      let dictationView = null;
      const wordsPanelEl = root.querySelector('[data-tool-panel="words"]');

      let currentTab = null;
      function activateTab(name) {
        const panel = root.querySelector('[data-tool-panel="' + name + '"]');
        const entering = currentTab !== name;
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
        enterZone(name, panel, entering);
        if (name !== "dictation" && dictationView) dictationView.stop();
        if (name === "dictation" && dictationView) dictationView.render();
        if (name === "progress") renderProgressPanel();
        openPlay(name);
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

      /* Summit, Weeds and the conversations: each is made the first time it is opened. */
      const playViews = {};
      const PLAY_GAMES = { summit: "AndSummit", weeds: "AndWeeds", talk: "AndTalk" };
      function openPlay(name) {
        Object.keys(playViews).forEach(function (k) {
          if (k !== name && playViews[k].stop) playViews[k].stop();
        });
        if (!PLAY_GAMES[name] || !window[PLAY_GAMES[name]]) return;
        if (playViews[name]) return playViews[name].render();
        const saved = name + "|" + level;
        playViews[name] = window[PLAY_GAMES[name]].mount(root.querySelector('[data-tool-panel="' + name + '"]'), {
          course: courseOfLevel(level),
          level: baseLevelOf(level),
          lang: uiLang,
          words: function () {
            return buildVocabBank(level).words;
          },
          same: vocabSameMeaning,
          pick: rotatingPick,
          haptic: haptic,
          signedIn: function () {
            return !!getActiveUser();
          },
          avatar: function () {
            const user = getActiveUser();
            if (!user) return null;
            return getProfile(user).avatar || window.AndAvatar.forName(user.fullName || "");
          },
          load: function () {
            const st = readPlay(saved);
            return st ? JSON.parse(JSON.stringify(st)) : null;
          },
          save: function (st) {
            writePlay(saved, st);
            bumpLearningStreak(level);
          },
          award: function (n) {
            const ok = addPlayPoints(n);
            if (ok) saveUsers();
            return ok;
          },
          goal: goalBump,
        });
        learningToolsLangRefreshers.push(playViews[name].render);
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
              goal: goalBump,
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
        }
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
          flashcardsView.openDeck(deckName);
        });
        learningToolsLangRefreshers.push(verbsView.render);
      }

      const wordsPanel = root.querySelector('[data-tool-panel="words"]');
      if (wordsPanel && window.AndronicusWordGame) {
        wordGameView = window.AndronicusWordGame.mount(wordsPanel, {
          t: function (k, vars) {
            return I18n.t(k, vars);
          },
          data: wordGameData(level),
          onComplete: function () {
            goalBump("words", 1);
          },
          loadState: function () {
            return readWordGameState(level);
          },
          saveState: function (st) {
            writeWordGameState(st, level);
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
          onSolved: function () {
            goalBump("dictation", 1);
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

      let firstOpen = -1;
      function renderExTopicCard(ex, i) {
        const done = isExerciseTopicDone(ex.topic);
        const card = document.createElement("button");
        card.type = "button";
        card.className = "lh-topic-card lh-ex-topic-card" + (done ? " lh-topic-card--done" : "");
        if (i === firstOpen) {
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
        go.textContent = en ? "Start" : "Commencer";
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
                goalBump("build", 1);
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
          '<span class="sg-card__text"><strong></strong><span></span></span><span class="sg-card__go"></span>';
        if (window.AndScenes) window.AndScenes.panorama(gameCard, "comet", { at: 0.42 });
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
        firstOpen = incomplete.length ? incomplete[0].i : -1;
        incomplete.forEach(function (entry) {
          exTopicGrid.appendChild(renderExTopicCard(entry.ex, entry.i));
        });
        if (courseOfLevel(level) === "en") {
          // Tenses have their own place: one card sends students there.
          const link = document.createElement("button");
          link.type = "button";
          link.className = "lh-topic-card lh-ex-topic-card lh-topic-card--link";
          link.innerHTML = '<span class="lh-topic-card__title"></span><span class="lh-topic-card__sub"></span><span class="lh-topic-card__go"></span>';
          link.children[0].textContent = I18n.t("grammar_tenses_title");
          link.children[1].textContent = "I play · I played · I have played · I will play";
          link.children[2].textContent = I18n.t("grammar_tenses_btn");
          link.addEventListener("click", function () {
            enterSection("verbs");
          });
          exTopicGrid.appendChild(link);
        }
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
            accents: courseOfLevel(level) === "fr",
            trapTitle: courseOfLevel(level) === "fr" ? (uiLang() === "en" ? "Watch out" : "Attention") : "",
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
        renderNewLesson(ex);
      }

      function refreshExercisesPanel() {
        if (exLessonOpen && activeExIdx >= 0) renderExLesson(activeExIdx);
        else renderExTopicList();
      }
      renderExTopicList();

      flashcardsView = window.AndFlash.mount(flashcardsPanel, {
        level: level,
        course: courseOfLevel(level),
        decks: Object.keys(data.flashcards).reduce(function (out, name) {
          if (name !== "Master 1000") out[name] = data.flashcards[name];
          return out;
        }, {}),
        t: I18n.t,
        lang: I18n.getLang,
        label: flashcardDeckLabel,
        hub: function () {
          const user = getActiveUser();
          return user ? ensureLearningHub(ensureStats(user)) : null;
        },
        save: saveUsers,
        result: function (ok, deckName) {
          recordFlashcardResult(ok, { level: level, topic: deckName });
        },
        done: function (sum) {
          goalBump("cards", 1);
          recordFlashcardSessionComplete({
            level: level, topic: sum.topic, correct: sum.correct, wrong: sum.wrong, total: sum.total, mode: "round",
          });
        },
      });
      vocabPathRenderers.push(function () {
        flashcardsView.reload();
      });

      learningToolsLangRefreshers.push(function () {
        root.querySelectorAll(".lh-chip--streak .lh-chip__lab").forEach(function (lab) {
          lab.textContent = I18n.t("learning_hub_streak");
        });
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
        flashcardsView.render();
        refreshExercisesPanel();
        renderHomeworkPanel();
        renderProgressPanel();
        refreshLandingCardProgress(root, level, data);
        refreshStreakHeader();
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

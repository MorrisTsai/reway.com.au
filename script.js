const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const contactForm = document.querySelector(".contact-form");
const GOOGLE_ANALYTICS_MEASUREMENT_ID = "G-C2EGD547FP";
let googleAnalyticsLoaded = false;

function ensureGoogleTagQueue() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };
}

function loadGoogleAnalytics() {
  if (googleAnalyticsLoaded || location.pathname === "/advisor-product-flow.html") return;
  try {
    googleAnalyticsLoaded = true;
    ensureGoogleTagQueue();
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("js", new Date());
    window.gtag("config", GOOGLE_ANALYTICS_MEASUREMENT_ID, {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    const script = document.createElement("script");
    script.async = true;
    script.fetchPriority = "low";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GOOGLE_ANALYTICS_MEASUREMENT_ID)}`;
    script.dataset.rewayGoogleAnalytics = "true";
    script.onerror = () => script.remove();
    document.head.appendChild(script);
  } catch (error) {
    // Analytics is optional and must never interrupt the website experience.
  }
}

function scheduleGoogleAnalytics() {
  if (googleAnalyticsLoaded) return;
  const scheduleAfterLoad = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(() => loadGoogleAnalytics(), { timeout: 2500 });
      return;
    }
    window.setTimeout(loadGoogleAnalytics, 1000);
  };
  if (document.readyState === "complete") {
    scheduleAfterLoad();
  } else {
    window.addEventListener("load", scheduleAfterLoad, { once: true });
  }
}

function sendGoogleAnalyticsEvent(eventName, metadata = {}) {
  try {
    if (location.pathname === "/advisor-product-flow.html") return;
    const safeMetadata = {
      page_path: window.location.pathname || "/",
      ...normalizeAnalyticsMetadata(metadata),
    };
    ensureGoogleTagQueue();
    window.gtag("event", eventName, safeMetadata);
  } catch (error) {
    // Ignore blocked or unavailable third-party analytics.
  }
}

scheduleGoogleAnalytics();

function normalizeAnalyticsMetadata(metadata = {}) {
  return Object.fromEntries(Object.entries(metadata)
    .filter(([, value]) => ["string", "number", "boolean"].includes(typeof value))
    .slice(0, 24)
    .map(([key, value]) => [String(key).slice(0, 48), typeof value === "string" ? value.slice(0, 160) : value]));
}

document.addEventListener("click", (event) => {
  const target = event.target.closest?.("a, button, .wechat-card");
  if (!target) return;
  const href = target.getAttribute?.("href") || "";
  if (target.closest?.(".wechat-card")) {
    sendGoogleAnalyticsEvent("wechat_click");
    return;
  }
  if (href.includes("/contact/") || target.classList?.contains("nav-consult-link")) {
    sendGoogleAnalyticsEvent("consultation_click", { label: target.textContent?.trim() || "" });
    return;
  }
});

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a[href]")) {
      siteNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}



// The language switch may carry a public service key only. Never copy form text or tracking parameters.
function syncContactTopic() {
  const topic = contactForm.elements.service.selectedOptions[0]?.dataset.topic;
  for (const link of document.querySelectorAll("a[data-language]")) {
    link.search = (location.hash === "#contact" || location.pathname.endsWith("/contact/")) && topic ? "?service=" + encodeURIComponent(topic) : "";
  }
}

if (contactForm) {
  const service = contactForm.elements.service;
  const requested = new URLSearchParams(location.search).get("service");
  const choice = Array.from(service.options).find(option => option.dataset.topic === requested);
  if (choice && !service.value) service.value = choice.value;
  service.addEventListener("change", syncContactTopic);
  window.addEventListener("pageshow", syncContactTopic);
  window.addEventListener("hashchange", syncContactTopic);
  syncContactTopic();
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const note = contactForm.querySelector(".form-note");
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const selectedService = String(new FormData(contactForm).get("service") || "");

    if (note) {
      note.textContent = "正在发送咨询需求，请稍候...";
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "发送中...";
    }

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Form submission failed");
      }

      document.dispatchEvent(new Event("reway-contact-sent"));
      contactForm.reset();
      syncContactTopic();
      sendGoogleAnalyticsEvent("consultation_submit", {
        service: selectedService,
      });
      if (note) {
        note.textContent = "已成功发送，我们会尽快与您联系。";
      }
    } catch (error) {
      if (note) {
        note.textContent = "发送失败，请稍后再试，或直接通过微信联系我们。";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "发送咨询需求";
      }
    }
  });
}

document.querySelectorAll("[data-service]").forEach(link => {
  link.addEventListener("click", () => {
    if (contactForm) {
      contactForm.elements.service.value = link.dataset.service;
      syncContactTopic();
    }
  });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && siteNav?.classList.contains('is-open')) {
    siteNav.classList.remove('is-open')
    menuToggle.setAttribute('aria-expanded','false')
    menuToggle.focus()
  }
})

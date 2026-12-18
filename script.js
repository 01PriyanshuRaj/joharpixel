/* JOHARPIXEL — interactions and progressive enhancement */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = $(".site-header");
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  const progress = $("#siteProgress");
  const backToTop = $("#backToTop");
  const cursorGlow = $(".cursor-glow");

  // Rotating hero word animation
  const heroWord = $("#heroWord");
  if (heroWord && !reducedMotion) {
    const words = ["forward.", "faster.", "smarter."];
    let wordIndex = 0;
    setInterval(() => {
      heroWord.classList.add("fade-out");
      setTimeout(() => {
        wordIndex = (wordIndex + 1) % words.length;
        heroWord.textContent = words[wordIndex];
        heroWord.classList.remove("fade-out");
      }, 300);
    }, 3000);
  }

  // Mobile navigation
  const closeMenu = () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation menu");
    navLinks?.classList.remove("open");
    document.body.classList.remove("menu-open");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navLinks?.classList.toggle("open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });

  $$("#navLinks a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
  document.addEventListener("click", event => {
    if (navLinks?.classList.contains("open") &&
        !navLinks.contains(event.target) &&
        !menuToggle?.contains(event.target)) closeMenu();
  });

  // Header, page progress and back-to-top
  let scrollTicking = false;
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = `${percent}%`;
    header?.classList.toggle("scrolled", window.scrollY > 25);
    backToTop?.classList.toggle("visible", window.scrollY > 500);
    scrollTicking = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  // Scroll reveal
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Active navigation based on visible section
  const sections = ["home", "about", "services", "work", "contact"]
    .map(id => document.getElementById(id)).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$("#navLinks a").forEach(link => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Subtle cursor-following ambient glow (desktop pointer only)
  if (cursorGlow && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion) {
    let cursorFrame = null;
    window.addEventListener("pointermove", event => {
      if (cursorFrame) cancelAnimationFrame(cursorFrame);
      cursorFrame = requestAnimationFrame(() => {
        cursorGlow.style.left = `${event.clientX}px`;
        cursorGlow.style.top = `${event.clientY}px`;
      });
    }, { passive: true });
  }

  // Gentle magnetic pull for selected CTAs
  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".magnetic").forEach(element => {
      element.addEventListener("pointermove", event => {
        const rect = element.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        element.style.transform = `translate(${dx * 0.045}px, ${dy * 0.08}px)`;
      });
      element.addEventListener("pointerleave", () => element.style.transform = "");
    });
  }
// Interactive spotlight glow on service cards (desktop only)
  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".service-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  // Keep only one FAQ open at a time
  const faqItems = $$(".faq-item");
  faqItems.forEach(item => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        faqItems.forEach(other => {
          if (other !== item) other.open = false;
        });
      }
    });
  });
  // Service card links preselect the enquiry category & focus name input
  
  $$(".card-link[data-service]").forEach(link => {
    link.addEventListener("click", () => {
      const serviceSelect = $("#service");
      if (serviceSelect) serviceSelect.value = link.dataset.service;
      setTimeout(() => $("#name")?.focus(), 400);
    });
  });

  // Footer year
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Contact form: validation + honeypot + cooldown + EmailJS
  const EMAILJS_PUBLIC_KEY = "rgHRQssC2XEfVfIMy";
  const EMAILJS_SERVICE_ID = "service_egvs6me";
  const EMAILJS_TEMPLATE_ID = "template_xusdyil";

  const form = $("#contactForm");
  const submitBtn = $("#submitBtn");
  const formMessage = $("#formMessage");
  const honeypot = $("#honeypot");
  let emailJsReady = false;
  let lastSubmitTime = 0;

  const showFormMessage = (message, type = "") => {
    if (!formMessage) return;
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`.trim();
  };

  const emailJsConfigured = () =>
    EMAILJS_PUBLIC_KEY !== "YOUR_EMAILJS_PUBLIC_KEY" &&
    EMAILJS_SERVICE_ID !== "YOUR_EMAILJS_SERVICE_ID" &&
    EMAILJS_TEMPLATE_ID !== "YOUR_EMAILJS_TEMPLATE_ID";

  window.addEventListener("load", () => {
    if (window.emailjs && emailJsConfigured()) {
      try {
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
        emailJsReady = true;
      } catch (error) {
        console.error("EmailJS initialization failed:", error);
      }
    }
  });

  form?.addEventListener("submit", async event => {
    event.preventDefault();
    showFormMessage("");

    // Silent block for spam bots
    if (honeypot && honeypot.value.trim() !== "") return;

    // 30-second cooldown check
    const now = Date.now();
    if (now - lastSubmitTime < 30000) {
      showFormMessage("Please wait 30 seconds before sending another enquiry.", "error");
      return;
    }

    if (!form.reportValidity()) return;

    if (!emailJsReady) {
      showFormMessage("Contact form setup pending. Please configure your EmailJS keys in script.js before publishing.", "error");
      return;
    }

    const originalText = submitBtn?.innerHTML || "Send enquiry";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = "Sending...";
    }

const templateParams = {
  from_name: $("#name")?.value.trim(),
  reply_to: $("#email")?.value.trim(),
  phone: $("#phone")?.value.trim(),
  service: $("#service")?.value,
  message: $("#message")?.value.trim()
};

    try {
      await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
      lastSubmitTime = Date.now();
      showFormMessage("Thank you! Your enquiry has been sent successfully.", "success");
      form.reset();
    } catch (error) {
      console.error("EmailJS send failed:", error);
      showFormMessage("Sorry, your message could not be sent. Please try again later.", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    }
  });
})();
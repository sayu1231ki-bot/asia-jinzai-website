document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("header");
  const menuBtn = document.getElementById("menuBtn");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".header__nav-list a");
  const faqButtons = document.querySelectorAll(".faq-item__question");
  const contactForm = document.getElementById("contactForm");

  // Sticky header shadow
  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 10);
  });

  // Mobile menu
  menuBtn.addEventListener("click", () => {
    menuBtn.classList.toggle("active");
    navMenu.classList.toggle("open");
    document.body.style.overflow = navMenu.classList.contains("open") ? "hidden" : "";
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      menuBtn.classList.remove("active");
      navMenu.classList.remove("open");
      document.body.style.overflow = "";
    });
  });

  // FAQ accordion
  faqButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const answer = btn.nextElementSibling;
      const isOpen = btn.getAttribute("aria-expanded") === "true";

      faqButtons.forEach((otherBtn) => {
        otherBtn.setAttribute("aria-expanded", "false");
        otherBtn.nextElementSibling.classList.remove("open");
      });

      if (!isOpen) {
        btn.setAttribute("aria-expanded", "true");
        answer.classList.add("open");
      }
    });
  });

  // Contact form
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("お問い合わせありがとうございます。\n内容を確認の上、ご連絡させていただきます。");
    contactForm.reset();
  });

  // Scroll animation (IntersectionObserver)
  const animateEls = document.querySelectorAll(
    ".strength-card, .service-card, .industry-card, .flow-step, .faq-item"
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );

  animateEls.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(24px)";
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(el);
  });
});

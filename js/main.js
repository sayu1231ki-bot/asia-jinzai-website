/**
 * main.js
 * 一般社団法人アジア人材養成機構 コーポレートサイト
 *
 * 担当機能:
 * 1. ヘッダースクロール制御 (縮小・背景強調)
 * 2. モバイルメニュートグル
 * 3. スムーズスクロール (アンカーリンク)
 * 4. スクロールアニメーション (Intersection Observer)
 * 5. Statsカウントアップ
 * 6. お問い合わせフォームバリデーション
 * 7. ページトップへ戻るボタン表示制御
 * 8. アクティブナビゲーション (スクロール位置に応じたハイライト)
 */

'use strict';

/* ==========================================================
   1. ヘッダー: スクロール時に背景・高さを変える
   ========================================================== */
(function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const SCROLL_THRESHOLD = 60;

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // 初期状態チェック
})();


/* ==========================================================
   2. モバイルメニュートグル
   ========================================================== */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const nav       = document.getElementById('globalNav');
  if (!hamburger || !nav) return;

  function openMenu() {
    nav.classList.add('is-open');
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'メニューを閉じる');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    nav.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'メニューを開く');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    const isOpen = nav.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // ナビリンクをタップしたらメニューを閉じる
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // ESCキーで閉じる
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });

  // メニュー外クリックで閉じる
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open')
        && !nav.contains(e.target)
        && !hamburger.contains(e.target)) {
      closeMenu();
    }
  });
})();


/* ==========================================================
   3. スムーズスクロール (アンカーリンク対応)
      CSS scroll-behavior と組み合わせて、
      ヘッダー高さ分のオフセットを適用する
   ========================================================== */
(function initSmoothScroll() {
  const headerH = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
    10
  ) || 72;

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = anchor.getAttribute('href');
      if (href === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  });
})();


/* ==========================================================
   4. スクロールアニメーション (Intersection Observer)
      .reveal クラスを持つ要素が画面内に入ったとき
      .is-visible を付与してCSSトランジションを発火させる
   ========================================================== */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  // アニメーション無効設定の場合はすべて即表示
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    elements.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // 一度表示したら監視解除
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(function (el) { observer.observe(el); });
})();


/* ==========================================================
   5. Stats カウントアップアニメーション
      data-target 属性の数値までカウントアップする
   ========================================================== */
(function initCountUp() {
  const nums = document.querySelectorAll('.stats__num[data-target]');
  if (!nums.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCount(el) {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1200; // ms
    const startTime = performance.now();

    if (prefersReducedMotion || target === 0) {
      el.textContent = target;
      return;
    }

    function update(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutQuart
      const ease     = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.round(ease * target);
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const statsSection = document.querySelector('.stats');
  if (!statsSection) return;

  const observer = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      nums.forEach(animateCount);
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  observer.observe(statsSection);
})();


/* ==========================================================
   6. お問い合わせフォームバリデーション & 送信処理
   ========================================================== */
(function initContactForm() {
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const successMsg = document.getElementById('formSuccess');
  if (!form) return;

  // バリデーションルール定義
  const rules = [
    {
      id:       'company',
      errorId:  'companyError',
      validate: function (v) { return v.trim().length > 0; },
      message:  '会社名を入力してください。'
    },
    {
      id:       'name',
      errorId:  'nameError',
      validate: function (v) { return v.trim().length > 0; },
      message:  '担当者名を入力してください。'
    },
    {
      id:       'phone',
      errorId:  'phoneError',
      validate: function (v) { return /^[\d\-\(\)\+\s]{7,20}$/.test(v.trim()); },
      message:  '正しい電話番号を入力してください。'
    },
    {
      id:       'email',
      errorId:  'emailError',
      validate: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
      message:  '正しいメールアドレスを入力してください。'
    },
    {
      id:       'message',
      errorId:  'messageError',
      validate: function (v) { return v.trim().length >= 10; },
      message:  'お問い合わせ内容を10文字以上入力してください。'
    }
  ];

  function showError(rule, msg) {
    const input    = document.getElementById(rule.id);
    const errorEl  = document.getElementById(rule.errorId);
    if (input)   input.classList.add('is-error');
    if (errorEl) errorEl.textContent = msg;
  }

  function clearError(rule) {
    const input    = document.getElementById(rule.id);
    const errorEl  = document.getElementById(rule.errorId);
    if (input)   input.classList.remove('is-error');
    if (errorEl) errorEl.textContent = '';
  }

  // リアルタイムバリデーション (フォーカスアウト時)
  rules.forEach(function (rule) {
    const input = document.getElementById(rule.id);
    if (!input) return;
    input.addEventListener('blur', function () {
      if (!rule.validate(input.value)) {
        showError(rule, rule.message);
      } else {
        clearError(rule);
      }
    });
    input.addEventListener('input', function () {
      if (input.classList.contains('is-error') && rule.validate(input.value)) {
        clearError(rule);
      }
    });
  });

  // フォーム送信
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    let isValid = true;

    // 各フィールドのバリデーション
    rules.forEach(function (rule) {
      const input = document.getElementById(rule.id);
      if (!input) return;
      if (!rule.validate(input.value)) {
        showError(rule, rule.message);
        isValid = false;
      } else {
        clearError(rule);
      }
    });

    // プライバシーポリシー同意チェック
    const privacyCheckbox = document.getElementById('privacy');
    const privacyError    = document.getElementById('privacyError');
    if (privacyCheckbox && !privacyCheckbox.checked) {
      if (privacyError) privacyError.textContent = 'プライバシーポリシーへの同意が必要です。';
      isValid = false;
    } else if (privacyError) {
      privacyError.textContent = '';
    }

    if (!isValid) {
      // 最初のエラーフィールドにフォーカスを移動
      const firstError = form.querySelector('.is-error');
      if (firstError) firstError.focus();
      return;
    }

    // 送信処理 (デモ: 実際のAPIエンドポイントに差し替えてください)
    submitBtn.disabled = true;
    submitBtn.textContent = '送信中...';

    // 仮の非同期処理 (実際はfetch等でAPIに送信)
    setTimeout(function () {
      form.style.display = 'none';
      successMsg.hidden  = false;
      successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1200);
  });
})();


/* ==========================================================
   7. ページトップへ戻るボタン
      スクロールが一定量を超えたら表示する
   ========================================================== */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  const SHOW_THRESHOLD = 400;

  function toggleVisibility() {
    if (window.scrollY > SHOW_THRESHOLD) {
      btn.hidden = false;
      // hidden解除後にクラス付与でトランジションを発火
      requestAnimationFrame(function () {
        btn.classList.add('is-visible');
      });
    } else {
      btn.classList.remove('is-visible');
      // トランジション後にhiddenにする
      btn.addEventListener('transitionend', function handler() {
        if (!btn.classList.contains('is-visible')) {
          btn.hidden = true;
        }
        btn.removeEventListener('transitionend', handler);
      });
    }
  }

  window.addEventListener('scroll', toggleVisibility, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ==========================================================
   8. アクティブナビゲーション
      現在のスクロール位置に応じてナビリンクをハイライト
   ========================================================== */
(function initActiveNav() {
  const sections  = document.querySelectorAll('main section[id]');
  const navLinks  = document.querySelectorAll('.header__nav-link:not(.header__nav-cta)');
  if (!sections.length || !navLinks.length) return;

  const headerH = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
    10
  ) || 72;

  function updateActive() {
    let currentId = '';
    sections.forEach(function (section) {
      const top = section.getBoundingClientRect().top;
      if (top <= headerH + 40) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (href === '#' + currentId) {
        link.style.color = 'rgba(255,255,255,1)';
        link.style.fontWeight = '700';
      } else {
        link.style.color = '';
        link.style.fontWeight = '';
      }
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();


/* ==========================================================
   9. 写真フェードインアニメーション
      画像ロード完了時に is-loaded クラスを付与する
   ========================================================== */
(function initImageFade() {
  var imgs = document.querySelectorAll('.gallery__img, .partner__photo, .education__img');
  imgs.forEach(function (img) {
    if (img.complete) {
      img.classList.add('is-loaded');
    } else {
      img.addEventListener('load', function () {
        img.classList.add('is-loaded');
      });
    }
  });
})();


/* ==========================================================
   ユーティリティ: DOM読み込み完了後に初期化
   ========================================================== */
document.addEventListener('DOMContentLoaded', function () {
  // ページ内リンクが直接URLに含まれている場合、正しい位置にスクロール
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      const headerH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
        10
      ) || 72;
      setTimeout(function () {
        const top = target.getBoundingClientRect().top + window.scrollY - headerH;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }, 100);
    }
  }
});

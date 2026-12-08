/* ==========================================================================
   Webchirpy – Testimonial Video Studio
   Vanilla JS. All business configuration lives in CONFIG below.
   ========================================================================== */

/* ---------------------------------------------------------------------------
   1. CONFIGURATION – edit this block only
   --------------------------------------------------------------------------- */
const CONFIG = {
  /* WhatsApp business number: country code + number, digits only, no "+". */
  whatsappNumber: '919385295862',

  /* Legal pages. Leave empty until the page exists; the link then renders as inactive. */
  links: {
    privacy: 'privacy-policy.html',
    terms: ''
  },

  /* Prefilled WhatsApp messages (approved copy). */
  messages: {
    primary: "Hi Webchirpy! I'm interested in creating a testimonial video for my business.\n\nI'd like to know more about your packages and the production process.",
    quick: "Hi Webchirpy! I'm interested in your 2-minute testimonial video package priced at ₹4,000.",
    extended: "Hi Webchirpy! I'm interested in your 5-minute testimonial video package priced at ₹8,000.",
    agency: "Hi Webchirpy! I'm interested in exploring a white-label testimonial video production partnership for my agency.",
    pack5: "Hi Webchirpy! I'm interested in your 5-video pack (five 2-minute video credits) priced at ₹18,000.",
    pack10: "Hi Webchirpy! I'm interested in your 10-video pack (ten 2-minute video credits) priced at ₹34,000."
  },

  /* Hero showreel: a muted loop in the hero, with the full cut in the modal. */
  showreel: {
    src: 'assets/videos/testimonial-studio-showreel-60s.mp4',
    poster: 'assets/images/testimonial-studio-showreel-poster.webp',
    fullSrc: 'assets/videos/testimonial-studio-showreel-60s.mp4',
    isPlaceholder: false
  },

  /* YouTube videos used for the synchronized raw-to-finished transformation. */
  compare: {
    rawYoutubeId: 'xFJdo4iyTZQ',
    finalYoutubeId: 'bIjetV5ovc4'
  },

  /* Portfolio cards. Source clips, thumbnails, durations, and display order. vertical: true
     for 9:16 videos (shown in a portrait player, never stretched). */
  portfolio: [
    {
      category: 'Customer Testimonial',
      title: 'ChinChex Pest Pros',
      description: 'A customer testimonial video for ChinChex Pest Pros.',
      duration: '1:33',
      thumbnail: 'assets/images/chinchex-pest-pros-thumbnail.webp',
      src: 'assets/videos/chinchex-pest-pros-testimonial.mp4',
      vertical: false,
      isPlaceholder: false
    },
    {
      category: 'Customer Testimonial',
      title: 'GPA Testimonial',
      description: 'A customer testimonial video featuring GPA.',
      duration: '2:29',
      thumbnail: 'assets/images/gpa-testimonial-thumbnail.webp',
      src: 'assets/videos/gpa-testimonial.mp4',
      vertical: false,
      isPlaceholder: false
    },
    {
      category: 'Customer Testimonial',
      title: 'Bala Testimonial',
      description: 'A customer testimonial video featuring Balamurugan of Green Growth Asia Foundation.',
      duration: '1:00',
      thumbnail: 'assets/images/bala-testimonial-thumbnail.webp',
      src: 'assets/videos/bala-testimonial.mp4',
      vertical: false,
      isPlaceholder: false
    }
  ],

  /* Enquiry form.
     mode 'dummy': DEMO ONLY. Simulates a successful submission and logs the payload to the console.
                   No lead is stored and nobody is notified. Switch to 'live' before launch.
     mode 'live':  POSTs JSON to endpoint (CRM webhook, Google Apps Script, Zapier/Make, serverless).
                   If endpoint is empty in live mode, the visitor is handed off to WhatsApp instead. */
  form: {
    mode: 'dummy',
    endpoint: '',
    headers: { 'Content-Type': 'application/json' }
  },

  /* Analytics. When enabled, events are pushed to window.dataLayer (GTM) and sent via gtag() if present.
     Tracking is NOT active until a provider (GTM/GA4) is installed and enabled is true. */
  analytics: {
    enabled: false,
    debug: true // logs events to the console during setup
  }
};

/* ---------------------------------------------------------------------------
   2. Utilities
   --------------------------------------------------------------------------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mqMobile = window.matchMedia('(max-width: 720px)');
const mqNav = window.matchMedia('(max-width: 960px)');

function safeStorage(type) {
  try { const s = window[type]; const k = '__t'; s.setItem(k, k); s.removeItem(k); return s; } catch (e) { return null; }
}
const session = safeStorage('sessionStorage');

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------------------------------------------------------------------
   3. Campaign attribution + analytics
   --------------------------------------------------------------------------- */
const Campaign = (() => {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  const params = new URLSearchParams(window.location.search);
  let data = {};
  try { data = JSON.parse((session && session.getItem('wc_campaign')) || '{}'); } catch (e) { data = {}; }
  keys.forEach(k => { if (params.get(k)) data[k] = params.get(k); });
  if (!data.landing_page) data.landing_page = window.location.pathname;
  if (!data.referrer && document.referrer) data.referrer = document.referrer;
  try { session && session.setItem('wc_campaign', JSON.stringify(data)); } catch (e) { /* ignore */ }
  return data;
})();

function track(event, params = {}) {
  const payload = Object.assign({ event }, params, Campaign, { page_location: window.location.href });
  if (CONFIG.analytics.enabled) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
    if (typeof window.gtag === 'function') window.gtag('event', event, Object.assign({}, params, Campaign));
  }
  if (CONFIG.analytics.debug) console.info('[track]', event, payload);
}

/* ---------------------------------------------------------------------------
   4. WhatsApp
   --------------------------------------------------------------------------- */
function waUrl(message) {
  const number = String(CONFIG.whatsappNumber || '').replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function initWhatsApp() {
  if (!CONFIG.whatsappNumber) {
    console.warn('[Webchirpy] CONFIG.whatsappNumber is empty. Set the business WhatsApp number before launch.');
  }

  $$('[data-wa]').forEach(el => {
    const key = el.dataset.wa;
    const message = CONFIG.messages[key] || CONFIG.messages.primary;
    el.setAttribute('href', waUrl(message));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');

    el.addEventListener('click', () => {
      const placement = el.dataset.placement || 'unknown';
      const event = el.dataset.event || 'whatsapp_click';
      if (event !== 'whatsapp_click') track(event, { cta_placement: placement, wa_message: key });
      track('whatsapp_click', { cta_placement: placement, wa_message: key });
    });
  });

}

/* ---------------------------------------------------------------------------
   5. Header, navigation, mobile menu, sticky CTA
   --------------------------------------------------------------------------- */
function initHeader() {
  const header = $('.site-header');
  const toggle = $('.menu-toggle');
  const nav = $('#primary-nav');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  mqNav.addEventListener('change', e => { if (!e.matches) setMenu(false); });

  // Active section highlighting
  const links = $$('.primary-nav ul a');
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const link = map.get(entry.target.id);
        if (link && entry.isIntersecting) {
          links.forEach(l => l.classList.remove('is-active'));
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
}

function initStickyCTA() {
  const bar = $('#mobile-cta');
  const hero = $('#hero');
  const finalSection = $('#get-started');
  if (!bar || !hero || !finalSection) return;
  let shown = null;
  // Show once the hero has scrolled away; hide while the final CTA + form are on screen.
  const update = () => {
    const vh = window.innerHeight;
    const heroGone = hero.getBoundingClientRect().bottom < 80;
    const finalOnScreen = finalSection.getBoundingClientRect().top < vh * 0.85;
    const show = heroGone && !finalOnScreen;
    if (show === shown) return;
    shown = show;
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', String(!show));
    $$('a', bar).forEach(a => a.setAttribute('tabindex', show ? '0' : '-1'));
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

/* ---------------------------------------------------------------------------
   6. Scroll reveal
   --------------------------------------------------------------------------- */
function initReveal() {
  const items = $$('.reveal');
  // Stagger siblings inside grids
  ['.source-cards', '.feature-grid', '.industry-grid', '.steps', '.plan-grid', '.pricing-extras', '.pillar-grid', '.benefit-list', '.ba-lists', '.hero-copy'].forEach(sel => {
    $$(sel).forEach(group => {
      $$(':scope > .reveal', group).forEach((el, i) => { el.style.transitionDelay = `${Math.min(i * 90, 450)}ms`; });
    });
  });

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    $$('.problem-visual').forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  items.forEach(el => io.observe(el));
  $$('.problem-visual').forEach(el => io.observe(el));
}

/* ---------------------------------------------------------------------------
   7. Video modal (shared by showreel + portfolio)
   --------------------------------------------------------------------------- */
const Modal = (() => {
  const modal = $('#video-modal');
  const media = $('#modal-media');
  const title = $('#modal-title');
  const kicker = $('#modal-kicker');
  let lastFocus = null;

  const focusables = () => $$('a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])', modal)
    .filter(el => el.offsetParent !== null || el === document.activeElement);

  function onKey(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open({ kickerText = '', titleText = '', src = '', poster = '', vertical = false, isPlaceholder = false, playEvent = '', eventParams = {}, placeholderText = '' }) {
    lastFocus = document.activeElement;
    kicker.textContent = isPlaceholder && src ? `${kickerText} · Placeholder video` : kickerText;
    eventParams = Object.assign({ placeholder: !!isPlaceholder }, eventParams);
    title.textContent = titleText;
    media.classList.toggle('is-vertical', !!vertical);
    media.innerHTML = '';

    if (src) {
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      if (poster) video.poster = poster;
      video.src = src; // loaded only when the modal opens
      let tracked = false;
      video.addEventListener('play', () => {
        if (!tracked && playEvent) { track(playEvent, eventParams); tracked = true; }
      });
      media.appendChild(video);
      video.play().catch(() => { /* autoplay with sound may be blocked; controls remain available */ });
    } else {
      media.innerHTML = `
        <div class="modal-placeholder">
          <div class="modal-placeholder-inner">
            <span class="placeholder-badge">Sample video coming soon</span>
            <p>${escapeHTML(placeholderText || 'This sample is being prepared from genuine Webchirpy work and will be published here soon.')}</p>
            <a class="btn btn-primary" href="${waUrl(CONFIG.messages.primary)}" target="_blank" rel="noopener" data-modal-wa>
              <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg> Ask for samples on WhatsApp
            </a>
          </div>
        </div>`;
      const wa = $('[data-modal-wa]', media);
      wa.addEventListener('click', () => track('whatsapp_click', { cta_placement: 'video_modal_placeholder', wa_message: 'primary' }));
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    const closeBtn = $('.modal-top [data-modal-close]', modal);
    closeBtn.focus();
  }

  function close() {
    const video = $('video', media);
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    media.innerHTML = '';
    modal.hidden = true;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  $$('[data-modal-close]', modal).forEach(el => el.addEventListener('click', close));
  return { open, close };
})();

/* ---------------------------------------------------------------------------
   8. Hero showreel
   --------------------------------------------------------------------------- */
function initShowreel() {
  const reel = $('#showreel');
  if (!reel) return;
  const { src, poster, fullSrc } = CONFIG.showreel;

  if (src) {
    // Real showreel: muted autoplay loop (the only autoplaying video on the page)
    const wrap = document.createElement('div');
    wrap.className = 'showreel-video-wrap';
    wrap.innerHTML = `<video muted autoplay loop playsinline preload="metadata" ${poster ? `poster="${escapeHTML(poster)}"` : ''} aria-label="Webchirpy testimonial video showreel"></video>`;
    const video = $('video', wrap);
    video.src = src;
    if (prefersReducedMotion.matches) { video.removeAttribute('autoplay'); video.autoplay = false; }
    $('.showreel-placeholder', reel).replaceWith(wrap);
    $('.showreel-steps', reel).remove();
    let tracked = false;
    video.addEventListener('playing', () => { if (!tracked) { track('showreel_play', { mode: 'hero_loop' }); tracked = true; } });
  } else {
    runShowreelStages(reel);
  }

  $$('[data-showreel-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      Modal.open({
        kickerText: 'Showreel',
        titleText: 'Testimonial Video Studio by Webchirpy',
        src: fullSrc || src,
        poster,
        isPlaceholder: CONFIG.showreel.isPlaceholder,
        playEvent: 'showreel_play',
        eventParams: { mode: 'modal', cta_placement: 'hero' },
        placeholderText: 'Our showreel is being produced from genuine Webchirpy work and will be published here soon. Want to see examples relevant to your industry? Ask us on WhatsApp.'
      });
    });
  });
}

function runShowreelStages(reel) {
  const steps = $$('.showreel-steps li', reel);
  const STAGE_MS = 2200;
  reel.style.setProperty('--stage-ms', `${STAGE_MS}ms`);
  let stage = 1, timer = null, visible = true;

  const render = () => {
    reel.dataset.stage = String(stage);
    steps.forEach((li, i) => {
      const n = i + 1;
      li.classList.remove('is-active');
      li.classList.toggle('is-done', n < stage);
      if (n === stage) { void li.offsetWidth; li.classList.add('is-active'); }
    });
  };

  if (prefersReducedMotion.matches) {
    stage = 4; render();
    steps.forEach(li => li.classList.add('is-done'));
    return;
  }

  const tick = () => { stage = stage >= 4 ? 1 : stage + 1; render(); };
  const start = () => { if (!timer && visible && !document.hidden) timer = setInterval(tick, STAGE_MS); };
  const stop = () => { clearInterval(timer); timer = null; };

  render();
  start();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(reel);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}

/* ---------------------------------------------------------------------------
   9. Before / after comparison
   --------------------------------------------------------------------------- */
let youtubeIframeApiPromise = null;

function loadYouTubeIframeAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (youtubeIframeApiPromise) return youtubeIframeApiPromise;
  youtubeIframeApiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    const timeout = setTimeout(() => reject(new Error('YouTube Player API timed out')), 15000);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof previousReady === 'function') previousReady();
      if (window.YT && window.YT.Player) resolve(window.YT);
      else reject(new Error('YouTube Player API did not initialize'));
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => { clearTimeout(timeout); reject(new Error('YouTube Player API failed to load')); };
    document.head.appendChild(script);
  });
  return youtubeIframeApiPromise;
}

function initCompare() {
  const compare = $('#compare');
  if (!compare) return;
  const stage = $('#compare-stage');
  const range = $('#compare-range');
  const viewBtns = $$('[data-compare-view]', compare);
  const soundBtn = $('#compare-sound');
  const fsBtn = $('#compare-fullscreen');
  const note = $('#compare-note');
  const { rawYoutubeId, finalYoutubeId } = CONFIG.compare;
  const hasVideo = !!(rawYoutubeId && finalYoutubeId);
  let view = 'split';
  let soundOn = false;
  let videos = null;
  let manualVideoPlayback = false;
  let revealCenterTimer = null;
  let revealStarted = false;
  let revealInProgress = false;
  let comparisonInteracted = false;
  let stageVisible = false;
  let centerCheckFrame = null;
  let playerLoadStarted = false;
  let syncTimer = null;
  let entryObserver = null;

  const setPos = p => compare.style.setProperty('--pos', `${p}%`);

  // Show each video's thumbnail straight away so the stage never looks like it is loading.
  // The poster stays on top until that YouTube player is actually playing.
  if (hasVideo) {
    [[rawYoutubeId, 'raw'], [finalYoutubeId, 'final']].forEach(([videoId, layer]) => {
      const poster = $(`[data-layer="${layer}"] .compare-poster`, stage);
      if (!poster) return;
      const img = document.createElement('img');
      img.src = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
      img.alt = '';
      img.decoding = 'async';
      poster.replaceChildren(img);
    });
  }

  function startManualVideoPlayback() {
    manualVideoPlayback = true;
    if (!videos) return;
    Object.values(videos).forEach(player => player && player.playVideo());
  }

  function cancelEntryReveal() {
    comparisonInteracted = true;
    clearTimeout(revealCenterTimer);
    revealCenterTimer = null;
    revealInProgress = false;
    compare.classList.remove('is-entry-transition');
  }

  function isStageCentered() {
    const rect = stage.getBoundingClientRect();
    const viewportCenter = window.innerHeight / 2;
    const stageCenter = rect.top + rect.height / 2;
    const tolerance = Math.max(52, Math.min(96, rect.height * 0.2));
    return rect.top >= 0 && rect.bottom <= window.innerHeight && Math.abs(stageCenter - viewportCenter) <= tolerance;
  }

  function checkCenteredReveal() {
    centerCheckFrame = null;
    if (revealStarted || comparisonInteracted || !stageVisible) {
      clearTimeout(revealCenterTimer);
      revealCenterTimer = null;
      return;
    }
    if (isStageCentered()) {
      if (!revealCenterTimer) {
        revealCenterTimer = setTimeout(() => {
          revealCenterTimer = null;
          if (isStageCentered()) startEntryReveal();
        }, 3000);
      }
    } else {
      clearTimeout(revealCenterTimer);
      revealCenterTimer = null;
    }
  }

  function queueCenteredRevealCheck() {
    if (centerCheckFrame === null) centerCheckFrame = requestAnimationFrame(checkCenteredReveal);
  }

  function startEntryReveal() {
    if (revealStarted || comparisonInteracted) return;
    revealStarted = true;
    view = 'split';
    compare.dataset.view = 'split';
    viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.compareView === 'split')));
    setPos(Number(range.value));

    const finishReveal = () => {
      setPos(0);
      range.value = '0';
      range.setAttribute('aria-valuetext', '100% finished video visible');
    };
    if (videos) Object.values(videos).forEach(player => player && player.playVideo());
    if (prefersReducedMotion.matches) {
      finishReveal();
      return;
    }

    revealInProgress = true;
    requestAnimationFrame(() => {
      compare.classList.add('is-entry-transition');
      finishReveal();
    });
    setTimeout(() => {
      compare.classList.remove('is-entry-transition');
      revealInProgress = false;
    }, 1900);
  }

  function showYouTubeFallback() {
    compare.classList.add('youtube-fallback');
    soundBtn.hidden = true;
    note.textContent = 'Use the YouTube player controls to play the raw and finished videos. The comparison slider is unavailable while the YouTube player API is blocked.';
    [[rawYoutubeId, 'raw'], [finalYoutubeId, 'final']].forEach(([videoId, layer]) => {
      const host = $(`[data-layer="${layer}"]`, stage);
      const iframe = document.createElement('iframe');
      iframe.title = layer === 'raw' ? 'Raw customer video on YouTube' : 'Finished customer video on YouTube';
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?controls=1&rel=0&playsinline=1`;
      iframe.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      host.replaceChildren(iframe);
    });
  }

  function loadPlayers() {
    if (playerLoadStarted || !hasVideo) return;
    playerLoadStarted = true;
    loadYouTubeIframeAPI().then(YT => {
      const makePlayer = (videoId, layer) => {
        const host = $(`[data-layer="${layer}"]`, stage);
        const mount = document.createElement('div');
        mount.id = `compare-youtube-${layer}`;
        mount.className = 'compare-youtube-player';
        // Keep the poster in place; the player mounts underneath it.
        host.prepend(mount);
        const playerVars = {
          autoplay: 0, controls: 0, disablekb: 1, fs: 0, modestbranding: 1,
          playsinline: 1, rel: 0, enablejsapi: 1
        };
        // A page opened from disk reports origin "null", which YouTube rejects.
        if (/^https?:$/.test(window.location.protocol)) playerVars.origin = window.location.origin;
        let player;
        player = new YT.Player(mount.id, {
          width: '100%',
          height: '100%',
          videoId,
          playerVars,
          events: {
            onReady: event => {
              event.target.getIframe().title = layer === 'raw' ? 'Raw customer video' : 'Finished testimonial video';
              event.target.mute();
              event.target.setVolume(100);
              applySound();
              if (stageVisible && (manualVideoPlayback || revealStarted)) event.target.playVideo();
            },
            onStateChange: event => {
              if (event.data === YT.PlayerState.PLAYING) host.classList.add('is-playing');
            },
            onError: () => {
              note.textContent = 'One of the YouTube videos cannot be embedded. Check that its owner allows embedding.';
            }
          }
        });
        return player;
      };
      videos = {
        raw: makePlayer(rawYoutubeId, 'raw'),
        final: makePlayer(finalYoutubeId, 'final')
      };
      if (!syncTimer) {
        syncTimer = setInterval(() => {
          if (!videos || !videos.raw || !videos.final) return;
          const rawDuration = videos.raw.getDuration();
          const finalDuration = videos.final.getDuration();
          if (!rawDuration || !finalDuration || videos.raw.getPlayerState() !== YT.PlayerState.PLAYING) return;
          const targetTime = videos.raw.getCurrentTime() / rawDuration * finalDuration;
          if (Math.abs(videos.final.getCurrentTime() - targetTime) > 1.25) videos.final.seekTo(targetTime, true);
        }, 500);
      }
    }).catch(() => showYouTubeFallback());
  }

  if ('IntersectionObserver' in window) {
    // Start loading the YouTube players well before the comparison scrolls into view.
    const preloadObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      loadPlayers();
      preloadObserver.disconnect();
    }, { rootMargin: '900px 0px' });
    if (hasVideo) preloadObserver.observe(stage);

    entryObserver = new IntersectionObserver(([entry]) => {
      stageVisible = entry.isIntersecting;
      if (stageVisible && hasVideo) loadPlayers();
      if (!stageVisible) {
        clearTimeout(revealCenterTimer);
        revealCenterTimer = null;
        if (videos) Object.values(videos).forEach(player => player && player.pauseVideo());
      } else if (videos && (manualVideoPlayback || revealStarted)) {
        Object.values(videos).forEach(player => player && player.playVideo());
      }
      queueCenteredRevealCheck();
    }, { threshold: 0.1 });
    entryObserver.observe(stage);
  }

  window.addEventListener('scroll', queueCenteredRevealCheck, { passive: true });
  window.addEventListener('resize', queueCenteredRevealCheck, { passive: true });
  window.addEventListener('orientationchange', queueCenteredRevealCheck, { passive: true });

  function setView(next) {
    if (mqMobile.matches && next === 'split') next = 'final';
    view = next;
    compare.dataset.view = next;
    if (next === 'raw') setPos(100);
    else if (next === 'final') setPos(0);
    else setPos(Number(range.value));
    viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.compareView === next)));
    applySound();
  }

  range.addEventListener('input', () => {
    cancelEntryReveal();
    startManualVideoPlayback();
    if (view !== 'split') { view = 'split'; compare.dataset.view = 'split'; viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.compareView === 'split'))); }
    setPos(Number(range.value));
    range.setAttribute('aria-valuetext', `${100 - Number(range.value)}% finished video visible`);
  });
  viewBtns.forEach(b => b.addEventListener('click', () => { cancelEntryReveal(); startManualVideoPlayback(); setView(b.dataset.compareView); }));

  // On mobile, tapping the stage flips between raw and final
  stage.addEventListener('click', e => {
    if (!mqMobile.matches || e.target.closest('button')) return;
    cancelEntryReveal();
    startManualVideoPlayback();
    setView(view === 'raw' ? 'final' : 'raw');
  });
  mqMobile.addEventListener('change', () => setView(mqMobile.matches ? 'final' : 'split'));
  setView(mqMobile.matches ? 'final' : 'split');

  if (hasVideo) {
    note.textContent = 'The comparison begins when the video is centered on screen. Use the slider or Raw / Final controls to compare manually. Sound is off by default.';
    if (!('IntersectionObserver' in window)) { stageVisible = true; loadPlayers(); }
  } else {
    soundBtn.setAttribute('aria-disabled', 'true');
    soundBtn.setAttribute('title', 'Sound becomes available when videos are added');
  }

  function applySound() {
    if (!videos) return;
    const audible = view === 'raw' || (view === 'split' && Number(range.value) > 50) ? 'raw' : 'final';
    if (soundOn && audible === 'raw') videos.raw.unMute();
    else videos.raw.mute();
    if (soundOn && audible === 'final') videos.final.unMute();
    else videos.final.mute();
  }

  soundBtn.addEventListener('click', () => {
    if (!hasVideo) { note.setAttribute('tabindex', '-1'); note.focus(); return; }
    cancelEntryReveal();
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
    startManualVideoPlayback();
    applySound();
  });
  range.addEventListener('change', applySound);

  // Fullscreen (element fullscreen, with iOS video fallback)
  const canFS = !!(stage.requestFullscreen || stage.webkitRequestFullscreen);
  if (!canFS && !hasVideo) fsBtn.hidden = true;
  fsBtn.addEventListener('click', () => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
    else if (videos) { const v = view === 'raw' ? videos.raw : videos.final; if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }
  });
  const onFsChange = () => {
    const active = (document.fullscreenElement || document.webkitFullscreenElement) === stage;
    fsBtn.setAttribute('aria-label', active ? 'Exit fullscreen' : 'View comparison fullscreen');
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
}

/* ---------------------------------------------------------------------------
   10. Portfolio
   --------------------------------------------------------------------------- */
function initPortfolio() {
  const grid = $('#portfolio-grid');
  if (!grid) return;
  grid.innerHTML = '';
  CONFIG.portfolio.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'portfolio-card reveal';
    card.setAttribute('role', 'listitem');
    card.style.transitionDelay = `${Math.min(index * 90, 360)}ms`;
    const label = item.isPlaceholder
      ? `${item.category}: ${item.title}. ${item.src ? 'Play placeholder video. Genuine sample coming soon.' : 'Sample video coming soon.'}`
      : `Play video: ${item.title}, ${item.category}, ${item.duration}`;
    card.innerHTML = `
      <button type="button" class="portfolio-btn" aria-label="${escapeHTML(label)}">
        <span class="portfolio-thumb">
          <img src="${escapeHTML(item.thumbnail)}" alt="" width="1280" height="720" loading="lazy" decoding="async">
          ${item.isPlaceholder ? '<span class="placeholder-badge" aria-hidden="true">Sample coming soon</span>' : ''}
          <span class="portfolio-play" aria-hidden="true"><svg class="icon"><use href="#i-play"/></svg></span>
          <span class="portfolio-duration">${escapeHTML(item.duration)}</span>
        </span>
        <span class="portfolio-info">
          <span class="portfolio-cat" style="display:block">${escapeHTML(item.category)}</span>
          <span class="portfolio-title">${escapeHTML(item.title)}</span>
          <span class="portfolio-desc">${escapeHTML(item.description)}</span>
        </span>
      </button>`;
    $('button', card).addEventListener('click', () => {
      Modal.open({
        kickerText: item.category,
        titleText: item.title,
        src: item.src,
        poster: item.thumbnail,
        vertical: item.vertical,
        isPlaceholder: item.isPlaceholder,
        playEvent: 'portfolio_video_play',
        eventParams: { video_title: item.title, video_category: item.category }
      });
    });
    grid.appendChild(card);
  });
}

/* ---------------------------------------------------------------------------
   11. FAQ accordion
   --------------------------------------------------------------------------- */
function initAccordion() {
  $$('.acc-trigger').forEach((btn, i) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    const set = open => {
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    if (i === 0) set(true);
  });
}

/* ---------------------------------------------------------------------------
   12. Enquiry form
   --------------------------------------------------------------------------- */
function initForm() {
  const form = $('#enquiry-form');
  if (!form) return;
  const status = $('#form-status');
  const success = $('#form-success');
  const submitBtn = $('#enquiry-submit');
  let started = false;

  const rules = {
    name: v => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    company: v => (v.trim().length >= 2 ? '' : 'Please enter your company name.'),
    whatsapp: v => {
      const digits = v.replace(/\D/g, '');
      if (!digits) return 'Please enter your WhatsApp number.';
      return digits.length >= 10 && digits.length <= 15 ? '' : 'Please enter a valid WhatsApp number, including country code if outside India.';
    },
    email: v => (!v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, or leave it blank.'),
    consent: (_, el) => (el.checked ? '' : 'Please confirm we may contact you about this enquiry.')
  };

  function validateField(el) {
    const rule = rules[el.name];
    if (!rule) return true;
    const msg = rule(el.value || '', el);
    const err = document.getElementById(`${el.id}-err`);
    if (err) err.textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  form.addEventListener('focusin', () => {
    if (!started) { started = true; track('enquiry_form_start', { cta_placement: 'final_cta_form' }); }
  });
  $$('input, select, textarea', form).forEach(el => {
    el.addEventListener('blur', () => { if (el.dataset.touched) validateField(el); });
    el.addEventListener('input', () => { el.dataset.touched = '1'; if (el.getAttribute('aria-invalid') === 'true') validateField(el); });
    el.addEventListener('change', () => { el.dataset.touched = '1'; if (el.type === 'checkbox') validateField(el); });
  });

  function buildWhatsAppSummary(d) {
    const lines = [
      "Hi Webchirpy! I'd like to enquire about a testimonial video.",
      '',
      `Name: ${d.name}`,
      `Company: ${d.company}`,
      `WhatsApp: ${d.whatsapp}`
    ];
    if (d.email) lines.push(`Email: ${d.email}`);
    if (d.website) lines.push(`Website: ${d.website}`);
    if (d.duration) lines.push(`Video duration: ${d.duration}`);
    if (d.material) lines.push(`Available material: ${d.material}`);
    if (d.count) lines.push(`Number of videos: ${d.count}`);
    if (d.details) lines.push(`Details: ${d.details}`);
    return lines.join('\n');
  }

  function showSuccess(data, stored) {
    const waLink = $('#success-wa');
    waLink.href = waUrl(buildWhatsAppSummary(data));
    if (stored) {
      $('#success-title').textContent = `Thank you, ${data.name.split(' ')[0]}.`;
      $('#success-text').textContent = "We've received your enquiry and will reply on WhatsApp. If you'd like to start the conversation now, continue on WhatsApp below.";
    } else {
      $('#success-title').textContent = 'Your enquiry is ready to send.';
      $('#success-text').textContent = 'Tap below to send these details to our team on WhatsApp. Your message is already filled in, so just press send.';
    }
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  $('#success-wa').addEventListener('click', () => track('whatsapp_click', { cta_placement: 'form_followup', wa_message: 'form_summary' }));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.textContent = '';
    status.classList.remove('is-error');

    // Spam trap
    if ($('#f-hp').value) return;

    const fields = $$('[name]', form).filter(el => rules[el.name]);
    const invalid = fields.filter(el => { el.dataset.touched = '1'; return !validateField(el); });
    if (invalid.length) {
      status.textContent = `Please check ${invalid.length === 1 ? 'the highlighted field' : `the ${invalid.length} highlighted fields`}.`;
      status.classList.add('is-error');
      invalid[0].focus();
      return;
    }

    const fd = new FormData(form);
    const data = {
      name: (fd.get('name') || '').trim(),
      company: (fd.get('company') || '').trim(),
      whatsapp: (fd.get('whatsapp') || '').trim(),
      email: (fd.get('email') || '').trim(),
      website: (fd.get('website') || '').trim(),
      duration: fd.get('duration') || '',
      material: fd.get('material') || '',
      count: fd.get('count') || '',
      details: (fd.get('details') || '').trim(),
      consent: true
    };

    if (CONFIG.form.mode === 'dummy') {
      submitBtn.disabled = true;
      status.textContent = 'Sending…';
      await new Promise(r => setTimeout(r, 900));
      console.warn('[Webchirpy] DUMMY FORM MODE: submission simulated. Lead NOT stored, nobody notified. Payload:', data);
      track('enquiry_form_submit', { delivery: 'dummy', video_duration: data.duration, video_count: data.count });
      submitBtn.disabled = false;
      status.textContent = '';
      showSuccess(data, true);
      return;
    }

    if (!CONFIG.form.endpoint) {
      console.warn('[Webchirpy] CONFIG.form.endpoint is empty. The lead was NOT stored; the visitor is handed off to WhatsApp.');
      track('enquiry_form_submit', { delivery: 'whatsapp_handoff', video_duration: data.duration, video_count: data.count });
      showSuccess(data, false);
      return;
    }

    submitBtn.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch(CONFIG.form.endpoint, {
        method: 'POST',
        headers: CONFIG.form.headers,
        body: JSON.stringify(Object.assign({}, data, {
          source: 'testimonial-video-landing-page',
          submitted_at: new Date().toISOString(),
          campaign: Campaign
        }))
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      track('enquiry_form_submit', { delivery: 'backend', video_duration: data.duration, video_count: data.count });
      status.textContent = '';
      showSuccess(data, true);
    } catch (err) {
      console.error('[Webchirpy] Enquiry submission failed:', err);
      status.innerHTML = '';
      status.classList.add('is-error');
      status.append("Sorry, we couldn't send your enquiry. Please try again, or ");
      const a = document.createElement('a');
      a.href = waUrl(buildWhatsAppSummary(data));
      a.target = '_blank'; a.rel = 'noopener'; a.className = 'link-underline';
      a.textContent = 'send it on WhatsApp';
      a.addEventListener('click', () => track('whatsapp_click', { cta_placement: 'form_error_fallback', wa_message: 'form_summary' }));
      status.append(a, '.');
    } finally {
      submitBtn.disabled = false;
    }
  });
}

/* ---------------------------------------------------------------------------
   13. Footer config + industry images
   --------------------------------------------------------------------------- */
function initFooter() {
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  $$('[data-config-link]').forEach(a => {
    const url = CONFIG.links[a.dataset.configLink];
    if (url) { a.href = url; }
    else {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.setAttribute('title', 'Coming soon');
    }
  });

  // Industry card photos: <div class="industry-media" data-img="assets/images/x.webp">.
  // data-placeholder keeps the icon visible over a placeholder image; remove it for real photography.
  $$('.industry-media[data-img]').forEach(el => {
    el.style.backgroundImage = `url("${el.dataset.img}")`;
    if (!('placeholder' in el.dataset)) el.classList.add('has-image');
  });
}

/* ---------------------------------------------------------------------------
   14. Boot
   --------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initPortfolio();     // render cards before reveal observer runs
  initWhatsApp();
  initHeader();
  initStickyCTA();
  initReveal();
  initShowreel();
  initCompare();
  initAccordion();
  initForm();
  initFooter();
});

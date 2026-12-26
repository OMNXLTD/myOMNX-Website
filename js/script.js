// ================= DISABLE PHOTO / VIDEO SAVING =================
(() => {
  // Disable right-click only on common media elements
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("img, video, picture, source, canvas")) {
      e.preventDefault();
    }
  });

  // Disable drag-save
  document.addEventListener("dragstart", (e) => {
    if (e.target.closest("img, video")) e.preventDefault();
  });
})();



// ================= FLOATING MVP TAB BAR =================
(() => {
  if (window.__OMNX_FLOATING_TAB_BAR_INIT) return;
  window.__OMNX_FLOATING_TAB_BAR_INIT = true;

  function ensureFloatingTabGlassFilter() {
    if (document.getElementById("omnx-floating-glass-svg")) return;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("id", "omnx-floating-glass-svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    svg.style.position = "absolute";
    svg.style.width = "0";
    svg.style.height = "0";
    svg.style.overflow = "hidden";
    svg.style.pointerEvents = "none";

    svg.innerHTML = `
      <filter
        id="omnx-floating-tab-lens"
        x="0%"
        y="0%"
        width="100%"
        height="100%"
        filterUnits="objectBoundingBox"
      >
        <feComponentTransfer in="SourceAlpha" result="alpha">
          <feFuncA type="identity" />
        </feComponentTransfer>

        <feGaussianBlur
          in="alpha"
          stdDeviation="28"
          result="blur"
        />

        <feDisplacementMap
          in="SourceGraphic"
          in2="blur"
          scale="22"
          xChannelSelector="A"
          yChannelSelector="A"
        />
      </filter>
    `;

    document.body.appendChild(svg);
  }

  ensureFloatingTabGlassFilter();

  const page = (window.location.pathname.split("/").pop() || "index")
    .replace(/\.html$/i, "");

  const isHome = page === "index";
  const isPrelaunch = page === "pre-launch-sign-up";
  const isContact = page === "support";
  const isManual = document.querySelector("[data-omgo-manual]");
  const homeHref = "./";

  let items = [];

  if (isManual) {
    items = [
      { label: "Scroll to top", href: "#omgo-topics", key: "manual-topics" },
      { label: "Contact us", href: "support", key: "support" },
    ];
  } else if (isHome) {
    items = [
      {
        label: "Pre-launch",
        href: "pre-launch-sign-up",
        key: "prelaunch",
      },
      {
        label: "Contact us",
        href: "support",
        key: "support",
      },
    ];
  } else if (isPrelaunch) {
    items = [
      {
        label: "OMNX Home",
        href: homeHref,
        key: "home",
      },
      {
        label: "Contact us",
        href: "support",
        key: "support",
      },
    ];
  } else if (isContact) {
    items = [
      {
        label: "OMNX Home",
        href: homeHref,
        key: "home",
      },
      {
        label: "Pre-launch",
        href: "pre-launch-sign-up",
        key: "prelaunch",
      },
    ];
  } else {
    items = [
      {
        label: "OMNX Home",
        href: homeHref,
        key: "home",
      },
      {
        label: "Pre-launch",
        href: "pre-launch-sign-up",
        key: "prelaunch",
      },
    ];
  }

  const nav = document.createElement("nav");
  nav.id = "omnxFloatingTabs";
  nav.className = isManual ? "floating-tab-bar floating-tab-bar--manual" : "floating-tab-bar";
  nav.setAttribute("aria-label", "OMNX quick navigation");

  nav.innerHTML = `
    <div class="floating-tab-bar__inner">
      <div class="floating-tab-bar__filter" aria-hidden="true"></div>
      <div class="floating-tab-bar__overlay" aria-hidden="true"></div>
      <div class="floating-tab-bar__specular" aria-hidden="true"></div>

      <div class="floating-tab-bar__content">
        ${items
          .map(
            (item) => `
              <a class="floating-tab-bar__link" data-tab="${item.key}" href="${item.href}">
                <span>${item.label}</span>
              </a>
            `
          )
          .join("")}
      </div>
    </div>
  `;

  document.body.appendChild(nav);

  requestAnimationFrame(() => {
    nav.classList.add("is-visible");
  });
})();



// ================= OMNX GENERIC ARTICLE MODALS =================
(() => {
  if (window.__OMNX_GENERIC_MODAL_INIT) return;
  window.__OMNX_GENERIC_MODAL_INIT = true;

  const openButtons = document.querySelectorAll("[data-omnx-modal-open]");
  const modals = document.querySelectorAll("[data-omnx-modal]");

  if (!openButtons.length || !modals.length) return;

  const root = document.documentElement;
  const viewport = window.visualViewport;
  let opener = null;
  let activeModal = null;
  let pagePosition = null;

  function getModalByName(name) {
    return document.querySelector(`[data-omnx-modal="${CSS.escape(name)}"]`);
  }

  function fitModalToViewport() {
    if (!activeModal || !viewport) return;
    activeModal.style.setProperty("--omnx-article-top", `${viewport.offsetTop}px`);
    activeModal.style.setProperty("--omnx-article-left", `${viewport.offsetLeft}px`);
    activeModal.style.setProperty("--omnx-article-width", `${viewport.width}px`);
    activeModal.style.setProperty("--omnx-article-height", `${viewport.height}px`);
  }

  function openOMNXModal(modal, trigger) {
    if (!modal || activeModal) return;

    opener = trigger;
    pagePosition = { x: window.scrollX, y: window.scrollY };
    root.style.setProperty("--omnx-article-page-top", `${-pagePosition.y}px`);
    root.style.setProperty("--omnx-article-page-left", `${-pagePosition.x}px`);
    root.style.setProperty("--omnx-article-page-width", `${root.clientWidth}px`);
    root.classList.add("omnx-article-open");
    activeModal = modal;
    fitModalToViewport();

    const scroller = modal.querySelector(".omnx-modal__scroll");
    if (scroller) scroller.scrollTop = 0;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");

    const closeButton = modal.querySelector(".omnx-modal__close");
    closeButton?.focus({ preventScroll: true });
  }

  function closeOMNXModal(modal = activeModal) {
    if (!modal || modal !== activeModal) return;

    activeModal = null;
    modal.classList.remove("is-open");
    root.classList.remove("omnx-article-open");
    root.style.removeProperty("--omnx-article-page-top");
    root.style.removeProperty("--omnx-article-page-left");
    root.style.removeProperty("--omnx-article-page-width");
    opener?.focus({ preventScroll: true });
    window.scrollTo({ left: pagePosition.x, top: pagePosition.y, behavior: "instant" });
    modal.setAttribute("aria-hidden", "true");
    opener = null;
    pagePosition = null;
  }

  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const modalName = button.getAttribute("data-omnx-modal-open");
      const modal = getModalByName(modalName);
      openOMNXModal(modal, button);
    });
  });

  modals.forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target.matches("[data-omnx-modal-close]")) {
        closeOMNXModal(modal);
      }
    });
  });

  viewport?.addEventListener("resize", fitModalToViewport);
  viewport?.addEventListener("scroll", fitModalToViewport);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeModal) {
      closeOMNXModal(activeModal);
    }
  });
})();

// ================= OMGO PRODUCT FILMS =================
(() => {
  const dialog = document.querySelector("[data-omnx-film]");
  const triggers = document.querySelectorAll("[data-omnx-film-open]");
  if (!dialog || !triggers.length || dialog.__omnxFilmInit) return;
  dialog.__omnxFilmInit = true;

  const stage = dialog.querySelector("[data-omnx-film-stage]");
  const heading = dialog.querySelector("[data-omnx-film-heading]");
  const playerSlot = dialog.querySelector("[data-omnx-film-player]");
  const loading = dialog.querySelector("[data-omnx-film-loading]");
  const error = dialog.querySelector("[data-omnx-film-error]");
  const closeButton = dialog.querySelector("[data-omnx-film-close]");
  const retryButton = dialog.querySelector("[data-omnx-film-retry]");
  const root = document.documentElement;

  let open = false;
  let session = 0;
  let player = null;
  let sdkPromise = null;
  let loadTimer = null;
  let opener = null;
  let scrollPosition = { x: 0, y: 0 };
  let enteredFullscreen = false;
  let enteredPlayerFullscreen = false;
  let orientationAttempted = false;
  let orientationLocked = false;

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }

  function ownsFullscreen() {
    const element = fullscreenElement();
    return Boolean(element && (element === stage || stage.contains(element)));
  }

  function exitFullscreen() {
    if (!ownsFullscreen()) return;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (!exit) return;
    try {
      Promise.resolve(exit.call(document)).catch(() => {});
    } catch (_) {
      // The browser may already have exited fullscreen.
    }
  }

  function setState(state) {
    stage.dataset.state = state;
    loading.hidden = state !== "loading";
    error.hidden = state !== "error";
    playerSlot.setAttribute("aria-busy", String(state === "loading"));
  }

  function removePlayer() {
    clearTimeout(loadTimer);
    const previousPlayer = player;
    player = null;
    // Removing the iframe stops video and audio even if the SDK is unavailable.
    playerSlot.replaceChildren();
    if (previousPlayer) previousPlayer.destroy().catch(() => {});
  }

  function loadSDK() {
    if (window.Vimeo?.Player) return Promise.resolve(window.Vimeo);
    if (sdkPromise) return sdkPromise;

    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const timeout = setTimeout(() => fail(), 15000);

      function fail() {
        clearTimeout(timeout);
        script.remove();
        reject(new Error("Vimeo player could not load"));
      }

      script.src = "https://player.vimeo.com/api/player.js";
      script.async = true;
      script.onload = () => {
        clearTimeout(timeout);
        if (window.Vimeo?.Player) resolve(window.Vimeo);
        else fail();
      };
      script.onerror = fail;
      document.head.appendChild(script);
    }).catch((reason) => {
      sdkPromise = null;
      throw reason;
    });

    return sdkPromise;
  }

  function loadFilm() {
    const videoId = opener.dataset.omnxFilmOpen;
    const currentSession = ++session;
    const isCurrent = () => open && session === currentSession;
    removePlayer();
    setState("loading");

    function fail() {
      if (!isCurrent()) return;
      session++;
      removePlayer();
      setState("error");
    }

    const iframe = document.createElement("iframe");
    const url = new URL(`https://player.vimeo.com/video/${videoId}`);

    url.search = new URLSearchParams({
      autoplay: "0",
      autopause: "1",
      loop: "0",
      playsinline: "0",
      pip: "0",
      badge: "0",
      title: "0",
      byline: "0",
      portrait: "0",
    }).toString();
    url.searchParams.set("initial_quality", "1080p");
    url.searchParams.set("quality", "4k");
    url.searchParams.set("preload", "auto");

    iframe.title = heading.textContent;
    iframe.allow = "fullscreen; encrypted-media; picture-in-picture 'none'";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.tabIndex = -1;
    iframe.addEventListener("error", fail, { once: true });
    iframe.src = url.href;
    playerSlot.appendChild(iframe);
    loadTimer = setTimeout(fail, 25000);

    loadSDK().then(async (Vimeo) => {
      if (!isCurrent()) return;
      const film = new Vimeo.Player(iframe);
      player = film;
      film.on("error", ({ method } = {}) => {
        if (!method || method === "ready" || method === "loadVideo") fail();
      });
      film.on("fullscreenchange", ({ fullscreen }) => {
        if (!isCurrent()) return;
        if (fullscreen) enteredPlayerFullscreen = true;
        else if (enteredPlayerFullscreen && !ownsFullscreen()) closeFilm();
      });

      await film.ready();
      if (!isCurrent()) return;
      await film.pause();
      // Each opening has a fresh iframe at 0:00. Seeking before the first play
      // can itself start Vimeo playback, so do not reset with setCurrentTime().
      if (!isCurrent()) return;
      clearTimeout(loadTimer);
      iframe.tabIndex = 0;
      setState("ready");
    }).catch(fail);
  }

  function requestLandscape() {
    if (orientationAttempted || !screen.orientation?.lock) return;
    orientationAttempted = true;
    const currentSession = session;
    try {
      Promise.resolve(screen.orientation.lock("landscape")).then(() => {
        if (open && session === currentSession) orientationLocked = true;
        else screen.orientation.unlock();
      }).catch(() => {});
    } catch (_) {
      // Portrait remains usable when orientation locking is unsupported.
    }
  }

  function onFullscreenChange() {
    if (!open) return;
    if (ownsFullscreen()) {
      enteredFullscreen = true;
      requestLandscape();
    } else if (enteredFullscreen) {
      closeFilm();
    }
  }

  function openFilm(event) {
    event.preventDefault();
    if (open || !/^\d+$/.test(event.currentTarget.dataset.omnxFilmOpen)) return;
    opener = event.currentTarget;
    heading.textContent = opener.dataset.omnxFilmTitle || "OMGO product film";
    scrollPosition = { x: window.scrollX, y: window.scrollY };
    enteredFullscreen = false;
    enteredPlayerFullscreen = false;
    orientationAttempted = false;
    orientationLocked = false;
    open = true;

    root.style.setProperty("--omnx-film-scroll-y", `-${scrollPosition.y}px`);
    root.classList.add("omnx-film-open");
    dialog.showModal();
    closeButton.focus({ preventScroll: true });
    loadFilm();

    // Request synchronously from the click; waiting for Vimeo loses user activation.
    const request = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (request && !fullscreenElement()) {
      try {
        Promise.resolve(request.call(stage, { navigationUI: "hide" })).then(() => {
          if (open) onFullscreenChange();
          else exitFullscreen();
        }).catch(() => {});
      } catch (_) {
        // Keep the screen-filling dialog if native fullscreen is unavailable.
      }
    }
  }

  function closeFilm() {
    if (!open) return;
    open = false;
    session++;
    removePlayer();
    exitFullscreen();
    if (orientationLocked) {
      screen.orientation.unlock();
      orientationLocked = false;
    }
    if (dialog.open) dialog.close();
    root.classList.remove("omnx-film-open");
    root.style.removeProperty("--omnx-film-scroll-y");

    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(scrollPosition.x, scrollPosition.y);
    opener?.focus({ preventScroll: true });
    root.style.scrollBehavior = previousScrollBehavior;
  }

  triggers.forEach((trigger) => trigger.addEventListener("click", openFilm));
  closeButton.addEventListener("click", closeFilm);
  retryButton.addEventListener("click", () => {
    if (open) loadFilm();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeFilm();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) closeFilm();
  });
  document.addEventListener("keydown", (event) => {
    if (open && event.key === "Escape") {
      event.preventDefault();
      closeFilm();
    }
  });
  document.addEventListener("fullscreenchange", onFullscreenChange);
  document.addEventListener("webkitfullscreenchange", onFullscreenChange);
})();

// ============== WORD SEQUENCING ANIMATION ==============
document.addEventListener("DOMContentLoaded", () => {
    const block = document.querySelector(".whiten-seq");
    if (!block) return;

    // Split into spans
    const words = block.innerText.trim().split(" ");
    block.innerHTML = words
        .map(w => `<span class="whiten-word">${w}</span>`)
        .join(" ");

    const spans = [...block.querySelectorAll(".whiten-word")];

    let isAnimating = false;
    let observerStarted = false;

    function runSequence() {
        if (isAnimating) return;
        isAnimating = true;

        // reset all
        spans.forEach(s => s.classList.remove("active"));

        let i = 0;
        function step() {
            if (i < spans.length) {
                spans[i].classList.add("active");
                i++;
                setTimeout(step, 150); // reading speed pacing
            } else {
                // Finished → wait 8 sec → restart if still visible
                setTimeout(() => {
                    isAnimating = false;
                    if (observerStarted) runSequence();
                }, 8000);
            }
        }
        step();
    }

    // Observe when at least 50% of this block is on screen
    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                if (!observerStarted) {
                    observerStarted = true;
                    runSequence();
                }
            } else {
                observerStarted = false;
            }
        });
    }, { threshold: 0.5 });

    io.observe(block);
});

// ============== OMGO PRODUCT GALLERY ==============
document.querySelectorAll("[data-product-gallery]").forEach((gallery) => {
  const track = gallery.querySelector("[data-product-gallery-track]");
  const nav = gallery.querySelector("[data-product-gallery-nav]");
  const slides = Array.from(track?.children || []);
  if (!nav || slides.length < 2) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const idleMs = 10_000;
  const introThreshold = 0.70;
  const introDurationMs = 900;
  const introIndex = Math.min(2, slides.length - 1);
  let activeIndex = 0;
  let scrollFrame = 0;
  let drag = null;
  let touching = false;
  let inView = false;
  let introInView = false;
  let hasEntered = false;
  let idleTimer = 0;
  let introFrame = 0;
  let previousSnap = "";

  function goTo(index, instant = false) {
    const slide = slides[Math.max(0, Math.min(index, slides.length - 1))];
    const left = track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
    track.scrollTo({ left, behavior: instant || reducedMotion.matches ? "instant" : "smooth" });
  }

  function canAdvance() {
    return hasEntered && inView && !document.hidden && !reducedMotion.matches &&
      !introFrame && !drag && !touching && !gallery.querySelector(":focus-visible");
  }

  function scheduleAdvance() {
    clearTimeout(idleTimer);
    if (!canAdvance()) return;
    idleTimer = setTimeout(() => {
      if (!canAdvance()) return;
      goTo((activeIndex + 1) % slides.length);
      scheduleAdvance();
    }, idleMs);
  }

  function stopIntro(returnToFirst = false) {
    if (!introFrame) return;
    cancelAnimationFrame(introFrame);
    introFrame = 0;
    if (returnToFirst) track.scrollLeft = 0;
    track.style.scrollSnapType = previousSnap;
    setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
  }

  function playIntro() {
    previousSnap = track.style.scrollSnapType;
    track.style.scrollSnapType = "none";
    track.scrollLeft = track.clientWidth * introIndex;

    let start;
    function animate(now) {
      start ??= now;
      const progress = Math.min(1, (now - start) / introDurationMs);
      const eased = progress * progress * (3 - 2 * progress);
      track.scrollLeft = track.clientWidth * introIndex * (1 - eased);
      if (progress < 1) {
        introFrame = requestAnimationFrame(animate);
      } else {
        stopIntro(true);
        scheduleAdvance();
      }
    }
    introFrame = requestAnimationFrame(animate);
  }

  function takeControl() {
    hasEntered = true;
    stopIntro();
    clearTimeout(idleTimer);
  }

  function navigate(index) {
    takeControl();
    goTo(index);
    scheduleAdvance();
  }

  const dots = slides.map((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "omnx-product-gallery__dot";
    dot.setAttribute("aria-label", `Show photo ${index + 1} of ${slides.length}`);
    dot.setAttribute("aria-controls", track.id);
    dot.addEventListener("click", () => navigate(index));
    return dot;
  });

  dots[0].setAttribute("aria-current", "true");
  nav.replaceChildren(...dots);
  nav.hidden = false;

  function setActiveIndex(index) {
    const next = Math.max(0, Math.min(slides.length - 1, index));
    if (!Number.isFinite(next) || next === activeIndex) return;
    dots[activeIndex].removeAttribute("aria-current");
    dots[next].setAttribute("aria-current", "true");
    activeIndex = next;
  }

  track.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      if (introFrame) return;
      setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
    });
  }, { passive: true });

  gallery.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const base = dots.includes(event.target) ? dots.indexOf(event.target) : activeIndex;
    const targets = { ArrowLeft: base - 1, ArrowRight: base + 1, Home: 0, End: slides.length - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const index = Math.max(0, Math.min(targets[event.key], slides.length - 1));
    if (dots.includes(event.target)) dots[index].focus({ preventScroll: true });
    navigate(index);
  });

  // Let touch and trackpads use native scrolling; add dragging for a mouse.
  track.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    takeControl();
    drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, index: activeIndex, moved: false };
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const delta = event.clientX - drag.x;
    if (!drag.moved && Math.abs(delta) < 6) return;
    drag.moved = true;
    track.classList.add("is-dragging");
    track.scrollLeft = drag.left - delta;
  });

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const start = drag;
    drag = null;
    track.classList.remove("is-dragging");
    scheduleAdvance();
    if (!start.moved) return;
    const delta = event.clientX - start.x;
    const step = event.type === "pointerup" && Math.abs(delta) >= Math.min(60, track.clientWidth * 0.15)
      ? -Math.sign(delta)
      : 0;
    goTo(start.index + step);
  }

  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);
  track.addEventListener("lostpointercapture", endDrag);

  track.addEventListener("touchstart", () => {
    touching = true;
    takeControl();
  }, { passive: true });

  function endTouch(event) {
    touching = event.touches.length > 0;
    scheduleAdvance();
  }
  track.addEventListener("touchend", endTouch, { passive: true });
  track.addEventListener("touchcancel", endTouch, { passive: true });

  track.addEventListener("wheel", () => {
    takeControl();
    scheduleAdvance();
  }, { passive: true });

  gallery.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible")) takeControl();
    scheduleAdvance();
  });
  gallery.addEventListener("focusout", () => requestAnimationFrame(scheduleAdvance));

  function updatePlayback() {
    if (!inView || document.hidden || reducedMotion.matches) {
      stopIntro(true);
      if (reducedMotion.matches && !hasEntered) goTo(0, true);
    } else if (introInView && !hasEntered) {
      hasEntered = true;
      playIntro();
    }
    scheduleAdvance();
  }

  if ("IntersectionObserver" in window) {
    if (!reducedMotion.matches) {
      goTo(introIndex, true);
      setActiveIndex(introIndex);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.25;
      introInView = entry.intersectionRatio >= introThreshold;
      updatePlayback();
    }, { threshold: [0.25, introThreshold] });
    observer.observe(gallery);
  }

  document.addEventListener("visibilitychange", updatePlayback);
  reducedMotion.addEventListener("change", updatePlayback);
});

// ============== PRODUCT TEXTURE BANNER: PARALLAX ==============
(() => {
  const init = () => {
    const section = document.querySelector(".product-texture-banner");
    if (!section) return;

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) return;

    const MAX_PX = 90;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    let ticking = false;
    let active = true;

    const update = () => {
      ticking = false;
      if (!active) return;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;

      const progress = clamp01((vh - rect.top) / (vh + rect.height));
      const y = (progress - 0.5) * 2 * MAX_PX;

      section.style.setProperty(
        "--product-banner-parallax-px",
        `${y.toFixed(2)}px`
      );
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          active = entries.some((entry) => entry.isIntersecting);
          if (active) onScroll();
        },
        {
          rootMargin: "260px 0px 260px 0px",
          threshold: 0.01,
        }
      );

      io.observe(section);
    }

    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.visualViewport?.addEventListener("resize", onScroll, { passive: true });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

// ============== SECTION 5: BEFORE / AFTER AUTO-SWEEP SLIDER ==============
(() => {
  const init = () => {
    const slider = document.querySelector("[data-before-after]");
    if (!slider || slider.__beforeAfterInit) return;

    slider.__beforeAfterInit = true;

    const stage = slider.querySelector(".before-after-slider__stage");
    const handle = slider.querySelector(".before-after-slider__handle");
    const knob = slider.querySelector(".before-after-slider__knob");
    const leftLabel = slider.querySelector(".before-after-slider__label--left");
    const rightLabel = slider.querySelector(".before-after-slider__label--right");
    const images = Array.from(slider.querySelectorAll("img"));

    if (!stage || !handle || !leftLabel || !rightLabel) return;

    const prefersReducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    let hasPlayedIntro = false;
    let isDragging = false;
    let isInteractive = false;
    let activePointerId = null;
    let labelTargetPercent = 100;
    let labelCurrentPercent = 100;
    let labelFrame = null;
    let labelFrameTime = 0;

    const labelMetrics = {
      stageWidth: 0,
      leftWidth: 0,
      rightWidth: 0,
      dividerGap: 32,
      edgeInset: 12,
    };

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    const smoothstep = (edge0, edge1, value) => {
      const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const measureLabels = () => {
      labelMetrics.stageWidth = stage.clientWidth;
      labelMetrics.leftWidth = leftLabel.offsetWidth;
      labelMetrics.rightWidth = rightLabel.offsetWidth;

      const knobWidth = knob?.offsetWidth || 48;
      labelMetrics.dividerGap = clamp((knobWidth / 2) + 7, 28, 40);
      labelMetrics.edgeInset = clamp(labelMetrics.stageWidth * 0.02, 8, 16);
    };

    const getFitOpacity = (availableWidth, labelWidth) => {
      if (!labelWidth) return 0;

      /*
        Keep the label fully visible while it fits. Once it begins to run out
        of room, fade it quickly; the labels layer clips the final few pixels.
      */
      const fadeDistance = clamp(labelWidth * 0.2, 18, 28);
      return smoothstep(-fadeDistance, 8, availableWidth - labelWidth);
    };

    const renderLabels = (percent) => {
      const dividerX = labelMetrics.stageWidth * (percent / 100);
      const leftAnchor = dividerX - labelMetrics.dividerGap;
      const rightAnchor = dividerX + labelMetrics.dividerGap;

      const leftRoom = leftAnchor - labelMetrics.edgeInset;
      const rightRoom =
        labelMetrics.stageWidth - rightAnchor - labelMetrics.edgeInset;

      leftLabel.style.transform =
        `translate3d(${leftAnchor.toFixed(2)}px, 0, 0) translateX(-100%)`;
      rightLabel.style.transform =
        `translate3d(${rightAnchor.toFixed(2)}px, 0, 0)`;

      leftLabel.style.setProperty(
        "--ba-label-opacity",
        getFitOpacity(leftRoom, labelMetrics.leftWidth).toFixed(3)
      );
      rightLabel.style.setProperty(
        "--ba-label-opacity",
        getFitOpacity(rightRoom, labelMetrics.rightWidth).toFixed(3)
      );
    };

    const updateLabelFollow = (now) => {
      if (!labelFrameTime) labelFrameTime = now;

      const elapsed = Math.min(now - labelFrameTime, 64);
      const responseTime = isDragging ? 86 : 112;
      const followAmount = 1 - Math.exp(-elapsed / responseTime);

      labelCurrentPercent +=
        (labelTargetPercent - labelCurrentPercent) * followAmount;
      labelFrameTime = now;

      if (Math.abs(labelTargetPercent - labelCurrentPercent) < 0.015) {
        labelCurrentPercent = labelTargetPercent;
      }

      renderLabels(labelCurrentPercent);

      if (labelCurrentPercent !== labelTargetPercent) {
        labelFrame = requestAnimationFrame(updateLabelFollow);
      } else {
        labelFrame = null;
        labelFrameTime = 0;
      }
    };

    const queueLabelFollow = () => {
      if (prefersReducedMotion) {
        labelCurrentPercent = labelTargetPercent;
        renderLabels(labelCurrentPercent);
        return;
      }

      if (labelFrame === null) {
        labelFrame = requestAnimationFrame(updateLabelFollow);
      }
    };

    const setPos = (percent) => {
      const safe = clamp(percent, 0, 100);
      slider.style.setProperty("--ba-pos", `${safe.toFixed(2)}%`);
      handle.setAttribute("aria-valuenow", Math.round(safe).toString());
      handle.setAttribute(
        "aria-valuetext",
        `${Math.round(safe)}% recovery equipment, ${Math.round(100 - safe)}% recovery experience`
      );

      labelTargetPercent = safe;
      queueLabelFollow();
    };

    /*
      Important:
      Set this immediately so the section never appears in a confusing half-state.
      100% = full left/before image.
    */
    measureLabels();
    renderLabels(100);
    setPos(100);

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(() => {
        measureLabels();
        renderLabels(labelCurrentPercent);
      });

      resizeObserver.observe(stage);
    } else {
      window.addEventListener("resize", () => {
        measureLabels();
        renderLabels(labelCurrentPercent);
      });
    }

    document.fonts?.ready.then(() => {
      measureLabels();
      renderLabels(labelCurrentPercent);
    });

    const getPercentFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return 100;
      return ((clientX - rect.left) / rect.width) * 100;
    };

    const waitForImages = async () => {
      const jobs = images.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();

        if (typeof img.decode === "function") {
          return img.decode().catch(() => {});
        }

        return new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      });

      await Promise.all(jobs);
    };

    const animateTo = (target, duration = 1200, easing = easeInOutCubic) => {
      return new Promise((resolve) => {
        const startRaw = getComputedStyle(slider).getPropertyValue("--ba-pos").trim();
        const parsedStart = parseFloat(startRaw);
        const start = Number.isFinite(parsedStart) ? parsedStart : 100;
        const delta = target - start;
        const startedAt = performance.now();

        const tick = (now) => {
          const elapsed = now - startedAt;
          const t = clamp(elapsed / duration, 0, 1);
          const eased = easing(t);

          setPos(start + delta * eased);

          if (t < 1) {
            requestAnimationFrame(tick);
          } else {
            setPos(target);
            resolve();
          }
        };

        requestAnimationFrame(tick);
      });
    };

    function easeInOutCubic(t) {
      return t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

    const playIntro = async () => {
      if (hasPlayedIntro) return;
      hasPlayedIntro = true;

      /*
        Wait until the images are actually decoded.
        This prevents the visual from appearing out of the blue mid-animation.
      */
      await waitForImages();

      if (prefersReducedMotion) {
        setPos(32);
        isInteractive = true;
        slider.classList.add("is-draggable");
        return;
      }

      isInteractive = false;
      slider.classList.remove("is-draggable");

      /*
        Timeline:
        1. Start at 100% = full left/before image.
        2. Sweep left to 0% = full right/after image.
        3. Hold.
        4. Return to 32%, then user can drag.
      */
      setPos(100);

      await wait(520);
      await animateTo(0, 2200, easeInOutCubic);
      await wait(3000);
      await animateTo(32, 1150, easeInOutCubic);

      isInteractive = true;
      slider.classList.add("is-draggable");
    };

    const startDrag = (event) => {
      if (!isInteractive) return;

      isDragging = true;
      activePointerId = event.pointerId;

      stage.setPointerCapture?.(activePointerId);
      slider.classList.add("is-dragging");

      setPos(getPercentFromClientX(event.clientX));
      event.preventDefault();
    };

    const moveDrag = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return;
      setPos(getPercentFromClientX(event.clientX));
    };

    const stopDrag = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return;

      isDragging = false;
      activePointerId = null;

      slider.classList.remove("is-dragging");
      stage.releasePointerCapture?.(event.pointerId);
    };

    stage.addEventListener("pointerdown", startDrag);
    stage.addEventListener("pointermove", moveDrag);
    stage.addEventListener("pointerup", stopDrag);
    stage.addEventListener("pointercancel", stopDrag);

    stage.addEventListener("lostpointercapture", () => {
      isDragging = false;
      activePointerId = null;
      slider.classList.remove("is-dragging");
    });

    handle.addEventListener("keydown", (event) => {
      if (!isInteractive) return;

      const currentRaw = getComputedStyle(slider).getPropertyValue("--ba-pos").trim();
      const current = parseFloat(currentRaw) || 32;

      if (event.key === "ArrowLeft") {
        setPos(current - 4);
        event.preventDefault();
      }

      if (event.key === "ArrowRight") {
        setPos(current + 4);
        event.preventDefault();
      }
    });

    /*
      Start later:
      Observe the slider itself, not the whole section.
      This means the text can enter first, then the visual starts once the
      user has properly reached the comparison image.
    */
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry?.isIntersecting) return;

          playIntro();
          io.disconnect();
        },
        {
          threshold: 0.72,
          rootMargin: "-6% 0px -10% 0px",
        }
      );

      io.observe(slider);
    } else {
      playIntro();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

// ============== HOW SECTION: BACKGROUND PARALLAX ==============
(() => {
    const init = () => {
        const section = document.querySelector(".section--how");
        if (!section) return;

        const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        if (mq?.matches) return;

        const MAX_PX = 200;
        const clamp01 = (v) => Math.max(0, Math.min(1, v));
        let ticking = false;
        let active = true;

        const update = () => {
            ticking = false;
            if (!active) return;

            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;

            const p = clamp01((vh - rect.top) / (vh + rect.height));
            const y = (p - 0.5) * 2 * MAX_PX; // [-MAX_PX .. +MAX_PX]

            section.style.setProperty("--how-parallax-px", `${y.toFixed(2)}px`);
        };

        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(update);
        };

        if ("IntersectionObserver" in window) {
            const io = new IntersectionObserver(
                (entries) => {
                    active = entries.some((e) => e.isIntersecting);
                    if (active) onScroll();
                },
                { rootMargin: "300px 0px 300px 0px", threshold: 0.01 }
            );
            io.observe(section);
        }

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        window.visualViewport?.addEventListener("resize", onScroll, { passive: true });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();

// ============== HOW SECTION: PAGE-FLIP BACKGROUND (tech drawing pages) ==============
(() => {
    const section = document.querySelector(".section--how");
    if (!section) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const IMAGES = [
        "assets/omgo-tech-drawing-page-1.webp",
        "assets/omgo-tech-drawing-page-2.webp",
        "assets/omgo-tech-drawing-page-3.webp",
    ];

    const LOOP_MS = 6000;          // change every 6000ms (as requested)
    const XFADE_MS = 2000;         // cinematic fade time
    const INTRO_STEP_MS = 180;     // quick flashes on entry
    const INTRO_STEPS = 10;        // how many flashes total

    // ------------------ BG layers ------------------
    let bg = section.querySelector(".how-bg");
    if (!bg) {
        bg = document.createElement("div");
        bg.className = "how-bg";
        bg.innerHTML = `
      <div class="how-bg__page how-bg__a"></div>
      <div class="how-bg__page how-bg__b"></div>
    `;
        section.insertBefore(bg, section.firstChild);
        section.classList.add("how-bg-ready");
    }

    const a = bg.querySelector(".how-bg__a");
    const b = bg.querySelector(".how-bg__b");

    const setBg = (el, url) => { el.style.backgroundImage = `url("${url}")`; };

    const preload = (url) =>
        new Promise((res) => {
            const img = new Image();
            img.fetchPriority = "low";
            img.onload = () => res(true);
            img.onerror = () => res(false);
            img.src = url;
        });

    // Request the drawings at startup; entering the section only triggers playback.
    const drawingsReady = Promise.all(IMAGES.map(preload));

    let idx = 0;
    let topIsA = true;
    let loopTimer = null;

    // state flags
    let isVisible = false;
    let startedOnce = false;
    let flashing = false;

    function stopLoop() {
        if (loopTimer) clearInterval(loopTimer);
        loopTimer = null;
    }

    function startLoop() {
        stopLoop();
        loopTimer = setInterval(() => {
            swapTo((idx + 1) % IMAGES.length, { blurPx: 0 });
        }, LOOP_MS);
    }

    function setCinematicVars({ blurPx = 0, scale = 1.02, scaleMs = 1800 } = {}) {
        section.style.setProperty("--how-xfade-ms", `${XFADE_MS}ms`);
        section.style.setProperty("--how-blur", `${blurPx}px`);
        section.style.setProperty("--how-scale", `${scale}`);
        section.style.setProperty("--how-scale-ms", `${scaleMs}ms`);
    }

    function swapTo(nextIdx, { blurPx = 0 } = {}) {
        if (!isVisible) return;

        if (reduceMotion) {
            idx = nextIdx;
            setBg(a, IMAGES[idx]);
            a.classList.add("is-active");
            b.classList.remove("is-active");
            return;
        }

        const incoming = topIsA ? b : a;
        const outgoing = topIsA ? a : b;

        setCinematicVars({ blurPx, scale: 1.02 });

        idx = nextIdx;
        setBg(incoming, IMAGES[idx]);

        // kick transition
        section.classList.add("is-xfading");
        incoming.classList.add("is-active");
        outgoing.classList.remove("is-active");

        window.setTimeout(() => {
            section.classList.remove("is-xfading");
            topIsA = !topIsA;
            setCinematicVars({ blurPx: 0, scale: 1.02 });
        }, XFADE_MS + 40);
    }

    async function introFlash() {
        if (reduceMotion || flashing) return;
        flashing = true;

        let flashIdx = 0;

        for (let i = 0; i < INTRO_STEPS; i++) {
            if (!isVisible) break; // if user scrolls away, stop

            const t = i / (INTRO_STEPS - 1);
            const blur = Math.max(0, Math.round(18 * (1 - t)));
            const next = flashIdx % IMAGES.length;

            section.style.setProperty("--how-xfade-ms", `${Math.min(260, XFADE_MS)}ms`);
            swapTo(next, { blurPx: blur });

            flashIdx++;
            await new Promise((r) => setTimeout(r, INTRO_STEP_MS));
        }

        // land on page 1
        if (isVisible) {
            section.style.setProperty("--how-xfade-ms", `${Math.min(420, XFADE_MS)}ms`);
            swapTo(0, { blurPx: 0 });
            await new Promise((r) => setTimeout(r, Math.min(520, XFADE_MS)));
            section.style.setProperty("--how-xfade-ms", `${XFADE_MS}ms`);
        }

        flashing = false;
    }

    // ------------------ Content cinematic reveal ------------------
    function revealContent() {
        // add a class so CSS runs blur/opacity/translate reveal
        section.classList.add("how-content-in");
    }

    // ------------------ Boot once, but only when entering ------------------
    async function bootOnce() {
        if (startedOnce) return;
        startedOnce = true;

        await drawingsReady;

        // start from page 1 visible (no flashing yet)
        idx = 0;
        setBg(a, IMAGES[idx]);
        a.classList.add("is-active");
        b.classList.remove("is-active");
        topIsA = true;

        // when user first enters: reveal content + play intro + start loop
        revealContent();
        await introFlash();
        if (isVisible) startLoop();
    }

    // ------------------ Visibility control ------------------
    function onEnter() {
        isVisible = true;

        // first time: boot + intro
        bootOnce();

        // later re-entries: just restart loop (don’t replay intro)
        if (startedOnce && !loopTimer && !reduceMotion) startLoop();
        if (startedOnce && reduceMotion && !loopTimer) startLoop();
    }

    function onLeave() {
        isVisible = false;
        stopLoop();
    }

    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(
            (entries) => {
                const on = entries.some((e) => e.isIntersecting);
                if (on) onEnter();
                else onLeave();
            },
            { rootMargin: "-30% 0px -30% 0px", threshold: 0.14 }
        );
        io.observe(section);
    } else {
        // fallback: start immediately if no IO
        isVisible = true;
        bootOnce();
    }
})();

// ============== FINAL CTA: ONE-TIME LIQUID GLASS WOBBLE ==============
(() => {
  const init = () => {
    const section = document.querySelector(".final-cta");
    if (!section || section.__finalCtaLiquidInit) return;

    section.__finalCtaLiquidInit = true;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduceMotion) return;

    let hasPlayed = false;

    const playLiquidWobble = () => {
      if (hasPlayed) return;
      hasPlayed = true;

      // Restart-safe: remove then re-add the class.
      section.classList.remove("is-liquid-active");

      requestAnimationFrame(() => {
        section.classList.add("is-liquid-active");
      });

      // Clean up after animation so hover/normal transforms stay predictable.
      window.setTimeout(() => {
        section.classList.remove("is-liquid-active");
      }, 1200);
    };

    if (!("IntersectionObserver" in window)) {
      playLiquidWobble();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;

        playLiquidWobble();
        io.disconnect();
      },
      {
        threshold: 0.42,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    io.observe(section);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

// ============== FINAL CTA: LIQUID PARTICLE BACKDROP REVEAL ==============
(() => {
  const init = () => {
    const section = document.querySelector("[data-final-cta-reveal]");
    if (!section || section.__finalCtaBgRevealInit) return;

    section.__finalCtaBgRevealInit = true;

    const prefersReducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const reveal = () => {
      section.classList.add("is-bg-revealed");

      /*
        Keep your existing CTA wobble attention effect.
        If your current JS already adds is-liquid-active, this is harmless.
      */
      if (!prefersReducedMotion) {
        section.classList.add("is-liquid-active");
      }
    };

    if (prefersReducedMotion) {
      reveal();
      return;
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];

          if (entry?.isIntersecting && entry.intersectionRatio >= 0.8) {
            reveal();
            io.disconnect();
          }
        },
        {
          threshold: [0, 0.25, 0.5, 0.8, 1],
          rootMargin: "0px",
        }
      );

      io.observe(section);
    } else {
      reveal();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();


// BACKEND & FORM HANDLERS

// ============== NEWSLETTER POPUP & HANDLER (Attach to any trigger with [data-newsletter-trigger]) ==============
(() => {
  if (window.__OMNX_NEWSLETTER_POPUP_INIT) return;
  window.__OMNX_NEWSLETTER_POPUP_INIT = true;

  const TRIGGER_SELECTOR = '[data-newsletter-trigger]';

  // Build modal once
  const tpl = document.createElement('template');
  tpl.innerHTML = `
    <div class="omnx-newsletter-backdrop" data-newsletter-backdrop aria-hidden="true">
        <div class="omnx-newsletter-modal" role="dialog" aria-modal="true" aria-labelledby="omnxNewsletterTitle">
            
            <button class="showroom-expand omnx-expand omnx-newsletter-close" type="button" aria-label="Close">
                <svg
                    aria-hidden="true"
                    class="showroom-expand__icon"
                    focusable="false"
                    viewBox="0 0 24 24"
                >
                    <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-width="2"
                    ></path>
                </svg>
            </button>

            <div class="omnx-newsletter-body">
                <div class="eyebrow">OMNX NEWSLETTER</div>
                <h1 class="heading" id="omnxNewsletterTitle">Subscribe to get updates.</h1>
                <p class="subheading omnx-newsletter-sub">
                    Get the occasional email when we open trial waves, launch drops, or early member discounts.
                    Unsubscribe anytime.
                </p>

                <form
                  class="omnx-newsletter-form"
                  data-newsletter-form
                  data-omnx-form="newsletter-popup"
                  method="POST"
                  target="omnx_gas_iframe"
                  novalidate
                >
                  <input type="hidden" name="formType" value="newsletter">
                  <input type="text" name="_hp" value="" tabindex="-1" autocomplete="off"
                        style="position:absolute; left:-9999px; opacity:0;">

                  <label class="omnx-newsletter-label" for="omnxNewsletterEmail">Your email</label>
                  <input class="omnx-newsletter-input" id="omnxNewsletterEmail" name="email" type="email"
                  placeholder="name@email.com" autocomplete="email" inputmode="email" required />

                  <p class="policy secondary">By subscribing you agree to receive emails. Unsubscribe anytime. See <a class="policy-link secondary" href="privacy-notice">Privacy</a> Notice.</p>

                  <p class="omnx-newsletter-status" data-newsletter-status data-omnx-status aria-live="polite"></p>

                  <button class="cta-button primary omnx-newsletter-submit" type="submit">
                    <div class="button_label">Sign me up!</div>
                  </button>
                </form>
            </div>
        </div>
    </div>
  `.trim();

  const modalRoot = tpl.content.firstElementChild;
  document.body.appendChild(modalRoot);

  const backdrop = modalRoot;
  const dialog = modalRoot.querySelector('.omnx-newsletter-modal');
  const closeBtn = modalRoot.querySelector('.omnx-newsletter-close');
  const form = modalRoot.querySelector('[data-newsletter-form]');
  const emailInput = modalRoot.querySelector('#omnxNewsletterEmail');
  const statusEl = modalRoot.querySelector('[data-newsletter-status]');

  let lastFocus = null;
  let isOpen = false;

  const setStatus = (msg, tone = 'muted') => {
    statusEl.textContent = msg || '';
    statusEl.dataset.tone = tone; // muted | ok | warn | err
  };

  const resetUI = () => {
    setStatus('');
    form?.reset();
    emailInput?.removeAttribute('aria-invalid');
  };

  const open = (triggerEl) => {
    if (isOpen) return;
    isOpen = true;
    lastFocus = triggerEl || document.activeElement;

    resetUI();
    backdrop.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('is-open');
    document.documentElement.classList.add('omnx-modal-lock');

    requestAnimationFrame(() => emailInput?.focus({ preventScroll: true }));
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;

    backdrop.classList.add('is-closing');
    backdrop.classList.remove('is-open');
    document.documentElement.classList.remove('omnx-modal-lock');

    const done = () => {
      backdrop.classList.remove('is-closing');
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.removeEventListener('transitionend', done);
      try { lastFocus?.focus?.({ preventScroll: true }); } catch (_) { }
      lastFocus = null;
    };

    backdrop.addEventListener('transitionend', done);
    window.setTimeout(done, 260);
  };

  const bindTriggers = () => {
    document.querySelectorAll(TRIGGER_SELECTOR).forEach((el) => {
      if (el.__omnxBound) return;
      el.__omnxBound = true;

      el.addEventListener('click', (e) => {
        e.preventDefault();
        open(el);
      });
    });
  };

  bindTriggers();
  window.addEventListener('partials:loaded', bindTriggers);

  backdrop.addEventListener('pointerdown', (e) => {
    if (e.target === backdrop) close();
  });

  closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }

    if (e.key !== 'Tab') return;

    const focusables = dialog.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    const list = Array.from(focusables).filter((n) => n.offsetParent !== null);
    if (!list.length) return;

    const first = list[0];
    const last = list[list.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  });
})();


// ============== OMNX FORMS BINDER (BACKEND) ==============
(() => {
  if (window.__OMNX_FORMS_V1) return;
  window.__OMNX_FORMS_V1 = true;

  const OMNX_GAS_EXEC = "https://script.google.com/macros/s/AKfycbxTSEz45GSbN0jfh4N83Et38mAGBQla-OAOv837x3lKPj0iMaY2Edsk2Njl_LIJKAOjeA/exec";

  const TIMEOUT_MS = 20000;

  const RESULT_TYPE_BY_FORMTYPE = {
    trial: "omnx_trial_result",
    newsletter: "omnx_newsletter_result",
    contact: "omnx_contact_result",
  };

  function ensureAction(form) {
    // If you ever want a form to *opt out*, give it data-omnx-action-manual
    if (form.hasAttribute("data-omnx-action-manual")) return;

    const attr = form.getAttribute("action"); // IMPORTANT: attribute, not property
    if (!attr || attr.trim() === "" || form.hasAttribute("data-omnx-action-auto")) {
      form.setAttribute("action", OMNX_GAS_EXEC);
    }
  }

  function ensureGasIframe() {
    let frame = document.querySelector('iframe[name="omnx_gas_iframe"]');
    if (frame) return frame;

    frame = document.createElement("iframe");
    frame.name = "omnx_gas_iframe";
    frame.style.display = "none";
    frame.setAttribute("aria-hidden", "true");
    document.body.appendChild(frame);
    return frame;
  }

  const makeState = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;

  const isAppsScriptOrigin = (origin) =>
    origin === "https://script.google.com" ||
    origin === "https://script.googleusercontent.com" ||
    (origin && origin.endsWith(".googleusercontent.com"));

  // Track in-flight submits: state -> ctx
  const inflight = new Map();

  function getOrCreateHidden(form, name) {
    let el = form.querySelector(`input[name="${name}"]`);
    if (!el) {
      el = document.createElement("input");
      el.type = "hidden";
      el.name = name;
      form.appendChild(el);
    }
    return el;
  }

  function getFormType(form) {
    const el = form.querySelector('input[name="formType"]');
    return (el?.value || "contact").toString().trim().toLowerCase();
  }

  function setStatus(ctx, msg, color) {
    if (!ctx.statusEl) return;
    ctx.statusEl.textContent = msg || "";
    if (color) ctx.statusEl.style.color = color;
  }

  function setButton(ctx, { disabled, label }) {
    if (!ctx.submitBtn) return;
    ctx.submitBtn.disabled = !!disabled;
    const labelEl = ctx.submitLabelEl;
    if (labelEl && typeof label === "string") labelEl.textContent = label;
  }

  function bindOneForm(form) {
    if (form.__omnxBound) return;
    form.__omnxBound = true;

    const formType = getFormType(form);
    const resultType = RESULT_TYPE_BY_FORMTYPE[formType] || "omnx_contact_result";

    // Hooks (prefer data- attributes, fall back gracefully)
    const statusEl =
      form.querySelector("[data-omnx-status]") ||
      document.getElementById(
        formType === "trial" ? "trialStatus" :
          formType === "newsletter" ? "subscribeStatus" :
            "contactStatus"
      );

    const submitBtn =
      form.querySelector("[data-omnx-submit]") ||
      form.querySelector('button[type="submit"]');

    const submitLabelEl =
      form.querySelector("[data-omnx-submit-label]") ||
      submitBtn?.querySelector(".button_label") ||
      submitBtn;

    // Ensure state/origin exist + init
    const stateEl = getOrCreateHidden(form, "state");
    const originEl = getOrCreateHidden(form, "origin");
    originEl.value = window.location.origin;
    stateEl.value = makeState();

    // Optional: identify whether this form uses reCAPTCHA (trial/contact do, newsletter doesn’t)
    const needsRecaptcha = !!form.querySelector(".g-recaptcha");

    // Optional: forms might have their own “default” label
    const defaultLabel = submitLabelEl?.textContent?.trim() || "Submit";

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      // Browser-level validation
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // reCAPTCHA gating only if widget exists on this form
      if (needsRecaptcha) {
        if (!window.grecaptcha) {
          setStatus({ statusEl }, "reCAPTCHA failed to load. Please refresh and try again.", "#f97373");
          return;
        }
        const token = window.grecaptcha.getResponse();
        if (!token) {
          setStatus({ statusEl }, "Please verify that you are not a robot.", "#f97373");
          return;
        }
      }

      // New correlation state for this submit
      const submitState = makeState();
      stateEl.value = submitState;
      originEl.value = window.location.origin;

      const ctx = {
        form,
        formType,
        resultType,
        statusEl,
        submitBtn,
        submitLabelEl,
        defaultLabel,
        needsRecaptcha,
      };

      inflight.set(submitState, ctx);

      setButton(ctx, { disabled: true, label: "Submitting…" });
      setStatus(ctx, "Submitting…", "#9ca3af");

      if (ctx._timeoutId) clearTimeout(ctx._timeoutId);

      ctx._timeoutId = setTimeout(() => {
        inflight.delete(submitState);
        setButton(ctx, { disabled: false, label: defaultLabel });
        setStatus(ctx, "No response from server. Please try again.", "#f97373");
        if (needsRecaptcha && window.grecaptcha) {
          try { window.grecaptcha.reset(); } catch (_) { }
        }
      }, TIMEOUT_MS);

      // Submit to Apps Script in hidden iframe (or normal target)
      form.submit();
    });
  }

  function bindAll() {
    document.querySelectorAll("form[data-omnx-form]").forEach((form) => {
      ensureGasIframe();
      if (!form.getAttribute("target")) form.setAttribute("target", "omnx_gas_iframe");
      ensureAction(form);
      bindOneForm(form);
    });
  }

  // Single global postMessage router
  window.addEventListener("message", (event) => {
    if (!isAppsScriptOrigin(event.origin)) return;

    let data = event.data;
    if (typeof data === "string") {
      try { data = JSON.parse(data); } catch { return; }
    }
    if (!data || typeof data !== "object") return;

    const state = data.state || "";
    if (!state) return;

    const ctx = inflight.get(state);
    if (!ctx) return; // not ours / stale
    if (data.type !== ctx.resultType) return; // Only accept if type matches expected (prevents cross-form bleed)

    inflight.delete(state);

    // Stop timeout
    if (ctx._timeoutId) {
      clearTimeout(ctx._timeoutId);
      ctx._timeoutId = null;
    }

    // For now: clear recaptcha + unlock UI.
    setButton(ctx, { disabled: false, label: ctx.defaultLabel });
    if (ctx.needsRecaptcha && window.grecaptcha) {
      try { window.grecaptcha.reset(); } catch (_) { }
    }

    if (data.ok) {
      // Success messaging can still be customised per formType:
      if (ctx.formType === "trial") {
        setStatus(ctx, "You're on the list. We'll email you when your trial wave opens (and you'll get early pricing).", "#4ade80");
      } else if (ctx.formType === "newsletter") {
        setStatus(ctx, "Welcome! You’re officially on the list.", "#4ade80");
      } else {
        setStatus(ctx, "Message sent. Thank you for reaching out!", "#4ade80");
      }

      ctx.form.reset();
    } else {
      const err = data.err || "unknown";

      // Generic error mapping (extend if you want)
      const msg =
        err === "duplicate" ? "That email is already registered." :
          err === "recaptcha" ? "reCAPTCHA verification failed. Please try again." :
            err === "missing" ? "Missing required fields. Please check and try again." :
              err === "rate" ? "Too many attempts. Please wait a minute and try again." :
                err === "email" ? "Email looks invalid. Please check and try again." :
                  err === "server" ? "Server configuration error. Please try again later." :
                    `Something went wrong (${err}). Please try again later.`;

      setStatus(ctx, msg, err === "duplicate" ? "#f59e0b" : "#f97373");
    }
  });

  // Bind forms (including after partial injection)
  document.addEventListener("DOMContentLoaded", bindAll);
  document.addEventListener("partials:loaded", bindAll);
})();


// ================= OMGO TESTER MANUAL =================
(() => {
  const manual = document.querySelector("[data-omgo-manual]");
  if (!manual) return;

  function syncActionMedia(action) {
    action.querySelectorAll("[data-omgo-video]").forEach((slot) => {
      const existingPlayer = slot.querySelector("iframe");
      if (!action.open || slot.closest("[hidden]")) {
        // Stop playback on close, lesson changes and tab switches.
        existingPlayer?.remove();
        return;
      }
      if (existingPlayer) return;

      const link = slot.querySelector("a[href]");
      if (!link) return;
      const url = new URL(link.href);
      if (url.origin !== "https://player.vimeo.com") return;
      url.searchParams.set("autoplay", "0");
      url.searchParams.set("playsinline", "1");
      url.searchParams.set("initial_quality", "1080p");
      url.searchParams.set("loop", "1");

      const player = document.createElement("iframe");
      player.src = url.href;
      player.title = slot.dataset.omgoVideo;
      player.width = "640";
      player.height = "360";
      player.loading = "lazy";
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.allow = "fullscreen; picture-in-picture; encrypted-media";
      player.allowFullscreen = true;
      link.before(player);
    });

    if (!action.open) action.querySelectorAll("video, audio").forEach((media) => media.pause());
  }

  function initSphereTutorial(tutorial) {
    const action = tutorial.closest("details");
    const tablist = action.querySelector(".ss-tabs");
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    tablist.hidden = false;
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        for (const other of tabs) {
          const active = other === tab;
          other.setAttribute("aria-selected", String(active));
          other.tabIndex = active ? 0 : -1;
          document.getElementById(other.getAttribute("aria-controls")).hidden = !active;
        }
        syncActionMedia(action);
      });
      tab.addEventListener("keydown", event => {
        const next = {
          ArrowRight: (index + 1) % tabs.length,
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0, End: tabs.length - 1
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs[next].focus();
        tabs[next].click();
      });
    });

    const steps = tutorial.querySelector(".ss-steps");
    const question = tutorial.querySelector(".ss-question");
    const lessons = tutorial.querySelectorAll("[data-lesson]");
    const cases = question.querySelectorAll("[data-case]");
    steps.hidden = false;
    question.querySelector('[role="group"]').hidden = false;
    let currentCase = "back";

    function showLesson(name) {
      const step = name === "centres" ? 1 : name === "finish" ? 3 : 2;
      if (step === 2) currentCase = name;
      question.hidden = step !== 2;
      for (const button of steps.children) {
        if (Number(button.dataset.step) === step) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      }
      cases.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.case === name)));
      lessons.forEach(lesson => { lesson.hidden = lesson.dataset.lesson !== name; });
      syncActionMedia(action);
    }

    tutorial.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const {step, go, case: pieceLocation} = button.dataset;
      const name = go || pieceLocation || {1:"centres", 2:currentCase, 3:"finish"}[step];
      if (!name) return;
      const enteringBack = question.hidden && (name === "back" || name === "front");
      showLesson(name);
      if (button.closest(".ss-buttons")) {
        const intro = enteringBack ? question.querySelector("p") : tutorial.querySelector("[data-lesson]:not([hidden]) h3");
        intro.focus({preventScroll:true});
        if (steps.getBoundingClientRect().top < 0) action.scrollIntoView({block:"start"});
      }
    });
    showLesson("centres");
  }

  const tutorial = manual.querySelector("#omgo-tutorial");
  if (tutorial) initSphereTutorial(tutorial);

  function openLinkedAction(hash) {
    const target = document.getElementById(hash.slice(1));
    const action = target?.closest("details.omgo-manual__action");
    if (action && manual.contains(action)) {
      action.open = true;
      if (target.matches('[role="tabpanel"]')) document.getElementById(target.getAttribute("aria-labelledby"))?.click();
    }
  }

  manual.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link) openLinkedAction(link.hash);
  });

  window.addEventListener("hashchange", () => openLinkedAction(window.location.hash));
  openLinkedAction(window.location.hash);

  manual.querySelectorAll("details.omgo-manual__action").forEach((action) => {
    action.addEventListener("toggle", () => syncActionMedia(action));
    if (action.open) syncActionMedia(action);
  });
})();


// ================= OMGO-SPHERE • SECTION 7 =================
(() => {
  const root = document.querySelector('[data-sphere-solver]');
  if (!root) return;
  const dropdown = root.closest('details');
  const $ = selector => root.querySelector(selector);

    // OMGO-sphere shortest-path search. Colour IDs are the integers 0…5.
  // Inputs are location keys, even after a twist. No field is derived from a neighbour.
  const edges = Object.freeze(['FT','FR','FL','TR','TL','LR']);
  const centres = Object.freeze(['T','R','L']);
  const fields = Object.freeze([...edges,
    'T.FT','T.TR','T.TL', 'R.TR','R.FR','R.LR', 'L.TL','L.LR','L.FL']);
  const cycles = Object.freeze({
    F: Object.freeze(['FT','FR','FL']), T: Object.freeze(['FT','TL','TR']),
    R: Object.freeze(['FR','TR','LR']), L: Object.freeze(['FL','LR','TL'])
  });
  const moves = Object.freeze(['F',"F'",'T',"T'",'L',"L'",'R',"R'"]);
  const rot = (a,d) => d === 0 ? a : d === 1 ? [a[2],a[0],a[1]] : [a[1],a[2],a[0]];
  const offsets = Object.fromEntries(centres.map(c=>[c,cycles[c].map(e=>c+'.'+e)]));
  const idx = Object.fromEntries(Object.entries(cycles).map(([c,list])=>[c,list.map(e=>edges.indexOf(e))]));
  const coords = moves.map(m=>[idx[m[0]],6+centres.indexOf(m[0]),m.length===1 ? 1 : 2]);
  const validID = n => Number.isInteger(n) && n>=0 && n<6;

  function turn(input, move) {
    const m=move.replace('′',"'");
    if (!moves.includes(m)) throw new Error('Unknown move '+m);
    const out={...input}, c=m[0];
    for(const keys of (c==='F'?[cycles.F]:[cycles[c],offsets[c]])) {
      keys.forEach((src,i)=>{out[keys[(i+m.length)%3]]=input[src]});
    }
    return out;
  }
  function matched(map) {
    return new Set(edges.map(e=>map[e])).size===6 && edges.every(e=>validID(map[e]))
      && centres.every(c=>cycles[c].every(e=>map[c+'.'+e]===map[e]));
  }
  // State = occupant's home slot at each edge followed by T, R, L clockwise offsets.
  // Reverse BFS stores one shortest route to the goal. All moves have unit cost.
  function step(state, moveIndex) {
    const [[a,b,c],pos,d]=coords[moveIndex], z=state.split('');
    [z[a],z[b],z[c]]=rot([z[a],z[b],z[c]],d);
    if(pos>=6) z[pos]=String((+z[pos]+d)%3);
    return z.join('');
  }
  let routes;
  function prepare(){
    if(routes) return;
    const goal='012345000', queue=[goal];
    routes=new Map([[goal,Object.freeze([])]]);
    for(let i=0;i<queue.length;i++) {
      const cur=queue[i];
      for(let j=0;j<8;j++){
        const next=step(cur,j);
        if(routes.has(next)) continue;
        routes.set(next,Object.freeze([moves[j^1],...routes.get(cur)]));
        queue.push(next);
      }
    }
    if(routes.size!==9720) throw Error('Unexpected state count');
  }
  // Try each possible correction to the three centres. All three rear matches and
  // all six distinct homes must be present. The front ring imposes no colour match.
  const centreCache=new Map();
  function decode(map) {
    const key=fields.slice(6).map(k=>map[k]).join('');
    if(centreCache.has(key))return centreCache.get(key);
    const [t,r,l]=centres.map(c=>[0,1,2].map(d=>rot(offsets[c].map(k=>map[k]),d)));
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) for(let k=0;k<3;k++){
      if(t[i][1]!==l[k][2] || t[i][2]!==r[j][1] || l[k][1]!==r[j][2])continue;
      const home=[t[i][0],r[j][0],l[k][0],t[i][2],t[i][1],l[k][1]];
      if(new Set(home).size!==6)continue;
      const data={home,twists:[i,j,k].map(a=>(3-a)%3).join('')};
      centreCache.set(key,data);
      return data;
    }
  }
  const bad=(code,message,keys=[])=>({ok:false,code,message,keys});
  function solve(map, main=0) {
    if(!validID(main))return bad('MAIN','Select the shade of the fixed control panel.');
    const missing=fields.filter(k=>!validID(map?.[k]));
    if(missing.length)return bad('INPUT','Enter one of the six colours for every position.',missing);
    const es=edges.map(e=>map[e]);
    if(new Set(es).size!==6)
      return bad('EDGES','Check the six large pieces. Each colour must appear once.',
        edges.filter(e=>es.indexOf(map[e])!==es.lastIndexOf(map[e])));
    const available=[2,2,2,2,2,2]; available[main]=1;
    for(const k of fields.slice(6))available[map[k]]--;
    if(available.some(n=>n<0))
      return bad('STOCK','Check the small segments. Only one can match the panel and each other colour can appear at most twice.',
        fields.slice(6).filter(k=>available[map[k]]<0));
    const repeated=centres.filter(c=>new Set(offsets[c].map(k=>map[k])).size<3);
    if(repeated.length)
      return bad('REPEAT','Each centre needs three different colours. Check the highlighted segments.',repeated.flatMap(c=>offsets[c]));
    const data=decode(map);
    if(!data)return bad('CENTRES','Check the order of the small segments on each centre. If correct, refit the casings so each pair of centres shares one colour and all six colours are used.',fields.slice(6));
    const {home,twists}=data, p=es.map(id=>home.indexOf(id));
    let odd=0;
    for(let i=0;i<6;i++)for(let j=0;j<i;j++)odd^=Number(p[j]>p[i]);
    prepare();
    if(odd){
      // Recheck the physical colours first. Only suggest a removable casing swap.
      let choice, best=Infinity;
      for(let i=0;i<5;i++)for(let j=i+1;j<6;j++){
        if(es[i]===main||es[j]===main)continue;
        const copy=p.slice();[copy[i],copy[j]]=[copy[j],copy[i]];
        const length=routes.get(copy.join('')+twists).length;
        if(length<best){best=length;choice=[edges[i],edges[j]]}
      }
      return bad('PARITY','Check left and right on the back. If all entries are correct, this layout needs a casing swap.',choice);
    }
    const path=routes.get(p.join('')+twists);
    if(!path) throw new Error('Valid state missing from route table');
    return {ok:true,moves:path,home:Object.fromEntries(edges.map((e,i)=>[e,home[i]])),
      spares:available.flatMap((n,i)=>Array(n).fill(i))};
  }

  // Display in photo order. Colours in the search engine retain the trial's IDs.
  const palette = [1, 0, 3, 4, 5, 2];
  const number = id => palette.indexOf(id) + 1;
  const swatches = ['#d0d3d4', '#ffffff', '#060a0c', '#7c878e', '#5b6770', '#333f48'];
  const ink = id => [0,1,3].includes(id) ? '#12221f' : '#fff';
  const names = {
    FT: 'front top', FL: 'front lower left', FR: 'front lower right',
    TR: 'back upper left', TL: 'back upper right', LR: 'back bottom'
  };
  // Keep these in rear SCREEN order. The device's right centre is now on the left.
  const groups = [
    {label:'Front', keys:['FT','FL','FR']},
    {label:'Edges', keys:['TR','TL','LR']},
    // Outer tips of the rounded triangle in centreDiagram(), measured along
    // the three corner directions (90°, 330°, 210°). The colour seams are offset.
    {label:'Top', axis:'T', keys:['T.FT','T.TR','T.TL'],
      corner:[300.8,239.6,'bottom'], inspect:'Tip the top of the sphere towards you.'},
    {label:'Left', axis:'R', keys:['R.TR','R.FR','R.LR'],
      corner:[385,96.1,'top right'], inspect:'Bring the left side towards you, keeping the top up.'},
    {label:'Right', axis:'L', keys:['L.TL','L.LR','L.FL'],
      corner:[216.9,93.1,'top left'], inspect:'Bring the right side towards you, keeping the top up.'}
  ];
  const groupFor = key => groups.findIndex(g => g.keys.includes(key));
  const describe = key => {
    const g = groups[groupFor(key)];
    return names[key] || g.label + ' centre, ' + ['top','lower left','lower right'][g.keys.indexOf(key)];
  };
  const shapes = Object.fromEntries(Array.from($('template').content.querySelectorAll('path'), p => [p.id,p.getAttribute('d')]));
  dropdown.querySelectorAll('[data-outline]').forEach(path => path.setAttribute('d', shapes[path.dataset.outline]));
  const map = $('.ss-map'), photo = $('.ss-photo'), dialog = $('.ss-modal');
  const steps = Array.from($('.ss-steps').children);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const source = file => root.dataset.art + file + '.webp';
  const frame = i => source('omgo-sphere-all-white-frame-' + i);
  const button = (action,label,style='secondary',inactive=false) =>
    `<button type="button" class="ss-${style}" data-action="${action}" ${inactive?'disabled':''}>${label}</button>`;
  const primary = (action,label,inactive) => button(action,label,'primary',inactive);
  let input = {}, selected, answer, group = 0, mode = 'entry', index = 0, reversing = false;
  let ready = false, spinning = false, back = false;
  const history = [], images = [];
  const complete = keys => keys.every(k => validID(input[k]));
  const filled = () => fields.filter(k => validID(input[k])).length;
  const flagged = key => answer?.ok === false && answer.keys.includes(key);
  const invalidGroup = i => groups[i].keys.some(flagged);
  const locked = () => mode === 'turn' || mode === 'done';
  const current = (el,yes) => yes ? el.setAttribute('aria-current','step') : el.removeAttribute('aria-current');

  // Frame 0 and frame 8 share the fitted square viewBox. Only the outline is
  // highlighted on the photograph. Colour fills go on the enlarged shapes.
  function sphere(size, x, y, content = "") {
    photo.style.width = size / 4 + '%';
    photo.style.left = x / 4 + '%';
    photo.style.top = y / 3.2 + '%';
    return `<svg x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}"
      viewBox="-87 -89 727 727" overflow="visible">${content}</svg>`;
  }
  function outline(id, options='', emphasis=false, error=false) {
    const colour = error ? '#a13f21' : '#14655a';
    return `<g ${options}><path class="ss-line" d="${shapes[id]}" fill-rule="evenodd"
      fill="${colour}" fill-opacity="${emphasis ? .18 : .055}" stroke="${colour}" stroke-width="${emphasis?2.2:1.45}"/></g>`;
  }
  function arrow(d, guide=false) {
    if (guide) return `<path d="${d}" fill="none" stroke="#53796d" stroke-width="1.8"
      stroke-linecap="round" marker-end="url(#ss-leader)" pointer-events="none"/>`;
    // Match the static marker's reference point and scale (3.4 × 7 / 10).
    return `<g pointer-events="none">
      <path class="ss-trace" d="${d}" fill="none" stroke="#07594e" stroke-width="7"
        stroke-linecap="round" marker-end="url(#ss-flow)" pathLength="1"/>
      <g class="ss-arrowhead" style="offset-path: path('${d}')">
        <use href="#ss-flow-tip" transform="scale(2.38) translate(-6 -5)"/>
      </g>
    </g>`;
  }
  function target(key, shape, transform, x, y, angle=0) {
    const id = input[key], set = validID(id), active = mode === 'entry';
    const desc = describe(key) + (set ? ', colour ' + number(id) : ', empty');
    const attrs = active ? `role="button" tabindex="0" data-slot="${key}"` : 'role="img"';
    return `<g ${attrs} aria-label="${desc}">
      ${shape==='ES'?'<circle cx="'+x+'" cy="'+y+'" r="28" fill="transparent"/>':''}
      <path d="${shapes[shape]}" transform="${transform}" fill="${set?swatches[id]:'#fff'}"
        class="ss-line ss-shape ${set?'':'ss-empty'} ${flagged(key)?'ss-error':''}"/>
      <text x="${x}" y="${y}" dy=".34em" transform="rotate(${angle} ${x} ${y})" text-anchor="middle"
        font-size="${set?20:26}" font-weight="${set?600:400}" fill="${set?ink(id):'#14655a'}">${set?number(id):'+'}</text>
    </g>`;
  }
  // The dark meeting point in the rear photo is just off centre.
  // Use the same square as sphere() so the dot tracks both photo sizes.
  function rearJunction(size, x, y, centre) {
    const cx = x + size * (1032 / 2048 - .5);
    const cy = y + size * (996 / 2048 - .5);
    const corner = centre?.corner;
    const [labelX,labelY,lineY,spread] = centre ? centreGuides[centre.axis].label : [200,31,40,0];
    const leader = (from,dx,dy) => `<line x1="${from}" y1="${lineY}" x2="${dx}" y2="${dy}"/>`;
    const dot = (dx,dy) => `<g transform="translate(${dx} ${dy})">
      <circle class="ss-rim" r="10"/><circle r="8.7"/></g>`;
    const desc = corner ? 'Reference point at the ' + corner[2] + ' corner of the enlarged centre.' :
      'Reference point where the top, left and right centres meet.';
    return `<g class="ss-junction" role="img" aria-label="${desc}">
      <text x="${labelX}" y="${labelY}" text-anchor="middle">Reference point</text>
      ${leader(labelX-spread,cx,cy)}
      ${corner ? leader(labelX+spread,corner[0],corner[1]) : ''}
      ${dot(cx,cy)}${corner ? dot(corner[0],corner[1]) : ''}
    </g>`;
  }
  function edgeDiagram(rear) {
    // Front side tangents are ±59.4°. The ES outline slopes down by 1.4° from right to left.
    const positions = rear ? [
      [63,79,60,'M90 96 L111 108'],[337,79,-60,'M310 96 L289 108'],[200,291,0,'M200 266 L200 250']
    ] : [
      [200,29,0,'M200 54 L200 70'],[63,241,60.8,'M90 224 L111 212'],[337,241,-58,'M310 224 L289 212']
    ];
    const keys = groups[+rear].keys;
    const areas = keys.map(k => outline('ES_'+k,mode==='entry' ? `data-slot="${k}" aria-hidden="true"` : '',false,flagged(k)));
    return sphere(296,200,160,areas.join('')) + positions.map(([x,y,a,line],i) =>
      arrow(line,true) + target(keys[i],'ES',`translate(${x} ${y}) rotate(${a}) scale(.44) translate(-108.6 -43.83)`,x,y)
    ).join('') + (rear ? rearJunction(296,200,160) : '');
  }

  // Guides use 400 × 320 diagram coordinates. Labels specify text x/y,
  // leader start y and horizontal spread. Arrows and seam pairs follow the
  // enlarged map's upper-left, upper-right and bottom corners, in that order.
  // On the back photograph R is on the viewer's left and L is on the right.
  const centreGuides = {
    T: {
      label: [194,307,284,14],
      projections: ['M42 83 C87 33 168 46 214 91', 'M156 87 C211 13 335 13 383 90',
        'M98 146.6 C169 212 208 250 287 241'],
      seams: ['M99 78 Q86 72 72 67', 'M99 78 Q114 72 126 67',
        'M99 78 C103 99 95 113 82 122']
    },
    R: {
      label: [314,23,30,49],
      projections: ['M13 127 C68 88 146 77 213 92', 'M98 146.6 C115 27 321 9 375 82',
        'M75 230 C145 255 224 259 296 241'],
      seams: ['M36 182 Q21 174 13 162', 'M36 182 C55 169 64 166 84 172',
        'M36 182 Q38 199 41 209']
    },
    L: {
      label: [122,25,32,14],
      projections: ['M98 146.6 C141 106 168 112 204 97', 'M179 125 C155 14 328 9 383 90',
        'M123 230 C174 250 241 258 296 241'],
      seams: ['M157 184 C139 176 133 164 128 147', 'M157 184 Q170 177 181 167',
        'M157 184 Q155 201 154 212']
    }
  };
  // The seams end slightly to one side of each rounded tip. Keep them on the
  // segment boundaries, independently of the arrows pointing at the tips.
  const mapSeams = [
    'M303 129 C279 114 255 104 241 99 S232 87 228 82',
    'M303 129 C328 115 350 102 368 97 Q375 95 387 104',
    'M303 129 C303 154 304 195 302 213 Q301 224 285 231'
  ];

  function orientationGuides(axis) {
    const {projections,seams} = centreGuides[axis];
    const pairs = seams.map((d,i)=>`${d} ${mapSeams[i]}`);
    return `<g class="ss-guides" aria-hidden="true">
      <defs>
        <marker id="ss-projection-tip" viewBox="0 0 10 10" markerWidth="5.6" markerHeight="5.6"
          refX="10" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="currentColor"/></marker>
      </defs>
      <g class="ss-projections" marker-end="url(#ss-projection-tip)">${projections.map(d=>`<path d="${d}"/>`).join('')}</g>
      <path class="ss-seam-base" d="${pairs.join(' ')}"/>
      <g class="ss-seams">${pairs.map(d=>`<path d="${d}"/>`).join('')}</g>
    </g>`;
  }
  function centreDiagram() {
    const g = groups[group];
    const regions = groups.slice(2).map(({axis},i) => axis===g.axis ?
      outline('CS_'+axis,'',true,invalidGroup(group)) :
      `<path data-area="${i+2}" d="${shapes['CS_'+axis]}" fill="transparent" stroke="#99a59c" class="ss-line"/>`);
    const coords = [[304,109],[251,163],[338,185]];
    const shape = g.keys.map((key,i) => target(key,'CS_'+(i+1),'translate(214 61) scale(.32)',...coords[i])).join('');
    return sphere(252,97,150,regions.join('')) + `<g class="ss-centre-map">${shape}</g>` + orientationGuides(g.axis) +
      rearJunction(252,97,150,g) +
      `<g font-size="16" fill="#42544c" text-anchor="middle"><text x="97" y="277">Back view</text>
       <text x="301" y="277">${g.label} centre</text></g>`;
  }

  // Each arrow shows how the nearest piece starts moving in the fixed front view.
  // Clockwise is defined looking at the relevant axis from outside the sphere.
  const cues = {
    F: ['Front ring','Turn the ring clockwise','Turn the ring anticlockwise',
      'M106 106 A108 108 0 0 1 294 106','M294 106 A108 108 0 0 0 106 106'],
    T: ['Top section','Move the top piece left','Move the top piece right',
      'M252 52 L148 52','M148 52 L252 52'],
    L: ['Lower left section','Move the left piece down and right','Move the left piece up and left',
      'M86 166 L138 256','M138 256 L86 166'],
    R: ['Lower right section','Move the right piece up and right','Move the right piece down and left',
      'M262 256 L314 166','M314 166 L262 256']
  };
  function turnDiagram() {
    const m = answer.moves[index - Number(reversing)], axis = m[0];
    const reverse = (m.length === 2) !== reversing, cue = cues[axis];
    const label = reversing ? 'Undo turn ' + index : `Turn ${index+1} of ${answer.moves.length}`;
    copy(label + ' · ' + cue[0], cue[reverse?2:1],
      'Follow the arrow for one click (120°). ' + (axis==='F' ?
        'Keep the button and charging port still.' : 'Keep the front ring still and the charging port at the bottom.'));
    return sphere(372,200,160,outline(axis==='F'?'ROTATION_F':'ES_F'+axis,'',true)) + arrow(cue[reverse?4:3]);
  }
  function completionDiagram() {
    // The front ring's first contour follows the ball. Omit the control panel cutout.
    const silhouette = shapes.ROTATION_F.split(/(?=M)/)[0];
    return sphere(362,200,160,`<g aria-hidden="true">
      <path d="${silhouette}" fill="#07594e" fill-opacity=".74" stroke="#07594e" stroke-width="4"/>
      <path d="M149 273 L236 360 L406 184" fill="none" stroke="white" stroke-width="40"
        stroke-linecap="round" stroke-linejoin="round"/>
    </g>`);
  }
  function copy(kicker,title,description) {
    $('.ss-kicker').textContent = kicker;
    $('.ss-copy h3').textContent = title;
    $('.ss-hint').textContent = description;
  }
  function diagram() {
    const defs = `<defs>
      <marker id="ss-leader" viewBox="0 0 10 10" markerWidth="5" markerHeight="5" refX="8" refY="5" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 Z" fill="#53796d"/></marker>
      <marker id="ss-flow" viewBox="0 0 10 10" markerWidth="3.4" markerHeight="3.4" refX="6" refY="5" orient="auto-start-reverse">
        <path id="ss-flow-tip" d="M0 0 L10 5 L0 10 L2 5 Z" fill="#07594e"/></marker>
      </defs>`;
    let content;
    if (mode==='turn') content = turnDiagram();
    else if (mode==='done') content = completionDiagram();
    else if (group>1) content = centreDiagram();
    else content = edgeDiagram(group===1);
    map.innerHTML = defs + content;
    map.setAttribute('aria-label', $('.ss-copy h3').textContent);
  }

  function updateSteps() {
    const frontReady = complete(groups[0].keys);
    $('.ss-head [data-action="reset"]').disabled = filled() === 0;
    steps[0].disabled = locked();
    steps[1].disabled = locked() || !frontReady;
    steps[2].disabled = mode !== 'review';
    steps.forEach((step,i) => {
      const done = i===0 ? frontReady : i===1 ? !!answer?.ok : mode==='done';
      step.querySelector('b').textContent = done ? '✓' : i+1;
      current(step, i===(locked()?2:group===0?0:1));
      const error = i===0 ? invalidGroup(0) : i===1 && groups.some((g,j)=>j>0 && invalidGroup(j));
      step.classList.toggle('ss-invalid', error);
      step.classList.toggle('ss-complete', done && !error);
    });
    $('.ss-areas').hidden = group===0;
    $('.ss-areas').innerHTML = groups.slice(1).map((g,i) => {
      const badGroup = invalidGroup(i+1);
      return `<button type="button" data-area="${i+1}" class="${badGroup?'ss-invalid':''}"
        ${i+1===group?'aria-current="step"':''}>${g.label}${badGroup?' !':complete(g.keys)?' ✓':''}</button>`;
    }).join('');
  }
  function feedback(text='', error=false) {
    const node = $('.ss-feedback');
    node.hidden = !text;
    node.classList.toggle('ss-invalid',error);
    if (node.textContent!==text) node.textContent = text;
  }
  let pending;
  function updatePicker() {
    root.querySelectorAll('[data-colour]').forEach(el => el.setAttribute('aria-pressed',String(+el.dataset.colour===selected)));
    $('.ss-choice').textContent = validID(selected) ? 'Colour ' + number(selected) + ' selected' : 'Choose a colour';
    $('.ss-tip').textContent = pending ? 'Choose a colour for the highlighted piece.' :
      'Select a colour, then tap a + to fill it. Choose another colour to correct a piece.';
  }
  const turnCount = n => n + (n===1?' turn':' turns');
  function entryControls() {
    const g = groups[group];
    const done = complete(g.keys);
    const caption = group===0 ? 'Front pieces' : group===1 ? 'Back pieces' : 'Centre segments';
    const count = g.keys.filter(k=>validID(input[k])).length;
    copy(caption + ' · ' + count + ' of 3',group===0 ? 'Face the control panel' :
      group===1 ? 'Find the three back pieces' : 'Match the ' + g.label.toLowerCase() + ' centre',
      group===0 ? 'Match the control panel’s orientation to the photo, with the USB-C port at 6 o’clock. Enter the colours of the three outlined pieces.' :
      group===1 ? 'Turn the whole sphere sideways until the panel faces away. Keep the top up. The orange dot marks where the three centres meet.' :
      g.inspect + ' The orange dots mark the same corner. Match the dashed lines, enter the colours, then return to the back view.');
    updatePicker();
    let next;
    if (answer?.ok) {
      const n = answer.moves.length;
      feedback(n ? 'All 15 colours checked. Shortest solution in '+turnCount(n)+'.' : 'All 15 colours checked. Your sphere is already solved.');
      next = primary('review',group===0?'Check front':'Return to front');
    } else if (answer) {
      const [a,b] = answer.keys;
      let note = answer.message;
      if (answer.code==='PARITY') note += ' Swap the removable casings at the '+names[a]+' and '+names[b]+', then update both colours.';
      feedback(note,true);
      const other = answer.keys.map(groupFor).find(i=>i!==group);
      next = other===undefined ? primary('compare','Compare colours') :
        primary('check','Check '+(other===0?'front':other===1?'back edges':groups[other].label.toLowerCase()+' centre'));
    } else {
      feedback();
      const dest = groups.findIndex((x,i) => i!==group && !complete(x.keys));
      next = primary('continue',group===0 ? 'Turn to back →' :
        dest<0 ? 'Check colours' : dest===1 ? 'Back edges →' : groups[dest].label+' centre →', !done);
    }
    return button('undo','Undo','secondary',!history.length) + next;
  }
  function controls() {
    $('.ss-picker').hidden = mode!=='entry';
    if (mode==='entry') return entryControls();
    feedback();
    if (mode==='review') {
      copy('15 of 15 checked','Check the front colours','Face the panel towards you with the charging port at the bottom. Check these three colours before you begin.');
      return button('front','Edit colours') + primary('solve',answer.moves.length ? 'Start · '+turnCount(answer.moves.length) : 'See result');
    }
    if (mode==='done') {
      copy('Complete',answer.moves.length ? 'Check your matches' : 'Already solved',
        'Each small segment should match the large piece beside it. The front ring and the direction of the logos don’t count.');
      return (index ? button('undoTurn','Undo last turn') : '') + primary('reset','Start again');
    }
    if (reversing) return button('cancelTurn','Cancel') + primary('confirmUndo','Turn undone');
    return (index ? button('undoTurn','Undo turn') : '') + primary('next','I’ve done it  ✓');
  }
  function render(focusTitle=false) {
    const prev = document.activeElement;
    const key = prev?.dataset.slot, area = prev?.dataset.area, action = prev?.dataset.action;
    updateSteps();
    $('.ss-buttons').innerHTML = controls();
    diagram();
    if (pending) map.querySelector(`[role="button"][data-slot="${pending}"]`)?.classList.add('ss-over');
    if (focusTitle && dropdown.open && !root.hidden) {
      $('.ss-copy h3').focus({preventScroll:true});
      if (dropdown.open && root.getBoundingClientRect().top < -12) dropdown.scrollIntoView({block:'start',behavior:'instant'});
    } else if (prev && !prev.isConnected) {
      const sel = key ? `[role="button"][data-slot="${key}"]` : area ? `button[data-area="${area}"]` :
        action ? `button[data-action="${action}"]` : null;
      if (sel) $(sel)?.focus({preventScroll:true});
    }
  }
  // Rotate the whole device between views. Never animate an individual twist here.
  async function show(dest, state='entry') {
    pending = undefined;
    group = dest;
    mode = state;
    const toBack = dest>0;
    if (back!==toBack) {
      spinning = true;
      root.setAttribute('aria-busy','true');
      map.innerHTML = '';
      sphere(296,200,160);
      if (!motion.matches && images.length===9 && images.every(img=>img.naturalWidth)) {
        for (let n=1; n<8 && dropdown.open && !motion.matches; n++) {
          photo.src = frame(toBack?n:8-n);
          await new Promise(resolve=>setTimeout(resolve,82));
        }
      }
      back = toBack;
      photo.src = frame(back?8:0);
      try { await photo.decode(); } catch { /* The expanded inputs remain usable without a photo. */ }
      root.removeAttribute('aria-busy');
      spinning = false;
    }
    render(true);
  }
  function validate() {
    answer = filled()===15 ? solve(input) : undefined;
    if (answer?.ok && !matched(answer.moves.reduce(turn,input))) throw Error('Inconsistent sphere solution');
  }
  function paint(key, id=selected) {
    if (mode!=='entry' || spinning || !groups[group].keys.includes(key)) return;
    if (!validID(id)) {
      pending = pending===key ? undefined : key;
      render();
      $('.ss-reader').textContent = pending ? 'Choose a colour for '+describe(key) : 'Selection cancelled';
      return;
    }
    pending = undefined;
    if (input[key]!==id) {
      history.push({key,old:input[key]});
      input[key] = id;
      validate();
    }
    render();
    $('.ss-reader').textContent = describe(key)+', colour '+number(id)+'. '+filled()+' of 15 entered.';
  }
  function modal(reset) {
    $('#ss-dialog-heading').textContent = reset ? 'Reset the solver?' : 'Compare colours';
    $('.ss-dialog-body').innerHTML = reset ?
      'This clears your entries and turn progress. It won’t undo any turns on your sphere.' :
      `Compare the pieces side by side in even light. Colour 2 matches the control panel.
       <div class="ss-comparison"><img alt="All six casings from lightest to darkest" src="${source('ES-combined')}"></div>
       <div class="ss-numbers">${palette.map(id=>'<b>'+number(id)+'</b>').join('')}</div>`;
    $('.ss-dialog-actions').innerHTML = reset ? button('close','Cancel')+primary('confirmReset','Reset') : primary('close','Close');
    dialog.showModal();
  }
  function dispatch(action) {
    switch(action) {
      case 'compare': return modal(false);
      case 'close': return dialog.close();
      case 'reset': return modal(true);
      case 'confirmReset':
        dialog.close();
        $('.ss-reader').textContent = '';
        input = {};
        answer = selected = pending = undefined;
        history.length = index = 0;
        reversing = false;
        return show(0);
      case 'front': if (!locked()) return show(0); return;
      case 'back': if (!locked() && complete(groups[0].keys)) return show(1); return;
      case 'continue': return show(group===0 ? 1 : groups.findIndex(g=>!complete(g.keys)));
      case 'check': return show(answer.keys.map(groupFor).find(i=>i!==group));
      case 'undo': {
        const prev = history.pop();
        if (!prev) return;
        if (validID(prev.old)) input[prev.key] = prev.old;
        else delete input[prev.key];
        validate();
        const destination = groupFor(prev.key);
        if (group!==destination) return show(destination);
        pending = undefined;
        return render();
      }
      case 'review': return show(0,'review');
      case 'solve':
        if (mode!=='review' || !answer?.ok) return;
        index = 0;
        mode = answer.moves.length ? 'turn' : 'done';
        break;
      case 'next':
        if (++index===answer.moves.length) mode='done';
        break;
      case 'undoTurn':
        reversing = true;
        mode='turn';
        break;
      case 'cancelTurn':
        reversing = false;
        mode = index===answer.moves.length ? 'done' : 'turn';
        break;
      case 'confirmUndo':
        reversing = false;
        index--;
        break;
      default: return;
    }
    render(true);
  }
  root.addEventListener('click',event=>{
    if (spinning) return;
    const hit = event.target.closest('[data-action],[data-colour],[data-area],[data-slot]');
    if (!hit || hit.disabled) return;
    const {action,colour,area,slot} = hit.dataset;
    if (action) return dispatch(action);
    if (mode!=='entry') return;
    if (slot) return paint(slot);
    if (area) return show(+area);
    if (colour) {
      selected = +colour;
      if (pending) paint(pending);
      else updatePicker();
    }
  });
  map.addEventListener('keydown',event=>{
    if (event.target.dataset.slot && (event.key==='Enter' || event.key===' ')) {
      event.preventDefault();
      paint(event.target.dataset.slot);
    }
  });
  let dragged;
  $('.ss-colours').addEventListener('dragstart',event=>{
    const el=event.target.closest('[data-colour]');
    if (!el || spinning) return;
    dragged = +el.dataset.colour;
    event.dataTransfer.effectAllowed='copy';
    event.dataTransfer.setData('text/plain','Colour '+number(dragged));
  });
  function endDrag() {
    dragged = undefined;
    map.querySelectorAll('.ss-over').forEach(el=>el.classList.remove('ss-over'));
  }
  root.addEventListener('dragend',endDrag);
  map.addEventListener('dragover',event=>{
    const el = event.target.closest('[data-slot]');
    if (!el || !validID(dragged)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect='copy';
    el.classList.add('ss-over');
  });
  map.addEventListener('dragleave',event=>event.target.closest('[data-slot]')?.classList.remove('ss-over'));
  map.addEventListener('drop',event=>{
    const el = event.target.closest('[data-slot]');
    if (!el || !validID(dragged)) return;
    event.preventDefault();
    selected = dragged;
    endDrag();
    paint(el.dataset.slot);
  });

  // Leave the solver untouched while the visitor is reading the tutorial.
  function start() {
    if (!dropdown.open || root.hidden || ready) return;
    ready = true;
    photo.addEventListener('error', () => { $('.ss-stage').classList.add('ss-unavailable'); });
    photo.addEventListener('load', () => { $('.ss-stage').classList.remove('ss-unavailable'); });
    photo.src = frame(0);
    $('.ss-colours').innerHTML = palette.map(id=>
      `<button type="button" draggable="true" data-colour="${id}" aria-label="Colour ${number(id)}"
        style="--swatch:${swatches[id]};--number:${ink(id)}">
        <img alt="" draggable="false" src="${source('ES-'+number(id))}" width="1024" height="1024">
        <b>${number(id)}</b>
      </button>`).join('');
    if (!motion.matches) for (let i=0;i<=8;i++) {
      const img = new Image();
      img.src = frame(i);
      images.push(img);
    }
    render();
  }
  dropdown.addEventListener('toggle',start);
  dropdown.querySelector('#omgo-solver-tab').addEventListener('click',start);
  start();
  dropdown.addEventListener('toggle', () => {
    if (!dropdown.open) document.documentElement.classList.remove('ss-in-view');
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      document.documentElement.classList.toggle('ss-in-view',entry.isIntersecting && dropdown.open);
    },{rootMargin:'0px 0px -48px 0px'}).observe(root);
  }
})();

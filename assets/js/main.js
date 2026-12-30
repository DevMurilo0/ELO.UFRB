(() => {
  "use strict";
  // Ative somente quando a assinatura de navegação voltar a ser necessária.
  const PAGE_TRANSITIONS_ENABLED = true;
  document.documentElement.classList.add("js-enabled");
  document.documentElement.classList.toggle(
    "transition-enabled",
    PAGE_TRANSITIONS_ENABLED,
  );
  if (!PAGE_TRANSITIONS_ENABLED) {
    document.documentElement.classList.remove(
      "transition-leaving",
      "transition-arrival",
      "transition-reveal",
    );
    try {
      sessionStorage.removeItem("elo-transition");
    } catch {}
  }
  const header = document.querySelector(".site-header");
  const updateHeader = () =>
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  updateHeader();
  addEventListener("scroll", updateHeader, { passive: true });
  // The landing section fills the actual space below the responsive header.
  const measureHeader = () => document.documentElement.style.setProperty(
    "--site-header-height", `${header.getBoundingClientRect().height}px`,
  );
  measureHeader();
  if ("ResizeObserver" in window) new ResizeObserver(measureHeader).observe(header);
  else addEventListener("resize", measureHeader, { passive: true });
  const button = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");
  const backdrop = document.querySelector(".menu-backdrop");
  const desktop = matchMedia("(min-width: 1181px)");

  if (button && nav && backdrop) {
    let menuOpen = button.getAttribute("aria-expanded") === "true";

    const syncMenuAccessibility = () => {
      nav.inert = !desktop.matches && !menuOpen;
      button.setAttribute("aria-label", menuOpen ? "Fechar menu" : "Abrir menu");
    };

    const resetMenu = (focus = false) => {
      menuOpen = false;
      button.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      document.documentElement.classList.remove("menu-open");
      syncMenuAccessibility();
      if (focus) button.focus({ preventScroll: true });
    };

    const openMenu = () => {
      if (desktop.matches || menuOpen) return;
      menuOpen = true;
      button.setAttribute("aria-expanded", "true");
      nav.classList.add("is-open");
      document.documentElement.classList.add("menu-open");
      syncMenuAccessibility();
    };

    const closeMenu = (focus = false) => {
      if (!menuOpen) return;
      resetMenu(focus);
    };

    button.addEventListener("click", () => {
      if (menuOpen) closeMenu(false);
      else openMenu();
    });

    backdrop.addEventListener("click", () => closeMenu(true));

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuOpen) {
        event.preventDefault();
        closeMenu(true);
      }
    });

    desktop.addEventListener("change", () => resetMenu(false));
    syncMenuAccessibility();
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const transitionKey = "elo-transition";
  if (
    PAGE_TRANSITIONS_ENABLED &&
    document.documentElement.classList.contains("transition-arrival")
  ) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.documentElement.classList.add("transition-reveal"),
      ),
    );
    setTimeout(() => {
      document.documentElement.classList.remove(
        "transition-arrival",
        "transition-reveal",
      );
      try {
        sessionStorage.removeItem(transitionKey);
      } catch {}
    }, 620);
  }

  document.addEventListener("click", (event) => {
    if (!PAGE_TRANSITIONS_ENABLED) return;
    const anchor = event.target.closest("a[href]");
    if (
      !anchor ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      reducedMotion.matches ||
      anchor.hasAttribute("download") ||
      anchor.target === "_blank"
    )
      return;

    const destination = new URL(anchor.href, location.href);
    const samePage =
      destination.pathname === location.pathname &&
      destination.search === location.search;
    if (
      destination.origin !== location.origin ||
      destination.protocol !== location.protocol ||
      destination.pathname.toLowerCase().endsWith(".pdf") ||
      samePage
    )
      return;

    event.preventDefault();
    document.documentElement.classList.add("transition-leaving");
    try {
      sessionStorage.setItem(transitionKey, "1");
    } catch {}
    setTimeout(() => location.assign(destination.href), 440);
  });

  addEventListener("pageshow", (event) => {
    if (event.persisted) {
      document.documentElement.classList.remove(
        "transition-leaving",
        "transition-arrival",
        "transition-reveal",
      );
      try {
        sessionStorage.removeItem(transitionKey);
      } catch {}
    }
  });

  // Preserve vertical source art in a 16:9 frame without stretching or cropping it.
  for (const picture of document.querySelectorAll(".founder-media .video-thumbnail picture")) {
    const image = picture.querySelector("img");
    if (!image || Number(image.getAttribute("width")) / Number(image.getAttribute("height")) >= 1.5) continue;
    picture.classList.add("portrait-poster");
    const source = image.getAttribute("src");
    if (source && source.startsWith("/assets/")) picture.style.setProperty("--poster-background", 'url("' + source + '")');
  }
  for (const image of document.querySelectorAll("[data-press-image] img")) {
    const hideMissing = () => { image.closest("figure").hidden = true; };
    image.addEventListener("error", hideMissing);
    if (image.complete && !image.naturalWidth) hideMissing();
  }
  const remotePreviews = [...document.querySelectorAll(".video-remote-preview")];
  const upgradePreview = image => {
    if (image.dataset.upgraded) return;
    image.dataset.upgraded = "1";
    const candidate = new Image();
    candidate.onload = () => {
      if (candidate.naturalWidth >= 640) {
        image.src = candidate.src;
        image.hidden = false;
      }
    };
    candidate.src = image.src.replace(/hqdefault\.jpg$/, "maxresdefault.jpg");
  };
  for (const image of remotePreviews) {
    const checkPreview = () => {
      if (image.complete && image.naturalWidth <= 120) image.hidden = true;
    };
    image.addEventListener("error", () => { image.hidden = true; });
    image.addEventListener("load", checkPreview);
    checkPreview();
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        upgradePreview(entry.target);
        observer.unobserve(entry.target);
      }
    }, {rootMargin:"300px"});
    remotePreviews.forEach(image => observer.observe(image));
  } else remotePreviews.forEach(upgradePreview);
  const videoPlayers = [...document.querySelectorAll("[data-video]")];
  let videoConnectionsWarmed = false;
  const warmVideoConnections = () => {
    if (videoConnectionsWarmed || !videoPlayers.length) return;
    videoConnectionsWarmed = true;
    for (const href of ["https://www.youtube-nocookie.com", "https://i.ytimg.com"]) {
      const node = document.createElement("link");
      node.rel = "preconnect";
      node.href = href;
      node.crossOrigin = "anonymous";
      document.head.append(node);
    }
  };
  for (const player of videoPlayers) {
    const videoId = player.dataset.video;
    if (videoId && !player.querySelector("img")) {
      player.style.setProperty(
        "--video-poster",
        `url("https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg")`,
      );
    }
  }
  if ("requestIdleCallback" in window)
    requestIdleCallback(warmVideoConnections, { timeout: 1400 });
  else setTimeout(warmVideoConnections, 650);
  if ("IntersectionObserver" in window && videoPlayers.length) {
    const videoObserver = new IntersectionObserver(
      (entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          warmVideoConnections();
          observer.disconnect();
        }
      },
      { rootMargin: "450px" },
    );
    videoPlayers.forEach((player) => videoObserver.observe(player));
  }

  document.addEventListener("click", (event) => {
    const videoButton = event.target.closest(".video-load");
    if (!videoButton) return;
    const player = videoButton.closest("[data-video]");
    if (!player) return;
    warmVideoConnections();
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(player.dataset.video)}?autoplay=1&rel=0`;
    iframe.title = player.dataset.videoTitle || "Vídeo";
    iframe.loading = "eager";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    const preview = [...player.children];
    videoButton.disabled = true;
    videoButton.setAttribute("aria-label", "Carregando " + iframe.title);
    player.classList.add("is-loading");
    player.setAttribute("aria-busy", "true");
    iframe.addEventListener("load", () => {
      preview.forEach((node) => node.remove());
      player.classList.remove("is-loading");
      player.classList.add("is-loaded");
      player.setAttribute("aria-busy", "false");
      iframe.focus();
    }, { once: true });
    player.append(iframe);
  });

  const hero = document.querySelector(".hero-centered");
  const entry = document.querySelector(".elo-entry");

  // Internal navigation keeps the existing page transition, including returns home.
  const internalArrival = document.documentElement.classList.contains("transition-arrival");
  if (entry && hero && !internalArrival && !location.hash && window.scrollY < 18 && !reducedMotion.matches && "animate" in Element.prototype) {
    const duration = 2000;
    const circles = [...hero.querySelectorAll(".hero-orbits i")];
    const markers = [...entry.querySelectorAll(".elo-entry-ball")];
    const heroCopy = [...hero.querySelectorAll(".hero-center-copy > *")];
    const animations = [];
    let flights = [];
    let finalOpacities;
    let lastGeometry;
    let finished = false;
    let resizeFrame;
    let observer;
    const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const smoother = (t) => {
      t = Math.max(0, Math.min(1, t));
      return t ** 3 * (t * (t * 6 - 15) + 10);
    };
    const mix = (a, b, t) => a + (b - a) * t;
    document.documentElement.classList.add("elo-entry-running");
    hero.classList.add("hero-awaiting-pointer");
    heroCopy.forEach((node) => node.classList.add("hero-entry-copy"));
    circles.forEach((node) => { node.style.visibility = "hidden"; });
    header.style.opacity = "0";

    const finish = () => {
      if (finished) return;
      finished = true;
      observer?.disconnect();
      cancelAnimationFrame(resizeFrame);
      removeEventListener("resize", queueMeasure);
      removeEventListener("scroll", queueMeasure);
      window.visualViewport?.removeEventListener("resize", queueMeasure);
      window.visualViewport?.removeEventListener("scroll", queueMeasure);
      removeEventListener("pagehide", finish);
      removeEventListener("pointerdown", finish);
      removeEventListener("keydown", finish);
      removeEventListener("wheel", finish);
      removeEventListener("touchstart", finish);
      reducedMotion.removeEventListener("change", onMotionChange);
      animations.forEach((animation) => animation.cancel());
      circles.forEach((node) => { node.style.visibility = ""; });
      header.style.opacity = "";
      heroCopy.forEach((node) => node.classList.remove("hero-entry-copy"));
      entry.remove();
      document.documentElement.classList.remove("elo-entry-running");
      // A stationary mouse must not trigger an extra scale at the handoff.
      hero.addEventListener("pointermove", () => hero.classList.remove("hero-awaiting-pointer"),
        { once: true, passive: true });
    };
    const onMotionChange = () => { if (reducedMotion.matches) finish(); };

    // Read LAST without cancelling the current transforms (also works during resize).
    const getEntryCenter = () => {
      // Keep the constellation in the visible hero, even when the header changes height.
      const bounds = hero.getBoundingClientRect();
      return {
        x: bounds.left + bounds.width / 2,
        y: (Math.max(0, bounds.top) + Math.min(bounds.bottom, innerHeight)) / 2,
      };
    };
    const measure = () => {
      const center = getEntryCenter();
      return circles.map((node, index) => {
        const first = markers[index].getBoundingClientRect();
        const last = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        const matrix = new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform);
        return {
          x: last.left + last.width / 2 - matrix.m41,
          y: last.top + last.height / 2 - matrix.m42,
          width: parseFloat(style.width), height: parseFloat(style.height),
          firstX: center.x, firstY: center.y,
          firstWidth: first.width, firstHeight: first.height,
          opacity: finalOpacities?.[index] ?? Number(style.opacity),
        };
      });
    };
    const pose = (geometry, index, t) => {
      const radius = Math.max(68, Math.min(124, innerWidth * .16));
      const dx = geometry.x - geometry.firstX;
      const dy = geometry.y - geometry.firstY;
      const targetAngle = Math.atan2(dy, dx);
      // Let rotation, travel and growth overlap almost to the end. Cubic
      // landing curves keep visible momentum during the last few frames,
      // then arrive at the resting layout with zero velocity.
      const turn = smoother(t / (.78 + index * .025));
      const angle = targetAngle - Math.PI * 2 * 1.04 * (1 - turn);
      const opening = mix(.50, 1.06, smooth(t / .33));
      const spread = smooth((t - .34) / .66);
      const distance = mix(radius * opening, Math.hypot(dx, dy), spread);
      const smallSize = geometry.firstWidth * mix(.38, 1.08, smooth(t / .42));
      const growth = smooth((t - .39) / .61);
      return {
        x: geometry.firstX + Math.cos(angle) * distance,
        y: geometry.firstY + Math.sin(angle) * distance,
        width: mix(smallSize, geometry.width, growth),
        height: mix(smallSize, geometry.height, growth),
      };
    };
    const keyframes = (geometry, index, from = 0, current) => {
      const firstPose = pose(geometry, index, from);
      return Array.from({ length: 121 }, (_, step) => {
        const fraction = step / 120;
        const t = mix(from, 1, fraction);
        const point = pose(geometry, index, t);
        if (step === 120) {
          // Exact CSS rest state: no fractional transform or opacity change
          // when the Web Animations effects are released.
          return { offset: 1, transform: "none", opacity: geometry.opacity };
        }
        if (current) {
          // Preserve the visible position and decay the resize correction smoothly.
          const correction = 1 - smooth(fraction);
          for (const key of ["x", "y", "width", "height"])
            point[key] += (current[key] - firstPose[key]) * correction;
        }
        return {
          offset: fraction,
          transform: `translate3d(${point.x - geometry.x}px, ${point.y - geometry.y}px, 0) scale(${point.width / geometry.width}, ${point.height / geometry.height})`,
          opacity: geometry.opacity * smooth(t / .12),
        };
      });
    };
    const queueMeasure = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        if (finished || !flights.length) return;
        const now = Number(animations[0].currentTime || 0);
        if (now >= duration) return;
        const current = circles.map((node) => {
          const r = node.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height };
        });
        const geometry = measure();
        // The observer fires on setup and font loading even if nothing
        // moved. Don't restart the flight for those notifications.
        const changed = geometry.some((item, index) =>
          ["x", "y", "width", "height", "firstX", "firstY", "firstWidth", "firstHeight"]
            .some((key) => Math.abs(item[key] - lastGeometry[index][key]) > .5));
        if (!changed) return;
        lastGeometry = geometry;
        flights.forEach((animation, index) => {
          animation.effect.setKeyframes(keyframes(geometry[index], index, now / duration, current[index]));
          animation.effect.updateTiming({ duration: duration - now });
          animation.startTime = animations[0].startTime + now;
        });
      });
    };
    requestAnimationFrame(() => {
      if (finished) return;
      if (reducedMotion.matches) { finish(); return; }
      const geometry = measure();
      lastGeometry = geometry;
      finalOpacities = geometry.map((item) => item.opacity); // All layout reads precede all animation writes.
      const backdrop = entry.animate([
        { opacity: 1, offset: 0 },
        { opacity: 1, offset: .28 },
        { opacity: .55, offset: .55 },
        { opacity: 0, offset: .80 },
        { opacity: 0, offset: 1 },
      ], { duration, fill: "both" });
      animations.push(backdrop);
      flights = circles.map((node, index) => {
        // Easing is sampled into the curved path, not a linear orbital motion.
        const animation = node.animate(keyframes(geometry[index], index), { duration, fill: "both" });
        node.style.visibility = "";
        animations.push(animation);
        return animation;
      });
      const reveal = (node, delay, rise = 0, revealDuration = 640) => {
        animations.push(node.animate([
          { opacity: 0, transform: `translate3d(0, ${rise}px, 0)` },
          { opacity: 1, transform: "translate3d(0, 0, 0)" },
        ], { duration: revealDuration, delay, fill: "both", easing: "cubic-bezier(.16,1,.3,1)" }));
      };
      // Let navigation and text appear while the circles are still in motion.
      // Opacity only on the header, so its fixed menu does not become contained.
      animations.push(header.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: 460, delay: 300, fill: "both", easing: "ease-out" }));
      heroCopy.forEach((node, index) => reveal(node, 670 + index * 105, index === 1 ? 32 : 21));
      const startTime = document.timeline.currentTime;
      animations.forEach((animation) => { animation.startTime = startTime; });
      backdrop.finished.then(finish).catch(() => {});
      observer = new ResizeObserver(queueMeasure);
      observer.observe(hero);
      circles.forEach((circle) => observer.observe(circle));
      addEventListener("resize", queueMeasure, { passive: true });
      addEventListener("scroll", queueMeasure, { passive: true });
      window.visualViewport?.addEventListener("resize", queueMeasure, { passive: true });
      window.visualViewport?.addEventListener("scroll", queueMeasure, { passive: true });
      addEventListener("pagehide", finish, { once: true });
      reducedMotion.addEventListener("change", onMotionChange);
      // Never delay a user's first action to complete the animation.
      for (const type of ["pointerdown", "keydown", "wheel", "touchstart"])
        addEventListener(type, finish, { once: true, passive: true });
      // Fonts may settle later; retarget without delaying the introduction.
      document.fonts?.ready.then(() => { if (!finished) queueMeasure(); });
    });
  } else {
    entry?.remove();
  }

  const archive = document.querySelector("[data-archive]");
  const form = archive?.querySelector("[data-filters]");
  if (form) {
    const search = form.elements.q;
    const type = form.elements.tipo;
    const entries = [...archive.querySelectorAll("[data-entry]")];
    const status = archive.querySelector("[data-search-status]");
    const empty = archive.querySelector("[data-no-results]");
    const normalize = (value) =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");
    const update = () => {
      const query = normalize(search.value.trim());
      let count = 0;
      for (const entry of entries) {
        const visible =
          (!type.value || entry.dataset.type === type.value) &&
          query
            .split(/\s+/)
            .every((term) => normalize(entry.dataset.search).includes(term));
        entry.hidden = !visible;
        if (visible) count++;
      }
      for (const group of archive.querySelectorAll('[data-archive-group]')) {
        group.hidden = ![...group.querySelectorAll('[data-entry]')].some(entry => !entry.hidden);
      }
      status.textContent = `${count} ${count === 1 ? "item encontrado" : "itens encontrados"}`;
      empty.hidden = count > 0;
      const url = new URL(location.href);
      search.value.trim()
        ? url.searchParams.set("q", search.value.trim())
        : url.searchParams.delete("q");
      type.value
        ? url.searchParams.set("tipo", type.value)
        : url.searchParams.delete("tipo");
      history.replaceState(null, "", url);
    };
    const restore = () => {
      const params = new URLSearchParams(location.search);
      search.value = params.get("q") || "";
      type.value = [...type.options].some((o) => o.value === params.get("tipo"))
        ? params.get("tipo")
        : "";
      update();
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      update();
    });
    search.addEventListener("input", update);
    type.addEventListener("change", update);
    archive.querySelector("[data-reset]").addEventListener("click", () => {
      form.reset();
      update();
      search.focus();
    });
    window.addEventListener("popstate", restore);
    restore();
  }

  if (
    "IntersectionObserver" in window &&
    !reducedMotion.matches
  ) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal");
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.12 },
    );
    document
      .querySelectorAll(".section-heading, .network-section-grid, .about-grid")
      .forEach((element) => observer.observe(element));
  }
})();

/* External video frames are loaded only after an explicit click. */
document.addEventListener("click", function(event) {
  const button = event.target.closest("[data-archive-video]");
  if (!button) return;
  const id = button.dataset.archiveVideo;
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
  const provider = button.dataset.archiveProvider;
  const src = provider === "drive" ? "https://drive.google.com/file/d/" + id + "/preview" : provider === "youtube" ? "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1" : "";
  if (!src) return;
  const frame = document.createElement("iframe");
  frame.title = button.dataset.archiveTitle || "Vídeo do acervo";
  frame.src = src;
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  button.closest(".archive-video-frame").replaceChildren(frame);
  frame.focus();
});

// Busca global e filtros do perfil, carregados sem dependência externa.
import("/assets/js/site-search.mjs").catch(error => console.warn("Busca indisponível", error));

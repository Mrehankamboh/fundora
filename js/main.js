(() => {
  const PLANS = {
    "1-step": {
      target: "10%",
      daily: "5%",
      overall: "10%",
      days: "5",
      split: "80%",
      prices: {
        5000: 60,
        10000: 100,
        25000: 249,
        50000: 399,
        100000: 699,
        200000: 1199,
      },
    },
    "2-step": {
      target: "8% / 5%",
      daily: "5%",
      overall: "10%",
      days: "5",
      split: "80%",
      prices: {
        5000: 49,
        10000: 79,
        25000: 199,
        50000: 329,
        100000: 549,
        200000: 949,
      },
    },
  };

  const sizeLabel = (n) => {
    const map = {
      5000: "$5,000",
      10000: "$10,000",
      25000: "$25,000",
      50000: "$50,000",
      100000: "$100,000",
      200000: "$200,000",
    };
    return map[n] || `$${n}`;
  };

  /* Year */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Load curtain — plays on every hard refresh */
  const curtain = document.getElementById("loadCurtain");
  const body = document.body;
  body.classList.add("is-loading");

  function revealHero() {
    document.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("is-in"));
  }

  window.setTimeout(() => {
    if (!curtain) {
      body.classList.remove("is-loading");
      revealHero();
      return;
    }
    curtain.classList.add("is-done");
    revealHero();
    window.setTimeout(() => {
      body.classList.remove("is-loading");
      curtain.remove();
    }, 1000);
  }, 700);

  /* Mobile nav */
  const toggle = document.getElementById("navToggle");
  const drawer = document.getElementById("navDrawer");
  const scrim = document.getElementById("navScrim");
  const setMenu = (open) => {
    if (!toggle || !drawer) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.hidden = !open;
    if (scrim) scrim.hidden = !open;
  };
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
    if (scrim) scrim.addEventListener("click", () => setMenu(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* Sliding hover pill on desktop links */
  const linkRow = document.querySelector(".nav-links");
  const navPill = document.querySelector(".nav-pill");
  const movePill = (link) => {
    if (!linkRow || !navPill || !link) return;
    const row = linkRow.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    navPill.style.width = `${box.width}px`;
    navPill.style.transform = `translateX(${box.left - row.left}px)`;
    navPill.classList.add("is-on");
    linkRow.querySelectorAll("a").forEach((item) => item.classList.toggle("is-hot", item === link));
  };
  const hidePill = () => {
    if (!navPill || !linkRow) return;
    navPill.classList.remove("is-on");
    linkRow.querySelectorAll("a").forEach((item) => item.classList.remove("is-hot"));
  };
  if (linkRow && navPill) {
    linkRow.querySelectorAll("a").forEach((link) => {
      link.addEventListener("mouseenter", () => movePill(link));
      link.addEventListener("focus", () => movePill(link));
    });
    linkRow.addEventListener("mouseleave", hidePill);
    linkRow.addEventListener("focusout", (e) => {
      if (!linkRow.contains(e.relatedTarget)) hidePill();
    });
  }

  /* Challenges planner */
  let type = "1-step";
  let size = 25000;

  const planner = document.getElementById("planner");
  const typeBtns = document.querySelectorAll(".seg-btn");
  const sizeBtns = document.querySelectorAll(".chip");
  const summaryType = document.getElementById("summaryType");
  const summaryPrice = document.getElementById("summaryPrice");
  const ruleTarget = document.getElementById("ruleTarget");
  const ruleDaily = document.getElementById("ruleDaily");
  const ruleOverall = document.getElementById("ruleOverall");
  const ruleDays = document.getElementById("ruleDays");
  const ruleSplit = document.getElementById("ruleSplit");
  const buyChallenge = document.getElementById("buyChallenge");
  const metricTargetName = document.getElementById("metricTargetName");
  const metricTarget = document.getElementById("metricTarget");
  const metricDaily = document.getElementById("metricDaily");
  const metricOverall = document.getElementById("metricOverall");
  const metricDays = document.getElementById("metricDays");

  const typeLabel = (t) => (t === "1-step" ? "1-Step" : "2-Step");

  function pulse() {
    if (!planner) return;
    planner.classList.remove("is-pulse");
    void planner.offsetWidth;
    planner.classList.add("is-pulse");
    window.setTimeout(() => planner.classList.remove("is-pulse"), 450);
  }

  function render() {
    if (!summaryType || !summaryPrice) return;
    const plan = PLANS[type];
    const price = plan.prices[size];
    summaryType.textContent = `${typeLabel(type)} · ${sizeLabel(size)}`;
    summaryPrice.textContent = price.toLocaleString("en-US");
    ruleTarget.textContent = plan.target;
    ruleDaily.textContent = plan.daily;
    ruleOverall.textContent = plan.overall;
    ruleDays.textContent = plan.days;
    ruleSplit.textContent = plan.split;
    /* The summary shows the rules in percent, this row shows them in dollars. */
    const dollars = (pct) => money((size * parseFloat(pct)) / 100);
    const [first, second] = plan.target.match(/[\d.]+/g);
    const put = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    if (metricTargetName) metricTargetName.textContent = second ? "Phase 1 target" : "Profit target";
    if (metricTarget) metricTarget.textContent = dollars(first);
    put("pathNoteOne", `Reach ${first}%`);
    const pathTwo = document.getElementById("pathTwo");
    if (pathTwo) pathTwo.hidden = !second;
    if (second) {
      put("metricTargetTwo", dollars(second));
      put("pathNoteTwo", `Reach ${second}%`);
    }
    put("pathFunded", money(size));
    put("pathSplit", `You keep ${plan.split}`);
    sizeBtns.forEach((b) => {
      const fee = b.querySelector(".chip-fee");
      if (fee) fee.textContent = `${money(plan.prices[b.dataset.size])} fee`;
    });
    if (metricDaily) metricDaily.textContent = dollars(plan.daily);
    if (metricOverall) metricOverall.textContent = dollars(plan.overall);
    if (metricDays) metricDays.textContent = plan.days;
    /* The chosen plan follows the visitor through sign-up to checkout. */
    if (buyChallenge) {
      buyChallenge.href = `register.html?next=${encodeURIComponent(`/portal/checkout.html?type=${type}&size=${size}`)}`;
    }
    renderEvalCard(plan, price);
    pulse();
  }

  /* Hero evaluation card */
  const evalCard = document.getElementById("evalCard");
  const evalTypeBtns = evalCard ? evalCard.querySelectorAll("[data-type]") : [];
  const evalSizeBtns = evalCard ? evalCard.querySelectorAll("[data-size]") : [];
  /* An illustration, not trader data: share of the target reached after each day. */
  const EXAMPLE_PATH = [0, 0.1, 0.05, 0.2, 0.33, 0.25, 0.37, 0.54, 0.47, 0.65, 0.8, 0.76, 1];
  const PLOT_TOP = 14;
  const PLOT_BOTTOM = -11.5;
  const plotY = (pct) => ((PLOT_TOP - pct) / (PLOT_TOP - PLOT_BOTTOM)) * 100;
  const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
  let evalPoints = [];

  function showEvalPoint(index) {
    const point = evalPoints[index];
    const dot = document.getElementById("evalDot");
    if (!point || !dot) return;
    dot.style.left = `${point.x}%`;
    dot.style.top = `${point.y}%`;
  }

  function renderEvalCard(plan, price) {
    if (!evalCard) return;
    const set = (id, text) => {
      document.getElementById(id).textContent = text;
    };
    const targets = plan.target.match(/[\d.]+/g).map(Number);
    const target = targets[0];
    const floor = -parseFloat(plan.overall);
    const share = (pct) => money((size * pct) / 100);

    evalPoints = EXAMPLE_PATH.map((part, day) => ({
      day,
      x: (day / (EXAMPLE_PATH.length - 1)) * 100,
      y: plotY(part * target),
      balance: size * (1 + (part * target) / 100),
    }));
    const line = evalPoints.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("");
    const base = plotY(0).toFixed(2);
    document.getElementById("evalLine").setAttribute("d", line);
    document.getElementById("evalArea").setAttribute("d", `${line}L100 ${base}L0 ${base}Z`);
    document.getElementById("evalTargetLevel").style.top = `${plotY(target)}%`;
    document.getElementById("evalStartLevel").style.top = `${plotY(0)}%`;
    document.getElementById("evalFloorLevel").style.top = `${plotY(floor)}%`;
    showEvalPoint(evalPoints.length - 1);

    set("evalPhase", targets.length > 1 ? `Phase 1 of 2. Phase 2 target: ${targets[1]}%` : "One phase, then funded");
    set("evalReadout", "Example path");
    set("evalTargetName", `${targets.length > 1 ? "Phase 1 target" : "Profit target"}, ${target}%`);
    set("evalTarget", money(size * (1 + target / 100)));
    set("evalStart", money(size));
    set("evalFloor", money(size * (1 + floor / 100)));
    set("evalDaily", share(parseFloat(plan.daily)));
    set("evalDays", plan.days);
    set("evalSplit", plan.split);
    set("evalPrice", money(price));
  }

  const evalPlot = document.getElementById("evalPlot");
  if (evalPlot) {
    evalPlot.addEventListener("pointermove", (e) => {
      const rect = evalPlot.getBoundingClientRect();
      const part = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const index = Math.round(part * (evalPoints.length - 1));
      const point = evalPoints[index];
      if (!point) return;
      showEvalPoint(index);
      document.getElementById("evalReadout").textContent = `Example day ${point.day}: ${money(point.balance)}`;
    });
    evalPlot.addEventListener("pointerleave", () => {
      showEvalPoint(evalPoints.length - 1);
      document.getElementById("evalReadout").textContent = "Example path";
    });
  }

  function applyLivePrices(rows) {
    if (!Array.isArray(rows) || !rows.length) return;
    rows.forEach((row) => {
      const name = String(row.challengeName || row.challenge_name || "")
        .trim()
        .toLowerCase();
      const accountSize = Number(row.accountSize != null ? row.accountSize : row.account_size);
      const price = Number(row.price);
      if (!Number.isFinite(accountSize) || !Number.isFinite(price)) return;
      let key = "";
      if (name.includes("1")) key = "1-step";
      else if (name.includes("2")) key = "2-step";
      if (!key || !PLANS[key]) return;
      PLANS[key].prices[accountSize] = price;
    });
    render();
  }

  fetch("/api/prices", { credentials: "same-origin" })
    .then((r) => r.json())
    .then((data) => {
      if (data && data.ok) applyLivePrices(data.prices);
    })
    .catch(() => {
      /* keep seeded PLANS fallback */
    });

  /* The hero card and the planner share one selection. */
  function select(nextType, nextSize) {
    type = nextType;
    size = nextSize;
    typeBtns.forEach((b) => {
      const on = b.dataset.type === type;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    sizeBtns.forEach((b) => {
      const on = Number(b.dataset.size) === size;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    evalTypeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === type)));
    evalSizeBtns.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.size) === size)));
    render();
  }

  [...typeBtns, ...evalTypeBtns].forEach((btn) => {
    btn.addEventListener("click", () => select(btn.dataset.type, size));
  });

  [...sizeBtns, ...evalSizeBtns].forEach((btn) => {
    btn.addEventListener("click", () => select(type, Number(btn.dataset.size)));
  });

  /* Program cards open the planner with that choice made. */
  document.querySelectorAll("[data-pick-type], [data-pick-size]").forEach((card) => {
    card.addEventListener("click", () => {
      select(card.dataset.pickType || type, Number(card.dataset.pickSize) || size);
    });
  });

  render();

  /* Smooth in-page anchors (no jump under sticky nav) */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerOffset = () => {
    const header = document.querySelector(".site-header");
    if (!header) return 88;
    return Math.round(header.getBoundingClientRect().bottom) + 12;
  };

  function smoothScrollTo(target) {
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      smoothScrollTo(target);
      history.pushState(null, "", id);
    });
  });

  if (location.hash) {
    const hashTarget = document.querySelector(location.hash);
    if (hashTarget) {
      window.setTimeout(() => smoothScrollTo(hashTarget), 80);
    }
  }

  /* Traders: a name or an arrow brings that card to the front of the stack. */
  const deck = document.getElementById("deck");
  if (deck) {
    const cards = [...deck.querySelectorAll(".deck-card")];
    let front = 0;
    const bring = (index) => {
      front = (index + cards.length) % cards.length;
      cards.forEach((card, i) => {
        const depth = (i - front + cards.length) % cards.length;
        card.dataset.depth = String(depth);
        card.querySelector(".deck-top").setAttribute("aria-expanded", String(depth === 0));
      });
    };
    cards.forEach((card, i) => card.querySelector(".deck-top").addEventListener("click", () => bring(i)));
    document.querySelectorAll("[data-deck-step]").forEach((btn) => {
      btn.addEventListener("click", () => bring(front + Number(btn.dataset.deckStep)));
    });
  }

  /* Reward cards never stop: under the mouse they ease to a slower pace, then pick up again. */
  const rewardRow = document.querySelector(".reward-run-row");
  const rewardRun = rewardRow?.querySelector(".reward-run-track").getAnimations?.()[0];
  if (rewardRun) {
    let pace = 1;
    let goal = 1;
    let frame = 0;
    const ease = () => {
      pace += (goal - pace) * 0.1;
      if (Math.abs(goal - pace) < 0.01) pace = goal;
      rewardRun.updatePlaybackRate(pace);
      frame = pace === goal ? 0 : requestAnimationFrame(ease);
    };
    const paceTo = (next) => (e) => {
      if (e.pointerType !== "mouse") return;
      goal = next;
      if (!frame) frame = requestAnimationFrame(ease);
    };
    rewardRow.addEventListener("pointerenter", paceTo(0.3));
    rewardRow.addEventListener("pointerleave", paceTo(1));
  }

  /* Scroll reveal animations */
  const animNodes = document.querySelectorAll(
    ".fade-up, .fade-left, .fade-right, .scale-in, .section-head, .challenges-head, .faq-intro-copy, .stat, .platform, .proof-item"
  );
  animNodes.forEach((el) => {
    if (!el.classList.contains("fade-up") &&
        !el.classList.contains("fade-left") &&
        !el.classList.contains("fade-right") &&
        !el.classList.contains("scale-in") &&
        !el.classList.contains("reveal")) {
      el.classList.add("fade-up");
    }
  });

  if (!reduceMotion && "IntersectionObserver" in window && animNodes.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    animNodes.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 6) * 0.05}s`;
      io.observe(el);
    });
  } else {
    animNodes.forEach((el) => el.classList.add("is-in"));
  }

  document.querySelectorAll(".spot-card").forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.08}s`;
  });

  if (!reduceMotion) {
    document.querySelectorAll(".spot-face").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.setProperty("--ry", `${((px - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* FAQ open and close */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const summary = item.querySelector("summary");
    const body = item.querySelector(".faq-a");
    if (!summary || !body) return;
    let token = 0;
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const my = ++token;
      if (body._faqAnim) body._faqAnim.cancel();
      if (reduceMotion) {
        item.classList.remove("is-closing");
        item.open = !item.open;
        body.style.height = "";
        return;
      }
      const current = body.getBoundingClientRect().height;
      const shouldClose = item.open && !item.classList.contains("is-closing");
      const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
      if (shouldClose) {
        item.classList.add("is-closing");
        const from = Math.max(current, body.scrollHeight);
        body.style.height = from + "px";
        const anim = body.animate(
          [{ height: from + "px" }, { height: "0px" }],
          { duration: 480, easing: ease, fill: "forwards" }
        );
        body._faqAnim = anim;
        const settle = () => {
          if (my !== token) return;
          token += 1;
          anim.cancel();
          item.open = false;
          item.classList.remove("is-closing");
          body.style.height = "";
        };
        anim.onfinish = settle;
        window.setTimeout(settle, 520);
        return;
      }
      item.classList.remove("is-closing");
      item.open = true;
      body.style.height = "auto";
      const full = Math.max(body.scrollHeight, current);
      body.style.height = current + "px";
      const anim = body.animate(
        [{ height: current + "px" }, { height: full + "px" }],
        { duration: 480, easing: ease, fill: "forwards" }
      );
      body._faqAnim = anim;
      const settle = () => {
        if (my !== token) return;
        token += 1;
        anim.cancel();
        body.style.height = "auto";
      };
      anim.onfinish = settle;
      window.setTimeout(settle, 520);
    });
  });

  /* Navbar scroll state */
  const header = document.querySelector(".site-header");
  let ticking = false;
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
    if (toggle && window.innerWidth > 1100) setMenu(false);
    ticking = false;
  };
  onScrollHeader();
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScrollHeader);
    },
    { passive: true }
  );
})();

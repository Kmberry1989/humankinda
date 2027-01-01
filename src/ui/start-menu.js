const STEPS = [
  { mode: "build", title: "Make a little space", note: "Draw a wall. Add a door when it feels right." },
  { mode: "furnish", title: "Make it yours", note: "Choose a few pieces for your home." },
  { mode: "live", title: "Meet your household", note: "Switch to Live whenever you’re ready." },
];

export function createStartMenu() {
  let root;
  let open = true;
  let step = -1;
  let mounted = false;
  let launch;
  let wasRunning = null;
  const game = () => window.hkSandbox;
  const hasSave = () => Boolean(localStorage.getItem("plumbob_autosave") || localStorage.getItem("plumbob_saves"));

  function pauseForMenu() {
    const g = game();
    if (wasRunning !== null || typeof g?.isRunning !== "boolean") return;
    wasRunning = g.isRunning;
    if (wasRunning) g.setRunning(false);
  }
  function resumeFromMenu() {
    const g = game();
    if (wasRunning !== null && g) g.setRunning(wasRunning);
    wasRunning = null;
  }

  function ensure() {
    const header = document.querySelector("header");
    if (header && !document.getElementById("hk-main-menu-launch")) {
      launch = document.createElement("button");
      launch.id = "hk-main-menu-launch";
      launch.className = "hk-menu-launch";
      launch.type = "button";
      launch.textContent = "⌂";
      launch.setAttribute("aria-label", "Open main menu");
      launch.title = "Main menu";
      launch.addEventListener("click", showMenu);
      const brand = header.querySelector("span.font-extrabold");
      if (brand) brand.after(launch); else header.prepend(launch);
    }
    let created = false;
    if (!root?.isConnected) {
      created = true;
      root = document.createElement("section");
      root.id = "hk-start-screen";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-label", "humankinda main menu");
      document.body.append(root);
      root.addEventListener("click", handleClick);
      render();
    } else if (created) {
      render();
    }
  }

  function showMenu() { pauseForMenu(); open = true; step = -1; render(); root.querySelector("button")?.focus(); }
  function closeMenu() { open = false; step = -1; render(); resumeFromMenu(); launch?.focus(); }
  function beginTour() {
    step = 0;
    open = false;
    game()?.setMode("build");
    resumeFromMenu();
    render();
  }
  function skipTour() { step = -1; open = false; render(); resumeFromMenu(); launch?.focus(); }
  function nextStep() {
    if (step >= STEPS.length - 1) { skipTour(); return; }
    step += 1;
    game()?.setMode(STEPS[step].mode);
    render();
  }

  function render() {
    if (!root) return;
    root.hidden = !open && step < 0;
    if (root.hidden) return;
    if (open) {
      const continueButton = hasSave() ? `<button type="button" class="hk-start-continue" data-action="continue">Continue your life</button>` : "";
      root.innerHTML = `<div class="hk-start-card"><img class="hk-start-logo" src="./assets/humankinda-mark.png" alt=""><div class="hk-start-brand">humankinda</div><p class="hk-start-tagline">A little life, your way.</p><div class="hk-start-actions"><button type="button" class="hk-start-primary" data-action="tour">Show me around</button><button type="button" class="hk-start-secondary" data-action="play">Explore freely</button>${continueButton}</div><span class="hk-start-foot">Your world. Your pace.</span></div>`;
    } else {
      const current = STEPS[step];
      root.innerHTML = `<article class="hk-tour-card" aria-live="polite"><div class="hk-tour-top"><span>QUICK TOUR · ${step + 1} / ${STEPS.length}</span><button type="button" class="hk-tour-close" data-action="skip" aria-label="Skip tour">×</button></div><h2>${current.title}</h2><p>${current.note}</p><div class="hk-tour-actions"><button type="button" class="hk-start-secondary" data-action="skip">Skip tour</button><button type="button" class="hk-start-primary" data-action="next">${step === STEPS.length - 1 ? "Finish" : "Next"}</button></div></article>`;
    }
  }

  function handleClick(event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "tour") beginTour();
    if (action === "play") { game()?.setMode("build"); closeMenu(); }
    if (action === "continue") {
      if (localStorage.getItem("plumbob_autosave")) game()?.restoreAutosave?.();
      else game()?.openLoad?.();
      closeMenu();
    }
    if (action === "next") nextStep();
    if (action === "skip") skipTour();
  }

  function onKeyDown(event) {
    if (event.key === "Escape" && (open || step >= 0)) {
      if (open) closeMenu(); else skipTour();
    }
  }

  return {
    mount() {
      if (mounted) return;
      mounted = true;
      pauseForMenu();
      ensure();
      document.addEventListener("keydown", onKeyDown);
      const observer = new MutationObserver(() => ensure());
      observer.observe(document.documentElement, { childList: true, subtree: true });
    },
  };
}

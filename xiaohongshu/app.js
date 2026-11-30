const byId = (id) => document.getElementById(id);
const types = Object.keys(roster);
const wheel = byId("wheel");
const face = byId("face");
const spin = byId("spin");
const modal = byId("selection");
const sheet = byId("page-shell");
const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)");

let phase = "home";
let typeIndex = -1;
let familyIndex = -1;
let drawnIndex = -1;
let rotation = 0;
let spinning = false;

function selectedType() {
  return types[typeIndex];
}

function selectedFamilies() {
  return roster[selectedType()];
}

function activeLabels() {
  return phase === "family" ? selectedFamilies() : types;
}

function drawActiveWheel() {
  drawWheel(face, activeLabels(), drawnIndex);
}

function showTile(container, tile, label, onReady) {
  if (!tile) return;
  const [source, x, y, size] = tile;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  canvas.width = size;
  canvas.height = size;
  canvas.hidden = true;
  if (label) {
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", label);
  }
  container.appendChild(canvas);
  const image = new Image();
  image.addEventListener("load", () => {
    if (canvas.parentElement !== container) return;
    context.drawImage(image, x, y, size, size, 0, 0, size, size);
    canvas.hidden = false;
    onReady();
  });
  image.addEventListener("error", () => canvas.remove());
  image.src = source;
}

function portrait(container, family) {
  const placeholder = document.createElement("span");
  placeholder.className = "portrait-mark";
  placeholder.textContent = "✦";
  container.textContent = "";
  container.appendChild(placeholder);
  showTile(container, miniAssets.avatars[family], "", () => {
    placeholder.hidden = true;
  });
}

function familyLogo(family) {
  const container = byId("result-logo");
  container.hidden = true;
  container.textContent = "";
  showTile(container, miniAssets.logos[family], `${family}家族徽章`, () => {
    container.hidden = false;
  });
}

function updateProgress() {
  const typeStep = byId("type-step");
  const familyStep = byId("family-step");
  typeStep.removeAttribute("aria-current");
  familyStep.removeAttribute("aria-current");
  typeStep.classList.toggle("done", phase === "family" || phase === "result");
  familyStep.classList.toggle("done", phase === "result");
  if (phase === "type") typeStep.setAttribute("aria-current", "step");
  if (phase === "family") familyStep.setAttribute("aria-current", "step");
}

function clearWheel() {
  rotation = 0;
  drawnIndex = -1;
  face.style.transform = "rotate(0deg)";
  byId("wheel-status").textContent = "";
}

function closePick() {
  modal.hidden = true;
  sheet.removeAttribute("aria-hidden");
  document.body.classList.remove("pick-open");
}

function show(nextPhase) {
  closePick();
  phase = nextPhase;
  clearWheel();
  byId("main").dataset.phase = phase;
  const isHome = phase === "home";
  const isResult = phase === "result";
  byId("home-copy").hidden = !isHome;
  byId("draw-copy").hidden = isHome || isResult;
  byId("arena").hidden = isResult;
  byId("result").hidden = !isResult;
  byId("home-hub").hidden = !isHome;
  spin.hidden = isHome;
  spin.disabled = false;
  spin.textContent = "转";
  updateProgress();

  if (isResult) {
    const family = selectedFamilies()[familyIndex];
    byId("result-type").textContent = `${selectedType()}系`;
    byId("result-title").textContent = `${family}家族`;
    portrait(byId("result-portrait"), family);
    familyLogo(family);
    byId("result-title").focus();
    return;
  }

  if (isHome) {
    typeIndex = -1;
    familyIndex = -1;
    byId("start").focus();
  } else {
    const isFamily = phase === "family";
    byId("phase-label").textContent = isFamily ? `${selectedType()}系` : "抽系别";
    byId("draw-title").textContent = isFamily ? "来抽精灵" : "今天抽哪一系？";
    byId("draw-help").textContent = isFamily ? `这个系别有 ${selectedFamilies().length} 个家族。` : "18 个系别，抽中机会相同。";
    byId("back").textContent = isFamily ? "查看已抽中的系别" : "回到首页";
    byId("draw-title").focus();
  }
  drawActiveWheel();
}

function showPick() {
  const isFamily = phase === "family";
  const item = activeLabels()[drawnIndex];
  byId("selection-label").textContent = isFamily ? `抽中 · ${selectedType()}系` : "抽中的系别";
  byId("selection-title").textContent = `${item}${isFamily ? "家族" : "系"}`;
  byId("selection-portrait").hidden = !isFamily;
  if (isFamily) portrait(byId("selection-portrait"), item);
  byId("confirm").textContent = isFamily ? "就是它了！" : "继续抽精灵";
  byId("reroll").textContent = isFamily ? "重抽精灵" : "重抽系别";
  byId("reroll-type").hidden = !isFamily;
  modal.hidden = false;
  sheet.setAttribute("aria-hidden", "true");
  document.body.classList.add("pick-open");
  byId("confirm").focus();
}

function animateWheel(from, to) {
  if (reducedMotion && reducedMotion.matches) return Promise.resolve();
  const duration = 3200;
  return new Promise((resolve) => {
    let startTime;
    function frame(now) {
      if (startTime === undefined) startTime = now;
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      face.style.transform = `rotate(${from + (to - from) * eased}deg)`;
      if (progress < 1) window.requestAnimationFrame(frame);
      else resolve();
    }
    window.requestAnimationFrame(frame);
  });
}

async function runSpin() {
  if (spinning || !modal.hidden || (phase !== "type" && phase !== "family")) return;
  spinning = true;
  spin.disabled = true;
  spin.textContent = "…";
  byId("back").disabled = true;
  byId("wheel-status").textContent = "转盘旋转中";
  const count = activeLabels().length;
  const target = Math.floor(Math.random() * count);
  const variation = (Math.random() - 0.5) * 0.6;
  const landing = spinAngle(rotation, count, target, variation);
  await animateWheel(rotation, landing);
  rotation = normalAngle(landing);
  face.style.transform = `rotate(${rotation}deg)`;
  drawnIndex = pointerIndex(rotation, count);
  drawActiveWheel();
  byId("wheel-status").textContent = "";
  spinning = false;
  spin.disabled = false;
  spin.textContent = "转";
  byId("back").disabled = false;
  showPick();
}

function reopenType() {
  const previous = typeIndex;
  familyIndex = -1;
  show("type");
  drawnIndex = previous;
  rotation = normalAngle(spinAngle(0, types.length, previous, 0));
  face.style.transform = `rotate(${rotation}deg)`;
  drawActiveWheel();
  showPick();
}

function resetType() {
  typeIndex = -1;
  familyIndex = -1;
  show("type");
  spin.focus();
}

function allowReroll() {
  closePick();
  spin.focus();
}

async function fitContainer() {
  const xhs = window.xhs;
  const mini = xhs && xhs.miniTool;
  if (!mini || typeof mini.getWindowInfo !== "function") return;
  try {
    let options = xhs.launchOptions;
    if ((!options || !options.miniToolEnv) && typeof mini.getLaunchOptions === "function") {
      options = await mini.getLaunchOptions();
    }
    const version = options && options.miniToolEnv && Number(options.miniToolEnv.buildVersion);
    if (!(Math.floor(version / 1000) >= 9490)) return;
    const info = await mini.getWindowInfo();
    const area = info.safeArea || {};
    const controls = info.menuButtons || {};
    const top = [area.top, controls.back, controls.me, controls.share, controls.capsule]
      .map(value => typeof value === "number" ? value : value && value.bottom)
      .reduce((edge, value) => Math.max(edge, Number(value) || 0), 0);
    const root = document.documentElement.style;
    if (top > 0) root.setProperty("--xhs-top", `${top}px`);
    const bottom = Number(info.windowHeight) - Number(area.bottom);
    if (bottom > 0) root.setProperty("--xhs-bottom", `${bottom}px`);
    const left = Math.max(Number(area.left) || 0, Number(info.gestureArea && info.gestureArea.right) || 0);
    if (left > 0) root.setProperty("--xhs-left", `${left}px`);
    const right = Number(info.windowWidth) - Number(area.right);
    if (right > 0) root.setProperty("--xhs-right", `${right}px`);
    if (!spinning) drawActiveWheel();
  } catch (error) {
    // The page can still use CSS safe-area insets when the container call fails.
  }
}

byId("start").addEventListener("click", () => show("type"));
byId("restart").addEventListener("click", () => show("home"));
byId("back").addEventListener("click", () => {
  if (phase === "family") reopenType();
  else show("home");
});
spin.addEventListener("click", runSpin);
byId("reroll").addEventListener("click", allowReroll);
byId("reroll-type").addEventListener("click", resetType);
byId("confirm").addEventListener("click", () => {
  if (phase === "type") {
    typeIndex = drawnIndex;
    show("family");
  } else {
    familyIndex = drawnIndex;
    show("result");
  }
});
modal.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    allowReroll();
  } else if (event.key === "Tab") {
    const first = byId("confirm");
    const last = phase === "family" ? byId("reroll-type") : byId("reroll");
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
if (typeof window.ResizeObserver === "function") {
  new window.ResizeObserver(drawActiveWheel).observe(wheel);
} else {
  window.addEventListener("resize", drawActiveWheel);
}
window.addEventListener("resize", fitContainer);
drawActiveWheel();
fitContainer();
byId("start").textContent = "开始抽选";
byId("start").disabled = false;

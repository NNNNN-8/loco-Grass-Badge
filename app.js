const byId = (id) => document.getElementById(id);
const types = Object.keys(roster);
const wheel = byId("wheel");
const face = byId("face");
const spin = byId("spin");
const modal = byId("selection");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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

function portrait(container, family) {
  const image = document.createElement("img");
  const placeholder = document.createElement("span");
  placeholder.className = "portrait-mark";
  placeholder.textContent = "✦";
  image.alt = "";
  image.hidden = true;
  image.onload = () => {
    image.hidden = false;
    placeholder.hidden = true;
  };
  image.onerror = () => image.remove();
  container.replaceChildren(placeholder, image);
  const filename = `${family}家族.png`;
  image.src = `./pics/avatar/${encodeURIComponent(filename)}`;
  if (family === "刺轮砣") {
    image.onerror = () => {
      image.onerror = () => image.remove();
      image.src = `./pics/avatar/${encodeURIComponent("刺轮蛇家族.png")}`;
    };
  }
}

function familyLogo(family) {
  const container = byId("result-logo");
  const image = document.createElement("img");
  container.hidden = true;
  image.alt = `${family}家族徽章`;
  image.onload = () => {
    if (image.parentElement === container) container.hidden = false;
  };
  image.onerror = () => image.remove();
  container.replaceChildren(image);
  image.src = `./pics/logo/${encodeURIComponent(`${family}家族.png`)}`;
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

function show(nextPhase) {
  if (modal.open) modal.close();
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
  modal.showModal();
}

async function runSpin() {
  if (spinning || modal.open || (phase !== "type" && phase !== "family")) return;
  spinning = true;
  spin.disabled = true;
  spin.textContent = "…";
  byId("back").disabled = true;
  byId("wheel-status").textContent = "转盘旋转中";
  const count = activeLabels().length;
  const target = Math.floor(Math.random() * count);
  const variation = (Math.random() - 0.5) * 0.6;
  const landing = spinAngle(rotation, count, target, variation);
  face.style.transform = `rotate(${landing}deg)`;
  if (!reducedMotion.matches) {
    const movement = face.animate(
      [{ transform: `rotate(${rotation}deg)` }, { transform: `rotate(${landing}deg)` }],
      { duration: 3400, easing: "cubic-bezier(.12,.72,.14,1)" },
    );
    await movement.finished.catch(() => {});
  }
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
  if (modal.open) modal.close();
  spin.focus();
}

byId("start").onclick = () => show("type");
byId("restart").onclick = () => show("home");
byId("back").onclick = () => {
  if (phase === "family") reopenType();
  else show("home");
};
spin.onclick = runSpin;
byId("reroll").onclick = allowReroll;
byId("reroll-type").onclick = resetType;
byId("confirm").onclick = () => {
  if (phase === "type") {
    typeIndex = drawnIndex;
    show("family");
  } else {
    familyIndex = drawnIndex;
    show("result");
  }
};
modal.addEventListener("cancel", (event) => {
  event.preventDefault();
  allowReroll();
});
new ResizeObserver(drawActiveWheel).observe(wheel);
drawActiveWheel();

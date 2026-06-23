const MAX_EFFECTS = 12;

export function pulseDrum(drumElement) {
  drumElement.classList.remove("is-hit");
  void drumElement.offsetWidth;
  drumElement.classList.add("is-hit");
}

export function createEffect(modeId, layer, drumElement) {
  const effect = document.createElement("span");
  effect.className = `effect effect--${modeId}`;

  if (modeId === "bear_step") {
    placeBearTrack(effect);
  }

  if (modeId === "forest_alarm") {
    placeCenteredEffect(effect, layer, drumElement);
  }

  if (modeId === "group_rhythm") {
    placeCenteredEffect(effect, layer, drumElement);
    effect.style.setProperty("--rotate", `${Math.floor(Math.random() * 360)}deg`);
  }

  layer.append(effect);
  trimEffects(layer);
  effect.addEventListener("animationend", () => effect.remove(), { once: true });
}

export function clearEffects(layer) {
  layer.replaceChildren();
}

function trimEffects(layer) {
  while (layer.children.length > MAX_EFFECTS) {
    layer.firstElementChild.remove();
  }
}

function placeBearTrack(effect) {
  const x = 12 + Math.random() * 76;
  const y = 16 + Math.random() * 64;
  effect.style.left = `${x}%`;
  effect.style.top = `${y}%`;
  effect.style.setProperty("--rotate", `${-28 + Math.random() * 56}deg`);
}

function placeCenteredEffect(effect, layer, drumElement) {
  const layerRect = layer.getBoundingClientRect();
  const drumRect = drumElement.getBoundingClientRect();
  const x = drumRect.left + drumRect.width / 2 - layerRect.left;
  const y = drumRect.top + drumRect.height / 2 - layerRect.top;

  effect.style.left = `${x}px`;
  effect.style.top = `${y}px`;
}

import "./styles.css";
import { clearEffects, createEffect, pulseDrum } from "./animation.js";
import { initAudio, isAudioReady, playDrum } from "./audio.js";
import { MODES, getMode, registerTap, resetRhythm, setMode, state } from "./state.js";

const app = document.querySelector("#app");

renderStartScreen();

function renderStartScreen(errorText = "") {
  app.innerHTML = `
    <main class="app-shell start-shell">
      <section class="start-screen" aria-labelledby="start-title">
        <div class="start-mark" aria-hidden="true"></div>
        <p class="eyebrow">Точка маршрута «Медведь»</p>
        <h1 id="start-title">Шаманский бубен</h1>
        <p class="lead">Интерактивный звуковой эпизод экскурсии «От посикунчиков до Пермских богов».</p>
        <p>Коснись бубна, чтобы услышать ритм Пармы.</p>
        <button class="primary-button" type="button" id="start-button">Начать</button>
        <p class="small-note">Включите звук на телефоне. Приложение работает прямо в браузере.</p>
        <p class="error-message" id="start-error" role="alert">${errorText}</p>
      </section>
    </main>
  `;

  document.querySelector("#start-button").addEventListener("click", handleStart);
}

async function handleStart() {
  const button = document.querySelector("#start-button");
  const error = document.querySelector("#start-error");

  button.disabled = true;
  button.textContent = "Запускаем...";
  error.textContent = "";

  try {
    await initAudio();
    state.started = true;
    state.audioReady = isAudioReady();
    renderDrumScreen();
  } catch {
    button.disabled = false;
    button.textContent = "Начать";
    error.textContent = "Звук не запустился. Проверьте громкость и нажмите «Начать» ещё раз.";
  }
}

function renderDrumScreen() {
  app.innerHTML = `
    <main class="app-shell drum-shell">
      <div class="effects-layer" id="effects-layer" aria-hidden="true"></div>
      <section class="drum-screen" aria-labelledby="drum-title">
        <header class="screen-header">
          <p class="eyebrow">Шаманский бубен</p>
          <h1 id="drum-title">Ритм Пармы</h1>
          <p>Касайся бубна вместе с группой.</p>
        </header>

        <section class="drum-zone" aria-label="Интерактивный бубен">
          <button class="drum" id="drum" type="button" aria-label="Ударить в бубен">
            <span class="drum__ring" aria-hidden="true"></span>
            <span class="drum__surface" aria-hidden="true">
              <span class="drum__ornament"></span>
            </span>
            <span class="drum__label">Коснись</span>
          </button>
        </section>

        <p class="rhythm-hint" id="rhythm-hint">${getMode().hint}</p>

        <div class="mode-controls" role="group" aria-label="Режимы ритма">
          ${Object.values(MODES)
            .map(
              (mode) => `
                <button class="mode-button" type="button" data-mode="${mode.id}" aria-pressed="${mode.id === state.selectedMode}">
                  ${mode.label}
                </button>
              `,
            )
            .join("")}
        </div>

        <div class="bottom-panel">
          <p class="status-text" id="status-text" role="status">Звук готов. Выберите ритм и коснитесь бубна.</p>
          <p class="final-text" id="final-text" hidden>Ритм собран. У каждого свой удар — у группы общее звучание.</p>
          <button class="ghost-button" type="button" id="reset-button">Сбросить следы</button>
        </div>
      </section>
    </main>
  `;

  bindDrumEvents();
}

function bindDrumEvents() {
  const drum = document.querySelector("#drum");
  const layer = document.querySelector("#effects-layer");
  const status = document.querySelector("#status-text");
  const finalText = document.querySelector("#final-text");
  const hint = document.querySelector("#rhythm-hint");

  drum.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const mode = getMode();
    const played = playDrum(mode.sound);

    registerTap();
    pulseDrum(drum);
    createEffect(mode.id, layer, drum);

    if ("vibrate" in navigator) {
      navigator.vibrate(mode.sound === "deep" ? 36 : 24);
    }

    status.textContent = played
      ? mode.status
      : "Визуальный удар сработал. Проверьте звук телефона и нажмите «Начать» заново при необходимости.";
    finalText.hidden = state.tapCount < 12;
  });

  document.querySelectorAll(".mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      setMode(button.dataset.mode);
      const mode = getMode();
      hint.textContent = mode.hint;
      status.textContent = `Режим: ${mode.label}.`;
      document.querySelectorAll(".mode-button").forEach((item) => {
        item.setAttribute("aria-pressed", String(item.dataset.mode === state.selectedMode));
      });
    });
  });

  document.querySelector("#reset-button").addEventListener("click", () => {
    resetRhythm();
    clearEffects(layer);
    finalText.hidden = true;
    status.textContent = "Следы сброшены. Ритм можно начать заново.";
  });
}

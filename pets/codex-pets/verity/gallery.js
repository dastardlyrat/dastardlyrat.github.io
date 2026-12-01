(() => {
  "use strict";
  const atlasUrl = "https://raw.githubusercontent.com/dastardlyrat/digital-pets/d0db1cdfc0b8ed34cc018ed4163126de8d5e067e/codex/verity/verity-spritesheet.webp";
  const states = new Map([["idle",{"label":"At ease","description":"A steady, attentive gaze.","row":0,"count":6,"delay":280}],["wave",{"label":"Greetings","description":"A little wave of welcome.","row":3,"count":4,"delay":180}],["waiting",{"label":"Waiting","description":"A patient pause.","row":6,"count":6,"delay":200}],["work",{"label":"Working","description":"A demonstration of a working expression.","row":7,"count":6,"delay":180}],["review",{"label":"Reviewing","description":"A careful second look.","row":8,"count":6,"delay":200}],["jump",{"label":"Leaping","description":"A small leap of enthusiasm.","row":4,"count":5,"delay":160}],["concern",{"label":"Concern","description":"A quiet moment of concern and recovery.","row":5,"count":8,"delay":200}],["run-right",{"label":"Moving right","description":"A purposeful stride to the right.","row":1,"count":8,"delay":150}],["run-left",{"label":"Moving left","description":"A purposeful stride to the left.","row":2,"count":8,"delay":150}],["look-around",{"label":"Looking around","description":"Sixteen directions of observation.","row":9,"count":16,"delay":350}]]);
  const $ = id => document.getElementById(id);
  const sprite = $("sprite"), portrait = $("portrait"), toggle = $("motion-toggle");
  const choices = [...document.querySelectorAll("[data-state]")];
  const portraitChoice = choices.find(b => b.dataset.state === "portrait");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let state = "idle", playing = false, atlasReady = false, atlasFailed = false;
  let portraitReady = false, interacted = false, frame = 0, timer;
  function drawFrame() {
    const spec = states.get(state);
    if (!spec) return;
    const row = state === "look-around" ? spec.row + Math.floor(frame / 8) : spec.row;
    const column = state === "look-around" ? frame % 8 : frame;
    sprite.style.backgroundPosition = (-192 * column) + "px " + (-208 * row) + "px";
  }
  function stop() { clearInterval(timer); playing = false; }
  function render() {
    const isPortrait = state === "portrait" && portraitReady;
    portrait.hidden = !isPortrait;
    sprite.hidden = isPortrait || atlasFailed;
    $("artwork-error").hidden = isPortrait || !atlasFailed;
    $("stage-heading").textContent = isPortrait ? "HIGH-RESOLUTION VERITY" : "VERITY · ORIGINAL ARTWORK";
    const spec = states.get(state);
    $("state-title").textContent = isPortrait ? "High-detail portrait" : spec.label;
    $("state-description").textContent = isPortrait ? "A new detailed illustration of the original character." : spec.description;
    toggle.disabled = !atlasReady || reduced.matches;
    toggle.textContent = playing ? "Pause motion" : "Play motion";
    toggle.setAttribute("aria-pressed", String(playing));
    choices.forEach(b => {
      const isPortraitButton = b.dataset.state === "portrait";
      b.disabled = isPortraitButton ? !portraitReady : !atlasReady;
      b.setAttribute("aria-pressed", String(b.dataset.state === state));
    });
    if (!isPortrait) drawFrame();
  }
  function select(next) {
    if (next !== "portrait" && !states.has(next)) return;
    if (next === "portrait" && !portraitReady) return;
    if (next !== "portrait" && !atlasReady) return;
    interacted = true;
    stop(); state = next; frame = 0; render();
  }
  choices.forEach(b => b.addEventListener("click", () => {
    select(b.dataset.state);
    if (window.matchMedia("(max-width: 880px)").matches) {
      $("pet-stage").scrollIntoView({behavior: reduced.matches ? "auto" : "smooth", block: "center"});
    }
  }));
  toggle.addEventListener("click", () => {
    interacted = true;
    if (!atlasReady || reduced.matches) return;
    if (playing) { stop(); frame = 0; render(); return; }
    if (state === "portrait") state = "idle";
    const spec = states.get(state);
    frame = 0; playing = true; render();
    timer = setInterval(() => { frame = (frame + 1) % spec.count; drawFrame(); }, spec.delay);
  });
  reduced.addEventListener("change", () => { if (reduced.matches) { stop(); frame = 0; } render(); });
  const source = new Image();
  source.addEventListener("load", () => {
    if (source.naturalWidth !== 1536 || source.naturalHeight !== 2288) { atlasFailed = true; render(); return; }
    atlasReady = true; render();
  }, {once:true});
  source.addEventListener("error", () => { atlasFailed = true; render(); }, {once:true});
  source.src = atlasUrl;
  portrait.addEventListener("load", () => {
    if (portrait.naturalWidth !== 1223 || portrait.naturalHeight !== 1286) return;
    portraitReady = true;
    portraitChoice.hidden = false;
    $("portrait-file").hidden = false;
    $("asset-description").textContent += " The new transparent portrait is 1223 × 1286 pixels.";
    $("hero-download").href = "assets/verity-hd-portrait.webp";
    $("hero-download").setAttribute("download", "verity-hd-portrait.webp");
    $("hero-download").textContent = "High-res portrait";
    if (!interacted) { stop(); state = "portrait"; frame = 0; }
    render();
  }, {once:true});
  portrait.addEventListener("error", () => { portraitReady = false; }, {once:true});
  portrait.src = "assets/verity-hd-portrait.webp";
  render();
})();

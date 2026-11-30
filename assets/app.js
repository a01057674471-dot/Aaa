/* 후추 Office — status.json 하나만 갈아끼우면 화면 전체가 따라옵니다. */
(() => {
  "use strict";

  const STATUS_URL = "./status.json";
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  };
  const esc = (s) => String(s ?? "");

  const state = { data: null };

  /* ── 상단/히어로 ──────────────────────────────────────────── */
  function renderChrome(d) {
    const site = d.site || {};
    if (site.office_name) $("#officeName").textContent = site.office_name;
    if (site.owner_line) $("#ownerLine").textContent = site.owner_line;
    if (site.day_label) {
      $("#liveText").textContent = `${site.live_prefix || "LIVE"} · ${site.day_label}`;
    }
    document.title = `${site.office_name || "후추 Office"} · ${site.owner_line || ""}`.trim();

    const hero = d.hero || {};
    if (hero.image) {
      const source = $("#heroSource");
      if (source) source.srcset = hero.image;
    }
    if (hero.image_png) {
      const img = $("#heroImage");
      img.src = hero.image_png;
      if (hero.alt) img.alt = hero.alt;
    }
    if (hero.speaker) $("#bubbleSpeaker").textContent = hero.speaker;
    if (hero.headline) $("#bubbleText").textContent = hero.headline;
    const note = $("#heroNote");
    if (note) {
      const span = note.querySelector("span") || note;
      if (hero.sub) span.textContent = hero.sub;
      else note.hidden = true;
    }
  }

  /* ── 요약 지표 ────────────────────────────────────────────── */
  function renderMetrics(d) {
    const wrap = $("#metrics");
    wrap.replaceChildren();
    (d.metrics || []).forEach((m) => {
      const li = el("li");

      const value = el("span", "metric__value", esc(m.value));
      if (m.unit) {
        const u = el("small", null, m.unit);
        value.append(u);
      }
      li.append(value);
      li.append(el("span", "metric__label", esc(m.label)));
      if (m.sub) li.append(el("span", "metric__sub", esc(m.sub)));
      li.title = m.sub ? `${m.label} — ${m.sub}` : esc(m.label);
      wrap.append(li);
    });
  }

  /* ── 채널 카드 ────────────────────────────────────────────── */
  function renderChannels(d) {
    const grid = $("#channelGrid");
    grid.replaceChildren();

    (d.channels || []).forEach((ch) => {
      const card = el("button", `card tone-${ch.tone || "sage"}`);
      card.type = "button";
      card.dataset.channel = ch.id;
      card.setAttribute("aria-label", `${ch.name} 상세 보기`);

      const top = el("div", "card__top");
      top.append(el("span", "card__icon", esc(ch.icon || "•")));
      top.append(el("span", "card__name", esc(ch.name)));
      if (ch.badge) {
        const chip = el("span", "chip", esc(ch.badge));
        chip.dataset.tone = ch.badge_tone || "good";
        top.append(chip);
      }
      card.append(top);

      card.append(el("span", "card__summary", esc(ch.summary)));

      const btn = el("span", "card__btn");
      btn.append(el("span", null, "상세 보기"));
      btn.append(el("span", null, "→"));
      card.append(btn);

      grid.append(card);
    });
  }

  /* ── 일정 ─────────────────────────────────────────────────── */
  function renderSchedule(d) {
    const s = d.schedule || {};
    if (s.date_label) $("#planDate").textContent = s.date_label;

    const list = $("#timeline");
    list.replaceChildren();
    (s.items || []).forEach((it) => {
      const li = el("li", "tl");
      li.dataset.state = it.state || "todo";

      li.append(el("span", "tl__time", esc(it.time)));

      const rail = el("span", "tl__rail");
      rail.append(el("span", "tl__dot"));
      li.append(rail);

      const body = el("span", "tl__body");
      const title = el("span", "tl__title");
      title.append(el("i", null, esc(it.icon || "")));
      title.append(el("span", null, esc(it.title)));
      body.append(title);
      if (it.who) body.append(el("span", "tl__who", esc(it.who)));
      li.append(body);

      list.append(li);
    });

    const up = $("#upcoming");
    up.replaceChildren();
    (s.upcoming || []).forEach((it) => {
      const li = el("li");
      li.append(el("i", null, esc(it.icon || "•")));
      const box = el("div");
      box.append(el("strong", null, esc(it.title)));
      if (it.who) box.append(el("span", null, esc(it.who)));
      if (it.when) box.append(el("em", null, esc(it.when)));
      li.append(box);
      up.append(li);
    });
  }

  /* ── 체크 ─────────────────────────────────────────────────── */
  function renderChecks(d) {
    const list = $("#checks");
    list.replaceChildren();
    const items = d.checks || [];

    items.forEach((c) => {
      const li = el("li", "check");
      li.dataset.tone = c.tone || "calm";

      const head = el("div", "check__head");
      head.append(el("h3", "check__title", esc(c.title)));
      if (c.urgency) head.append(el("span", "check__when", esc(c.urgency)));
      li.append(head);

      li.append(el("p", "check__body", esc(c.body)));
      if (c.hint) li.append(el("span", "check__hint", esc(c.hint)));
      list.append(li);
    });

    $("#checkCount").textContent = items.length ? `${items.length}건` : "없음";
  }

  /* ── 상세 바텀시트 ────────────────────────────────────────── */
  function openSheet(ch) {
    const sheet = $("#sheet");
    const body = $("#sheetBody");
    const det = ch.detail || {};

    body.replaceChildren();

    const top = el("div", "sheet__top");
    const icon = el("span", "sheet__icon", esc(ch.icon || "•"));
    icon.style.setProperty("--tint", `var(--${ch.tone || "sage"}-tint)`);
    top.append(icon);

    const titles = el("div", "sheet__titles");
    const h3 = el("h3", null, esc(ch.name));
    h3.id = "sheetTitle";
    titles.append(h3);
    if (ch.subtitle) titles.append(el("p", null, esc(ch.subtitle)));
    top.append(titles);

    const close = el("button", "sheet__close", "✕");
    close.type = "button";
    close.setAttribute("aria-label", "닫기");
    close.addEventListener("click", closeSheet);
    top.append(close);
    body.append(top);

    if (det.headline) body.append(el("p", "sheet__headline", esc(det.headline)));

    if (det.facts && det.facts.length) {
      body.append(el("p", "sheet__label", "지금 상태"));
      const dl = el("dl", "facts");
      det.facts.forEach((f) => {
        const row = el("div", "fact");
        row.append(el("dt", null, esc(f.label)));
        row.append(el("dd", null, esc(f.value)));
        dl.append(row);
      });
      body.append(dl);
    }

    if (det.links && det.links.length) {
      body.append(el("p", "sheet__label", "바로 열기"));
      const pills = el("div", "pills");
      det.links.forEach((l) => {
        const a = el("a", "pill", `${l.label} ↗`);
        a.href = l.url;
        if (/^https?:/i.test(l.url)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        pills.append(a);
      });
      body.append(pills);
    }

    if (det.todos && det.todos.length) {
      body.append(el("p", "sheet__label", "기다리는 것"));
      const ul = el("ul", "todos");
      det.todos.forEach((t) => ul.append(el("li", null, esc(t))));
      body.append(ul);
    }

    const stamp = el("p", "sheet__stamp");
    stamp.append(el("span", null, `마지막 확인 ${det.updated || state.data?.updated_label || "-"}`));
    stamp.append(el("span", null, "자동 기록"));
    body.append(stamp);

    sheet.hidden = false;
    document.body.style.overflow = "hidden";
    close.focus({ preventScroll: true });
  }

  function closeSheet() {
    const sheet = $("#sheet");
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = "";
  }

  /* ── 탭 ───────────────────────────────────────────────────── */
  const VIEWS = { home: "view-home", plan: "view-plan", check: "view-check" };

  function switchView(name) {
    Object.entries(VIEWS).forEach(([key, id]) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      const on = key === name;
      sec.hidden = !on;
      sec.classList.toggle("is-active", on);
      if (on) {
        sec.style.animation = "none";
        void sec.offsetWidth;
        sec.style.animation = "";
      }
    });
    document.querySelectorAll(".tab").forEach((t) => {
      const on = t.dataset.view === name;
      t.classList.toggle("is-active", on);
      if (on) t.setAttribute("aria-current", "page");
      else t.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ── 데이터 로드 ──────────────────────────────────────────── */
  async function load(showSpin) {
    const sync = $("#syncText");
    if (showSpin) sync.textContent = "불러오는 중…";
    try {
      const res = await fetch(`${STATUS_URL}?v=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.data = data;
      document.body.classList.remove("is-error");
      renderAll(data);
      const stamp = data.updated_label || (data.updated_at || "").replace("T", " ").slice(5, 16);
      sync.textContent = stamp ? `${stamp} 기준 · status.json` : "status.json 연결됨";
    } catch (err) {
      console.error(err);
      document.body.classList.add("is-error");
      sync.textContent = "status.json을 못 읽었어요 — 같은 폴더에 있는지 확인해 주세요";
      const bt = $("#bubbleText");
      if (bt && !state.data) bt.textContent = "현황을 아직 못 불러왔어요";
    }
  }

  function renderAll(d) {
    renderChrome(d);
    renderMetrics(d);
    renderChannels(d);
    renderSchedule(d);
    renderChecks(d);
  }

  /* ── 이벤트 ───────────────────────────────────────────────── */
  document.addEventListener("click", (e) => {
    const card = e.target.closest("[data-channel]");
    if (card && state.data) {
      const ch = (state.data.channels || []).find((c) => c.id === card.dataset.channel);
      if (ch) openSheet(ch);
      return;
    }
    if (e.target.closest("[data-close]")) closeSheet();
  });

  document.querySelectorAll(".tab").forEach((t) => {
    t.addEventListener("click", () => switchView(t.dataset.view));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();
  });

  $("#reloadBtn").addEventListener("click", () => load(true));

  /* 아래로 살짝 끌어 닫기 */
  (() => {
    const panel = $(".sheet__panel");
    let startY = 0;
    let delta = 0;
    let dragging = false;

    panel.addEventListener("touchstart", (e) => {
      if (panel.scrollTop > 0) return;
      startY = e.touches[0].clientY;
      dragging = true;
      delta = 0;
    }, { passive: true });

    panel.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      delta = Math.max(0, e.touches[0].clientY - startY);
      if (delta > 0) panel.style.transform = `translateY(${delta * 0.75}px)`;
    }, { passive: true });

    panel.addEventListener("touchend", () => {
      if (!dragging) return;
      dragging = false;
      panel.style.transform = "";
      if (delta > 96) closeSheet();
    });
  })();

  load(false);

  /* 30초마다 조용히 다시 읽어요 (다른 곳에서 status.json만 갱신해도 화면이 따라오도록) */
  setInterval(() => {
    if (document.visibilityState === "visible") load(false);
  }, 30000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") load(false);
  });
})();

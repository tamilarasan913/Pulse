/* ==========================================================================
   Pulse — Personal Life Dashboard (Plain Vanilla ES6+, LocalStorage)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "pulse_life_dashboard_v1";

  const QUOTES = [
    { text: "How we spend our days is, of course, how we spend our lives.", author: "Annie Dillard" },
    { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
    { text: "Simplicity is about subtracting the obvious and adding the meaningful.", author: "John Maeda" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Focus is a matter of deciding what things you are not going to do.", author: "John Carmack" },
    { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
    { text: "Waste no more time arguing what a good person should be. Be one.", author: "Marcus Aurelius" },
    { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" }
  ];

  // ---------- Date Helpers ----------
  function toDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getLastNDays(n) {
    const days = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      days.push({
        key: toDateKey(d),
        shortDay: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
        isToday: i === 0
      });
    }
    return days;
  }

  const ROUTINE_META = {
    college: { label: "College", icon: "🎓" },
    morning: { label: "Morning Routine", icon: "🌅" },
    night: { label: "Night Routine", icon: "🌙" }
  };

  function uid() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  // ---------- Default / Seed State ----------
  function createSampleState() {
    const today = toDateKey();
    const days = getLastNDays(7);
    const prev1 = days[5].key;
    const prev2 = days[4].key;
    const prev3 = days[3].key;

    return {
      settings: {
        userName: "Tamilarasan",
        theme: "dark",
        waterGoal: 8,
        weeklyTaskGoal: 21,
        weatherCity: "Chennai",
        weatherUnit: "C"
      },
      tasks: [
        { id: uid(), title: "Finalize Q4 product priorities", priority: "high", category: "Work", due: today, done: false },
        { id: uid(), title: "30-minute strength & mobility workout", priority: "medium", category: "Health", due: today, done: true },
        { id: uid(), title: "Pick up groceries & fresh coffee beans", priority: "low", category: "Errands", due: today, done: false },
        { id: uid(), title: "Review monthly savings transfer", priority: "medium", category: "Personal", due: "", done: false }
      ],
      routineTodos: [
        { id: uid(), category: "college", text: "Review lecture slides & take notes", done: true },
        { id: uid(), category: "college", text: "Complete lab assignment submission", done: false },
        { id: uid(), category: "college", text: "Revise upcoming quiz topics", done: false },
        { id: uid(), category: "morning", text: "Drink 500ml water & sunlight exposure", done: true },
        { id: uid(), category: "morning", text: "15-minute stretch & healthy breakfast", done: false },
        { id: uid(), category: "morning", text: "Pack college bag & check timetable", done: false },
        { id: uid(), category: "night", text: "Organize desk & plan tomorrow's clothes", done: false },
        { id: uid(), category: "night", text: "No screens 30 mins before sleep", done: false },
        { id: uid(), category: "night", text: "Read 10 pages & sleep by 10:30 PM", done: false }
      ],
      habits: [
        { id: uid(), icon: "💧", name: "Morning hydration", checks: { [prev3]: true, [prev2]: true, [prev1]: true, [today]: true } },
        { id: uid(), icon: "🏃", name: "20m+ Movement", checks: { [prev3]: true, [prev2]: false, [prev1]: true, [today]: false } },
        { id: uid(), icon: "📚", name: "Read 15 pages", checks: { [prev2]: true, [prev1]: true, [today]: false } },
        { id: uid(), icon: "🧘", name: "10m Mindfulness", checks: { [prev3]: true, [prev2]: true, [prev1]: true, [today]: false } }
      ],
      taskLog: {
        [days[0].key]: 3,
        [days[1].key]: 4,
        [days[2].key]: 2,
        [days[3].key]: 5,
        [days[4].key]: 3,
        [days[5].key]: 4,
        [today]: 1
      },
      wellness: {
        waterByDate: { [today]: 4 },
        energyByDate: { [today]: 8 },
        moodByDate: {
          [days[1].key]: { mood: "Calm", score: 3 },
          [days[2].key]: { mood: "Good", score: 4 },
          [days[3].key]: { mood: "Energized", score: 5 },
          [days[4].key]: { mood: "Tired", score: 2 },
          [days[5].key]: { mood: "Good", score: 4 },
          [today]: { mood: "Energized", score: 5 }
        }
      },
      weatherCache: null,
      quoteIndex: 0
    };
  }

  function createEmptyState() {
    return {
      settings: { userName: "Tamilarasan", theme: "dark", waterGoal: 8, weeklyTaskGoal: 21, weatherCity: "Chennai", weatherUnit: "C" },
      tasks: [],
      routineTodos: [],
      habits: [],
      taskLog: {},
      wellness: { waterByDate: {}, energyByDate: {}, moodByDate: {} },
      weatherCache: null,
      quoteIndex: 0
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSampleState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (_) {
      return createSampleState();
    }
  }

  function normalizeState(raw) {
    const base = createEmptyState();
    const mergedSettings = { ...base.settings, ...(raw.settings || {}) };
    if (!mergedSettings.userName || mergedSettings.userName === "Alex") {
      mergedSettings.userName = "Tamilarasan";
    }
    return {
      ...base,
      ...raw,
      settings: mergedSettings,
      wellness: {
        waterByDate: { ...(raw.wellness?.waterByDate || {}) },
        energyByDate: { ...(raw.wellness?.energyByDate || {}) },
        moodByDate: { ...(raw.wellness?.moodByDate || {}) }
      },
      tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
      routineTodos: Array.isArray(raw.routineTodos) ? raw.routineTodos : createSampleState().routineTodos,
      habits: Array.isArray(raw.habits) ? raw.habits : [],
      taskLog: { ...(raw.taskLog || {}) },
      weatherCache: raw.weatherCache || null
    };
  }

  let state = loadState();
  let taskFilter = "all";
  let taskSearch = "";
  let routineFilter = "all";
  let currentDayKey = toDateKey();

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // ---------- Toast Notifications ----------
  function showToast(message) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2800);
  }

  // ---------- Gentle Web Audio Chime ----------
  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.46);
      });
    } catch (_) {
      // Audio playback blocked or unavailable
    }
  }

  // ---------- Header, Clock, Theme & View Tabs ----------
  function updateClockAndGreeting() {
    const now = new Date();
    const todayKey = toDateKey(now);

    // Automatically refresh daily modules when midnight passes
    if (todayKey !== currentDayKey) {
      currentDayKey = todayKey;
      renderAll();
      return;
    }

    const hour = now.getHours();
    let part = "Good evening";
    if (hour < 12) part = "Good morning";
    else if (hour < 17) part = "Good afternoon";

    const heading = document.getElementById("greeting-heading");
    const nameBtn = document.getElementById("user-name-btn");
    heading.childNodes[0].textContent = `${part}, `;
    nameBtn.textContent = state.settings.userName || "Tamilarasan";

    const dateStr = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
    const timeStr = now.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

    document.getElementById("live-date").textContent = dateStr;
    const clockEl = document.getElementById("live-clock");
    clockEl.textContent = timeStr;
    clockEl.setAttribute("datetime", now.toISOString());
  }

  function applyTheme(theme) {
    state.settings.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    saveState();
  }

  // ---------- KPI Summary Strip ----------
  function renderKPIs(weeklyStats) {
    const today = toDateKey();

    // Tasks
    const totalTasks = state.tasks.length;
    const doneTasks = state.tasks.filter((t) => t.done).length;
    const taskPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    document.getElementById("kpi-tasks").textContent = `${doneTasks} / ${totalTasks}`;
    document.getElementById("kpi-tasks-pct").textContent = `${taskPct}%`;

    // Weekly Score
    const stats = weeklyStats || computeWeeklyMetrics();
    document.getElementById("kpi-weekly-score").textContent = `${stats.avgScore}%`;
    document.getElementById("kpi-weekly-best").textContent =
      stats.bestDay.score > 0 ? `Best: ${stats.bestDay.label}` : "Best: —";

    // Habits
    const totalHabits = state.habits.length;
    const doneHabits = state.habits.filter((h) => h.checks?.[today]).length;
    const bestStreak = state.habits.reduce((max, h) => Math.max(max, computeHabitStreak(h)), 0);
    document.getElementById("kpi-habits").textContent = `${doneHabits} / ${totalHabits}`;
    document.getElementById("kpi-streak").textContent = `${bestStreak}d streak`;

    // Wellness
    const cups = state.wellness.waterByDate[today] || 0;
    const goal = state.settings.waterGoal || 8;
    const moodObj = state.wellness.moodByDate[today];
    document.getElementById("kpi-wellness").textContent = `${cups} / ${goal} cups`;
    document.getElementById("kpi-mood-badge").textContent = moodObj ? moodObj.mood : "Log mood";
  }

  // ---------- 1. Tasks Module ----------
  function renderTasks() {
    const listEl = document.getElementById("task-list");
    const today = toDateKey();
    listEl.innerHTML = "";

    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.done).length;
    const remaining = total - completed;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    document.getElementById("tasks-remaining-badge").textContent = `${remaining} left`;
    document.getElementById("tasks-progress-fill").style.width = `${pct}%`;

    const filtered = state.tasks.filter((task) => {
      if (taskFilter === "active" && task.done) return false;
      if (taskFilter === "completed" && !task.done) return false;
      if (taskFilter === "high" && task.priority !== "high") return false;
      if (taskSearch && !task.title.toLowerCase().includes(taskSearch)) return false;
      return true;
    });

    if (filtered.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = total === 0 ? "No tasks yet. Add your first priority above!" : "No tasks match this filter.";
      listEl.appendChild(empty);
    } else {
      filtered.forEach((task) => {
        const li = document.createElement("li");
        li.className = `list-item${task.done ? " completed" : ""}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.done;
        checkbox.setAttribute("aria-label", `Mark "${task.title}" as done`);
        checkbox.addEventListener("change", () => {
          task.done = checkbox.checked;
          if (!state.taskLog) state.taskLog = {};
          const currentCount = state.taskLog[today] || 0;
          state.taskLog[today] = Math.max(0, currentCount + (task.done ? 1 : -1));
          saveState();
          renderTasks();
          renderWeeklyOverview();
          renderKPIs();
        });

        const main = document.createElement("div");
        main.className = "item-main";

        const title = document.createElement("span");
        title.className = "item-title";
        title.textContent = task.title;

        const meta = document.createElement("div");
        meta.className = "item-meta";

        const prioTag = document.createElement("span");
        prioTag.className = `tag priority-${task.priority}`;
        prioTag.textContent = task.priority.toUpperCase();

        const catTag = document.createElement("span");
        catTag.className = "tag";
        catTag.textContent = task.category;

        meta.append(prioTag, catTag);

        if (task.due) {
          const dueSpan = document.createElement("span");
          if (task.due < today && !task.done) {
            dueSpan.className = "text-rose";
            dueSpan.textContent = `Overdue (${task.due})`;
          } else if (task.due === today) {
            dueSpan.className = "text-amber";
            dueSpan.textContent = "Due today";
          } else {
            dueSpan.textContent = `Due ${task.due}`;
          }
          meta.appendChild(dueSpan);
        }

        main.append(title, meta);

        const delBtn = document.createElement("button");
        delBtn.className = "icon-btn-sm danger";
        delBtn.title = "Delete task";
        delBtn.setAttribute("aria-label", "Delete task");
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", () => {
          state.tasks = state.tasks.filter((t) => t.id !== task.id);
          saveState();
          renderTasks();
          renderWeeklyOverview();
          renderKPIs();
        });

        li.append(checkbox, main, delBtn);
        listEl.appendChild(li);
      });
    }
  }

  // ---------- 2. Habits Module ----------
  function computeHabitStreak(habit) {
    let streak = 0;
    const checks = habit.checks || {};
    const cursor = new Date();
    // If today isn't checked yet, check streak ending yesterday
    if (!checks[toDateKey(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (checks[toDateKey(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function renderHabits() {
    const headerEl = document.getElementById("habit-days-header");
    const listEl = document.getElementById("habit-list");
    const days = getLastNDays(7);
    const today = toDateKey();

    headerEl.innerHTML = "";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = "Habit";
    headerEl.appendChild(titleSpan);

    days.forEach((d) => {
      const span = document.createElement("span");
      span.textContent = d.shortDay;
      if (d.isToday) span.className = "today-col";
      headerEl.appendChild(span);
    });

    const streakHead = document.createElement("span");
    streakHead.textContent = "Streak";
    const emptyHead = document.createElement("span");
    headerEl.append(streakHead, emptyHead);

    listEl.innerHTML = "";
    const total = state.habits.length;
    const doneToday = state.habits.filter((h) => h.checks?.[today]).length;
    const rate = total ? Math.round((doneToday / total) * 100) : 0;
    document.getElementById("habits-rate-badge").textContent = `${rate}% today`;

    if (total === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No habits yet. Build a daily routine above!";
      listEl.appendChild(empty);
      return;
    }

    state.habits.forEach((habit) => {
      const row = document.createElement("div");
      row.className = "habit-row";

      const nameWrap = document.createElement("div");
      nameWrap.className = "habit-name";
      const icon = document.createElement("span");
      icon.textContent = habit.icon || "✨";
      const label = document.createElement("span");
      label.textContent = habit.name;
      label.title = habit.name;
      nameWrap.append(icon, label);
      row.appendChild(nameWrap);

      days.forEach((d) => {
        const checked = Boolean(habit.checks?.[d.key]);
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = `habit-cell${checked ? " checked" : ""}`;
        cell.textContent = "✓";
        cell.setAttribute("aria-label", `${habit.name} on ${d.key}`);
        cell.setAttribute("aria-pressed", String(checked));
        cell.addEventListener("click", () => {
          if (!habit.checks) habit.checks = {};
          habit.checks[d.key] = !checked;
          saveState();
          renderHabits();
          renderWeeklyOverview();
          renderKPIs();
        });
        row.appendChild(cell);
      });

      const streakEl = document.createElement("span");
      streakEl.className = "habit-streak";
      const streak = computeHabitStreak(habit);
      streakEl.textContent = streak > 0 ? `🔥${streak}d` : "0d";

      const delBtn = document.createElement("button");
      delBtn.className = "icon-btn-sm danger";
      delBtn.title = "Delete habit";
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        state.habits = state.habits.filter((h) => h.id !== habit.id);
        saveState();
        renderHabits();
        renderWeeklyOverview();
        renderKPIs();
      });

      row.append(streakEl, delBtn);
      listEl.appendChild(row);
    });
  }

  // ---------- 5. Wellness Module ----------
  function renderWellness() {
    const today = toDateKey();
    const moodObj = state.wellness.moodByDate[today];
    document.getElementById("selected-mood-label").textContent = moodObj ? moodObj.mood : "Not logged";

    document.querySelectorAll(".mood-btn").forEach((btn) => {
      btn.classList.toggle("active", Boolean(moodObj && moodObj.mood === btn.dataset.mood));
    });

    const energy = state.wellness.energyByDate[today] ?? 7;
    document.getElementById("energy-slider").value = energy;
    document.getElementById("energy-value-label").textContent = `${energy} / 10`;

    // Hydration
    const goal = Math.max(1, state.settings.waterGoal || 8);
    const cups = Math.min(goal, Math.max(0, state.wellness.waterByDate[today] || 0));
    document.getElementById("water-count-label").textContent = `${cups} / ${goal}`;

    const cupsGrid = document.getElementById("water-cups-grid");
    cupsGrid.innerHTML = "";
    for (let i = 1; i <= goal; i++) {
      const cupBtn = document.createElement("button");
      cupBtn.type = "button";
      cupBtn.className = `water-cup${i <= cups ? " filled" : ""}`;
      cupBtn.title = `${i} cup${i === 1 ? "" : "s"}`;
      cupBtn.setAttribute("aria-label", `Set hydration to ${i} cups`);
      cupBtn.addEventListener("click", () => {
        const nextVal = cups === i ? i - 1 : i;
        state.wellness.waterByDate[today] = nextVal;
        saveState();
        renderWellness();
        renderKPIs();
      });
      cupsGrid.appendChild(cupBtn);
    }

    renderMoodSparkline();
  }

  function renderMoodSparkline() {
    const box = document.getElementById("mood-sparkline");
    const days = getLastNDays(7);
    const scores = days.map((d) => state.wellness.moodByDate[d.key]?.score ?? null);
    const valid = scores.filter((s) => s !== null);
    const avg = valid.length ? (valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1) : "—";
    document.getElementById("mood-avg-label").textContent = `Avg ${avg}/5`;

    const width = 260;
    const height = 44;
    const pts = [];
    scores.forEach((s, idx) => {
      if (s !== null) {
        const x = 10 + (idx / 6) * (width - 20);
        const y = height - 6 - ((s - 1) / 4) * (height - 14);
        pts.push({ x, y, s, day: days[idx].shortDay });
      }
    });

    if (pts.length === 0) {
      box.innerHTML = `<div class="muted-text" style="padding-top:10px">Log your mood to see the 7-day trend.</div>`;
      return;
    }

    const polylinePoints = pts.map((p) => `${p.x},${p.y}`).join(" ");
    const circles = pts
      .map(
        (p) =>
          `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="var(--accent-indigo)"><title>${p.day}: ${p.s}/5</title></circle>`
      )
      .join("");

    box.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
        <polyline fill="none" stroke="var(--accent-indigo)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}" />
        ${circles}
      </svg>
    `;
  }

  // ---------- 6. Daily To-Do List (College, Morning & Night Routines) ----------
  function renderRoutineTodos() {
    const container = document.getElementById("routine-todo-sections");
    container.innerHTML = "";

    const total = state.routineTodos.length;
    const done = state.routineTodos.filter((item) => item.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    document.getElementById("routine-todo-badge").textContent = `${done} / ${total} done`;
    document.getElementById("routine-progress-fill").style.width = `${pct}%`;

    const categories = routineFilter === "all"
      ? ["college", "morning", "night"]
      : [routineFilter];

    let renderedCount = 0;

    categories.forEach((catKey) => {
      const items = state.routineTodos.filter((item) => item.category === catKey);
      if (routineFilter === "all" && items.length === 0) return;

      const meta = ROUTINE_META[catKey];
      const group = document.createElement("div");
      group.className = "routine-group";

      const head = document.createElement("div");
      head.className = "routine-group-head";
      const title = document.createElement("span");
      title.textContent = `${meta.icon} ${meta.label}`;
      const catDone = items.filter((i) => i.done).length;
      const count = document.createElement("span");
      count.className = "routine-group-count";
      count.textContent = `${catDone} / ${items.length}`;
      head.append(title, count);
      group.appendChild(head);

      const ul = document.createElement("ul");
      ul.className = "item-list";

      if (items.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-state";
        empty.textContent = `No items in ${meta.label} yet.`;
        ul.appendChild(empty);
      } else {
        items.forEach((item) => {
          renderedCount += 1;
          const li = document.createElement("li");
          li.className = `list-item${item.done ? " completed" : ""}`;

          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "task-check";
          cb.checked = item.done;
          cb.setAttribute("aria-label", `Mark "${item.text}" as done`);
          cb.addEventListener("change", () => {
            item.done = cb.checked;
            saveState();
            renderRoutineTodos();
          });

          const main = document.createElement("div");
          main.className = "item-main";
          const span = document.createElement("span");
          span.className = "item-title";
          span.textContent = item.text;
          main.appendChild(span);

          const delBtn = document.createElement("button");
          delBtn.className = "icon-btn-sm danger";
          delBtn.title = "Delete item";
          delBtn.setAttribute("aria-label", "Delete item");
          delBtn.textContent = "✕";
          delBtn.addEventListener("click", () => {
            state.routineTodos = state.routineTodos.filter((r) => r.id !== item.id);
            saveState();
            renderRoutineTodos();
          });

          li.append(cb, main, delBtn);
          ul.appendChild(li);
        });
      }

      group.appendChild(ul);
      container.appendChild(group);
    });

    if (total === 0 || (routineFilter === "all" && renderedCount === 0)) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No routine items yet. Add tasks for College, Morning, or Night!";
      container.appendChild(empty);
    }
  }

  // ---------- 7. Weather Module (Open-Meteo, No API Key Required) ----------
  function weatherCodeInfo(code) {
    if (code === 0) return { icon: "☀️", label: "Clear sky" };
    if (code <= 2) return { icon: "🌤️", label: "Partly cloudy" };
    if (code === 3) return { icon: "☁️", label: "Overcast" };
    if (code === 45 || code === 48) return { icon: "🌫️", label: "Foggy" };
    if (code >= 51 && code <= 57) return { icon: "🌦️", label: "Drizzle" };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { icon: "🌧️", label: "Rain" };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: "❄️", label: "Snow" };
    if (code >= 95) return { icon: "⛈️", label: "Thunderstorm" };
    return { icon: "🌡️", label: "Weather" };
  }

  function formatTemp(tempC) {
    if (typeof tempC !== "number" || isNaN(tempC)) return "--°";
    const unit = state.settings.weatherUnit === "F" ? "F" : "C";
    const val = unit === "F" ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
    return `${val}°${unit}`;
  }

  function renderWeather() {
    const cache = state.weatherCache;
    const unitBtn = document.getElementById("weather-unit-btn");
    unitBtn.textContent = `°${state.settings.weatherUnit === "F" ? "F" : "C"}`;
    document.getElementById("weather-city-badge").textContent = cache?.city || state.settings.weatherCity || "Chennai";

    if (!cache) {
      document.getElementById("weather-desc").textContent = "Fetching weather...";
      return;
    }

    const info = weatherCodeInfo(cache.code);
    document.getElementById("weather-icon").textContent = info.icon;
    document.getElementById("weather-temp").textContent = formatTemp(cache.tempC);
    document.getElementById("weather-desc").textContent = info.label;
    document.getElementById("weather-feels").textContent = formatTemp(cache.feelsC);
    document.getElementById("weather-humidity").textContent = `${cache.humidity}%`;
    document.getElementById("weather-wind").textContent = `${Math.round(cache.windKmh)} km/h`;

    const forecastEl = document.getElementById("weather-forecast");
    forecastEl.innerHTML = "";
    (cache.daily || []).slice(0, 5).forEach((day, idx) => {
      const d = new Date(`${day.date}T00:00:00`);
      const name = idx === 0 ? "Today" : d.toLocaleDateString(undefined, { weekday: "short" });
      const dInfo = weatherCodeInfo(day.code);

      const card = document.createElement("div");
      card.className = "forecast-day";
      card.title = `${day.date}: ${dInfo.label}`;

      const nEl = document.createElement("span");
      nEl.className = "forecast-day-name";
      nEl.textContent = name;

      const iEl = document.createElement("span");
      iEl.className = "forecast-day-icon";
      iEl.textContent = dInfo.icon;

      const tEl = document.createElement("span");
      tEl.className = "forecast-day-temps";
      tEl.textContent = `${formatTemp(day.maxC).replace(/[CF]/, "")}/${formatTemp(day.minC).replace(/[CF]/, "")}`;

      card.append(nEl, iEl, tEl);
      forecastEl.appendChild(card);
    });

    const updated = cache.updatedAt
      ? new Date(cache.updatedAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
      : "";
    document.getElementById("weather-updated").textContent = updated ? `Updated at ${updated}` : "";
  }

  async function fetchWeatherByCoords(lat, lon, cityLabel) {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather request failed");
      const data = await res.json();

      const daily = (data.daily?.time || []).map((date, i) => ({
        date,
        code: data.daily.weather_code?.[i] ?? 0,
        maxC: data.daily.temperature_2m_max?.[i],
        minC: data.daily.temperature_2m_min?.[i]
      }));

      state.settings.weatherCity = cityLabel;
      state.weatherCache = {
        city: cityLabel,
        lat,
        lon,
        tempC: data.current?.temperature_2m,
        feelsC: data.current?.apparent_temperature,
        humidity: data.current?.relative_humidity_2m ?? 0,
        windKmh: data.current?.wind_speed_10m ?? 0,
        code: data.current?.weather_code ?? 0,
        daily,
        updatedAt: Date.now()
      };
      saveState();
      renderWeather();
    } catch (_) {
      document.getElementById("weather-desc").textContent = state.weatherCache
        ? `${weatherCodeInfo(state.weatherCache.code).label} (offline cache)`
        : "Weather unavailable offline";
    }
  }

  async function fetchWeatherByCity(city) {
    const query = (city || state.settings.weatherCity || "Chennai").trim();
    if (!query) return;
    try {
      document.getElementById("weather-desc").textContent = "Loading...";
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
      const geoRes = await fetch(geoUrl);
      if (!geoRes.ok) throw new Error("Geocoding failed");
      const geoData = await geoRes.json();
      const place = geoData.results?.[0];
      if (!place) {
        showToast(`City "${query}" not found`);
        renderWeather();
        return;
      }
      const label = place.name;
      await fetchWeatherByCoords(place.latitude, place.longitude, label);
    } catch (_) {
      if (state.weatherCache) {
        renderWeather();
        document.getElementById("weather-updated").textContent = "Showing cached weather (offline)";
      } else {
        document.getElementById("weather-desc").textContent = "Could not load weather";
      }
    }
  }

  function renderQuote() {
    const idx = (state.quoteIndex || 0) % QUOTES.length;
    const q = QUOTES[idx];
    document.getElementById("quote-text").textContent = `"${q.text}"`;
    document.getElementById("quote-author").textContent = `— ${q.author}`;
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    // Inline user name change
    document.getElementById("user-name-btn").addEventListener("click", () => {
      const nextName = prompt("What should the dashboard call you?", state.settings.userName);
      if (nextName !== null && nextName.trim()) {
        state.settings.userName = nextName.trim().slice(0, 30);
        saveState();
        updateClockAndGreeting();
      }
    });

    // View tabs
    document.querySelectorAll(".view-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const view = tab.dataset.view;
        document.querySelectorAll(".view-tab").forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });

        const grid = document.getElementById("dashboard-grid");
        grid.classList.toggle("filtered-view", view !== "all");
        document.querySelectorAll("#dashboard-grid > .card").forEach((card) => {
          const show = view === "all" || card.dataset.group === view;
          card.classList.toggle("hidden", !show);
        });
      });
    });

    // Theme toggle
    document.getElementById("theme-toggle-btn").addEventListener("click", () => {
      const next = state.settings.theme === "dark" ? "light" : "dark";
      applyTheme(next);
    });

    // Tasks
    document.getElementById("task-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const titleInput = document.getElementById("task-title-input");
      const title = titleInput.value.trim();
      if (!title) return;

      state.tasks.unshift({
        id: uid(),
        title,
        priority: document.getElementById("task-priority-select").value,
        category: document.getElementById("task-category-select").value,
        due: document.getElementById("task-due-input").value,
        done: false
      });

      titleInput.value = "";
      document.getElementById("task-due-input").value = "";
      saveState();
      renderTasks();
      renderWeeklyOverview();
      renderKPIs();
      showToast("Task added");
    });

    document.getElementById("clear-completed-tasks").addEventListener("click", () => {
      const before = state.tasks.length;
      state.tasks = state.tasks.filter((t) => !t.done);
      if (state.tasks.length < before) {
        saveState();
        renderTasks();
        renderWeeklyOverview();
        renderKPIs();
        showToast("Cleared completed tasks");
      }
    });

    document.querySelectorAll("[data-task-filter]").forEach((chip) => {
      chip.addEventListener("click", () => {
        taskFilter = chip.dataset.taskFilter;
        document.querySelectorAll("[data-task-filter]").forEach((c) => c.classList.toggle("active", c === chip));
        renderTasks();
      });
    });

    document.getElementById("task-search-input").addEventListener("input", (e) => {
      taskSearch = e.target.value.trim().toLowerCase();
      renderTasks();
    });

    // Habits
    document.getElementById("habit-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("habit-name-input");
      const name = nameInput.value.trim();
      if (!name) return;

      state.habits.push({
        id: uid(),
        icon: document.getElementById("habit-icon-select").value,
        name,
        checks: {}
      });
      nameInput.value = "";
      saveState();
      renderHabits();
      renderWeeklyOverview();
      renderKPIs();
      showToast("Habit created");
    });

    // Wellness
    document.querySelectorAll(".mood-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const today = toDateKey();
        state.wellness.moodByDate[today] = {
          mood: btn.dataset.mood,
          score: Number(btn.dataset.score)
        };
        saveState();
        renderWellness();
        renderWeeklyOverview();
        renderKPIs();
      });
    });

    document.getElementById("energy-slider").addEventListener("input", (e) => {
      const today = toDateKey();
      state.wellness.energyByDate[today] = Number(e.target.value);
      document.getElementById("energy-value-label").textContent = `${e.target.value} / 10`;
      saveState();
    });

    document.getElementById("water-plus-btn").addEventListener("click", () => {
      const today = toDateKey();
      const goal = state.settings.waterGoal || 8;
      const cur = state.wellness.waterByDate[today] || 0;
      state.wellness.waterByDate[today] = Math.min(goal, cur + 1);
      saveState();
      renderWellness();
      renderKPIs();
    });

    document.getElementById("water-minus-btn").addEventListener("click", () => {
      const today = toDateKey();
      const cur = state.wellness.waterByDate[today] || 0;
      state.wellness.waterByDate[today] = Math.max(0, cur - 1);
      saveState();
      renderWellness();
      renderKPIs();
    });

    // Routine To-Do List (College, Morning, Night)
    document.getElementById("routine-todo-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("routine-todo-input");
      const text = input.value.trim();
      if (!text) return;

      const category = document.getElementById("routine-category-select").value;
      state.routineTodos.push({ id: uid(), category, text, done: false });
      input.value = "";
      saveState();
      renderRoutineTodos();
      showToast(`Added to ${ROUTINE_META[category].label}`);
    });

    document.querySelectorAll("[data-routine-filter]").forEach((chip) => {
      chip.addEventListener("click", () => {
        routineFilter = chip.dataset.routineFilter;
        document.querySelectorAll("[data-routine-filter]").forEach((c) => c.classList.toggle("active", c === chip));
        if (routineFilter !== "all") {
          document.getElementById("routine-category-select").value = routineFilter;
        }
        renderRoutineTodos();
      });
    });

    document.getElementById("reset-routines-btn").addEventListener("click", () => {
      state.routineTodos.forEach((item) => {
        if (item.category === "morning" || item.category === "night") {
          item.done = false;
        }
      });
      saveState();
      renderRoutineTodos();
      showToast("Morning & Night routines reset");
    });

    // Weather
    document.getElementById("weather-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("weather-city-input");
      const city = input.value.trim();
      if (!city) return;
      fetchWeatherByCity(city);
      input.value = "";
    });

    document.getElementById("weather-unit-btn").addEventListener("click", () => {
      state.settings.weatherUnit = state.settings.weatherUnit === "F" ? "C" : "F";
      saveState();
      renderWeather();
    });

    document.getElementById("weather-refresh-btn").addEventListener("click", () => {
      if (state.weatherCache?.lat && state.weatherCache?.lon) {
        fetchWeatherByCoords(state.weatherCache.lat, state.weatherCache.lon, state.weatherCache.city);
      } else {
        fetchWeatherByCity(state.settings.weatherCity);
      }
      showToast("Refreshing weather...");
    });

    document.getElementById("weather-geo-btn").addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("Geolocation is not supported in this browser");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude, "My Location");
        },
        () => {
          showToast("Location permission denied");
        }
      );
    });

    // Quotes

    document.getElementById("next-quote-btn").addEventListener("click", () => {
      state.quoteIndex = ((state.quoteIndex || 0) + 1) % QUOTES.length;
      saveState();
      renderQuote();
    });

    document.getElementById("edit-weekly-goal-btn").addEventListener("click", () => {
      const current = state.settings.weeklyTaskGoal || 21;
      const val = prompt("Enter weekly completed tasks target:", current);
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && parsed > 0) {
        state.settings.weeklyTaskGoal = parsed;
        saveState();
        renderWeeklyOverview();
        showToast("Weekly task goal updated");
      }
    });

    // Settings Modal
    const modal = document.getElementById("data-modal");
    const openModal = () => {
      document.getElementById("settings-name-input").value = state.settings.userName;
      document.getElementById("settings-water-input").value = state.settings.waterGoal;
      modal.classList.remove("hidden");
    };
    const closeModal = () => modal.classList.add("hidden");

    document.getElementById("data-modal-btn").addEventListener("click", openModal);
    document.getElementById("close-modal-btn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.getElementById("save-settings-btn").addEventListener("click", () => {
      const name = document.getElementById("settings-name-input").value.trim();
      const water = parseInt(document.getElementById("settings-water-input").value, 10);

      if (name) state.settings.userName = name.slice(0, 30);
      if (!isNaN(water) && water >= 1 && water <= 20) state.settings.waterGoal = water;

      saveState();
      renderAll();
      closeModal();
      showToast("Settings saved");
    });

    document.getElementById("export-data-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `pulse-dashboard-backup-${toDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup exported");
    });

    document.getElementById("import-data-input").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state = normalizeState(parsed);
          saveState();
          renderAll();
          closeModal();
          showToast("Backup restored successfully");
        } catch (_) {
          showToast("Invalid JSON backup file");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    document.getElementById("reset-sample-btn").addEventListener("click", () => {
      if (!confirm("Replace current data with sample starter data?")) return;
      state = createSampleState();
      saveState();
      renderAll();
      closeModal();
      showToast("Sample data restored");
    });

    document.getElementById("clear-all-btn").addEventListener("click", () => {
      if (!confirm("Erase all dashboard tasks, habits, and wellness data?")) return;
      state = createEmptyState();
      saveState();
      renderAll();
      closeModal();
      showToast("All data cleared");
    });

    // Keyboard shortcuts (ignored while typing)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        document.getElementById("task-title-input").focus();
      } else if (e.key.toLowerCase() === "t") {
        e.preventDefault();
        applyTheme(state.settings.theme === "dark" ? "light" : "dark");
      }
    });
  }

  // ---------- Render All ----------
  function renderAll() {
    applyTheme(state.settings.theme || "dark");
    updateClockAndGreeting();
    renderTasks();
    renderRoutineTodos();
    renderHabits();
    renderWellness();
    renderWeather();
    renderQuote();
    const weeklyStats = renderWeeklyOverview();
    renderKPIs(weeklyStats);
  }

  // ---------- 5. Weekly Productivity Overview ----------
  function computeWeeklyMetrics() {
    const days = getLastNDays(7);
    const totalHabits = state.habits.length;
    const weeklyGoal = Math.max(7, state.settings.weeklyTaskGoal || 21);
    const dailyTaskTarget = Math.max(1, Math.round(weeklyGoal / 7));

    let totalTasksDone = 0;
    let totalHabitChecks = 0;
    let moodSum = 0;
    let moodDays = 0;
    let bestDay = { label: "—", score: -1 };

    const dayMetrics = days.map((d) => {
      const tasksDone = state.taskLog?.[d.key] || 0;
      const habitChecks = totalHabits
        ? state.habits.filter((h) => h.checks?.[d.key]).length
        : 0;
      const habitPct = totalHabits ? Math.round((habitChecks / totalHabits) * 100) : 0;
      const moodScore = state.wellness.moodByDate?.[d.key]?.score ?? null;

      if (moodScore !== null) {
        moodSum += moodScore;
        moodDays += 1;
      }

      // Composite daily score: 55% habits consistency, 45% daily task completion target
      const habitScore = totalHabits ? (habitChecks / totalHabits) * 55 : 55;
      const taskScore = Math.min(1, tasksDone / dailyTaskTarget) * 45;
      const score = Math.round(habitScore + taskScore);

      totalTasksDone += tasksDone;
      totalHabitChecks += habitChecks;

      if (score > bestDay.score) {
        bestDay = { label: d.shortDay, score };
      }

      return { ...d, tasksDone, habitChecks, habitPct, score };
    });

    const avgScore = Math.round(dayMetrics.reduce((s, m) => s + m.score, 0) / 7);
    const possibleHabitChecks = totalHabits * 7;
    const habitConsistency = possibleHabitChecks
      ? Math.round((totalHabitChecks / possibleHabitChecks) * 100)
      : 0;
    const moodAvg = moodDays ? (moodSum / moodDays).toFixed(1) : "—";

    return {
      dayMetrics,
      avgScore,
      bestDay,
      totalTasksDone,
      totalHabitChecks,
      possibleHabitChecks,
      habitConsistency,
      weeklyGoal,
      dailyTaskTarget,
      moodAvg,
      moodDays
    };
  }

  function renderWeeklyOverview() {
    const metrics = computeWeeklyMetrics();
    const openTasks = state.tasks.filter((t) => !t.done).length;

    document.getElementById("weekly-score-badge").textContent = `${metrics.avgScore}% avg`;
    document.getElementById("weekly-score-val").textContent = `${metrics.avgScore}%`;
    document.getElementById("weekly-best-day").textContent =
      metrics.bestDay.score > 0 ? `Best day: ${metrics.bestDay.label} (${metrics.bestDay.score}%)` : "Best day: —";

    document.getElementById("weekly-tasks-val").textContent = String(metrics.totalTasksDone);
    document.getElementById("weekly-tasks-open").textContent = `${openTasks} active remaining`;

    document.getElementById("weekly-habits-val").textContent = `${metrics.habitConsistency}%`;
    document.getElementById("weekly-habits-checks").textContent = `${metrics.totalHabitChecks} / ${metrics.possibleHabitChecks} check-ins`;

    document.getElementById("weekly-mood-val").textContent =
      metrics.moodAvg !== "—" ? `${metrics.moodAvg} / 5` : "—";
    document.getElementById("weekly-mood-days").textContent = `${metrics.moodDays} / 7 days logged`;

    const goalPct = Math.min(100, Math.round((metrics.totalTasksDone / metrics.weeklyGoal) * 100));
    document.getElementById("weekly-goal-label").textContent = `${metrics.totalTasksDone} / ${metrics.weeklyGoal} tasks (${goalPct}%)`;
    document.getElementById("weekly-goal-progress").style.width = `${goalPct}%`;

    const maxTasks = Math.max(metrics.dailyTaskTarget, ...metrics.dayMetrics.map((m) => m.tasksDone));
    const chartEl = document.getElementById("weekly-productivity-chart");
    chartEl.innerHTML = "";

    metrics.dayMetrics.forEach((m) => {
      const col = document.createElement("div");
      col.className = `weekly-day-col${m.isToday ? " today" : ""}`;
      col.title = `${m.key} · Score ${m.score}% · Tasks ${m.tasksDone} · Habits ${m.habitPct}%`;

      const pair = document.createElement("div");
      pair.className = "weekly-bars-pair";

      const tasksBar = document.createElement("div");
      tasksBar.className = "weekly-bar tasks";
      tasksBar.style.height = `${Math.max(6, Math.round((m.tasksDone / maxTasks) * 100))}%`;

      const habitBar = document.createElement("div");
      habitBar.className = "weekly-bar habits";
      habitBar.style.height = `${Math.max(6, m.habitPct)}%`;

      pair.append(tasksBar, habitBar);

      const meta = document.createElement("div");
      meta.className = "weekly-day-meta";

      const dayName = document.createElement("span");
      dayName.className = "weekly-day-name";
      dayName.textContent = m.isToday ? `${m.shortDay} •` : m.shortDay;

      const tasksLabel = document.createElement("span");
      tasksLabel.className = "weekly-day-tasks";
      tasksLabel.textContent = `${m.tasksDone}t · ${m.habitPct}%`;

      meta.append(dayName, tasksLabel);
      col.append(pair, meta);
      chartEl.appendChild(col);
    });

    return metrics;
  }

  // ---------- Bootstrap ----------
  bindEvents();
  renderAll();
  fetchWeatherByCity(state.settings.weatherCity);
  setInterval(updateClockAndGreeting, 1000);
})();

 function qs(sel, root = document) { return root.querySelector(sel); }
 function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }
 
function formatNumber(value, decimals) {
  const fixed = value.toFixed(decimals);
  const parts = fixed.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.length === 2 ? `${parts[0]}.${parts[1]}` : parts[0];
}

function animateNumberText(el, duration = 520) {
  const raw = (el.textContent || "").trim();
  const m = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) return;
  const numText = m[1];
  const suffix = m[2] || "";
  const target = Number(numText.replace(/,/g, ""));
  if (!Number.isFinite(target)) return;

  const decimals = (numText.split(".")[1] || "").length;
  const startAt = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - startAt) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = target * eased;
    el.textContent = `${formatNumber(val, decimals)}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

 function initTabs() {
   qsa("[data-tabs]").forEach((tabs) => {
     const key = tabs.getAttribute("data-tabs") || "tabs";
     const buttons = qsa("[data-tab]", tabs);
     const panels = qsa(`[data-tab-panel="${key}"]`);
 
     function activate(name, syncUrl = true) {
       buttons.forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === name));
       panels.forEach((p) => p.hidden = p.getAttribute("data-tab-name") !== name);
       if (syncUrl) {
         const url = new URL(location.href);
         url.searchParams.set(key, name);
         history.replaceState({}, "", url.toString());
       }
     }
 
     const url = new URL(location.href);
     const fromUrl = url.searchParams.get(key);
     const initial = fromUrl || buttons[0]?.getAttribute("data-tab");
     if (initial) activate(initial, false);
 
     buttons.forEach((b) => {
       b.addEventListener("click", () => activate(b.getAttribute("data-tab")));
     });
   });
 }
 
 function initDialogs() {
   qsa("[data-open]").forEach((btn) => {
     const target = btn.getAttribute("data-open");
     const dialog = qs(target);
     if (!dialog) return;
     btn.addEventListener("click", () => dialog.showModal());
   });
 
   qsa("dialog.modal").forEach((d) => {
     qsa("[data-close]", d).forEach((btn) => btn.addEventListener("click", () => d.close()));
     d.addEventListener("click", (e) => {
       const rect = d.getBoundingClientRect();
       const inDialog = rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
                        rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
       if (!inDialog) d.close();
     });
   });
 }
 
 function initSeg() {
   qsa("[data-seg]").forEach((seg) => {
     const buttons = qsa("button", seg);
     const name = seg.getAttribute("data-seg");
     function activate(value) {
       buttons.forEach((b) => b.classList.toggle("active", b.getAttribute("data-value") === value));
       const out = qs(`[data-seg-out="${name}"]`);
       if (out) out.value = value;
     }
     const initial = buttons[0]?.getAttribute("data-value");
     if (initial) activate(initial);
     buttons.forEach((b) => b.addEventListener("click", () => activate(b.getAttribute("data-value"))));
   });
 }
 
 function initFakeActions() {
   qsa("[data-action='export']").forEach((btn) => {
     btn.addEventListener("click", () => {
       const name = btn.getAttribute("data-export-name") || "export";
       const csv = "id,name,status\n1,示例,OK\n";
       const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
       const a = document.createElement("a");
       a.href = URL.createObjectURL(blob);
       a.download = `${name}.csv`;
       document.body.appendChild(a);
       a.click();
       a.remove();
       setTimeout(() => URL.revokeObjectURL(a.href), 0);
     });
   });
 
   qsa("form[data-toast]").forEach((form) => {
     form.addEventListener("submit", (e) => {
       e.preventDefault();
       toast(form.getAttribute("data-toast") || "已提交");
     });
   });
 
   qsa("[data-toast]").forEach((el) => {
     if (el.tagName.toLowerCase() === "form") return;
     el.addEventListener("click", () => toast(el.getAttribute("data-toast") || "已操作"));
   });
 }
 
function normalizeTopActions() {
  qsa(".top-actions").forEach((wrap) => {
    qsa(".chip", wrap).forEach((chip) => {
      const t = (chip.textContent || "").trim();
      if (t.startsWith("模块：") || t.startsWith("页面：")) chip.remove();
    });
    if (wrap.childElementCount > 0) wrap.classList.add("actions-right");
  });
}

 function toast(text) {
   let host = qs("#toast-host");
   if (!host) {
     host = document.createElement("div");
     host.id = "toast-host";
     host.style.position = "fixed";
     host.style.right = "16px";
     host.style.bottom = "16px";
     host.style.zIndex = "999";
     host.style.display = "flex";
     host.style.flexDirection = "column";
     host.style.gap = "10px";
     document.body.appendChild(host);
   }
   const item = document.createElement("div");
   item.className = "card pad";
   item.style.padding = "10px 12px";
   item.style.borderRadius = "14px";
  item.style.background = "var(--surface)";
  item.style.borderColor = "var(--line)";
  item.style.color = "var(--text)";
   item.textContent = text;
   host.appendChild(item);
   setTimeout(() => item.remove(), 2400);
 }
 
function applyGlobalBranding() {
  document.title = "营销管理系统";
  const brandText = document.querySelector(".brand span:last-child");
  if (brandText) brandText.textContent = "营销管理系统";
}

function initNavCollapse() {
  qsa("[data-collapse]").forEach((btn) => {
    const key = btn.getAttribute("data-collapse");
    const panel = qs(`[data-collapse-panel="${key}"]`);
    if (!key || !panel) return;
    const storeKey = `nav:${key}`;
    const saved = localStorage.getItem(storeKey);
    const initialOpen = saved === null ? true : saved === "1";

    setOpen(initialOpen, false);

    btn.addEventListener("click", () => {
      const open = !btn.classList.contains("open");
      setOpen(open, true);
    });

    function setOpen(open, persist) {
      btn.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      panel.style.display = open ? "" : "none";
      if (persist) localStorage.setItem(storeKey, open ? "1" : "0");
    }
  });
}

 function highlightSidebar() {
   const path = location.pathname.split("/").pop() || "index.html";
  qsa(".nav-item, .nav-parent[href]").forEach((a) => {
     const href = a.getAttribute("href") || "";
     a.classList.toggle("active", href.endsWith(path));
   });

  qsa("[data-collapse-panel]").forEach((panel) => {
    const key = panel.getAttribute("data-collapse-panel");
    const btn = key ? qs(`[data-collapse="${key}"]`) : null;
    const hasActive = !!qs(".nav-item.active", panel);
    if (hasActive) {
      panel.hidden = false;
      panel.style.display = "";
    }
    if (btn) {
      btn.classList.toggle("active", hasActive);
      if (hasActive) {
        btn.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    }
  });
 }
 
function remapNavLinks() {
  qsa('a[href$="tasks_manage.html"]').forEach((a) => a.setAttribute("href", "./task_data_analysis.html"));
  qsa('a[href$="task_data_analysis.html"]').forEach((a) => {
    const label = (a.textContent || "").replace(/\s+/g, "");
    if (label.includes("任务数据分析")) a.setAttribute("href", "./analytics_task_data.html");
  });
}

function stripPageHeadIntro() {
  qsa(".page-head").forEach((head) => {
    qsa(".page-title, .page-sub", head).forEach((el) => el.remove());
    const directChildren = Array.from(head.querySelectorAll(":scope > *"));
    directChildren.forEach((child) => {
      if (child.nodeType !== 1) return;
      if (child.childElementCount > 0) return;
      if ((child.textContent || "").trim()) return;
      child.remove();
    });
    if (head.childElementCount === 0) head.remove();
  });
}

function initMicroMotion() {
  const page = location.pathname.split("/").pop() || "";
  if (page !== "analytics_task_data.html") return;

  const cards = qsa(".stat-card");
  document.body.classList.add("motion");
  cards.forEach((c, i) => {
    c.classList.add("anim-rise");
    setTimeout(() => c.classList.add("is-in"), 40 + i * 60);
  });

  qsa(".stat-card .stat-value").forEach((el) => animateNumberText(el));
  qsa(".chart-anim").forEach((el, i) => setTimeout(() => el.classList.add("is-in"), 260 + i * 40));
}

function initPerPageMicroIn() {
  const page = location.pathname.split("/").pop() || "";
  if (page === "analytics_task_data.html") return;

  const main = qs("main.content");
  const target =
    qs("main.content img", document) ||
    qs(".calendar-split", document) ||
    qs(".ai-workspace", document) ||
    qs(".create-hub-body", document) ||
    qs(".folder-shell", document) ||
    qs(".card", document) ||
    main;

  if (!target) return;
  if (target.hasAttribute("data-micro-in")) return;
  target.setAttribute("data-micro-in", "1");
  target.classList.add("micro-in");
  requestAnimationFrame(() => target.classList.add("is-in"));
}

function initAccountsMotion() {
  const page = location.pathname.split("/").pop() || "";
  if (page !== "analytics_accounts.html") return;
  document.body.classList.add("motion");

  qsa(".kpi .value").forEach((el, i) => setTimeout(() => animateNumberText(el, 420), 40 + i * 60));

  function animateActiveRows() {
    const panel = qsa('[data-tab-panel="platTab"]').find((p) => !p.hidden);
    const tbody = panel ? qs("tbody", panel) : null;
    const rows = tbody ? qsa("tr", tbody) : [];
    rows.forEach((tr, i) => {
      tr.classList.add("row-in");
      setTimeout(() => tr.classList.add("is-in"), 60 + i * 50);
    });
  }

  const tabs = qs('[data-tabs="platTab"]');
  if (tabs) {
    qsa("[data-tab]", tabs).forEach((btn) => btn.addEventListener("click", () => setTimeout(animateActiveRows, 20)));
  }
  animateActiveRows();
}

function initTaskCenterMotion() {
  const page = location.pathname.split("/").pop() || "";
  if (page !== "task_data_analysis.html") return;
  document.body.classList.add("motion");

  const cards = qsa(".stat-card");
  cards.forEach((c, i) => {
    c.classList.add("anim-rise");
    setTimeout(() => c.classList.add("is-in"), 30 + i * 55);
  });
  qsa(".stat-card .stat-value").forEach((el, i) => setTimeout(() => animateNumberText(el, 420), 30 + i * 55));

  function animateActiveRows() {
    const panel = qsa('[data-tab-panel="taskManageTab"]').find((p) => !p.hidden);
    const tbody = panel ? qs("tbody", panel) : null;
    const rows = tbody ? qsa("tr", tbody) : [];
    rows.forEach((tr, i) => {
      tr.classList.add("row-in");
      setTimeout(() => tr.classList.add("is-in"), 60 + i * 45);
    });
  }

  const tabs = qs('[data-tabs="taskManageTab"]');
  if (tabs) {
    qsa("[data-tab]", tabs).forEach((btn) => btn.addEventListener("click", () => setTimeout(animateActiveRows, 20)));
  }
  animateActiveRows();
}

 document.addEventListener("DOMContentLoaded", () => {
  applyGlobalBranding();
   initTabs();
   initDialogs();
   initSeg();
   initFakeActions();
  normalizeTopActions();
  remapNavLinks();
  stripPageHeadIntro();
  initMicroMotion();
  initPerPageMicroIn();
  initAccountsMotion();
  initTaskCenterMotion();
  initNavCollapse();
   highlightSidebar();
 });

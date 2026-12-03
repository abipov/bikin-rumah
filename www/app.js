/* BIKIN Rumah — Android v0.1.0 (Capacitor)
   Data tersimpan LOKAL di HP (localStorage). Tidak ada server, tidak ada
   cloud, tidak ada pengiriman data ke mana pun.
   Login Muse: sesi hidup di WebView native per karyawan (lihat
   MuseLoginActivity di android/app — plugin "MuseLogin").
   Status "Terhubung" adalah penanda MANUAL oleh Bos. */

const LS_KEY = "bikin-rumah-android-v1";
const today = () => new Date().toISOString().slice(0, 10);
const uuid = () => (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function seed() {
  const mk = (name, role, platform, personality, color, target, unit) => ({
    id: uuid(), name, role, platform, personality, color,
    status: "standby", note: "", target, targetUnit: unit,
    profileId: uuid(), museConnected: false,
  });
  const employees = [
    mk("Abi", "Bikin & upload postingan Pinterest", "Pinterest", "Estetik & teliti — mikirin visual dulu sebelum upload.", "#c2410c", 3, "pin"),
    mk("Mala", "Bikin postingan affiliate di Threads", "Threads", "Copywriting-nya jago — singkat, nendang, jualan tanpa maksa.", "#00ced8", 5, "postingan"),
    mk("Fakhira", "Produksi konten YouTube", "YouTube", "Perfeksionis soal kualitas — hook 3 detik pertama harga mati.", "#ff5680", 0, ""),
    mk("Mecca", "Upload & jadwalkan konten YouTube dan TikTok", "YouTube · TikTok", "Disiplin jadwal — nggak ada konten yang telat tayang.", "#0369a1", 0, ""),
    mk("Gema", "Akun general buat coba-coba proyek", "Umum", "Suka eksperimen — proyek aneh-aneh berani dicoba duluan.", "#c6ff00", 0, ""),
  ];
  const byName = Object.fromEntries(employees.map((e) => [e.name, e.id]));
  return {
    employees,
    tasks: [
      { id: uuid(), employeeId: byName.Abi, title: "Bikin 5 pin untuk video UBAN terbaru", detail: "Judul + deskripsi + gambar vertikal, tema horor UBAN.", status: "belum", createdAt: Date.now() },
      { id: uuid(), employeeId: byName.Mala, title: "Bikin 3 postingan affiliate Threads", detail: "Hook kuat di kalimat pertama + link affiliate, jangan hard selling.", status: "belum", createdAt: Date.now() },
      { id: uuid(), employeeId: byName.Fakhira, title: "Tulis naskah Short UBAN 60 detik", detail: "Durasi 60 detik, hook 3 detik pertama, akhir ada CTA subscribe.", status: "belum", createdAt: Date.now() },
      { id: uuid(), employeeId: byName.Mecca, title: "Jadwalkan upload YT & TikTok minggu ini", detail: "YouTube jam 19.00, TikTok jam 12.00 & 19.00, cek thumbnail sebelum tayang.", status: "belum", createdAt: Date.now() },
      { id: uuid(), employeeId: byName.Gema, title: "Coba 1 ide projek baru", detail: "Bebas, coba 1 ide dulu terus lapor hasilnya ke Laporan Khusus.", status: "belum", createdAt: Date.now() },
    ],
    messages: [
      { id: uuid(), sender: "Bos", employeeId: null, body: "Selamat pagi semua, hari ini kita mulai dari tugas di meja masing-masing ya.", at: Date.now() },
      { id: uuid(), sender: "Abi", employeeId: byName.Abi, body: "Siap Bos, aku mulai bikin 5 pin dulu.", at: Date.now() },
      { id: uuid(), sender: "Mala", employeeId: byName.Mala, body: "Aku udah siapin hook buat Threads, nanti aku kirim ke Fakhira buat dicek.", at: Date.now() },
    ],
    reports: [
      { id: uuid(), employeeId: byName.Abi, title: "Laporan: 5 pin UBAN selesai", body: "Hari ini aku bikin 5 pin untuk video UBAN terbaru. Judul dan deskripsi sudah dibuat, gambar vertikal sudah disiapkan. Tinggal dicek Bos sebelum diupload.", at: Date.now() },
    ],
    counters: {},
    screen: "beranda",
  };
}

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return seed();
    const data = JSON.parse(raw);
    if (!Array.isArray(data.employees) || !data.employees.length) return seed();
    data.employees.forEach((e) => { if (!e.profileId) e.profileId = uuid(); if (typeof e.target !== "number") e.target = 0; });
    data.counters = data.counters || {};
    return data;
  } catch { return seed(); }
}
let state = load();
const save = () => localStorage.setItem(LS_KEY, JSON.stringify(state));
const empById = (id) => state.employees.find((e) => e.id === id);
const tasksOf = (id) => state.tasks.filter((t) => t.employeeId === id);
const fmtTime = (ts) => new Date(ts).toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const statusLabel = (s) => s === "kerja" ? "Lagi kerja" : s === "istirahat" ? "Istirahat" : "Standby";
const taskLabel = (s) => s === "belum" ? "Belum mulai" : s === "proses" ? "Dikerjakan" : "Selesai";

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 3000);
}

/* ---------- Navigasi ---------- */
function showScreen(name) {
  state.screen = name; save();
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${name}`));
  $$(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.screen === name));
  window.scrollTo({ top: 0 });
}
$$(".nav-item").forEach((b) => b.addEventListener("click", () => showScreen(b.dataset.screen)));
$("#btn-login-help").addEventListener("click", () => showScreen("kantor"));

/* ---------- Render ---------- */
function renderAll() { renderTargets(); renderEmployees(); renderTasks(); renderChat(); renderReports(); renderLogin(); }

function renderTargets() {
  const dated = state.counters[today()] || {};
  const withTarget = state.employees.filter((e) => e.target > 0);
  $("#targets").innerHTML = withTarget.map((e) => {
    const done = dated[e.id] || 0;
    const pct = Math.min(100, Math.round((done / e.target) * 100));
    return `<div class="card">
      <div class="row"><span class="avatar" style="background:${esc(e.color)}">${esc(e.name[0])}</span>
        <div style="flex:1"><h3>${esc(e.name)}</h3><div class="role">${esc(e.platform)} · target hari ini</div></div>
        <span class="target-line">${done}/${e.target} ${esc(e.targetUnit)}</span></div>
      <div class="progress ${e.name === "Mala" ? "cyan" : ""}"><div style="width:${pct}%"></div></div>
      <div class="btn-row"><button class="btn pink small" data-plus="${e.id}">+1 ${esc(e.targetUnit || "selesai")}</button></div>
      <p class="hint">Hitungan lokal di HP ini, bukan dibaca dari ${esc(e.platform)}. Nambah otomatis kalau tugas ${esc(e.name)} ditandai Selesai.</p>
    </div>`;
  }).join("") || `<div class="empty">Belum ada target harian.</div>`;
  $$("#targets [data-plus]").forEach((b) => b.addEventListener("click", () => {
    const d = today(); state.counters[d] = state.counters[d] || {};
    state.counters[d][b.dataset.plus] = (state.counters[d][b.dataset.plus] || 0) + 1;
    save(); renderAll(); toast("+1 dicatat.");
  }));
}

function employeeCard(e) {
  const open = tasksOf(e.id).filter((t) => t.status !== "selesai").length;
  const done = tasksOf(e.id).filter((t) => t.status === "selesai").length;
  const dated = (state.counters[today()] || {})[e.id] || 0;
  return `<div class="card">
    <div class="row"><span class="avatar" style="background:${esc(e.color)}">${esc(e.name[0])}</span>
      <div style="flex:1"><h3>${esc(e.name)}</h3><div class="role">${esc(e.role)} · ${esc(e.platform)}</div></div>
      <span class="status-pill ${e.status}">${statusLabel(e.status)}</span></div>
    <p class="personality">${esc(e.personality || "")}</p>
    ${e.target > 0 ? `<div class="progress ${e.name === "Mala" ? "cyan" : ""}"><div style="width:${Math.min(100, Math.round((dated / e.target) * 100))}%"></div></div><div class="target-line">${dated}/${e.target} ${esc(e.targetUnit)} hari ini</div>` : ""}
    <p class="hint">Tugas: ${open} terbuka · ${done} selesai</p>
    ${e.note ? `<div class="note-box">📝 ${esc(e.note)}</div>` : ""}
    <div class="login-line">${e.museConnected ? "✅ Muse terhubung (ditandai manual)" : "⚠️ Muse belum terhubung"}</div>
    <div class="btn-row">
      <button class="btn cyan small" data-detail="${e.id}">Detail &amp; Tugas</button>
      <button class="btn pink small" data-muse="${e.id}">Buka Muse</button>
      <button class="btn small" data-edit="${e.id}">Edit</button>
    </div>
  </div>`;
}

function renderEmployees() {
  $("#employee-cards").innerHTML = state.employees.map(employeeCard).join("");
  const done = state.tasks.filter((t) => t.status === "selesai").length;
  $("#hero-counts").textContent = `${state.employees.length} karyawan · ${done} tugas selesai`;
  $("#hero-reports").textContent = `${state.reports.length} laporan`;
  bindCardButtons($("#employee-cards"));
}

function bindCardButtons(root) {
  root.querySelectorAll("[data-detail]").forEach((b) => b.addEventListener("click", () => openDetail(b.dataset.detail)));
  root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => openEmployeeSheet(empById(b.dataset.edit))));
  root.querySelectorAll("[data-muse]").forEach((b) => b.addEventListener("click", () => openMuse(empById(b.dataset.muse))));
}

function renderTasks() {
  const box = $("#all-tasks");
  if (!state.tasks.length) { box.innerHTML = `<div class="empty">Belum ada tugas.</div>`; return; }
  box.innerHTML = state.employees.map((e) => {
    const ts = tasksOf(e.id);
    if (!ts.length) return "";
    return `<h2 class="section-title">${esc(e.name)} <span class="tag">${ts.filter((t) => t.status !== "selesai").length} terbuka</span></h2>` +
      ts.map((t) => `<div class="card"><div class="task-item ${t.status === "selesai" ? "done" : ""}">
        <div class="t-body"><div class="t-title">${esc(t.title)}</div><div class="t-detail">${esc(t.detail || "")}</div></div>
        <span class="chip ${t.status}">${taskLabel(t.status)}</span></div>
        <div class="btn-row"><button class="btn cyan small" data-cycle="${t.id}">Ubah Status</button>
        <button class="btn small" data-del-task="${t.id}">Hapus</button></div></div>`).join("");
  }).join("");
  box.querySelectorAll("[data-cycle]").forEach((b) => b.addEventListener("click", () => {
    const t = state.tasks.find((x) => x.id === b.dataset.cycle);
    if (!t) return;
    t.status = t.status === "belum" ? "proses" : t.status === "proses" ? "selesai" : "belum";
    if (t.status === "selesai") {
      const emp = empById(t.employeeId);
      if (emp && emp.target > 0) {
        const d = today(); state.counters[d] = state.counters[d] || {};
        state.counters[d][emp.id] = (state.counters[d][emp.id] || 0) + 1;
      }
    }
    save(); renderAll(); toast(`Tugas jadi: ${taskLabel(t.status)}`);
  }));
  box.querySelectorAll("[data-del-task]").forEach((b) => b.addEventListener("click", () => {
    state.tasks = state.tasks.filter((t) => t.id !== b.dataset.delTask);
    save(); renderAll(); toast("Tugas dihapus.");
  }));
}

function renderChat() {
  const box = $("#messages");
  box.innerHTML = state.messages.map((m) => {
    const cls = m.sender === "Bos" ? "bos" : (m.employeeId ? "them" : "me");
    return `<div class="bubble ${cls}"><span class="who">${esc(m.sender)}</span>${esc(m.body)}<br><span class="when">${fmtTime(m.at)}</span></div>`;
  }).join("");
  const sel = $("#chat-sender");
  sel.innerHTML = `<option value="">Bos</option>` + state.employees.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join("");
  box.scrollTop = box.scrollHeight;
}

function renderReports() {
  const box = $("#reports");
  $("#report-badge").textContent = String(state.reports.length);
  const navBadge = $("#nav-report-badge");
  navBadge.textContent = String(state.reports.length);
  navBadge.hidden = state.reports.length === 0;
  box.innerHTML = state.reports.slice().reverse().map((r) => {
    const e = empById(r.employeeId);
    return `<div class="card report-card"><h3>${esc(r.title)}</h3>
      <div class="role">${esc(e?.name ?? "?")} · ${fmtTime(r.at)}</div>
      <p class="personality">${esc(r.body || "")}</p>
      <div class="btn-row"><button class="btn small" data-del-report="${r.id}">Hapus</button></div></div>`;
  }).join("") || `<div class="empty">Belum ada laporan.</div>`;
  box.querySelectorAll("[data-del-report]").forEach((b) => b.addEventListener("click", () => {
    state.reports = state.reports.filter((r) => r.id !== b.dataset.delReport);
    save(); renderAll();
  }));
}

function renderLogin() {
  $("#login-list").innerHTML = state.employees.map((e) => `<div class="card">
    <div class="row"><span class="avatar" style="background:${esc(e.color)}">${esc(e.name[0])}</span>
      <div style="flex:1"><h3>${esc(e.name)}</h3><div class="role">${esc(e.platform)}</div></div>
      <span class="status-pill ${e.status}">${statusLabel(e.status)}</span></div>
    <div class="login-line">${e.museConnected ? "✅ Terhubung (ditandai manual)" : "⚠️ Belum terhubung"}</div>
    <div class="btn-row">
      <button class="btn pink small" data-muse="${e.id}">Buka Muse (Login)</button>
      <button class="btn lime small" data-mark="${e.id}">${e.museConnected ? "Tandai belum login" : "Saya sudah login"}</button>
    </div></div>`).join("");
  const root = $("#login-list");
  root.querySelectorAll("[data-muse]").forEach((b) => b.addEventListener("click", () => openMuse(empById(b.dataset.muse))));
  root.querySelectorAll("[data-mark]").forEach((b) => b.addEventListener("click", () => {
    const e = empById(b.dataset.mark); if (!e) return;
    e.museConnected = !e.museConnected; save(); renderAll();
  }));
}

/* ---------- Login Muse (plugin native, fallback web) ---------- */
async function openMuse(emp) {
  if (!emp) return;
  try {
    if (window.Capacitor?.Plugins?.MuseLogin) {
      const r = await window.Capacitor.Plugins.MuseLogin.openMuse({
        employeeId: emp.id, employeeName: emp.name, profileId: emp.profileId,
      });
      toast(String(r?.message || "Jendela Muse dibuka."));
      return;
    }
    throw new Error("plugin tidak tersedia");
  } catch (err) {
    // Fallback kalau dibuka di browser / preview: buka muse.ai di tab baru.
    // Di APK, jalur ini TIDAK dipakai — yang dipakai plugin native di atas.
    toast("Di preview browser, login Muse dibuka di tab baru. Di APK, login dibuka di WebView dalam aplikasi.");
    window.open("https://muse.ai", "_blank");
  }
}

/* ---------- Bottom sheet ---------- */
function openSheet(title, html) {
  $("#sheet-title").textContent = title;
  $("#sheet-body").innerHTML = html;
  $("#sheet-backdrop").classList.add("open");
}
function closeSheet() { $("#sheet-backdrop").classList.remove("open"); }
$("#sheet-backdrop").addEventListener("click", (e) => { if (e.target.id === "sheet-backdrop") closeSheet(); });

function employeeForm(emp) {
  return `<form id="emp-form">
    <label>Nama</label><input id="f-name" required maxlength="60" value="${esc(emp?.name ?? "")}" />
    <label>Peran / tugas</label><input id="f-role" required maxlength="120" value="${esc(emp?.role ?? "")}" />
    <label>Platform</label><input id="f-platform" required maxlength="60" value="${esc(emp?.platform ?? "")}" />
    <label>Karakter / gaya kerja</label><input id="f-personality" maxlength="300" value="${esc(emp?.personality ?? "")}" />
    <label>Target harian (0 = tanpa target)</label><input id="f-target" type="number" min="0" max="100" value="${emp?.target ?? 0}" />
    <label>Satuan target</label><input id="f-target-unit" maxlength="30" value="${esc(emp?.targetUnit ?? "")}" />
    <label>Warna</label><input id="f-color" type="color" value="${esc(emp?.color ?? "#c2410c")}" />
    <label>Status</label><select id="f-status">
      ${["standby", "kerja", "istirahat"].map((s) => `<option value="${s}" ${emp?.status === s ? "selected" : ""}>${statusLabel(s)}</option>`).join("")}
    </select>
    <label>Catatan</label><input id="f-note" maxlength="200" value="${esc(emp?.note ?? "")}" />
    <div class="btn-row"><button type="button" class="btn" id="sheet-cancel">Batal</button>
    <button type="submit" class="btn pink">Simpan</button></div>
  </form>`;
}
function openEmployeeSheet(emp) {
  openSheet(emp ? `Edit — ${emp.name}` : "Tambah Karyawan", employeeForm(emp));
  $("#sheet-cancel").addEventListener("click", closeSheet);
  $("#emp-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const data = {
      name: $("#f-name").value.trim(), role: $("#f-role").value.trim(),
      platform: $("#f-platform").value.trim(), personality: $("#f-personality").value.trim(),
      target: Math.max(0, parseInt($("#f-target").value || "0", 10)),
      targetUnit: $("#f-target-unit").value.trim(), color: $("#f-color").value,
      status: $("#f-status").value, note: $("#f-note").value.trim(),
    };
    if (!data.name || !data.role || !data.platform) return;
    if (emp) { Object.assign(emp, data); toast("Karyawan diperbarui."); }
    else { state.employees.push({ id: uuid(), profileId: uuid(), museConnected: false, ...data }); toast("Karyawan baru ditambahkan."); }
    save(); renderAll(); closeSheet();
  });
}

function openDetail(id) {
  const e = empById(id); if (!e) return;
  const tasks = tasksOf(id);
  openSheet(`${e.name} — Detail`, `
    <p><strong>${esc(e.role)}</strong> · ${esc(e.platform)}</p>
    <p class="personality">${esc(e.personality || "")}</p>
    <p class="hint">Status: ${statusLabel(e.status)} · Muse: ${e.museConnected ? "✅ Terhubung (ditandai manual)" : "⚠️ Belum terhubung"}</p>
    ${e.note ? `<div class="note-box">📝 ${esc(e.note)}</div>` : ""}
    <h2 class="section-title">Tugas ${esc(e.name)}</h2>
    ${tasks.map((t) => `<div class="task-item ${t.status === "selesai" ? "done" : ""}">
      <div class="t-body"><div class="t-title">${esc(t.title)}</div><div class="t-detail">${esc(t.detail || "")}</div></div>
      <span class="chip ${t.status}">${taskLabel(t.status)}</span></div>`).join("") || `<div class="empty">Belum ada tugas.</div>`}
    <form id="task-form" style="display:flex;gap:8px;margin-top:10px">
      <input id="task-title" required placeholder="Judul tugas baru" style="flex:1" />
      <button class="btn pink" type="submit">+ Tugas</button>
    </form>
    <div class="btn-row">
      <button class="btn pink" id="d-muse">Buka Muse (Login)</button>
      <button class="btn lime" id="d-mark">${e.museConnected ? "Tandai belum login" : "Saya sudah login"}</button>
    </div>
    <div class="btn-row">
      <button class="btn" id="d-edit">Edit Karyawan</button>
      <button class="btn" id="d-del" style="background:#ffd7de">Hapus Karyawan</button>
    </div>
    <p class="hint">Menghapus karyawan TIDAK otomatis menghapus sesi login Muse-nya. Logout dulu dari dalam muse.ai kalau mau putus total.</p>
    <div class="btn-row"><button class="btn block" id="sheet-cancel">Tutup</button></div>`);
  $("#sheet-cancel").addEventListener("click", closeSheet);
  $("#task-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const title = $("#task-title").value.trim(); if (!title) return;
    state.tasks.push({ id: uuid(), employeeId: id, title, detail: "", status: "belum", createdAt: Date.now() });
    save(); renderAll(); openDetail(id);
  });
  $("#d-muse").addEventListener("click", () => openMuse(e));
  $("#d-mark").addEventListener("click", () => { e.museConnected = !e.museConnected; save(); renderAll(); openDetail(id); });
  $("#d-edit").addEventListener("click", () => openEmployeeSheet(e));
  $("#d-del").addEventListener("click", () => {
    if (!confirm(`Hapus karyawan ${e.name}? Tugas & laporannya ikut terhapus. Sesi login Muse-nya TIDAK ikut terhapus otomatis.`)) return;
    state.tasks = state.tasks.filter((t) => t.employeeId !== id);
    state.reports = state.reports.filter((r) => r.employeeId !== id);
    state.employees = state.employees.filter((x) => x.id !== id);
    save(); renderAll(); closeSheet(); toast("Karyawan dihapus.");
  });
}

/* ---------- FAB: aksi cepat sesuai tab ---------- */
$("#fab").addEventListener("click", () => {
  if (state.screen === "laporan") return openReportSheet();
  if (state.screen === "tugas" || state.screen === "beranda") return openTaskSheet();
  if (state.screen === "obrolan") { showScreen("obrolan"); $("#chat-input").focus(); return; }
  return openEmployeeSheet(null);
});
function openTaskSheet() {
  openSheet("Tugas Baru", `<form id="new-task-form">
    <label>Untuk karyawan</label><select id="nt-emp">${state.employees.map((e) => `<option value="${e.id}">${esc(e.name)} — ${esc(e.platform)}</option>`).join("")}</select>
    <label>Judul tugas</label><input id="nt-title" required maxlength="120" placeholder="Contoh: Bikin 5 pin UBAN" />
    <label>Detail</label><textarea id="nt-detail" rows="3" placeholder="Detail tugas…"></textarea>
    <div class="btn-row"><button type="button" class="btn" id="sheet-cancel">Batal</button>
    <button type="submit" class="btn pink">Simpan Tugas</button></div></form>`);
  $("#sheet-cancel").addEventListener("click", closeSheet);
  $("#new-task-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    state.tasks.push({ id: uuid(), employeeId: $("#nt-emp").value, title: $("#nt-title").value.trim(), detail: $("#nt-detail").value.trim(), status: "belum", createdAt: Date.now() });
    save(); renderAll(); closeSheet(); toast("Tugas ditambahkan."); showScreen("tugas");
  });
}
function openReportSheet() {
  openSheet("Setor Laporan Khusus", `<form id="new-report-form">
    <label>Karyawan pelapor</label><select id="nr-emp">${state.employees.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join("")}</select>
    <label>Judul laporan</label><input id="nr-title" required maxlength="120" placeholder="Contoh: 5 pin UBAN selesai" />
    <label>Isi laporan</label><textarea id="nr-body" rows="4" placeholder="Isi laporan…"></textarea>
    <div class="btn-row"><button type="button" class="btn" id="sheet-cancel">Batal</button>
    <button type="submit" class="btn pink">Setor Laporan</button></div></form>`);
  $("#sheet-cancel").addEventListener("click", closeSheet);
  $("#new-report-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    state.reports.push({ id: uuid(), employeeId: $("#nr-emp").value, title: $("#nr-title").value.trim(), body: $("#nr-body").value.trim(), at: Date.now() });
    save(); renderAll(); closeSheet(); toast("Laporan disetor."); showScreen("laporan");
  });
}

/* ---------- Obrolan + balasan otomatis lokal ---------- */
function isBossQuestion(body) {
  const b = body.toLowerCase();
  return /gimana|bagaimana|hey|halo|hai\b|kerjaan|progres|progress|udah sampai mana|sudah sampai mana|kabarin|update/.test(b) || b.trim().endsWith("?");
}
function employeeReply(emp) {
  const open = tasksOf(emp.id).filter((t) => t.status !== "selesai");
  const done = tasksOf(emp.id).filter((t) => t.status === "selesai");
  const dated = (state.counters[today()] || {})[emp.id] || 0;
  const target = emp.target > 0 ? ` Target hari ini ${dated}/${emp.target} ${emp.targetUnit}.` : "";
  const openTxt = open.length ? ` Masih kerjain: ${open.map((t) => t.title).join("; ")}.` : " Nggak ada tugas terbuka.";
  const doneTxt = done.length ? ` Sudah selesai: ${done.length} tugas.` : "";
  const noteTxt = emp.note ? ` Catatan: ${emp.note}.` : "";
  return `Bos, aku ${emp.name} (${statusLabel(emp.status).toLowerCase()}).${openTxt}${doneTxt}${target}${noteTxt}`;
}
function pushMessage(sender, employeeId, body) {
  state.messages.push({ id: uuid(), sender, employeeId, body, at: Date.now() });
  save(); renderChat();
}
$("#chat-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const body = $("#chat-input").value.trim(); if (!body) return;
  const senderId = $("#chat-sender").value;
  const sender = senderId ? empById(senderId)?.name ?? "Bos" : "Bos";
  pushMessage(sender, senderId || null, body);
  $("#chat-input").value = "";
  if (!senderId && isBossQuestion(body)) {
    state.employees.forEach((emp, i) => {
      setTimeout(() => pushMessage(emp.name, emp.id, employeeReply(emp)), 900 * (i + 1));
    });
  }
});

showScreen(state.screen || "beranda");
renderAll();

// Daftarkan service worker PWA (hanya kalau dibuka lewat https / localhost).
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

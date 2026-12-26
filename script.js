var ADMIN_EMAIL = "admin@bauman.open";
var ADMIN_PASSWORD = "bauman2026";
var nextId = 100;

var defaultTeams = [
  { id: 1, name: "Bauman Force", game: "CS2" },
  { id: 2, name: "Polytech Squad", game: "CS2" },
  { id: 3, name: "МГТУ.Ярость", game: "Dota 2" },
  { id: 4, name: "HSE Titans", game: "Dota 2" },
  { id: 5, name: "Valorant Crew", game: "Valorant" },
  { id: 6, name: "HSE Valkyrie", game: "Valorant" }
];

var defaultMatches = [
  { id: 1, game: "CS2", home: "Bauman Force", away: "Polytech Squad", stage: "Группа A", time: "15 марта · 12:00" },
  { id: 2, game: "CS2", home: "MIREA Five", away: "MAI Core", stage: "Группа A", time: "15 марта · 14:00" },
  { id: 3, game: "Dota 2", home: "МГТУ.Ярость", away: "HSE Titans", stage: "Группа B", time: "15 марта · 13:00" },
  { id: 4, game: "Dota 2", home: "RUDN Pulse", away: "MIPT Core", stage: "Группа B", time: "15 марта · 15:30" },
  { id: 5, game: "Valorant", home: "Valorant Crew", away: "HSE Valkyrie", stage: "Полуфинал", time: "16 марта · 12:00" },
  { id: 6, game: "CS2", home: "Победитель A", away: "Победитель B", stage: "Финал", time: "16 марта · 17:00" }
];

function loadJSON(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function saveJSON(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

var teams = loadJSON("bo_teams", defaultTeams);
var matches = loadJSON("bo_matches", defaultMatches);
var applications = loadJSON("bo_apps", []);

function saveTeams() { saveJSON("bo_teams", teams); }
function saveMatches() { saveJSON("bo_matches", matches); }
function saveApps() { saveJSON("bo_apps", applications); }

function go(name) {
  var ids = ["home", "schedule", "teams", "register", "account"];
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (!el) continue;
    el.classList.toggle("show", ids[i] === name);
  }
  window.scrollTo(0, 0);
  if (name === "account") refreshAccountView();
  if (name === "register") renderApplications();
  if (name === "teams") renderTeams();
  if (name === "schedule") renderMatches();
}

function renderTeams() {
  var grid = document.getElementById("team-grid");
  var adminList = document.getElementById("admin-teams");
  grid.innerHTML = "";
  if (adminList) adminList.innerHTML = "";
  for (var i = 0; i < teams.length; i++) {
    (function (team) {
      var card = document.createElement("div");
      card.className = "team-card";
      card.innerHTML = '<span class="game-tag">' + team.game + "</span><strong>" + team.name + "</strong>";
      grid.appendChild(card);
      if (adminList) {
        var row = document.createElement("div");
        row.className = "admin-row";
        row.innerHTML = "<span>" + team.name + " · " + team.game + "</span>";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn-del";
        del.textContent = "Удалить";
        del.onclick = function () {
          teams = teams.filter(function (t) { return t.id !== team.id; });
          saveTeams();
          renderTeams();
        };
        row.appendChild(del);
        adminList.appendChild(row);
      }
    })(teams[i]);
  }
}

function renderMatches() {
  var list = document.getElementById("match-list");
  var adminList = document.getElementById("admin-matches");
  var filter = document.getElementById("game-filter").value;
  list.innerHTML = "";
  if (adminList) adminList.innerHTML = "";
  var visible = 0;
  for (var i = 0; i < matches.length; i++) {
    (function (m) {
      if (adminList) {
        var row = document.createElement("div");
        row.className = "admin-row";
        row.innerHTML = "<span>#" + m.id + " · " + m.game + ": " + m.home + " vs " + m.away + "</span>";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn-del";
        del.textContent = "Удалить";
        del.onclick = function () {
          matches = matches.filter(function (x) { return x.id !== m.id; });
          saveMatches();
          renderMatches();
        };
        row.appendChild(del);
        adminList.appendChild(row);
      }
      if (filter && m.game !== filter) return;
      visible++;
      var li = document.createElement("li");
      li.className = "match-item";
      li.innerHTML =
        '<div class="match-top"><span class="game-tag">' + m.game + '</span><span class="match-stage">' + m.stage + "</span></div>" +
        '<div class="match-pair"><span>' + m.home + '</span><span class="vs">vs</span><span>' + m.away + "</span></div>" +
        '<div class="match-time">' + m.time + "</div>";
      list.appendChild(li);
    })(matches[i]);
  }
  document.getElementById("match-status").textContent = visible ? "Матчей: " + visible : "Матчи не найдены";
}

function renderApplications() {
  var box = document.getElementById("applications-list");
  var adminBox = document.getElementById("admin-apps");
  if (box) box.innerHTML = "";
  if (adminBox) adminBox.innerHTML = "";
  if (!applications.length) {
    if (box) box.innerHTML = '<p class="hint">Пока заявок нет.</p>';
    if (adminBox) adminBox.innerHTML = '<p class="hint">Пока заявок нет.</p>';
    return;
  }
  for (var i = 0; i < applications.length; i++) {
    (function (app) {
      var html = "<span><b>" + app.team + "</b> · " + app.game + " · " + app.captain + " · " + app.contact + "</span>";
      if (box) {
        var row = document.createElement("div");
        row.className = "admin-row";
        row.innerHTML = html;
        box.appendChild(row);
      }
      if (adminBox) {
        var row2 = document.createElement("div");
        row2.className = "admin-row";
        row2.innerHTML = html;
        var add = document.createElement("button");
        add.type = "button";
        add.className = "btn-del";
        add.style.borderColor = "#166534";
        add.style.color = "#86efac";
        add.textContent = "В список";
        add.onclick = function () {
          teams.push({ id: nextId++, name: app.team, game: app.game });
          saveTeams();
          applications = applications.filter(function (a) { return a.id !== app.id; });
          saveApps();
          renderTeams();
          renderApplications();
        };
        row2.appendChild(add);
        adminBox.appendChild(row2);
      }
    })(applications[i]);
  }
}

function submitTeamReg(e) {
  e.preventDefault();
  var app = {
    id: nextId++,
    team: document.getElementById("reg-team-name").value.trim(),
    game: document.getElementById("reg-team-game").value,
    captain: document.getElementById("reg-captain").value.trim(),
    contact: document.getElementById("reg-contact").value.trim(),
    roster: document.getElementById("reg-roster").value.trim()
  };
  applications.push(app);
  saveApps();
  // also add to public teams list immediately for demo
  teams.push({ id: nextId++, name: app.team, game: app.game });
  saveTeams();
  e.target.reset();
  document.getElementById("reg-team-msg").textContent = "Заявка сохранена. Команда добавлена в список.";
  renderApplications();
  renderTeams();
  return false;
}

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function runDraw(e) {
  e.preventDefault();
  var game = document.getElementById("draw-game").value;
  var stage = document.getElementById("draw-stage").value.trim();
  var time = document.getElementById("draw-time").value.trim();
  var pool = teams.filter(function (t) { return t.game === game; });
  var msg = document.getElementById("draw-msg");
  if (pool.length < 2) {
    msg.textContent = "Нужно минимум 2 команды в этой дисциплине.";
    return false;
  }
  var shuffled = shuffle(pool);
  var created = 0;
  for (var i = 0; i + 1 < shuffled.length; i += 2) {
    matches.push({
      id: nextId++,
      game: game,
      home: shuffled[i].name,
      away: shuffled[i + 1].name,
      stage: stage,
      time: time
    });
    created++;
  }
  saveMatches();
  renderMatches();
  var rest = shuffled.length % 2 === 1 ? " Одна команда без пары: " + shuffled[shuffled.length - 1].name + "." : "";
  msg.textContent = "Создано матчей: " + created + "." + rest;
  return false;
}

function getUsers() { return loadJSON("bo_users", []); }
function saveUsers(u) { saveJSON("bo_users", u); }
function getSession() { return loadJSON("bo_session", null); }
function setSession(u) { if (u) saveJSON("bo_session", u); else localStorage.removeItem("bo_session"); }
function isAdmin(u) { return u && u.email === ADMIN_EMAIL; }

function showAccountChoice() {
  document.getElementById("account-choice").hidden = false;
  document.getElementById("account-login").hidden = true;
  document.getElementById("account-register").hidden = true;
  document.getElementById("account-profile").hidden = true;
}
function showLogin() {
  document.getElementById("account-choice").hidden = true;
  document.getElementById("account-login").hidden = false;
  document.getElementById("account-register").hidden = true;
  document.getElementById("account-profile").hidden = true;
  document.getElementById("login-msg").textContent = "";
}
function showRegister() {
  document.getElementById("account-choice").hidden = true;
  document.getElementById("account-login").hidden = true;
  document.getElementById("account-register").hidden = false;
  document.getElementById("account-profile").hidden = true;
  document.getElementById("register-msg").textContent = "";
}

function fillPlayerForm(user) {
  var can = user.canPlay || [];
  var reg = user.registered || [];
  document.getElementById("can-cs2").checked = can.indexOf("CS2") !== -1;
  document.getElementById("can-dota").checked = can.indexOf("Dota 2") !== -1;
  document.getElementById("can-val").checked = can.indexOf("Valorant") !== -1;
  document.getElementById("in-cs2").checked = reg.indexOf("CS2") !== -1;
  document.getElementById("in-dota").checked = reg.indexOf("Dota 2") !== -1;
  document.getElementById("in-val").checked = reg.indexOf("Valorant") !== -1;
  document.getElementById("player-team").value = user.teamName || "";
  document.getElementById("player-roster").value = user.roster || "";
  document.getElementById("player-captain-contact").value = user.captainContact || "";
}

function showProfile(user) {
  document.getElementById("account-choice").hidden = true;
  document.getElementById("account-login").hidden = true;
  document.getElementById("account-register").hidden = true;
  document.getElementById("account-profile").hidden = false;
  document.getElementById("profile-name").textContent = user.name;
  document.getElementById("profile-email").textContent = user.email;
  document.getElementById("nav-account-btn").textContent = user.name;
  var admin = isAdmin(user);
  document.getElementById("profile-banner").textContent = admin ? "Вы вошли как администратор" : "Вы вошли как игрок";
  document.getElementById("profile-title").textContent = admin ? "Админ-профиль" : "Профиль игрока";
  document.getElementById("player-panel").hidden = admin;
  document.getElementById("admin-panel").hidden = !admin;
  if (!admin) fillPlayerForm(user);
  if (admin) {
    renderTeams();
    renderMatches();
    renderApplications();
  }
}

function refreshAccountView() {
  var session = getSession();
  if (!session) {
    document.getElementById("nav-account-btn").textContent = "Аккаунт";
    showAccountChoice();
    return;
  }
  var users = getUsers();
  var full = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === session.email) full = users[i];
  }
  showProfile(full || session);
}

function ensureAdminUser() {
  var users = getUsers();
  var ok = false;
  for (var i = 0; i < users.length; i++) if (users[i].email === ADMIN_EMAIL) ok = true;
  if (!ok) {
    users.push({ name: "Админ", email: ADMIN_EMAIL, pass: ADMIN_PASSWORD, role: "admin" });
    saveUsers(users);
  }
}

function doRegister(e) {
  e.preventDefault();
  var name = document.getElementById("reg-name").value.trim();
  var email = document.getElementById("reg-email").value.trim().toLowerCase();
  var pass = document.getElementById("reg-pass").value;
  if (email === ADMIN_EMAIL) {
    document.getElementById("register-msg").textContent = "Этот email зарезервирован.";
    return false;
  }
  var users = getUsers();
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === email) {
      document.getElementById("register-msg").textContent = "Такой email уже есть.";
      return false;
    }
  }
  var user = { name: name, email: email, pass: pass, role: "player", canPlay: [], registered: [], teamName: "", roster: "", captainContact: "" };
  users.push(user);
  saveUsers(users);
  setSession({ name: name, email: email });
  showProfile(user);
  return false;
}

function doLogin(e) {
  e.preventDefault();
  ensureAdminUser();
  var email = document.getElementById("login-email").value.trim().toLowerCase();
  var pass = document.getElementById("login-pass").value;
  var users = getUsers();
  var found = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === email && users[i].pass === pass) found = users[i];
  }
  if (!found) {
    document.getElementById("login-msg").textContent = "Неверный email или пароль.";
    return false;
  }
  setSession({ name: found.name, email: found.email });
  showProfile(found);
  return false;
}

function doLogout() {
  setSession(null);
  document.getElementById("nav-account-btn").textContent = "Аккаунт";
  showAccountChoice();
}

function selected(ids) {
  var out = [];
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (el && el.checked) out.push(el.value);
  }
  return out;
}

function savePlayerProfile(e) {
  e.preventDefault();
  var session = getSession();
  if (!session) return false;
  var users = getUsers();
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === session.email) {
      users[i].canPlay = selected(["can-cs2", "can-dota", "can-val"]);
      users[i].registered = selected(["in-cs2", "in-dota", "in-val"]);
      users[i].teamName = document.getElementById("player-team").value.trim();
      users[i].roster = document.getElementById("player-roster").value.trim();
      users[i].captainContact = document.getElementById("player-captain-contact").value.trim();
      saveUsers(users);
      document.getElementById("player-msg").textContent = "Профиль сохранён.";
      return false;
    }
  }
  return false;
}

function addTeam(e) {
  e.preventDefault();
  teams.push({ id: nextId++, name: document.getElementById("admin-team-name").value.trim(), game: document.getElementById("admin-team-game").value });
  saveTeams();
  e.target.reset();
  renderTeams();
  return false;
}

function addMatch(e) {
  e.preventDefault();
  matches.push({
    id: nextId++,
    game: document.getElementById("admin-match-game").value,
    home: document.getElementById("admin-match-home").value.trim(),
    away: document.getElementById("admin-match-away").value.trim(),
    stage: document.getElementById("admin-match-stage").value.trim(),
    time: document.getElementById("admin-match-time").value.trim()
  });
  saveMatches();
  e.target.reset();
  renderMatches();
  return false;
}

function editMatch(e) {
  e.preventDefault();
  var id = Number(document.getElementById("edit-match-id").value);
  var found = false;
  for (var i = 0; i < matches.length; i++) {
    if (matches[i].id === id) {
      matches[i].game = document.getElementById("edit-match-game").value;
      matches[i].home = document.getElementById("edit-match-home").value.trim();
      matches[i].away = document.getElementById("edit-match-away").value.trim();
      matches[i].stage = document.getElementById("edit-match-stage").value.trim();
      matches[i].time = document.getElementById("edit-match-time").value.trim();
      found = true;
    }
  }
  document.getElementById("edit-msg").textContent = found ? "Матч обновлён." : "ID не найден.";
  if (found) { saveMatches(); renderMatches(); }
  return false;
}

(function () {
  ensureAdminUser();
  renderTeams();
  renderMatches();
  renderApplications();
  refreshAccountView();
  go("home");
})();

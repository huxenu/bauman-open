/* Bauman Open
   Admin login: admin@bauman.open / bauman2026
   Data lives in localStorage (works on GitHub Pages per browser).
*/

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
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

var teams = loadJSON("bo_teams", defaultTeams);
var matches = loadJSON("bo_matches", defaultMatches);

function saveTeams() { saveJSON("bo_teams", teams); }
function saveMatches() { saveJSON("bo_matches", matches); }

function go(name) {
  var ids = ["home", "schedule", "teams", "account"];
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (!el) continue;
    if (ids[i] === name) el.classList.add("show");
    else el.classList.remove("show");
  }
  window.scrollTo(0, 0);
  if (name === "account") refreshAccountView();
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
  var filterEl = document.getElementById("game-filter");
  var filter = filterEl ? filterEl.value : "";
  list.innerHTML = "";
  if (adminList) adminList.innerHTML = "";
  var visible = 0;

  for (var i = 0; i < matches.length; i++) {
    (function (m) {
      if (adminList) {
        var row = document.createElement("div");
        row.className = "admin-row";
        row.innerHTML = "<span>#" + m.id + " · " + m.game + ": " + m.home + " vs " + m.away + " · " + m.time + "</span>";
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

  var status = document.getElementById("match-status");
  if (status) status.textContent = visible ? "Матчей: " + visible : "Матчи не найдены";
}

function getUsers() { return loadJSON("bo_users", []); }
function saveUsers(users) { saveJSON("bo_users", users); }

function getSession() { return loadJSON("bo_session", null); }
function setSession(user) {
  if (user) saveJSON("bo_session", user);
  else localStorage.removeItem("bo_session");
}

function isAdminUser(user) {
  return user && user.email === ADMIN_EMAIL;
}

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
  document.getElementById("reg-cs2").checked = reg.indexOf("CS2") !== -1;
  document.getElementById("reg-dota").checked = reg.indexOf("Dota 2") !== -1;
  document.getElementById("reg-val").checked = reg.indexOf("Valorant") !== -1;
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

  var admin = isAdminUser(user);
  document.getElementById("profile-banner").textContent = admin
    ? "Вы вошли как администратор"
    : "Вы вошли как игрок";
  document.getElementById("profile-title").textContent = admin ? "Админ-профиль" : "Профиль игрока";

  document.getElementById("player-panel").hidden = admin;
  document.getElementById("admin-panel").hidden = !admin;

  if (!admin) fillPlayerForm(user);
  if (admin) {
    renderTeams();
    renderMatches();
  }
}

function refreshAccountView() {
  var session = getSession();
  if (session) {
    var users = getUsers();
    var full = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === session.email) full = users[i];
    }
    if (session.email === ADMIN_EMAIL) {
      showProfile({ name: "Админ", email: ADMIN_EMAIL, role: "admin" });
      return;
    }
    if (full) showProfile(full);
    else showProfile(session);
  } else {
    document.getElementById("nav-account-btn").textContent = "Аккаунт";
    showAccountChoice();
  }
}

function ensureAdminUser() {
  var users = getUsers();
  var exists = false;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === ADMIN_EMAIL) exists = true;
  }
  if (!exists) {
    users.push({
      name: "Админ",
      email: ADMIN_EMAIL,
      pass: ADMIN_PASSWORD,
      role: "admin"
    });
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

  var user = {
    name: name,
    email: email,
    pass: pass,
    role: "player",
    canPlay: [],
    registered: [],
    teamName: "",
    roster: "",
    captainContact: ""
  };
  users.push(user);
  saveUsers(users);
  setSession({ name: name, email: email });
  document.getElementById("register-msg").textContent = "Аккаунт создан.";
  showProfile(user);
  return false;
}

function doLogin(e) {
  e.preventDefault();
  var email = document.getElementById("login-email").value.trim().toLowerCase();
  var pass = document.getElementById("login-pass").value;
  ensureAdminUser();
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
  document.getElementById("login-msg").textContent = "Вход выполнен.";
  showProfile(found);
  return false;
}

function doLogout() {
  setSession(null);
  document.getElementById("nav-account-btn").textContent = "Аккаунт";
  showAccountChoice();
}

function selectedGames(ids) {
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
      users[i].canPlay = selectedGames(["can-cs2", "can-dota", "can-val"]);
      users[i].registered = selectedGames(["reg-cs2", "reg-dota", "reg-val"]);
      users[i].teamName = document.getElementById("player-team").value.trim();
      users[i].roster = document.getElementById("player-roster").value.trim();
      users[i].captainContact = document.getElementById("player-captain-contact").value.trim();
      saveUsers(users);
      setSession({ name: users[i].name, email: users[i].email });
      document.getElementById("player-msg").textContent = "Профиль сохранён.";
      return false;
    }
  }
  document.getElementById("player-msg").textContent = "Не удалось сохранить.";
  return false;
}

function addTeam(e) {
  e.preventDefault();
  teams.push({
    id: nextId++,
    name: document.getElementById("admin-team-name").value.trim(),
    game: document.getElementById("admin-team-game").value
  });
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
      break;
    }
  }
  var msg = document.getElementById("edit-msg");
  if (!found) {
    msg.textContent = "Матч с таким ID не найден.";
    return false;
  }
  saveMatches();
  renderMatches();
  msg.textContent = "Матч #" + id + " обновлён.";
  return false;
}

function saveFormUrl(e) {
  e.preventDefault();
  var url = document.getElementById("admin-form-url").value.trim();
  if (url) {
    localStorage.setItem("bo_form_url", url);
    document.getElementById("yandex-form-link").href = url;
  }
  return false;
}

// init
(function () {
  ensureAdminUser();

  var url = localStorage.getItem("bo_form_url");
  if (url) {
    document.getElementById("yandex-form-link").href = url;
    var urlInput = document.getElementById("admin-form-url");
    if (urlInput) urlInput.value = url;
  }

  renderTeams();
  renderMatches();
  refreshAccountView();
  go("home");
})();

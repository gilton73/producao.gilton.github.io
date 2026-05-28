const STORAGE_KEY = "futdepen-state-v1";

const seedState = {
  teams: [
    {
      id: "team-aurora",
      name: "Aurora FC",
      color: "#16745b",
      athleteIds: ["athlete-caio"],
      players: ["Caio", "Renan", "Davi", "Leo", "Bruno", "Nicolas"],
    },
    {
      id: "team-atlas",
      name: "Atlas United",
      color: "#2f6fed",
      athleteIds: ["athlete-rafa"],
      players: ["Mateus", "Igor", "Rafa", "Joao", "Luis", "Thiago"],
    },
    {
      id: "team-vila",
      name: "Vila Norte",
      color: "#c94444",
      athleteIds: [],
      players: ["Andre", "Pedro", "Samuel", "Felipe", "Danilo"],
    },
  ],
  athletes: [
    {
      id: "athlete-caio",
      name: "Caio Martins",
      phone: "(11) 98888-1010",
      type: "monthly",
      amount: 120,
      status: "active",
    },
    {
      id: "athlete-renan",
      name: "Renan Costa",
      phone: "(11) 97777-2020",
      type: "monthly",
      amount: 120,
      status: "active",
    },
    {
      id: "athlete-rafa",
      name: "Rafa Lima",
      phone: "(11) 96666-3030",
      type: "single",
      amount: 35,
      status: "active",
    },
  ],
  payments: [
    {
      id: "payment-1",
      athleteId: "athlete-caio",
      type: "monthly",
      date: "2026-05-05",
      amount: 120,
      status: "paid",
      notes: "Mensalidade de maio.",
    },
    {
      id: "payment-2",
      athleteId: "athlete-renan",
      type: "monthly",
      date: "2026-05-05",
      amount: 120,
      status: "pending",
      notes: "Aguardando Pix.",
    },
    {
      id: "payment-3",
      athleteId: "athlete-rafa",
      type: "single",
      date: "2026-05-19",
      amount: 35,
      status: "paid",
      notes: "Avulso da partida.",
    },
  ],
  matches: [
    {
      id: "match-1",
      homeTeamId: "team-aurora",
      awayTeamId: "team-atlas",
      date: "2026-05-23",
      time: "19:30",
      venue: "Campo principal",
      owner: "Marcos",
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      notes: "Confirmar arbitragem ate 16h.",
    },
    {
      id: "match-2",
      homeTeamId: "team-vila",
      awayTeamId: "team-aurora",
      date: "2026-05-25",
      time: "20:00",
      venue: "Arena Society",
      owner: "Patricia",
      status: "scheduled",
      homeScore: 0,
      awayScore: 0,
      notes: "Vila Norte joga de vermelho.",
    },
    {
      id: "match-3",
      homeTeamId: "team-atlas",
      awayTeamId: "team-vila",
      date: "2026-05-19",
      time: "21:00",
      venue: "Campo 2",
      owner: "Marcos",
      status: "finished",
      homeScore: 3,
      awayScore: 2,
      notes: "Partida finalizada sem pendencias.",
    },
  ],
};

let state = loadState();
let activeView = "dashboard";
let activeStatus = "all";

const views = {
  dashboard: document.querySelector("#dashboardView"),
  matches: document.querySelector("#matchesView"),
  athletes: document.querySelector("#athletesView"),
  teams: document.querySelector("#teamsView"),
  payments: document.querySelector("#paymentsView"),
};

const elements = {
  metricsGrid: document.querySelector("#metricsGrid"),
  upcomingMatches: document.querySelector("#upcomingMatches"),
  pendingList: document.querySelector("#pendingList"),
  matchesList: document.querySelector("#matchesList"),
  athletesList: document.querySelector("#athletesList"),
  teamsList: document.querySelector("#teamsList"),
  paymentsList: document.querySelector("#paymentsList"),
  paymentTotals: document.querySelector("#paymentTotals"),
  matchSearch: document.querySelector("#matchSearch"),
  matchModal: document.querySelector("#matchModal"),
  matchForm: document.querySelector("#matchForm"),
  athleteForm: document.querySelector("#athleteForm"),
  teamForm: document.querySelector("#teamForm"),
  paymentForm: document.querySelector("#paymentForm"),
  emptyTemplate: document.querySelector("#emptyTemplate"),
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(seedState);

  try {
    return normalizeState(JSON.parse(saved));
  } catch {
    return structuredClone(seedState);
  }
}

function normalizeState(saved) {
  const normalized = {
    ...structuredClone(seedState),
    ...saved,
    teams: Array.isArray(saved.teams) ? saved.teams : seedState.teams,
    matches: Array.isArray(saved.matches) ? saved.matches : seedState.matches,
    athletes: Array.isArray(saved.athletes) ? saved.athletes : seedState.athletes,
    payments: Array.isArray(saved.payments) ? saved.payments : seedState.payments,
  };
  normalized.teams = normalized.teams.map((team) => ({
    ...team,
    athleteIds: Array.isArray(team.athleteIds) ? team.athleteIds : [],
    players: Array.isArray(team.players) ? team.players : [],
  }));
  normalized.athletes = normalized.athletes.map((athlete) => {
    const { teamId, ...independentAthlete } = athlete;
    return independentAthlete;
  });
  return normalized;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function teamById(id) {
  return state.teams.find((team) => team.id === id) ?? {
    id: "missing",
    name: "Sem time",
    color: "#667181",
    athleteIds: [],
    players: [],
  };
}

function athleteById(id) {
  return state.athletes.find((athlete) => athlete.id === id) ?? {
    id: "missing",
    name: "Atleta removido",
    phone: "",
    type: "single",
    amount: 0,
    status: "paused",
  };
}

function statusLabel(status) {
  return {
    scheduled: "Agendada",
    live: "Em jogo",
    finished: "Finalizada",
  }[status];
}

function paymentStatusLabel(status) {
  return status === "paid" ? "Pago" : "Pendente";
}

function typeLabel(type) {
  return type === "monthly" ? "Mensalista" : "Avulso";
}

function isAthleteCompliant(athleteId) {
  const athlete = athleteById(athleteId);
  const hasPending = state.payments.some((payment) => payment.athleteId === athleteId && payment.status === "pending");
  return athlete.status === "active" && !hasPending;
}

function formatMoney(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));
}

function formatDate(date, time = "00:00") {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(year, month - 1, day, hour, minute));
}

function formatSimpleDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR").format(new Date(year, month - 1, day));
}

function sortByKickoff(matches) {
  return [...matches].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

function render() {
  renderSelects();
  renderDashboard();
  renderMatches();
  renderAthletes();
  renderTeams();
  renderPayments();
  renderEligibleAthletes();
}

function renderDashboard() {
  const scheduled = state.matches.filter((match) => match.status === "scheduled").length;
  const activeAthletes = state.athletes.filter((athlete) => athlete.status === "active").length;
  const paidTotal = state.payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const pendingTotal = state.payments
    .filter((payment) => payment.status === "pending")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const metrics = [
    ["Partidas", state.matches.length, `${scheduled} agendadas`],
    ["Atletas", activeAthletes, "Ativos no cadastro"],
    ["Recebido", formatMoney(paidTotal), "Pagamentos confirmados"],
    ["Pendente", formatMoney(pendingTotal), "Valores a receber"],
  ];

  elements.metricsGrid.innerHTML = metrics
    .map(
      ([label, value, hint]) => `
        <article class="metric">
          <span>${label}</span>
          <strong>${value}</strong>
          <small>${hint}</small>
        </article>
      `,
    )
    .join("");

  const upcoming = sortByKickoff(state.matches)
    .filter((match) => match.status !== "finished")
    .slice(0, 4);
  renderMatchStack(elements.upcomingMatches, upcoming);

  const pending = buildPendingItems();
  elements.pendingList.innerHTML = pending.length
    ? pending
        .map(
          (item) => `
            <article class="pending-item">
              <strong>${item.title}</strong>
              <span>${item.description}</span>
            </article>
          `,
        )
        .join("")
    : emptyNode("Sem pendencias", "As partidas e pagamentos principais estao em dia.").outerHTML;
}

function buildPendingItems() {
  const items = [];

  state.payments
    .filter((payment) => payment.status === "pending")
    .forEach((payment) => {
      const athlete = athleteById(payment.athleteId);
      items.push({
        title: `${athlete.name} - ${formatMoney(payment.amount)}`,
        description: `${typeLabel(payment.type)} pendente em ${formatSimpleDate(payment.date)}.`,
      });
    });

  state.matches.forEach((match) => {
    const home = teamById(match.homeTeamId);
    const away = teamById(match.awayTeamId);
    if (!match.owner) {
      items.push({
        title: `${home.name} x ${away.name}`,
        description: "Defina um responsavel pela partida.",
      });
    }
    if (match.status !== "finished" && !match.notes) {
      items.push({
        title: `${home.name} x ${away.name}`,
        description: "Inclua observacoes de uniforme, local ou arbitragem.",
      });
    }
  });

  return items.slice(0, 6);
}

function renderMatches() {
  const term = elements.matchSearch.value.trim().toLowerCase();
  const filtered = sortByKickoff(state.matches).filter((match) => {
    const home = teamById(match.homeTeamId);
    const away = teamById(match.awayTeamId);
    const text = `${home.name} ${away.name} ${match.venue} ${match.owner} ${match.notes}`.toLowerCase();
    const statusMatch = activeStatus === "all" || match.status === activeStatus;
    return statusMatch && text.includes(term);
  });

  renderMatchStack(elements.matchesList, filtered, true);
}

function renderMatchStack(container, matches, withActions = false) {
  container.innerHTML = "";

  if (!matches.length) {
    container.appendChild(emptyNode());
    return;
  }

  matches.forEach((match) => {
    const home = teamById(match.homeTeamId);
    const away = teamById(match.awayTeamId);
    const article = document.createElement("article");
    article.className = "match-card";
    article.innerHTML = `
      <div class="match-main">
        <div class="match-title">
          <span class="team-dot" style="background:${home.color}"></span>
          <h3>${home.name} x ${away.name}</h3>
          <span class="team-dot" style="background:${away.color}"></span>
        </div>
        <div class="match-meta">
          <span>${formatDate(match.date, match.time)}</span>
          <span>${match.venue}</span>
          <span>${match.owner || "Sem responsavel"}</span>
          <span class="badge ${match.status}">${statusLabel(match.status)}</span>
        </div>
        ${match.notes ? `<div class="match-meta"><span>${match.notes}</span></div>` : ""}
        ${
          withActions
            ? `<div class="card-actions">
                <button class="icon-button" title="Editar partida" data-edit-match="${match.id}">Ed</button>
              </div>`
            : ""
        }
      </div>
      <div class="score">${match.homeScore} - ${match.awayScore}</div>
    `;
    container.appendChild(article);
  });
}

function renderAthletes() {
  elements.athletesList.innerHTML = "";

  if (!state.athletes.length) {
    elements.athletesList.appendChild(emptyNode("Nenhum atleta cadastrado", "Registre mensalistas e avulsos no formulario ao lado."));
    return;
  }

  state.athletes.forEach((athlete) => {
    const compliant = isAthleteCompliant(athlete.id);
    const card = document.createElement("article");
    card.className = "record-card";
    card.innerHTML = `
      <div>
        <div class="record-title">
          <strong>${athlete.name}</strong>
          <span class="badge ${athlete.status === "active" ? "finished" : ""}">${athlete.status === "active" ? "Ativo" : "Pausado"}</span>
          <span class="badge ${compliant ? "finished" : "live"}">${compliant ? "Adimplente" : "Pendente"}</span>
        </div>
        <div class="record-meta">
          <span>${typeLabel(athlete.type)}</span>
          <span>${athlete.phone || "Sem telefone"}</span>
          <span>${formatMoney(athlete.amount)}</span>
        </div>
      </div>
      <button class="icon-button" title="Excluir atleta" data-delete-athlete="${athlete.id}">x</button>
    `;
    elements.athletesList.appendChild(card);
  });
}

function renderTeams() {
  elements.teamsList.innerHTML = "";

  state.teams.forEach((team) => {
    const athletes = (team.athleteIds || []).map(athleteById).filter((athlete) => athlete.id !== "missing");
    const card = document.createElement("article");
    card.className = "team-card";
    card.innerHTML = `
      <header>
        <div class="match-title">
          <span class="team-dot" style="background:${team.color}"></span>
          <h3>${team.name}</h3>
        </div>
        <button class="icon-button" title="Excluir time" data-delete-team="${team.id}">x</button>
      </header>
      <div class="player-list">
        ${
          athletes.length
            ? athletes
                .map(
                  (athlete) =>
                    `<span class="player-chip ${isAthleteCompliant(athlete.id) ? "" : "due"}">${athlete.name}</span>`,
                )
                .join("")
            : `<span class="player-chip">Sem atletas</span>`
        }
      </div>
    `;
    elements.teamsList.appendChild(card);
  });
}

function renderPayments() {
  const paidTotal = state.payments
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const pendingTotal = state.payments
    .filter((payment) => payment.status === "pending")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  elements.paymentTotals.innerHTML = `
    <span>Recebido: <strong>${formatMoney(paidTotal)}</strong></span>
    <span>Pendente: <strong>${formatMoney(pendingTotal)}</strong></span>
  `;
  elements.paymentsList.innerHTML = "";

  if (!state.payments.length) {
    elements.paymentsList.appendChild(emptyNode("Nenhum pagamento lancado", "Registre mensalidades e avulsos no formulario ao lado."));
    return;
  }

  [...state.payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((payment) => {
      const athlete = athleteById(payment.athleteId);
      const card = document.createElement("article");
      card.className = "record-card";
      card.innerHTML = `
        <div>
          <div class="record-title">
            <strong>${athlete.name}</strong>
            <span class="badge ${payment.status === "paid" ? "finished" : "live"}">${paymentStatusLabel(payment.status)}</span>
          </div>
          <div class="record-meta">
            <span>${typeLabel(payment.type)}</span>
            <span>${formatSimpleDate(payment.date)}</span>
            <span>${formatMoney(payment.amount)}</span>
            <span>${payment.notes || "Sem observacoes"}</span>
          </div>
        </div>
        <button class="icon-button" title="Excluir pagamento" data-delete-payment="${payment.id}">x</button>
      `;
      elements.paymentsList.appendChild(card);
    });
}

function renderSelects() {
  const teamOptions = state.teams.map((team) => `<option value="${team.id}">${team.name}</option>`).join("");
  document.querySelector("#homeTeam").innerHTML = teamOptions;
  document.querySelector("#awayTeam").innerHTML = teamOptions;

  document.querySelector("#paymentAthlete").innerHTML = state.athletes.length
    ? state.athletes.map((athlete) => `<option value="${athlete.id}">${athlete.name}</option>`).join("")
    : `<option value="">Cadastre um atleta primeiro</option>`;
}

function renderEligibleAthletes() {
  const container = document.querySelector("#eligibleAthletes");
  const athletes = state.athletes.filter((athlete) => isAthleteCompliant(athlete.id));

  if (!athletes.length) {
    container.innerHTML = `<div class="inline-empty">Nenhum atleta adimplente disponivel.</div>`;
    return;
  }

  container.innerHTML = athletes
    .map(
      (athlete) => `
        <label class="checkbox-option">
          <input type="checkbox" value="${athlete.id}" />
          <span>
            <strong>${athlete.name}</strong>
            <small>${typeLabel(athlete.type)} - ${formatMoney(athlete.amount)}</small>
          </span>
        </label>
      `,
    )
    .join("");
}

function emptyNode(title = "Nada por aqui ainda", description = "Crie uma partida ou ajuste os filtros.") {
  const node = elements.emptyTemplate.content.firstElementChild.cloneNode(true);
  node.querySelector("strong").textContent = title;
  node.querySelector("span").textContent = description;
  return node;
}

function switchView(view) {
  activeView = view;
  Object.entries(views).forEach(([key, element]) => element.classList.toggle("active", key === view));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
}

function openMatchModal(match = null) {
  const form = elements.matchForm;
  form.reset();
  document.querySelector("#matchModalTitle").textContent = match ? "Editar partida" : "Nova partida";
  document.querySelector("#deleteMatch").style.visibility = match ? "visible" : "hidden";

  if (match) {
    document.querySelector("#matchId").value = match.id;
    document.querySelector("#homeTeam").value = match.homeTeamId;
    document.querySelector("#awayTeam").value = match.awayTeamId;
    document.querySelector("#matchDate").value = match.date;
    document.querySelector("#matchTime").value = match.time;
    document.querySelector("#matchVenue").value = match.venue;
    document.querySelector("#matchOwner").value = match.owner;
    document.querySelector("#matchStatus").value = match.status;
    document.querySelector("#homeScore").value = match.homeScore;
    document.querySelector("#awayScore").value = match.awayScore;
    document.querySelector("#matchNotes").value = match.notes;
  } else {
    const today = new Date();
    document.querySelector("#matchId").value = "";
    document.querySelector("#matchDate").value = today.toISOString().slice(0, 10);
    document.querySelector("#matchTime").value = "20:00";
    document.querySelector("#matchStatus").value = "scheduled";
    document.querySelector("#homeScore").value = 0;
    document.querySelector("#awayScore").value = 0;
  }

  elements.matchModal.showModal();
}

function closeMatchModal() {
  elements.matchModal.close();
}

function bindEvents() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  document.querySelectorAll("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.viewJump));
  });

  document.querySelector("#openMatchModal").addEventListener("click", () => openMatchModal());
  document.querySelector("#closeMatchModal").addEventListener("click", closeMatchModal);
  document.querySelector("#cancelMatch").addEventListener("click", closeMatchModal);

  elements.matchSearch.addEventListener("input", renderMatches);

  document.querySelectorAll("[data-status]").forEach((button) => {
    button.addEventListener("click", () => {
      activeStatus = button.dataset.status;
      document.querySelectorAll("[data-status]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      renderMatches();
    });
  });

  elements.matchesList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-match]");
    if (!button) return;
    openMatchModal(state.matches.find((match) => match.id === button.dataset.editMatch));
  });

  elements.matchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = document.querySelector("#matchId").value || crypto.randomUUID();
    const payload = {
      id,
      homeTeamId: document.querySelector("#homeTeam").value,
      awayTeamId: document.querySelector("#awayTeam").value,
      date: document.querySelector("#matchDate").value,
      time: document.querySelector("#matchTime").value,
      venue: document.querySelector("#matchVenue").value.trim(),
      owner: document.querySelector("#matchOwner").value.trim(),
      status: document.querySelector("#matchStatus").value,
      homeScore: Number(document.querySelector("#homeScore").value || 0),
      awayScore: Number(document.querySelector("#awayScore").value || 0),
      notes: document.querySelector("#matchNotes").value.trim(),
    };

    if (payload.homeTeamId === payload.awayTeamId) {
      alert("Escolha times diferentes para a partida.");
      return;
    }

    state.matches = state.matches.some((match) => match.id === id)
      ? state.matches.map((match) => (match.id === id ? payload : match))
      : [...state.matches, payload];
    saveState();
    closeMatchModal();
    render();
    switchView(activeView);
  });

  document.querySelector("#deleteMatch").addEventListener("click", () => {
    const id = document.querySelector("#matchId").value;
    state.matches = state.matches.filter((match) => match.id !== id);
    saveState();
    closeMatchModal();
    render();
  });

  elements.athleteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.querySelector("#athleteName").value.trim();

    state.athletes.push({
      id: crypto.randomUUID(),
      name,
      phone: document.querySelector("#athletePhone").value.trim(),
      type: document.querySelector("#athleteType").value,
      amount: Number(document.querySelector("#athleteAmount").value || 0),
      status: document.querySelector("#athleteStatus").value,
    });

    elements.athleteForm.reset();
    document.querySelector("#athleteAmount").value = 0;
    saveState();
    render();
  });

  elements.athletesList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-athlete]");
    if (!button) return;
    const used = state.payments.some((payment) => payment.athleteId === button.dataset.deleteAthlete);
    if (used) {
      alert("Este atleta possui pagamentos registrados. Exclua os pagamentos antes de remover o atleta.");
      return;
    }
    state.athletes = state.athletes.filter((athlete) => athlete.id !== button.dataset.deleteAthlete);
    state.teams = state.teams.map((team) => ({
      ...team,
      athleteIds: (team.athleteIds || []).filter((athleteId) => athleteId !== button.dataset.deleteAthlete),
    }));
    saveState();
    render();
  });

  elements.teamForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.querySelector("#teamName").value.trim();
    const color = document.querySelector("#teamColor").value;
    const athleteIds = [...document.querySelectorAll("#eligibleAthletes input:checked")].map((input) => input.value);

    state.teams.push({
      id: crypto.randomUUID(),
      name,
      color,
      athleteIds,
      players: [],
    });

    elements.teamForm.reset();
    document.querySelector("#teamColor").value = "#2677ff";
    saveState();
    render();
  });

  elements.teamsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-team]");
    if (!button) return;
    const usedInMatches = state.matches.some(
      (match) => match.homeTeamId === button.dataset.deleteTeam || match.awayTeamId === button.dataset.deleteTeam,
    );
    if (usedInMatches) {
      alert("Este time esta vinculado a partidas. Remova ou edite as partidas antes de excluir.");
      return;
    }
    state.teams = state.teams.filter((team) => team.id !== button.dataset.deleteTeam);
    saveState();
    render();
  });

  document.querySelector("#paymentAthlete").addEventListener("change", fillPaymentDefaults);
  document.querySelector("#paymentType").addEventListener("change", fillPaymentDefaults);

  elements.paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const athleteId = document.querySelector("#paymentAthlete").value;
    if (!athleteId) {
      alert("Cadastre um atleta antes de registrar pagamentos.");
      return;
    }

    state.payments.push({
      id: crypto.randomUUID(),
      athleteId,
      type: document.querySelector("#paymentType").value,
      date: document.querySelector("#paymentDate").value,
      amount: Number(document.querySelector("#paymentAmount").value || 0),
      status: document.querySelector("#paymentStatus").value,
      notes: document.querySelector("#paymentNotes").value.trim(),
    });

    elements.paymentForm.reset();
    setDefaultPaymentDate();
    fillPaymentDefaults();
    saveState();
    render();
  });

  elements.paymentsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-payment]");
    if (!button) return;
    state.payments = state.payments.filter((payment) => payment.id !== button.dataset.deletePayment);
    saveState();
    render();
  });

  document.querySelector("#resetData").addEventListener("click", () => {
    state = structuredClone(seedState);
    saveState();
    render();
  });
}

function setDefaultPaymentDate() {
  document.querySelector("#paymentDate").value = new Date().toISOString().slice(0, 10);
}

function fillPaymentDefaults() {
  const athlete = athleteById(document.querySelector("#paymentAthlete").value);
  if (athlete.id === "missing") return;
  document.querySelector("#paymentType").value = athlete.type;
  document.querySelector("#paymentAmount").value = athlete.amount;
}

bindEvents();
setDefaultPaymentDate();
fillPaymentDefaults();
render();

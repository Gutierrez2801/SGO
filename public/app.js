const state = {
  user: null,
  clients: [],
  responsables: [],
  novedades: [],
  adminNovedades: [],
  adminUsers: [],
  settings: {}
};

const loginView = document.querySelector("#loginView");
const appView = document.querySelector("#appView");
const loginForm = document.querySelector("#loginForm");
const loginError = document.querySelector("#loginError");
const logoutButton = document.querySelector("#logoutButton");
const workerInitial = document.querySelector("#workerInitial");
const workerName = document.querySelector("#workerName");
const workerRole = document.querySelector("#workerRole");
const myTotal = document.querySelector("#myTotal");
const myPending = document.querySelector("#myPending");
const clientInput = document.querySelector("#clientInput");
const clientOptions = document.querySelector("#clientOptions");
const responsableInput = document.querySelector("#responsableInput");
const responsableOptions = document.querySelector("#responsableOptions");
const novedadForm = document.querySelector("#novedadForm");
const formMessage = document.querySelector("#formMessage");
const saveStatus = document.querySelector("#saveStatus");
const myNovedadesList = document.querySelector("#myNovedadesList");
const saveButton = document.querySelector(".save-button");
const adminView = document.querySelector("#adminView");
const adminLogoutButton = document.querySelector("#adminLogoutButton");
const adminInitial = document.querySelector("#adminInitial");
const adminName = document.querySelector("#adminName");
const adminFirstName = document.querySelector("#adminFirstName");
const refreshAdminButton = document.querySelector("#refreshAdminButton");
const adminStats = document.querySelector("#adminStats");
const adminTypeChart = document.querySelector("#adminTypeChart");
const adminTableCount = document.querySelector("#adminTableCount");
const adminEstadoFilter = document.querySelector("#adminEstadoFilter");
const adminTipoFilter = document.querySelector("#adminTipoFilter");
const adminDateFromFilter = document.querySelector("#adminDateFromFilter");
const adminDateToFilter = document.querySelector("#adminDateToFilter");
const adminSearchInput = document.querySelector("#adminSearchInput");
const adminNovedadesTable = document.querySelector("#adminNovedadesTable");
const weeklySummaryTitle = document.querySelector("#weeklySummaryTitle");
const downloadSummaryButton = document.querySelector("#downloadSummaryButton");
const downloadNovedadesButton = document.querySelector("#downloadNovedadesButton");
const adminModalBackdrop = document.querySelector("#adminModalBackdrop");
const closeAdminModal = document.querySelector("#closeAdminModal");
const adminEditForm = document.querySelector("#adminEditForm");
const adminEditMessage = document.querySelector("#adminEditMessage");
const markInProgressButton = document.querySelector("#markInProgressButton");
const markClosedButton = document.querySelector("#markClosedButton");
const adminMenuButtons = document.querySelectorAll(".admin-menu button[data-admin-target]");
const adminSections = document.querySelectorAll(".admin-section[data-admin-section]");
const solutionsCount = document.querySelector("#solutionsCount");
const solutionsTable = document.querySelector("#solutionsTable");
const usersCount = document.querySelector("#usersCount");
const usersTable = document.querySelector("#usersTable");
const adminUserForm = document.querySelector("#adminUserForm");
const userFormMessage = document.querySelector("#userFormMessage");
const adminConfigForm = document.querySelector("#adminConfigForm");
const configFormMessage = document.querySelector("#configFormMessage");
const NOVEDAD_TYPES = ["Devoluciones", "Transportadora", "Despacho Local", "Pedidos"];
const TYPE_COLORS = {
  Devoluciones: "#19a95a",
  Transportadora: "#f03624",
  "Despacho Local": "#0d66de",
  Pedidos: "#ffa100"
};

function clearLoginFields() {
  loginForm.email.value = "";
  loginForm.password.value = "";
}

clearLoginFields();
setTimeout(clearLoginFields, 100);

function setSaveStatus(message) {
  if (saveStatus) {
    saveStatus.textContent = message;
  }
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "No fue posible completar la solicitud.");
  }

  return payload;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(dateValue) {
  const [year, month, day] = dateValue.split("-");
  return `${day}/${month}/${year}`;
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function parseDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getWeekRange() {
  const todayDate = parseDate(today());
  const day = todayDate.getDay() || 7;
  const start = new Date(todayDate);
  start.setDate(todayDate.getDate() - day + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const currentWeekItems = state.adminNovedades.filter(item => item.fecha >= toIsoDate(start) && item.fecha <= toIsoDate(end));

  if (currentWeekItems.length > 0 || state.adminNovedades.length === 0) {
    return { start: toIsoDate(start), end: toIsoDate(end) };
  }

  const latest = state.adminNovedades.reduce((max, item) => item.fecha > max ? item.fecha : max, state.adminNovedades[0].fecha);
  const latestDate = parseDate(latest);
  const latestDay = latestDate.getDay() || 7;
  const latestStart = new Date(latestDate);
  latestStart.setDate(latestDate.getDate() - latestDay + 1);
  const latestEnd = new Date(latestStart);
  latestEnd.setDate(latestStart.getDate() + 6);
  return { start: toIsoDate(latestStart), end: toIsoDate(latestEnd) };
}

function getWeekStart(dateValue) {
  const date = parseDate(dateValue);
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  return toIsoDate(date);
}

function addDays(dateValue, days) {
  const date = parseDate(dateValue);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function getWeeklyTypeSummary() {
  const grouped = new Map();

  state.adminNovedades.forEach(item => {
    const weekStart = getWeekStart(item.fecha);

    if (!grouped.has(weekStart)) {
      grouped.set(weekStart, {
        weekStart,
        weekEnd: addDays(weekStart, 6),
        totals: NOVEDAD_TYPES.reduce((accumulator, type) => {
          accumulator[type] = 0;
          return accumulator;
        }, {})
      });
    }

    if (NOVEDAD_TYPES.includes(item.tipo)) {
      grouped.get(weekStart).totals[item.tipo] += 1;
    }
  });

  return Array.from(grouped.values()).sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}

function getMyNovedades() {
  if (!state.user) {
    return [];
  }

  return state.novedades.filter(item => {
    return item.createdBy === state.user.id || item.responsable === state.user.name;
  });
}

function getRoleLabel(role) {
  if (role === "Trabajador") {
    return "Colaborador";
  }

  if (role === "Administrador") {
    return "Jefe de operaciones";
  }

  return role;
}

async function loadBootstrap() {
  const payload = await requestJson(`/api/bootstrap?userId=${encodeURIComponent(state.user.id)}`);
  state.clients = payload.clients;
  state.responsables = payload.responsables;
  state.novedades = payload.novedades;
  renderPortal();
}

function renderClientOptions() {
  clientOptions.innerHTML = state.clients.map(client => `<option value="${client}"></option>`).join("");
}

function renderResponsableOptions() {
  responsableOptions.innerHTML = state.responsables.map(responsable => `<option value="${responsable}"></option>`).join("");
}

function renderWorkerInfo() {
  const initial = state.user.name.slice(0, 1).toUpperCase();
  workerInitial.textContent = initial;
  workerName.textContent = state.user.name;
  workerRole.textContent = getRoleLabel(state.user.role);
}

function renderSummary() {
  const mine = getMyNovedades();
  myTotal.textContent = mine.length;
  myPending.textContent = mine.filter(item => item.estado === "Pendiente").length;
}

function renderHistory() {
  const mine = getMyNovedades().slice(0, 5);

  if (mine.length === 0) {
    myNovedadesList.innerHTML = `<li class="empty-state">Aun no has registrado novedades.</li>`;
    return;
  }

  myNovedadesList.innerHTML = mine.map(item => `
    <li>
      <strong>${item.remision}</strong>
      <span>${item.tipo} - ${item.cliente}</span>
      <small>${formatDate(item.fecha)} - ${item.estado} - Creada por ${item.createdByName || "usuario"}</small>
    </li>
  `).join("");
}

function renderPortal() {
  renderWorkerInfo();
  renderClientOptions();
  renderResponsableOptions();
  renderSummary();
  renderHistory();
}

function showPortal() {
  loginView.classList.add("is-hidden");
  adminView.classList.add("is-hidden");
  appView.classList.remove("is-hidden");
  novedadForm.elements.fecha.value = today();
}

function showAdminSuite() {
  loginView.classList.add("is-hidden");
  appView.classList.add("is-hidden");
  adminView.classList.remove("is-hidden");
}

function showLogin() {
  state.user = null;
  loginView.classList.remove("is-hidden");
  appView.classList.add("is-hidden");
  adminView.classList.add("is-hidden");
  loginError.textContent = "";
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  loginError.textContent = "";

  try {
    const payload = await requestJson("/api/login", {
      method: "POST",
      body: JSON.stringify({
        email: loginForm.email.value,
        password: loginForm.password.value
      })
    });

    state.user = payload.user;
    if (state.user.role === "Administrador") {
      await loadAdminSuite();
      showAdminSuite();
    } else {
      await loadBootstrap();
      showPortal();
    }
  } catch (error) {
    loginError.textContent = error.message;
  }
});

logoutButton.addEventListener("click", showLogin);
adminLogoutButton.addEventListener("click", showLogin);

saveButton.addEventListener("click", () => {
  if (!novedadForm.checkValidity()) {
    formMessage.textContent = "Completa los campos obligatorios antes de guardar.";
    setSaveStatus("Faltan datos");
  }
});

novedadForm.addEventListener("invalid", event => {
  event.target.classList.add("field-error");
  formMessage.textContent = "Completa los campos obligatorios antes de guardar.";
  setSaveStatus("Faltan datos");
}, true);

novedadForm.addEventListener("input", event => {
  event.target.classList.remove("field-error");
});

novedadForm.addEventListener("reset", () => {
  setTimeout(() => {
    novedadForm.elements.fecha.value = today();
    clientInput.value = "";
    responsableInput.value = "";
  });
});

novedadForm.addEventListener("submit", async event => {
  event.preventDefault();
  formMessage.textContent = "";
  setSaveStatus("Guardando...");

  const formData = new FormData(novedadForm);
  const payload = {
    ...Object.fromEntries(formData.entries()),
    estado: "Pendiente",
    createdBy: state.user.id
  };

  try {
    const result = await requestJson("/api/novedades", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    state.novedades.unshift(result.novedad);
    state.clients = result.clients;
    state.responsables = result.responsables;
    renderPortal();
    novedadForm.reset();
    novedadForm.elements.fecha.value = today();
    clientInput.value = "";
    responsableInput.value = "";
    formMessage.textContent = "Novedad guardada correctamente.";
    setSaveStatus("Guardada");
  } catch (error) {
    formMessage.textContent = error.message;
    setSaveStatus("Revisar datos");
  }
});

async function loadAdminSuite() {
  const [novedadesPayload, usersPayload, settingsPayload] = await Promise.all([
    requestJson("/api/admin/novedades"),
    requestJson("/api/admin/users"),
    requestJson("/api/admin/settings")
  ]);
  state.clients = novedadesPayload.clients;
  state.responsables = novedadesPayload.responsables;
  state.adminNovedades = novedadesPayload.novedades;
  state.adminUsers = usersPayload.users;
  state.settings = settingsPayload.settings;
  renderAdminSuite();
}

function renderAdminSuite() {
  applySettings();
  renderAdminHeader();
  renderAdminStats();
  renderAdminTypeChart();
  renderAdminTable();
  renderSolutionsTable();
  renderUsers();
  renderSettingsForm();
}

function applySettings() {
  if (state.settings.portal_title) {
    document.querySelectorAll(".login-mark span, .worker-brand span").forEach(item => {
      item.textContent = state.settings.portal_title;
    });
  }
}

function renderAdminHeader() {
  const initial = state.user.name.slice(0, 1).toUpperCase();
  adminInitial.textContent = initial;
  adminName.textContent = state.user.name;
  adminFirstName.textContent = state.user.name.split(" ")[0];
}

function getAdminFilteredNovedades() {
  const estado = adminEstadoFilter.value;
  const tipo = adminTipoFilter.value;
  const dateFrom = adminDateFromFilter.value;
  const dateTo = adminDateToFilter.value;
  const search = adminSearchInput.value.trim().toLowerCase();

  return state.adminNovedades.filter(item => {
    const matchesEstado = !estado || item.estado === estado;
    const matchesTipo = !tipo || item.tipo === tipo;
    const matchesFrom = !dateFrom || item.fecha >= dateFrom;
    const matchesTo = !dateTo || item.fecha <= dateTo;
    const haystack = [
      item.remision,
      item.cliente,
      item.responsable,
      item.createdByName,
      item.descripcion
    ].join(" ").toLowerCase();
    const matchesSearch = !search || haystack.includes(search);

    return matchesEstado && matchesTipo && matchesFrom && matchesTo && matchesSearch;
  });
}

function renderAdminStats() {
  const total = state.adminNovedades.length;
  const pendientes = state.adminNovedades.filter(item => item.estado === "Pendiente").length;
  const enProceso = state.adminNovedades.filter(item => item.estado === "En Proceso").length;
  const cerradas = state.adminNovedades.filter(item => item.estado === "Cerrado").length;

  const cards = [
    ["Total", total, "blue"],
    ["Pendientes", pendientes, "green"],
    ["En Proceso", enProceso, "orange"],
    ["Cerradas", cerradas, "red"]
  ];

  adminStats.innerHTML = cards.map(([label, value, tone]) => `
    <article class="admin-stat ${tone}">
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `).join("");
}

function renderAdminTypeChart() {
  const weeks = getWeeklyTypeSummary();
  weeklySummaryTitle.textContent = "Novedades por Semana y Tipo";

  if (weeks.length === 0) {
    adminTypeChart.innerHTML = `<div class="admin-empty">No hay novedades para graficar.</div>`;
    return;
  }

  adminTypeChart.innerHTML = buildWeeklyChartSvg(weeks);
}

function buildWeeklyChartSvg(weeks) {
  const chartHeight = 210;
  const top = 28;
  const left = 42;
  const bottom = 46;
  const weekWidth = 128;
  const width = Math.max(760, left + weeks.length * weekWidth + 28);
  const height = chartHeight + top + bottom;
  const max = Math.max(1, ...weeks.flatMap(week => NOVEDAD_TYPES.map(type => week.totals[type])));
  const gridLines = [0, 0.25, 0.5, 0.75, 1];
  const barWidth = 14;
  const barGap = 5;
  const groupWidth = NOVEDAD_TYPES.length * barWidth + (NOVEDAD_TYPES.length - 1) * barGap;

  const grid = gridLines.map(percent => {
    const y = top + chartHeight - (chartHeight * percent);
    const value = Math.round(max * percent);
    return `
      <line x1="${left}" y1="${y}" x2="${width - 18}" y2="${y}" stroke="#dfe7f2" stroke-width="1" />
      <text x="${left - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#52627d">${value}</text>
    `;
  }).join("");

  const weekGroups = weeks.map((week, weekIndex) => {
    const baseX = left + weekIndex * weekWidth + (weekWidth - groupWidth) / 2;
    const bars = NOVEDAD_TYPES.map((type, typeIndex) => {
      const value = week.totals[type];
      const barHeight = value === 0 ? 0 : Math.max(6, (value / max) * chartHeight);
      const x = baseX + typeIndex * (barWidth + barGap);
      const y = top + chartHeight - barHeight;

      return `
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="3" fill="${TYPE_COLORS[type]}" />
        <title>${type}: ${value}</title>
      `;
    }).join("");
    const label = `${formatDate(week.weekStart).slice(0, 5)} - ${formatDate(week.weekEnd).slice(0, 5)}`;
    const labelX = left + weekIndex * weekWidth + weekWidth / 2;

    return `
      <g>
        ${bars}
        <text x="${labelX}" y="${top + chartHeight + 24}" text-anchor="middle" font-size="12" font-weight="700" fill="#132653">${label}</text>
      </g>
    `;
  }).join("");

  return `
    <svg class="weekly-summary-svg" xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Novedades por semana y tipo">
      <rect width="${width}" height="${height}" fill="#ffffff" />
      ${grid}
      ${weekGroups}
      <line x1="${left}" y1="${top + chartHeight}" x2="${width - 18}" y2="${top + chartHeight}" stroke="#cfd7e4" stroke-width="1" />
    </svg>
  `;
}

function escapeCell(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function downloadExcel(filename, columns, rows) {
  const header = columns.map(column => `<th>${escapeCell(column.header)}</th>`).join("");
  const body = rows.map(row => {
    const cells = columns.map(column => `<td>${escapeCell(column.value(row))}</td>`).join("");
    return `<tr>${cells}</tr>`;
  }).join("");
  const html = `
    <html>
      <head><meta charset="utf-8"></head>
      <body>
        <table border="1">
          <thead><tr>${header}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </body>
    </html>
  `;
  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function getNovedadExportColumns() {
  return [
    { header: "Pedido", value: item => item.remision },
    { header: "Fecha", value: item => item.fecha },
    { header: "Tipo", value: item => item.tipo },
    { header: "Prioridad", value: item => item.prioridad },
    { header: "Cliente", value: item => item.cliente },
    { header: "Responsable", value: item => item.responsable },
    { header: "Creada por", value: item => item.createdByName || "Sin usuario" },
    { header: "Estado", value: item => item.estado },
    { header: "Descripcion", value: item => item.descripcion },
    { header: "Solucion", value: item => item.solucion || "Sin solucion" },
    { header: "Creada el", value: item => item.createdAt || "" },
    { header: "Actualizada el", value: item => item.updatedAt || "" }
  ];
}

function downloadNovedadesExcel() {
  downloadExcel("novedades_sgo.xls", getNovedadExportColumns(), state.adminNovedades);
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function downloadWeeklySummaryChart() {
  const svg = adminTypeChart.querySelector("svg");

  if (!svg) {
    return;
  }

  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svg);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.decoding = "async";

  image.onload = () => {
    const canvas = document.createElement("canvas");
    const scale = 2;
    canvas.width = Number(svg.getAttribute("width")) * scale;
    canvas.height = Number(svg.getAttribute("height")) * scale;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(pngBlob => {
      if (pngBlob) {
        downloadBlob("grafica_semanal_novedades_sgo.png", pngBlob);
      }
    }, "image/png");
  };

  image.onerror = () => {
    URL.revokeObjectURL(url);
    downloadBlob("grafica_semanal_novedades_sgo.svg", blob);
  };

  image.src = url;
}

function renderAdminTable() {
  const rows = getAdminFilteredNovedades();
  adminTableCount.textContent = `${rows.length} registros`;

  if (rows.length === 0) {
    adminNovedadesTable.innerHTML = `
      <tr>
        <td colspan="11" class="admin-empty">No hay novedades para estos filtros.</td>
      </tr>
    `;
    return;
  }

  adminNovedadesTable.innerHTML = rows.map(item => `
    <tr>
      <td><strong>${item.remision}</strong></td>
      <td>${formatDate(item.fecha)}</td>
      <td>${item.tipo}</td>
      <td>${item.prioridad}</td>
      <td>${item.cliente}</td>
      <td>${item.responsable}</td>
      <td>${item.createdByName || "Sin usuario"}</td>
      <td><span class="admin-badge ${normalizeStatus(item.estado)}">${item.estado}</span></td>
      <td class="admin-long-text">${item.descripcion}</td>
      <td class="admin-long-text">${item.solucion || "Sin solucion"}</td>
      <td>
        <div class="novedad-row-actions">
          <button class="admin-edit-button" type="button" data-id="${item.id}">Editar</button>
          <button class="admin-delete-button novedad-delete-button" type="button" data-id="${item.id}">Eliminar</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function renderSolutionsTable() {
  const solved = state.adminNovedades.filter(item => {
    return item.estado === "Cerrado" || String(item.solucion || "").trim();
  });
  solutionsCount.textContent = `${solved.length} soluciones`;

  if (solved.length === 0) {
    solutionsTable.innerHTML = `
      <tr>
        <td colspan="6" class="admin-empty">Todavia no hay soluciones registradas.</td>
      </tr>
    `;
    return;
  }

  solutionsTable.innerHTML = solved.map(item => `
    <tr>
      <td><strong>${item.remision}</strong><small>${item.tipo}</small></td>
      <td>${item.cliente}</td>
      <td>${item.responsable}</td>
      <td class="admin-long-text">${item.solucion || "Cerrada sin detalle de solucion"}</td>
      <td>${item.updatedAt ? formatDate(item.updatedAt.slice(0, 10)) : "-"}</td>
      <td><button class="admin-edit-button" type="button" data-id="${item.id}">Editar</button></td>
    </tr>
  `).join("");
}

function renderUsers() {
  usersCount.textContent = `${state.adminUsers.length} usuarios`;

  if (state.adminUsers.length === 0) {
    usersTable.innerHTML = `
      <tr>
        <td colspan="5" class="admin-empty">No hay usuarios creados.</td>
      </tr>
    `;
    return;
  }

  usersTable.innerHTML = state.adminUsers.map(user => `
    <tr>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.password}</td>
      <td>${getRoleLabel(user.role)}</td>
      <td>
        <div class="user-row-actions">
          <button class="admin-edit-button user-edit-button" type="button" data-id="${user.id}">Editar</button>
          <button class="admin-delete-button user-delete-button" type="button" data-id="${user.id}" ${user.id === state.user.id ? "disabled" : ""}>Eliminar</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function renderSettingsForm() {
  adminConfigForm.elements.system_name.value = state.settings.system_name || "SGO";
  adminConfigForm.elements.portal_title.value = state.settings.portal_title || "Portal de Colaboradores";
  adminConfigForm.elements.admin_title.value = state.settings.admin_title || "Suite de Gestion Operativa";
  adminConfigForm.elements.support_email.value = state.settings.support_email || "soporte@sgo.local";
  adminConfigForm.elements.default_user_role.value = state.settings.default_user_role || "Trabajador";
}

function showAdminSection(target) {
  adminMenuButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.adminTarget === target);
  });
  adminSections.forEach(section => {
    section.classList.toggle("is-hidden", section.dataset.adminSection !== target);
  });

  if (target === "usuarios") {
    renderUsers();
  }

  if (target === "soluciones") {
    renderSolutionsTable();
  }
}

function normalizeStatus(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function openAdminEditor(id) {
  const novedad = state.adminNovedades.find(item => item.id === id);

  if (!novedad) {
    return;
  }

  adminEditMessage.textContent = "";
  adminEditForm.elements.id.value = novedad.id;
  adminEditForm.elements.remision.value = novedad.remision;
  adminEditForm.elements.fecha.value = novedad.fecha;
  adminEditForm.elements.tipo.value = novedad.tipo;
  adminEditForm.elements.prioridad.value = novedad.prioridad;
  adminEditForm.elements.cliente.value = novedad.cliente;
  adminEditForm.elements.responsable.value = novedad.responsable;
  adminEditForm.elements.estado.value = novedad.estado;
  adminEditForm.elements.createdByName.value = novedad.createdByName || "";
  adminEditForm.elements.descripcion.value = novedad.descripcion;
  adminEditForm.elements.solucion.value = novedad.solucion || "";
  adminModalBackdrop.classList.remove("is-hidden");
}

function closeAdminEditor() {
  adminModalBackdrop.classList.add("is-hidden");
}

async function submitAdminEdit() {
  const id = adminEditForm.elements.id.value;
  const formData = new FormData(adminEditForm);
  const payload = Object.fromEntries(formData.entries());
  delete payload.id;
  delete payload.createdByName;

  const result = await requestJson(`/api/novedades/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });

  state.clients = result.clients;
  state.responsables = result.responsables;
  state.adminNovedades = state.adminNovedades.map(item => {
    return item.id === result.novedad.id ? result.novedad : item;
  });
  renderAdminSuite();
  return result.novedad;
}

refreshAdminButton.addEventListener("click", loadAdminSuite);
adminEstadoFilter.addEventListener("change", renderAdminTable);
adminTipoFilter.addEventListener("change", renderAdminTable);
adminDateFromFilter.addEventListener("change", renderAdminTable);
adminDateToFilter.addEventListener("change", renderAdminTable);
adminSearchInput.addEventListener("input", renderAdminTable);
downloadNovedadesButton.addEventListener("click", downloadNovedadesExcel);
downloadSummaryButton.addEventListener("click", downloadWeeklySummaryChart);

adminNovedadesTable.addEventListener("click", event => {
  const deleteButton = event.target.closest(".novedad-delete-button");

  if (deleteButton) {
    const novedad = state.adminNovedades.find(item => item.id === deleteButton.dataset.id);

    if (!novedad) {
      return;
    }

    if (!window.confirm(`Estas seguro de eliminar la novedad del pedido ${novedad.remision}?`)) {
      return;
    }

    deleteButton.disabled = true;
    deleteButton.textContent = "Eliminando...";
    requestJson(`/api/novedades/${encodeURIComponent(novedad.id)}`, {
      method: "DELETE"
    })
      .then(result => {
        state.clients = result.clients;
        state.responsables = result.responsables;
        state.adminNovedades = result.novedades;
        renderAdminSuite();
      })
      .catch(error => {
        deleteButton.disabled = false;
        deleteButton.textContent = "Eliminar";
        window.alert(error.message);
      });
    return;
  }

  const button = event.target.closest(".admin-edit-button");

  if (button) {
    openAdminEditor(button.dataset.id);
  }
});

solutionsTable.addEventListener("click", event => {
  const button = event.target.closest(".admin-edit-button");

  if (button) {
    openAdminEditor(button.dataset.id);
  }
});

usersTable.addEventListener("click", event => {
  const deleteButton = event.target.closest(".user-delete-button");

  if (deleteButton) {
    const user = state.adminUsers.find(item => item.id === deleteButton.dataset.id);

    if (!user) {
      return;
    }

    if (!window.confirm(`Estas seguro de eliminar el usuario ${user.name}?`)) {
      return;
    }

    userFormMessage.textContent = "Eliminando usuario...";
    requestJson(`/api/admin/users/${encodeURIComponent(user.id)}`, {
      method: "DELETE"
    })
      .then(result => {
        state.adminUsers = result.users;
        adminUserForm.reset();
        renderUsers();
        userFormMessage.textContent = result.message || "Usuario eliminado correctamente.";
      })
      .catch(error => {
        userFormMessage.textContent = error.message;
      });
    return;
  }

  const button = event.target.closest(".user-edit-button");

  if (!button) {
    return;
  }

  const user = state.adminUsers.find(item => item.id === button.dataset.id);
  if (!user) {
    return;
  }

  adminUserForm.elements.id.value = user.id;
  adminUserForm.elements.name.value = user.name;
  adminUserForm.elements.email.value = user.email;
  adminUserForm.elements.password.value = user.password;
  adminUserForm.elements.role.value = user.role;
  userFormMessage.textContent = "Editando usuario existente.";
});

closeAdminModal.addEventListener("click", closeAdminEditor);
adminModalBackdrop.addEventListener("click", event => {
  if (event.target === adminModalBackdrop) {
    closeAdminEditor();
  }
});

markInProgressButton.addEventListener("click", () => {
  adminEditForm.elements.estado.value = "En Proceso";
  adminEditMessage.textContent = "Estado cambiado a En Proceso. Guarda para aplicar.";
});

markClosedButton.addEventListener("click", () => {
  adminEditForm.elements.estado.value = "Cerrado";
  adminEditForm.elements.solucion.focus();
  adminEditMessage.textContent = "Escribe la solucion y guarda los cambios.";
});

adminEditForm.addEventListener("submit", async event => {
  event.preventDefault();
  adminEditMessage.textContent = "Guardando cambios...";

  try {
    await submitAdminEdit();
    adminEditMessage.textContent = "Novedad actualizada correctamente.";
    setTimeout(closeAdminEditor, 700);
  } catch (error) {
    adminEditMessage.textContent = error.message;
  }
});

adminMenuButtons.forEach(button => {
  button.addEventListener("click", () => showAdminSection(button.dataset.adminTarget));
});

adminUserForm.addEventListener("reset", () => {
  setTimeout(() => {
    adminUserForm.elements.id.value = "";
    adminUserForm.elements.role.value = state.settings.default_user_role || "Trabajador";
    userFormMessage.textContent = "";
  });
});

adminUserForm.addEventListener("submit", async event => {
  event.preventDefault();
  userFormMessage.textContent = "Guardando usuario...";

  const id = adminUserForm.elements.id.value;
  const payload = Object.fromEntries(new FormData(adminUserForm).entries());
  delete payload.id;

  try {
    const result = await requestJson(id ? `/api/admin/users/${encodeURIComponent(id)}` : "/api/admin/users", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    state.adminUsers = result.users;
    renderUsers();
    adminUserForm.reset();
    userFormMessage.textContent = "Usuario guardado correctamente.";
  } catch (error) {
    userFormMessage.textContent = error.message;
  }
});

adminConfigForm.addEventListener("submit", async event => {
  event.preventDefault();
  configFormMessage.textContent = "Guardando configuracion...";

  try {
    const result = await requestJson("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(Object.fromEntries(new FormData(adminConfigForm).entries()))
    });
    state.settings = result.settings;
    applySettings();
    configFormMessage.textContent = "Configuracion guardada correctamente.";
  } catch (error) {
    configFormMessage.textContent = error.message;
  }
});

const projects = [
  {
    id: "FISE-2026-001",
    nombre: "PROYECTO SAUNA 1",
    lider: "Oliver Gonzales",
    responsables: ["Equipo GIS", "Equipo Social", "Mesa Técnica"],
    departamento: "Arequipa",
    provincia: "Arequipa",
    distrito: "Sauna",
    estado: "En evaluación",
    beneficiarios: 128,
    area: "0.21 ha",
    tipo: "Masificación de gas FISE",
    lat: -16.3989,
    lng: -71.535,
  },
  {
    id: "FISE-2026-002",
    nombre: "PRUEBA ABRIL 2026",
    lider: "Gerson Gonzales",
    responsables: ["Operaciones", "Validador FISE"],
    departamento: "Amazonas",
    provincia: "Bagua",
    distrito: "Bagua",
    estado: "Observado",
    beneficiarios: 64,
    area: "0.12 ha",
    tipo: "Servicio GLP",
    lat: -5.6384,
    lng: -78.5307,
  },
  {
    id: "FISE-2026-003",
    nombre: "PROYECTO ELECTRO 6",
    lider: "Responsable Regional",
    responsables: ["Catastro", "Campo"],
    departamento: "Amazonas",
    provincia: "Utcubamba",
    distrito: "Cajaruro",
    estado: "Aprobado",
    beneficiarios: 230,
    area: "0.48 ha",
    tipo: "Conversión energética",
    lat: -5.7367,
    lng: -78.4261,
  },
];
let selectedId = projects[0].id,
  editingId = null,
  deletingId = null;
const solicitudes = [
  {
    id: "SOL-2026-0001",
    beneficiario: "María Quispe Huamán",
    dni: "43567891",
    distrito: "Yanahuara",
    origen: "BONOGAS2.0",
    estado: "En validación",
    fecha: "2026-05-12",
    telefono: "+51 987 321 654",
    direccion: "Calle Los Sauces 120",
    tipo: "Residencial",
    observacion: "Pendiente validación social domiciliaria",
  },
  {
    id: "SOL-2026-0002",
    beneficiario: "José Mamani Flores",
    dni: "40221876",
    distrito: "Sauna",
    origen: "Campo",
    estado: "Nueva",
    fecha: "2026-05-11",
    telefono: "+51 976 554 210",
    direccion: "Mz. B Lt. 08",
    tipo: "Residencial",
    observacion: "Registro capturado por aplicativo móvil",
  },
  {
    id: "SOL-2026-0003",
    beneficiario: "Bodega San Lázaro",
    dni: "RUC 20604588911",
    distrito: "Yanahuara",
    origen: "Web",
    estado: "Aprobada",
    fecha: "2026-05-10",
    telefono: "+51 954 889 770",
    direccion: "Av. Ejército 450",
    tipo: "No residencial",
    observacion: "Lista para programación de instalación",
  },
  {
    id: "SOL-2026-0004",
    beneficiario: "Rosa Condori Arias",
    dni: "46123988",
    distrito: "Bagua",
    origen: "BONOGAS2.0",
    estado: "Observada",
    fecha: "2026-05-09",
    telefono: "+51 944 772 118",
    direccion: "Jr. Amazonas 315",
    tipo: "Residencial",
    observacion: "Documento de titularidad pendiente",
  },
  {
    id: "SOL-2026-0005",
    beneficiario: "Luis Apaza Quispe",
    dni: "41880932",
    distrito: "Cajaruro",
    origen: "Campo",
    estado: "En validación",
    fecha: "2026-05-08",
    telefono: "+51 933 145 900",
    direccion: "Sector Nuevo Horizonte",
    tipo: "Residencial",
    observacion: "Cruce con padrón social en proceso",
  },
  {
    id: "SOL-2026-0006",
    beneficiario: "Elena Chávez Rojas",
    dni: "47201588",
    distrito: "Sauna",
    origen: "BONOGAS2.0",
    estado: "Aprobada",
    fecha: "2026-05-07",
    telefono: "+51 922 456 817",
    direccion: "Pasaje Industrial 104",
    tipo: "Residencial",
    observacion: "Expediente conforme",
  },
];
let selectedSolicitudId = solicitudes[0].id;
const validaciones = [
  {
    id: "VAL-2026-0001",
    solicitud: "SOL-2026-0001",
    beneficiario: "María Quispe Huamán",
    dni: "43567891",
    distrito: "Yanahuara",
    tipo: "Social",
    responsable: "Equipo Social",
    riesgo: "Medio",
    avance: 72,
    estado: "Pendiente",
    nota: "Falta confirmar composición del hogar y titularidad del predio.",
    checks: [
      ["Padrón social", "done", "Validado"],
      ["Visita domiciliaria", "warn", "Pendiente"],
      ["Cruce duplicidad", "done", "Sin alerta"],
      ["Documentos de titularidad", "warn", "Por confirmar"],
    ],
  },
  {
    id: "VAL-2026-0002",
    solicitud: "SOL-2026-0002",
    beneficiario: "José Mamani Flores",
    dni: "40221876",
    distrito: "Sauna",
    tipo: "Documental",
    responsable: "Mesa FISE",
    riesgo: "Alto",
    avance: 38,
    estado: "Observada",
    nota: "Documento de identidad legible, pero falta constancia de domicilio y firma en declaración jurada.",
    checks: [
      ["DNI / identidad", "done", "Validado"],
      ["Constancia de domicilio", "obs", "Faltante"],
      ["Declaración jurada", "obs", "Sin firma"],
      ["Autorización de tratamiento de datos", "warn", "Por revisar"],
    ],
  },
  {
    id: "VAL-2026-0003",
    solicitud: "SOL-2026-0003",
    beneficiario: "Bodega San Lázaro",
    dni: "RUC 20604588911",
    distrito: "Yanahuara",
    tipo: "Técnica",
    responsable: "Equipo Técnico",
    riesgo: "Bajo",
    avance: 95,
    estado: "Conforme",
    nota: "Local con factibilidad técnica y punto de conexión identificado.",
    checks: [
      ["Factibilidad de red", "done", "Conforme"],
      ["Punto de conexión", "done", "Conforme"],
      ["Seguridad interna", "done", "Conforme"],
      ["Evidencia fotográfica", "done", "Cargada"],
    ],
  },
  {
    id: "VAL-2026-0004",
    solicitud: "SOL-2026-0004",
    beneficiario: "Rosa Condori Arias",
    dni: "46123988",
    distrito: "Bagua",
    tipo: "Geoespacial",
    responsable: "GIS / Catastro",
    riesgo: "Alto",
    avance: 44,
    estado: "Observada",
    nota: "La coordenada del predio cae fuera de la cobertura declarada; requiere validación de campo.",
    checks: [
      ["Ubicación GIS", "obs", "Fuera de cobertura"],
      ["Cruce distrital", "done", "Correcto"],
      ["Cobertura de red", "warn", "Cercana"],
      ["Evidencia georreferenciada", "warn", "Pendiente"],
    ],
  },
  {
    id: "VAL-2026-0005",
    solicitud: "SOL-2026-0005",
    beneficiario: "Luis Apaza Quispe",
    dni: "41880932",
    distrito: "Cajaruro",
    tipo: "Social",
    responsable: "Equipo Social",
    riesgo: "Medio",
    avance: 61,
    estado: "Pendiente",
    nota: "Cruce con padrón social en proceso; revisar priorización del beneficiario.",
    checks: [
      ["Padrón social", "warn", "En proceso"],
      ["Visita domiciliaria", "done", "Realizada"],
      ["Ingreso declarado", "warn", "Por validar"],
      ["Duplicidad", "done", "Sin alerta"],
    ],
  },
  {
    id: "VAL-2026-0006",
    solicitud: "SOL-2026-0006",
    beneficiario: "Elena Chávez Rojas",
    dni: "47201588",
    distrito: "Sauna",
    tipo: "Técnica",
    responsable: "Equipo Técnico",
    riesgo: "Bajo",
    avance: 88,
    estado: "Conforme",
    nota: "Expediente técnico conforme. Pendiente programación final de instalación.",
    checks: [
      ["Factibilidad técnica", "done", "Conforme"],
      ["Materiales requeridos", "done", "Completos"],
      ["Riesgos de instalación", "done", "Bajo"],
      ["Programación de cuadrilla", "warn", "Pendiente"],
    ],
  },
];
let selectedValidacionId = validaciones[0].id;
const qs = (s) => document.querySelector(s),
  qsa = (s) => [...document.querySelectorAll(s)];
function tone(s) {
  return s === "Aprobado" ? "ok" : s === "Observado" ? "obs" : "eval";
}
function daysSince(startDate) {
  const start = new Date(startDate + "T00:00:00");
  const today = new Date();
  return Math.max(0, Math.round((today - start) / (1000 * 60 * 60 * 24)));
}
function formatElapsed(startDate, status) {
  if (status === "Conectado") return "Finalizada";
  const days = daysSince(startDate);
  return days + " días desde inicio de construcción";
}
function addDaysIso(dateStr, days) {
  const d = new Date(
    (dateStr && dateStr !== "Pendiente de habilitación"
      ? dateStr
      : new Date().toISOString().slice(0, 10)) + "T00:00:00",
  );
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
function formatTimelineDate(dateStr, time = "09:15") {
  if (!dateStr || dateStr === "Pendiente de habilitación") return "Pendiente";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y} ${time}`;
}
function expedienteTimeline(data) {
  const d = normalizeSelectedRecord(data || {});
  const start =
    d.inicioConstruccion && d.inicioConstruccion !== "Pendiente de habilitación"
      ? d.inicioConstruccion
      : d.fechaInstalacion && d.fechaInstalacion !== "Pendiente de habilitación"
        ? d.fechaInstalacion
        : new Date().toISOString().slice(0, 10);
  const install =
    d.fechaInstalacion && d.fechaInstalacion !== "Pendiente de habilitación"
      ? d.fechaInstalacion
      : null;
  const evidence = install ? addDaysIso(install, 1) : null;
  const review = install ? addDaysIso(install, 3) : null;
  const connected = d.estadoInstalacion === "Conectado";
  return [
    {
      label: "Registro",
      date: formatTimelineDate(start, "09:15"),
      state: "done",
      icon: "✓",
    },
    {
      label: "Instalación",
      date: install ? formatTimelineDate(install, "10:30") : "Pendiente",
      state: install ? "done" : "current",
      icon: install ? "✓" : "•",
    },
    {
      label: "Evidencia cargada",
      date: evidence ? formatTimelineDate(evidence, "11:05") : "Pendiente",
      state: evidence ? "done" : "pending",
      icon: evidence ? "✓" : "▣",
    },
    {
      label: "Revisión supervisora",
      date: review ? formatTimelineDate(review, "09:18") : "Pendiente",
      state: connected ? "current" : "pending",
      icon: connected ? "↗" : "▣",
    },
    {
      label: "Liquidación",
      date: connected ? "Pendiente de liquidación" : "Pendiente",
      state: "pending",
      icon: "▣",
    },
  ];
}
function renderMapTimeline(data) {
  const panel = qs("#mapTimelinePanel"),
    track = qs("#timelineTrack"),
    title = qs("#timelineTitle"),
    shell = qs(".map-shell");
  if (!panel || !track) return;
  if (!data) {
    panel.classList.remove("open");
    shell?.classList.remove("timeline-open");
    shell?.classList.remove("timeline-right-open");
    return;
  }
  const d = normalizeSelectedRecord(data);
  title.textContent =
    "Expediente · " +
    (d.beneficiario || "Usuario") +
    " · " +
    (d.suministro || "Suministro");
  track.innerHTML = expedienteTimeline(d)
    .map(
      (step) =>
        `<div class="timeline-step"><div class="timeline-dot ${step.state}">${step.icon}</div><div class="timeline-step-text"><b>${step.label}</b><span>${step.date}</span>${step.label === "Liquidación" ? "<small>" + (d.estadoInstalacion === "Conectado" ? "Pendiente" : "En proceso") + "</small>" : ""}</div></div>`,
    )
    .join("");
  panel.classList.add("open");
  shell?.classList.add("timeline-open");
  shell?.classList.toggle(
    "timeline-right-open",
    panel.classList.contains("dock-right"),
  );
}
function setTimelineDock(mode) {
  const panel = qs("#mapTimelinePanel"),
    shell = qs(".map-shell");
  if (!panel) return;
  panel.classList.remove("dock-bottom", "dock-right", "floating");
  shell?.classList.remove("timeline-right-open");
  if (mode === "right") {
    panel.classList.add("dock-right");
    panel.style.left = "";
    panel.style.top = "";
    panel.style.right = "";
    panel.style.bottom = "";
    shell?.classList.add("timeline-right-open");
    showToast("Línea de tiempo acoplada a la derecha");
  } else if (mode === "bottom") {
    panel.classList.add("dock-bottom");
    panel.style.left = "";
    panel.style.top = "";
    panel.style.right = "";
    panel.style.bottom = "";
    showToast("Línea de tiempo acoplada abajo");
  } else {
    panel.classList.add("floating");
  }
}
function clampTimelinePosition(panel) {
  const parent = panel.closest(".map-shell") || panel.parentElement;
  if (!parent) return;
  const parentRect = parent.getBoundingClientRect();
  const rect = panel.getBoundingClientRect();
  let left = rect.left - parentRect.left,
    top = rect.top - parentRect.top;
  const maxLeft = parentRect.width - rect.width - 8,
    maxTop = parentRect.height - rect.height - 8;
  left = Math.max(8, Math.min(left, maxLeft));
  top = Math.max(8, Math.min(top, maxTop));
  panel.style.left = left + "px";
  panel.style.top = top + "px";
  panel.style.right = "auto";
  panel.style.bottom = "auto";
}
function enableTimelineDrag() {
  const panel = qs("#mapTimelinePanel"),
    handle = qs("#timelineDragHandle"),
    mapShell = qs(".map-shell");
  if (!panel || !handle || !mapShell || panel.dataset.dragReady === "1") return;
  panel.dataset.dragReady = "1";
  let dragging = false,
    startX = 0,
    startY = 0,
    startLeft = 0,
    startTop = 0;
  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX,
      dy = e.clientY - startY;
    panel.classList.remove("dock-bottom", "dock-right");
    panel.classList.add("floating");
    mapShell.classList.remove("timeline-right-open");
    panel.style.left = startLeft + dx + "px";
    panel.style.top = startTop + dy + "px";
    panel.style.right = "auto";
    panel.style.bottom = "auto";
  }
  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerup", onPointerUp);
    clampTimelinePosition(panel);
    const shellRect = mapShell.getBoundingClientRect();
    const rect = panel.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    if (centerX > shellRect.left + shellRect.width * 0.78) {
      setTimelineDock("right");
    } else if (rect.top > shellRect.top + shellRect.height * 0.72) {
      setTimelineDock("bottom");
    } else {
      panel.classList.remove("dock-right", "dock-bottom");
      panel.classList.add("floating");
      mapShell.classList.remove("timeline-right-open");
      clampTimelinePosition(panel);
    }
  }
  handle.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true;
    const rect = panel.getBoundingClientRect();
    const shellRect = mapShell.getBoundingClientRect();
    if (
      panel.classList.contains("dock-bottom") ||
      panel.classList.contains("dock-right")
    ) {
      panel.style.left = rect.left - shellRect.left + "px";
      panel.style.top = rect.top - shellRect.top + "px";
      panel.style.right = "auto";
      panel.style.bottom = "auto";
      panel.classList.remove("dock-bottom", "dock-right");
      panel.classList.add("floating");
      mapShell.classList.remove("timeline-right-open");
    }
    startX = e.clientX;
    startY = e.clientY;
    startLeft = parseFloat(panel.style.left || 0);
    startTop = parseFloat(panel.style.top || 0);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
  });
}
function objectId(data) {
  return (
    data.suministro ||
    data.loteId ||
    "OBJ-" +
      (data.estrato || "X") +
      "-" +
      (data.hogares || 0) +
      "-" +
      (data.beneficiario || data.estado || Math.random())
  );
}
function normalizeSelectedRecord(data) {
  const isLot = !!data.estrato && !data.lat;
  const estado = data.estadoInstalacion || data.estado || "En evaluación";
  return Object.assign({}, data, {
    objectType: isLot ? "Lote / área censal" : "Vivienda / suministro",
    beneficiarios: data.beneficiarios || data.hogares || 1,
    liquidacion:
      data.liquidacion ||
      (data.hogares || 1) * (estado === "Conectado" ? 950 : 520),
    estadoInstalacion: estado,
    servicioElectrico:
      data.servicioElectrico ||
      (data.estrato === "Bajo" ? "Sin servicio" : "Con servicio"),
    cocinaGLP: data.cocinaGLP || (estado === "Conectado" ? "Sí" : "No"),
    tipoCombustible:
      data.tipoCombustible ||
      (data.tipoSuministro === "No residencial" ? "GLP" : "Gas natural"),
    sexo: data.sexo || (isLot ? "No aplica" : "Masculino"),
  });
}
function rowHtml(label, value) {
  if (value === undefined || value === null || value === "") return "";
  return `<div class="supply-item"><span>${label}</span><b>${value}</b></div>`;
}
function objectRows(data) {
  const d = normalizeSelectedRecord(data);
  const building = d.estadoInstalacion === "En construcción";
  const penalized = d.estadoInstalacion === "Penalizado";
  const coords =
    d.lat && d.lng ? `${d.lat.toFixed(5)}, ${d.lng.toFixed(5)}` : "";
  return (
    rowHtml("Objeto", d.objectType) +
    rowHtml("N° de suministro", d.suministro) +
    rowHtml("Tipo", d.tipoSuministro) +
    rowHtml("Beneficiario", d.beneficiario) +
    rowHtml("Estrato", d.estrato) +
    rowHtml("Hogares", d.hogares) +
    rowHtml("Estado territorial", d.estado) +
    rowHtml("Fecha instalación", d.fechaInstalacion) +
    rowHtml(
      "Estado instalación",
      `<i class="supply-status ${penalized ? "penalized" : building ? "building" : "connected"}">${d.estadoInstalacion}</i>`,
    ) +
    rowHtml(
      "Tiempo",
      d.inicioConstruccion
        ? formatElapsed(d.inicioConstruccion, d.estadoInstalacion)
        : "",
    ) +
    rowHtml("Empresa instaladora", d.empresaInstaladora) +
    rowHtml("Servicio eléctrico", d.servicioElectrico) +
    rowHtml("Cocina GLP", d.cocinaGLP) +
    rowHtml("Tipo combustible", d.tipoCombustible) +
    rowHtml("Sexo", d.sexo) +
    rowHtml("Liquidación", formatMoney(d.liquidacion || 0)) +
    rowHtml("Monto pendiente recaudación", formatMoney(d.montoPendiente || 0)) +
    rowHtml("Nivel morosidad", d.nivelMorosidad) +
    rowHtml("Coordenadas", coords)
  );
}
function renderSupplyDetails(data) {
  const box = qs("#supplyDetails");
  if (!box) return;
  if (selectedObjects.length > 1) {
    const stats = summarizeRecords(activeSelectionRecords);
    box.className = "supply-card";
    box.innerHTML = `<div class="selection-head"><h3>Objetos seleccionados (${selectedObjects.length})</h3><button class="selection-clear" onclick="clearObjectSelection()">Limpiar</button></div><p class="selection-note">Selección múltiple activa. Use Ctrl + clic para agregar o retirar viviendas/lotes del conjunto.</p><div class="selection-kpis"><div class="selection-kpi"><span>Suministros / lotes</span><b>${stats.total}</b></div><div class="selection-kpi"><span>Beneficiarios</span><b>${stats.beneficiarios}</b></div><div class="selection-kpi"><span>Conectados</span><b>${stats.conectados}</b></div><div class="selection-kpi"><span>Liquidación</span><b>${formatMoney(stats.liquidacion)}</b></div></div><div class="selection-list">${selectedObjects
      .map((o) => {
        const d = normalizeSelectedRecord(o.data);
        return `<div class="selection-mini"><b>${d.suministro || d.beneficiario || "Lote estrato " + (d.estrato || "-")}</b><span>${d.objectType} · ${d.estadoInstalacion} · ${formatMoney(d.liquidacion || 0)}</span></div>`;
      })
      .join("")}</div>`;
    renderMapTimeline(null);
    return;
  }
  if (!data) {
    box.className = "supply-card empty";
    box.innerHTML =
      '<h3>Detalle de suministro</h3><p class="supply-hint">Seleccione un lote o vivienda en el mapa. Mantenga presionada la tecla Ctrl y haga clic para seleccionar varios objetos individualmente.</p>';
    renderMapTimeline(null);
    return;
  }
  const d = normalizeSelectedRecord(data);
  box.className = "supply-card";
  box.innerHTML = `<div class="selection-head"><h3>${selectedObjects.length ? "Objeto seleccionado" : "Detalle de objeto"}</h3>${selectedObjects.length ? '<button class="selection-clear" onclick="clearObjectSelection()">Limpiar</button>' : ""}</div><p class="selection-note">Para selección múltiple: Ctrl + clic sobre otras viviendas o lotes.</p><div class="supply-grid">${objectRows(d)}</div>`;
  const isUserRecord = !!(d.suministro && d.beneficiario);
  renderMapTimeline(isUserRecord ? d : null);
}
function formatMoney(n) {
  return "S/ " + Math.round(n).toLocaleString("es-PE");
}
function summarizeRecords(records) {
  const total = records.length;
  const conectados = records.filter(
    (r) => r.estadoInstalacion === "Conectado",
  ).length;
  const construccion = records.filter(
    (r) => r.estadoInstalacion === "En construcción",
  ).length;
  const penalizados = records.filter(
    (r) => r.estadoInstalacion === "Penalizado",
  ).length;
  const beneficiarios = records.reduce((s, r) => s + (r.beneficiarios || 1), 0);
  const liquidacion = records.reduce((s, r) => s + (r.liquidacion || 0), 0);
  const pendiente = records.reduce((s, r) => s + (r.montoPendiente || 0), 0);
  return {
    total,
    conectados,
    construccion,
    penalizados,
    beneficiarios,
    liquidacion,
    pendiente,
  };
}
function areaSummaryHtml(stats, title = "Resumen del área seleccionada") {
  const maxValue = Math.max(
    stats.total,
    stats.conectados,
    stats.construccion,
    stats.penalizados || 0,
    stats.beneficiarios,
    1,
  );
  const bar = (label, value) =>
    `<div class="area-bar"><span>${label}</span><div class="area-bar-track"><div class="area-bar-fill" style="width:${Math.max(8, (value / maxValue) * 100)}%"></div></div><b>${value}</b></div>`;
  return `<h3>${title}</h3><p class="area-sub">Estadística calculada con los suministros ubicados dentro del área circunscrita.</p><div class="area-kpis"><div class="area-kpi"><span>Suministros</span><b>${stats.total}</b></div><div class="area-kpi"><span>Conectados</span><b>${stats.conectados}</b></div><div class="area-kpi"><span>En construcción</span><b>${stats.construccion}</b></div><div class="area-kpi"><span>Penalizados</span><b>${stats.penalizados || 0}</b></div><div class="area-kpi"><span>Beneficiarios</span><b>${stats.beneficiarios}</b></div></div><div class="area-money"><span>Total liquidaciones</span><b>${formatMoney(stats.liquidacion)}</b></div><div class="area-money"><span>Total morosidad</span><b>${formatMoney(stats.pendiente || 0)}</b></div><div class="area-bars">${bar("Suministros", stats.total)}${bar("Conectados", stats.conectados)}${bar("Construcción", stats.construccion)}${bar("Penalizados", stats.penalizados || 0)}${bar("Beneficiarios", stats.beneficiarios)}</div>`;
}
function renderAreaStats(stats, title = "Resumen del área seleccionada") {
  const box = qs("#areaStatsDetails");
  if (!box) return;
  if (!stats) {
    box.className = "area-summary empty";
    box.innerHTML =
      '<h3>Resumen del área seleccionada</h3><p class="area-sub">Dibuje un círculo o polígono para calcular conexiones, beneficiarios, liquidaciones y total de morosidad dentro del área.</p>';
    return;
  }
  box.className = "area-summary";
  box.innerHTML = areaSummaryHtml(stats, title);
}
function getChartDataset(records, filterKey) {
  let leftLabel = "",
    rightLabel = "",
    leftValue = 0,
    rightValue = 0,
    title = "";
  if (filterKey === "servicioElectrico") {
    title = "Servicio eléctrico";
    leftLabel = "Con servicio";
    rightLabel = "Sin servicio";
    leftValue = records.filter(
      (r) => r.servicioElectrico === "Con servicio",
    ).length;
    rightValue = records.filter(
      (r) => r.servicioElectrico === "Sin servicio",
    ).length;
  }
  if (filterKey === "cocinaGLP") {
    title = "Cocina GLP";
    leftLabel = "Sí";
    rightLabel = "No";
    leftValue = records.filter((r) => r.cocinaGLP === "Sí").length;
    rightValue = records.filter((r) => r.cocinaGLP === "No").length;
  }
  if (filterKey === "tipoCombustible") {
    title = "Tipo combustible";
    leftLabel = "Gas natural";
    rightLabel = "GLP";
    leftValue = records.filter(
      (r) => r.tipoCombustible === "Gas natural",
    ).length;
    rightValue = records.filter((r) => r.tipoCombustible === "GLP").length;
  }
  if (filterKey === "estadoInstalacion") {
    title = "Estado beneficiario";
    leftLabel = "Conectado";
    rightLabel = "Pendiente / penalizado";
    leftValue = records.filter(
      (r) => r.estadoInstalacion === "Conectado",
    ).length;
    rightValue = records.filter(
      (r) =>
        r.estadoInstalacion === "En construcción" ||
        r.estadoInstalacion === "Penalizado",
    ).length;
  }
  if (filterKey === "sexo") {
    title = "Sexo";
    leftLabel = "Masculino";
    rightLabel = "Femenino";
    leftValue = records.filter((r) => r.sexo === "Masculino").length;
    rightValue = records.filter((r) => r.sexo === "Femenino").length;
  }
  if (filterKey === "beneficiarios") {
    title = "Beneficiarios";
    leftLabel = "Titulares";
    rightLabel = "Registros";
    leftValue = records.reduce((s, r) => s + (r.beneficiarios || 1), 0);
    rightValue = records.length;
  }
  return { title, leftLabel, rightLabel, leftValue, rightValue };
}
function renderDonutChart(
  records,
  filterKey = currentStatsFilter,
  sourceLabel = "Proyecto seleccionado",
) {
  const chart = qs("#donutChart");
  if (!chart) return;
  const data = getChartDataset(records, filterKey);
  const total = Math.max(data.leftValue + data.rightValue, 1);
  const percent = Math.round((data.leftValue / total) * 100);
  qs("#donutTitle").textContent = "Estadística · " + data.title;
  qs("#donutSubtitle").textContent = "Fuente: " + sourceLabel;
  qs("#donutCases").textContent = data.leftValue + data.rightValue;
  qs("#donutLegendA").textContent =
    "■ " + data.leftLabel + " (" + data.leftValue + ")";
  qs("#donutLegendB").textContent =
    "■ " + data.rightLabel + " (" + data.rightValue + ")";
  chart.style.background = `conic-gradient(#22d3ee 0 ${percent}%, #31c48d ${percent}% 100%)`;
}
function currentProject() {
  return projects.find((x) => x.id === selectedId) || projects[0];
}
function exportContextRecords() {
  const records = activeSelectionRecords.length
    ? activeSelectionRecords
    : activeAreaRecords.length
      ? activeAreaRecords
      : currentSupplyRecords;
  const sourceLabel = activeSelectionRecords.length
    ? "Objetos seleccionados"
    : activeAreaRecords.length
      ? "Área seleccionada"
      : "Proyecto seleccionado";
  return { records: records.map(normalizeSelectedRecord), sourceLabel };
}
function excelSafe(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function excelTable(title, headers, rows) {
  return `<h2>${excelSafe(title)}</h2><table border="1"><thead><tr>${headers.map((h) => `<th>${excelSafe(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${excelSafe(v)}</td>`).join("")}</tr>`).join("")}</tbody></table><br>`;
}
function downloadExcelFile(filename, html) {
  const blob = new Blob(["﻿" + html], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 800);
}
function exportRightPanelExcel() {
  const p = currentProject();
  const ctx = exportContextRecords();
  const records = ctx.records;
  const stats = summarizeRecords(records);
  const chart = getChartDataset(records, currentStatsFilter);
  const now = new Date().toLocaleString("es-PE");
  const projectRows = [
    ["Código", p.id],
    ["Proyecto", p.nombre],
    ["Ubicación", (p.provincia || "") + " – " + (p.departamento || "")],
    ["Distrito", p.distrito || ""],
    ["Área", p.area || ""],
    ["Beneficiarios proyecto", p.beneficiarios || 0],
    ["Responsables", (p.responsables || []).join(", ")],
    ["Fuente exportada", ctx.sourceLabel],
    ["Fecha de exportación", now],
  ];
  const summaryRows = [
    ["Total suministros / objetos", stats.total],
    ["Conectados", stats.conectados],
    ["En construcción", stats.construccion],
    ["Penalizados", stats.penalizados || 0],
    ["Beneficiarios", stats.beneficiarios],
    ["Total liquidaciones", formatMoney(stats.liquidacion)],
    ["Pendiente de recaudación", formatMoney(stats.pendiente || 0)],
  ];
  const donutRows = [
    ["Filtro estadístico", chart.title],
    ["Variable A", chart.leftLabel],
    ["Valor A", chart.leftValue],
    ["Variable B", chart.rightLabel],
    ["Valor B", chart.rightValue],
    ["Total gráfico", chart.leftValue + chart.rightValue],
  ];
  const recordRows = records.map((r, i) => [
    i + 1,
    r.objectType || "",
    r.suministro || "",
    r.tipoSuministro || "",
    r.beneficiario || "",
    r.estrato || "",
    r.hogares || "",
    r.fechaInstalacion || "",
    r.estadoInstalacion || "",
    r.inicioConstruccion
      ? formatElapsed(r.inicioConstruccion, r.estadoInstalacion)
      : "",
    r.empresaInstaladora || "",
    r.servicioElectrico || "",
    r.cocinaGLP || "",
    r.tipoCombustible || "",
    r.sexo || "",
    r.beneficiarios || "",
    r.liquidacion || 0,
    r.montoPendiente || 0,
    r.nivelMorosidad || "",
    r.lat || "",
    r.lng || "",
  ]);
  const workbook = `<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif}h1{color:#0f172a}h2{background:#0f766e;color:white;padding:8px}table{border-collapse:collapse;margin-bottom:14px}th{background:#dbeafe;font-weight:bold}td,th{padding:6px 8px;border:1px solid #94a3b8;mso-number-format:'\@'}</style></head><body><h1>Exportación BONO GAS · Panel derecho</h1>${excelTable("Proyecto seleccionado", ["Campo", "Valor"], projectRows)}${excelTable("Resumen exportado", ["Indicador", "Valor"], summaryRows)}${excelTable("Estadística de dona", ["Campo", "Valor"], donutRows)}${excelTable("Registros seleccionados / filtrados", ["#", "Objeto", "N° suministro", "Tipo", "Beneficiario", "Estrato", "Hogares", "Fecha instalación", "Estado instalación", "Tiempo", "Empresa instaladora", "Servicio eléctrico", "Cocina GLP", "Tipo combustible", "Sexo", "Beneficiarios", "Liquidación", "Pendiente recaudación", "Nivel morosidad", "Latitud", "Longitud"], recordRows)}</body></html>`;
  downloadExcelFile(
    "BONO_GAS_" + (p.id || "proyecto") + "_panel_derecho.xls",
    workbook,
  );
  showToast("Excel exportado: " + records.length + " registros");
}

function updateStatsByCurrentSelection() {
  const baseRecords = activeSelectionRecords.length
    ? activeSelectionRecords
    : activeAreaRecords.length
      ? activeAreaRecords
      : currentSupplyRecords;
  const sourceLabel = activeSelectionRecords.length
    ? "Objetos seleccionados"
    : activeAreaRecords.length
      ? "Área seleccionada"
      : "Proyecto seleccionado";
  renderDonutChart(baseRecords, currentStatsFilter, sourceLabel);
}
function aiEsc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
function appendAiMessage(role, html) {
  const body = qs("#aiChatBody");
  if (!body) return;
  body.insertAdjacentHTML(
    "beforeend",
    `<div class="ai-msg ${role}">${html}</div>`,
  );
  body.scrollTop = body.scrollHeight;
}
function findDelayedPenaltyCandidates(days = 90) {
  return currentSupplyRecords.filter(
    (r) =>
      r.estadoInstalacion !== "Conectado" &&
      r.estadoInstalacion !== "Penalizado" &&
      r.inicioConstruccion &&
      daysSince(r.inicioConstruccion) >= days,
  );
}
function markPenaltyCandidates(records) {
  records.forEach((r) => {
    const layer = r._layer;
    if (layer && layer.setStyle) {
      layer.setRadius?.(11);
      layer.setStyle({
        color: "#ffffff",
        weight: 4,
        fillColor: "#f97316",
        fillOpacity: 0.96,
      });
      layer.bindTooltip(
        "Candidato a penalidad · " + daysSince(r.inicioConstruccion) + " días",
        { direction: "top", className: "penalty-label" },
      );
    }
  });
  if (records.length && leafletMap) {
    const pts = records.map((r) => [r.lat, r.lng]);
    try {
      leafletMap.fitBounds(pts, { padding: [44, 44] });
    } catch (e) {}
  }
}
function handleAiQuery(query) {
  const q = (query || "").trim();
  if (!q) return;
  appendAiMessage("user", aiEsc(q));
  const dayMatch = q.match(/([0-9]+)[ ]*d[ií]as/i);
  const days = dayMatch ? Number(dayMatch[1]) : 90;
  const wantsPenalty =
    /penal|habilitar|construcci[oó]n|pendiente|d[ií]as/i.test(q.toLowerCase());
  if (!wantsPenalty) {
    appendAiMessage(
      "bot",
      "<b>Asistente:</b> Puedo buscar retrasos, suministros sin habilitar o candidatos para penalidad. Escribe, por ejemplo: <b>más de 90 días sin habilitar</b>.",
    );
    return;
  }
  aiPenaltyTargets = findDelayedPenaltyCandidates(days);
  markPenaltyCandidates(aiPenaltyTargets);
  if (!aiPenaltyTargets.length) {
    appendAiMessage(
      "bot",
      `<b>Asistente:</b> No encontré suministros con más de <b>${days} días</b> sin habilitar en el proyecto actual.`,
    );
    return;
  }
  const stats = summarizeRecords(aiPenaltyTargets);
  setActiveAreaRecords(aiPenaltyTargets, "Candidatos a penalidad IA");
  renderSupplyDetails(aiPenaltyTargets[0]);
  const rows = aiPenaltyTargets
    .map(
      (r) =>
        `<div class="ai-result-item"><span>${aiEsc(r.suministro)} · ${aiEsc(r.beneficiario)}</span><b>${daysSince(r.inicioConstruccion)} días</b></div>`,
    )
    .join("");
  appendAiMessage(
    "bot",
    `<b>Asistente:</b> Identifiqué <b>${aiPenaltyTargets.length}</b> suministros con más de <b>${days} días</b> sin habilitar. Ya están marcados en color naranja en el mapa.<div class="ai-result-card"><h4>Candidatos para penalidad</h4><p>Liquidación referencial total: <b>${formatMoney(stats.liquidacion)}</b></p><div class="ai-result-list">${rows}</div></div><div class="ai-bulk-box"><label>Estado masivo a aplicar</label><div class="ai-bulk-row"><input id="aiPenaltyStatusInput" value="Penalizado"><button class="btn" type="button" onclick="applyMassPenaltyStatus()">Aplicar masivamente</button></div></div>`,
  );
  showToast(aiPenaltyTargets.length + " candidatos marcados en naranja");
}
function applyMassPenaltyStatus() {
  const status =
    (qs("#aiPenaltyStatusInput")?.value || "Penalizado").trim() || "Penalizado";
  if (!aiPenaltyTargets.length) {
    showToast("No hay candidatos para actualizar");
    return;
  }
  aiPenaltyTargets.forEach((r) => {
    r.estadoInstalacion = status;
    r.estadoPenalidad = status;
    r.fechaPenalizacion = new Date().toISOString().slice(0, 10);
    r.motivoPenalidad = "Más de 90 días sin habilitar";
    if (r._layer) {
      restoreLayerStyle(r._layer, r);
      r._layer.bindTooltip(
        status + " · " + daysSince(r.inicioConstruccion) + " días",
        { direction: "top", className: "penalty-label" },
      );
      r._layer.setPopupContent(
        `<b>${r.suministro}</b><br>${r.beneficiario}<br>Estado: ${status}<br>Tiempo: ${formatElapsed(r.inicioConstruccion, status)}<br>Liquidación: ${formatMoney(r.liquidacion)}`,
      );
    }
  });
  activeAreaRecords = aiPenaltyTargets.map(normalizeSelectedRecord);
  renderAreaStats(
    summarizeRecords(activeAreaRecords),
    "Suministros penalizados por IA",
  );
  renderSupplyDetails(aiPenaltyTargets[0]);
  updateStatsByCurrentSelection();
  appendAiMessage(
    "bot",
    `<b>Asistente:</b> Acción aplicada. <b>${aiPenaltyTargets.length}</b> suministros fueron actualizados masivamente al estado <b>${aiEsc(status)}</b>.`,
  );
  showToast("Estado masivo aplicado: " + status);
}
function ensureRightPanelVisible() {
  const content = qs(".content");
  if (content && content.classList.contains("right-hidden")) {
    content.classList.remove("right-hidden");
    if (typeof updateCollapseIcons === "function") updateCollapseIcons();
    if (typeof resizeMapAfterLayout === "function") resizeMapAfterLayout();
  }
}
function resetEvidencePanel() {
  const box = qs("#evidencePhotos"),
    count = qs("#evidenceCount");
  if (count) count.textContent = "0/5 fotos";
  if (box)
    box.innerHTML =
      '<div class="evidence-empty">Sin evidencias cargadas.<br>Seleccione un suministro, lote, círculo o área en el mapa.</div>';
}
function clearRightPanelForMapSelection(showMessage = true) {
  ensureRightPanelVisible();
  closeMapPanels();
  if (drawLayer) drawLayer.clearLayers();
  drawingPoints = [];
  circleCenter = null;
  tempShape = null;
  activeAreaRecords = [];
  activeSelectionRecords = [];
  clearObjectSelection(false);
  selectedObjects = [];
  selectedLayerRefs.clear();
  if (qs("#infoContextLabel"))
    qs("#infoContextLabel").textContent = "Selección:";
  if (qs("#infoName")) qs("#infoName").textContent = "SELECCIONE EN EL MAPA";
  if (qs("#infoPlace"))
    qs("#infoPlace").textContent = "Use dedo de selección, área o círculo";
  if (qs("#details")) qs("#details").innerHTML = "";
  if (qs("#supplyDetails")) {
    qs("#supplyDetails").className = "supply-card empty";
    qs("#supplyDetails").innerHTML =
      '<h3>Información de la selección</h3><p class="supply-hint">El panel está limpio. Use el dedo de selección para elegir una vivienda/lote, o dibuje un círculo o polígono para cargar la información del área seleccionada.</p>';
  }
  resetEvidencePanel();
  renderAreaStats(null);
  renderDonutChart([], currentStatsFilter, "Sin selección");
  renderMapTimeline(null);
  setMapTool("select");
  if (showMessage)
    showToast(
      "Panel derecho limpio. Seleccione en el mapa para cargar información.",
    );
}
function updateRightPanelForObjectSelection(records, selectedRecord) {
  ensureRightPanelVisible();
  const p = currentProject();
  const normalized = (records || []).map(normalizeSelectedRecord);
  const stats = summarizeRecords(normalized);
  const d = normalizeSelectedRecord(selectedRecord || normalized[0] || {});
  if (qs("#infoContextLabel"))
    qs("#infoContextLabel").textContent = "Selección:";
  if (normalized.length > 1) {
    if (qs("#infoName")) qs("#infoName").textContent = "SELECCIÓN MÚLTIPLE";
    if (qs("#infoPlace"))
      qs("#infoPlace").textContent =
        normalized.length + " objetos seleccionados · Ctrl + clic";
    if (qs("#details"))
      qs("#details").innerHTML =
        `<p><span>Origen:</span> Dedo de selección</p><p><span>Área de selección:</span> Objetos individuales seleccionados</p><p><span>Registros seleccionados:</span> ${stats.total}</p><p><span>Beneficiarios:</span> ${stats.beneficiarios}</p><p><span>Liquidaciones:</span> ${formatMoney(stats.liquidacion)}</p><p><span>Total morosidad:</span> ${formatMoney(stats.pendiente || 0)}</p>`;
  } else {
    if (qs("#infoName"))
      qs("#infoName").textContent =
        d.suministro ||
        d.beneficiario ||
        "LOTE · " + (d.estrato || "SELECCIONADO");
    if (qs("#infoPlace"))
      qs("#infoPlace").textContent =
        (d.objectType || "Objeto seleccionado") +
        " · " +
        (p.provincia || "") +
        " – " +
        (p.departamento || "");
    if (qs("#details"))
      qs("#details").innerHTML =
        `<p><span>Origen:</span> Dedo de selección</p><p><span>Área de selección:</span> ${d.objectType === "Lote / área censal" ? "Lote / área censal delimitada" : "Objeto individual seleccionado"}</p><p><span>Beneficiarios:</span> ${d.beneficiarios || 1}</p><p><span>Liquidación:</span> ${formatMoney(d.liquidacion || 0)}</p><p><span>Morosidad:</span> ${formatMoney(d.montoPendiente || 0)}</p>`;
  }
  renderProjectEvidences(p);
}
function renderAreaSelectionDetails(records, title) {
  const box = qs("#supplyDetails");
  if (!box) return;
  const normalized = (records || []).map(normalizeSelectedRecord);
  const stats = summarizeRecords(normalized);
  if (!normalized.length) {
    box.className = "supply-card empty";
    box.innerHTML =
      '<h3>Información de la selección</h3><p class="supply-hint">No se encontraron suministros dentro del área delimitada. Ajuste el círculo o polígono para ampliar la selección.</p>';
    return;
  }
  box.className = "supply-card";
  box.innerHTML = `<div class="selection-head"><h3>Información de la selección</h3><button class="selection-clear" onclick="clearDrawings()">Limpiar</button></div><p class="selection-note">${title || "Área seleccionada"} · ${stats.total} suministros encontrados. Se muestra la información estadística y las características principales.</p><div class="selection-kpis"><div class="selection-kpi"><span>Suministros</span><b>${stats.total}</b></div><div class="selection-kpi"><span>Beneficiarios</span><b>${stats.beneficiarios}</b></div><div class="selection-kpi"><span>Conectados</span><b>${stats.conectados}</b></div><div class="selection-kpi"><span>En construcción</span><b>${stats.construccion}</b></div><div class="selection-kpi"><span>Liquidaciones</span><b>${formatMoney(stats.liquidacion)}</b></div><div class="selection-kpi"><span>Morosidad</span><b>${formatMoney(stats.pendiente || 0)}</b></div></div><div class="selection-list">${normalized
    .slice(0, 14)
    .map(
      (d) =>
        `<div class="selection-mini"><b>${d.suministro || d.beneficiario || "Lote estrato " + (d.estrato || "-")}</b><span>${d.tipoSuministro || d.objectType} · ${d.estadoInstalacion} · ${d.beneficiario || "Sin beneficiario"} · ${formatMoney(d.montoPendiente || 0)} pendiente</span></div>`,
    )
    .join("")}</div>`;
}
function updateRightPanelForAreaSelection(records, title, extraInfo) {
  ensureRightPanelVisible();
  const p = currentProject();
  const normalized = (records || []).map(normalizeSelectedRecord);
  const stats = summarizeRecords(normalized);
  const areaLabel = extraInfo || "Área circunscrita por utilitario GIS";
  const label = qs("#infoContextLabel");
  if (label) label.textContent = "Selección:";
  if (qs("#infoName"))
    qs("#infoName").textContent = title || "ÁREA SELECCIONADA";
  if (qs("#infoPlace")) qs("#infoPlace").textContent = areaLabel;
  if (qs("#details"))
    qs("#details").innerHTML =
      `<p><span>Origen:</span> Utilitario GIS</p><p><span>Área de selección:</span> ${areaLabel}</p><p><span>Registros encontrados:</span> ${stats.total}</p><p><span>Beneficiarios:</span> ${stats.beneficiarios}</p><p><span>Liquidaciones:</span> ${formatMoney(stats.liquidacion)}</p><p><span>Total morosidad:</span> ${formatMoney(stats.pendiente || 0)}</p>`;
  renderProjectEvidences(p);
  renderAreaSelectionDetails(normalized, title);
}
function setActiveAreaRecords(records, title, extraInfo) {
  clearObjectSelection(false);
  activeAreaRecords = records || [];
  renderAreaStats(
    summarizeRecords(activeAreaRecords),
    title || "Resumen del área seleccionada",
  );
  updateRightPanelForAreaSelection(
    activeAreaRecords,
    title || "Resumen del área seleccionada",
    extraInfo,
  );
  updateStatsByCurrentSelection();
}
function pointInPolygon(point, polygon) {
  const x = point.lng,
    y = point.lat;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng,
      yi = polygon[i].lat,
      xj = polygon[j].lng,
      yj = polygon[j].lat;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function recordsInsidePolygon(points) {
  return currentSupplyRecords.filter((r) =>
    pointInPolygon({ lat: r.lat, lng: r.lng }, points),
  );
}
function recordsInsideCircle(center, radius) {
  return currentSupplyRecords.filter(
    (r) => distanceMeters(center, { lat: r.lat, lng: r.lng }) <= radius,
  );
}
function restoreLayerStyle(layer, data) {
  if (!layer) return;
  if (data.estrato && layer.setStyle) {
    if (data.estadoInstalacion === "Penalizado") {
      layer.setStyle({
        color: "#fb923c",
        weight: 3,
        fillColor: "#f97316",
        fillOpacity: 0.62,
      });
      return;
    }
    layer.setStyle(styleEstrato({ properties: data }));
    return;
  }
  if (layer.setRadius) layer.setRadius(7);
  if (layer.setStyle) {
    const connected = data.estadoInstalacion === "Conectado";
    const penalized = data.estadoInstalacion === "Penalizado";
    layer.setStyle({
      color: penalized ? "#fb923c" : connected ? "#22d3ee" : "#ef4444",
      weight: penalized ? 3 : 2,
      fillColor: penalized ? "#f97316" : connected ? "#67e8f9" : "#f87171",
      fillOpacity: 0.9,
    });
  }
}
function applySelectedLayerStyle(layer, data) {
  if (!layer) return;
  if (layer.setRadius) layer.setRadius(10);
  if (layer.setStyle) {
    layer.setStyle({
      color: "#ffffff",
      weight: 4,
      fillColor: "#0ea5e9",
      fillOpacity: data.estrato ? 0.55 : 0.95,
    });
  }
}
function refreshSelectionRecords() {
  activeSelectionRecords = selectedObjects.map((o) =>
    normalizeSelectedRecord(o.data),
  );
}
function clearObjectSelection(updateUi = true) {
  selectedObjects.forEach((o) => restoreLayerStyle(o.layer, o.data));
  selectedObjects = [];
  selectedLayerRefs.clear();
  activeSelectionRecords = [];
  if (updateUi) {
    renderSupplyDetails(null);
    renderAreaStats(
      activeAreaRecords.length ? summarizeRecords(activeAreaRecords) : null,
      activeAreaRecords.length
        ? "Resumen del área seleccionada"
        : "Resumen del área seleccionada",
    );
    updateStatsByCurrentSelection();
  }
}
function selectMapObject(data, layer, ev) {
  if (activeMapTool !== "select") return;
  const useCtrl = !!(
    ev &&
    (ev.ctrlKey ||
      ev.metaKey ||
      (typeof ev.getModifierState === "function" &&
        ev.getModifierState("Control")))
  );
  activeAreaRecords = [];
  const record = normalizeSelectedRecord(data);
  const id = objectId(record);
  if (!useCtrl) clearObjectSelection(false);
  if (useCtrl && selectedLayerRefs.has(id)) {
    const current = selectedLayerRefs.get(id);
    restoreLayerStyle(current.layer, current.data);
    selectedLayerRefs.delete(id);
    selectedObjects = selectedObjects.filter((o) => o.id !== id);
  } else {
    selectedLayerRefs.set(id, { layer, data: record });
    selectedObjects = selectedObjects
      .filter((o) => o.id !== id)
      .concat({ id, layer, data: record });
    applySelectedLayerStyle(layer, record);
  }
  refreshSelectionRecords();
  if (activeSelectionRecords.length) {
    updateRightPanelForObjectSelection(activeSelectionRecords, record);
    renderAreaStats(
      summarizeRecords(activeSelectionRecords),
      activeSelectionRecords.length > 1
        ? "Resumen selección múltiple"
        : "Resumen objeto seleccionado",
    );
    renderSupplyDetails(record);
    showToast(
      activeSelectionRecords.length > 1
        ? activeSelectionRecords.length + " objetos seleccionados"
        : "Objeto seleccionado",
    );
  } else {
    renderSupplyDetails(null);
    renderAreaStats(null);
    resetEvidencePanel();
  }
  updateStatsByCurrentSelection();
}
function renderProjects() {
  const filter = qs("#searchInput").value.toLowerCase();
  qs("#projectList").innerHTML = projects
    .filter((p) =>
      (p.nombre + p.id + p.distrito + p.lider).toLowerCase().includes(filter),
    )
    .map(
      (p) =>
        `<div class="project-card ${p.id === selectedId ? "selected" : ""}" data-id="${p.id}"><div class="card-actions"><button class="icon-btn edit" title="Modificar" data-edit="${p.id}">✎</button><button class="icon-btn delete" title="Eliminar" data-delete="${p.id}">🗑</button></div><h3>${p.nombre}</h3><small>${p.id}</small><div style="margin-top:9px"><span class="pill ${tone(p.estado)}">${p.estado}</span></div><div class="meta"><p><span>Líder:</span> ${p.lider}</p><p><span>Ubicación:</span> ${p.departamento}</p></div></div>`,
    )
    .join("");
  qsa(".project-card").forEach(
    (el) =>
      (el.onclick = (e) => {
        if (e.target.closest("button")) return;
        selectedId = el.dataset.id;
        renderAll();
      }),
  );
  qsa("[data-edit]").forEach(
    (b) => (b.onclick = () => openProjectModal(b.dataset.edit)),
  );
  qsa("[data-delete]").forEach(
    (b) =>
      (b.onclick = () => {
        deletingId = b.dataset.delete;
        qs("#deleteText").textContent =
          "¿Realmente quieres eliminar el proyecto " +
          projects.find((p) => p.id === deletingId).nombre +
          "?";
        openModal("deleteModal");
      }),
  );
}
function renderInfo() {
  const p = projects.find((x) => x.id === selectedId) || projects[0];
  if (!p) return;
  clearObjectSelection(false);
  if (qs("#infoContextLabel"))
    qs("#infoContextLabel").textContent = "Selección:";
  qs("#infoName").textContent = p.nombre;
  qs("#infoPlace").textContent = p.provincia + " – " + p.departamento;
  qs("#details").innerHTML =
    `<p><span>Área:</span> ${p.area}</p><p><span>Beneficiarios:</span> ${p.beneficiarios}</p><p><span>Responsables:</span> ${p.responsables.join(", ")}</p>`;
  renderProjectEvidences(p);
  renderSupplyDetails(null);
  activeAreaRecords = [];
  renderAreaStats(null);
  syncMapToProject(p);
  updateStatsByCurrentSelection();
}
let leafletMap = null,
  projectMarker = null,
  searchLocationMarker = null,
  districtLayer = null,
  selectedDistrictLayer = null,
  selectedDistrictId = null,
  estratoLayer = null,
  beneficiaryLayer = null,
  gasLayer = null,
  coberturaLayer = null,
  troncalLayer = null,
  ramalesLayer = null,
  concesionariaLayer = null,
  morosityLayer = null,
  satelliteAnalysisLayer = null,
  drawLayer = null,
  activeBase = "osm",
  activeSatelliteMode = null,
  gasVisible = true,
  activeMapTool = "select",
  drawingPoints = [],
  tempShape = null,
  circleCenter = null,
  currentSupplyRecords = [],
  activeAreaRecords = [],
  activeSelectionRecords = [],
  selectedObjects = [],
  selectedLayerRefs = new Map(),
  currentStatsFilter = "servicioElectrico",
  uploadedMapLayers = [],
  pendingLayerFile = null,
  aiPenaltyTargets = [];
const baseLayers = {};
function polygonBox(lat, lng, w, h, props) {
  return {
    type: "Feature",
    properties: props,
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [lng - w, lat - h],
          [lng + w, lat - h],
          [lng + w, lat + h],
          [lng - w, lat + h],
          [lng - w, lat - h],
        ],
      ],
    },
  };
}
function buildEstratoGeoJSON(centerLat, centerLng) {
  const supplies = [
    {
      suministro: "SUM-ARQ-0001",
      tipoSuministro: "Residencial",
      beneficiario: "María Quispe Huamán",
      fechaInstalacion: "2026-04-23",
      estadoInstalacion: "Conectado",
      inicioConstruccion: "2026-04-01",
      empresaInstaladora: "GasSur Instalaciones S.A.C.",
    },
    {
      suministro: "SUM-ARQ-0002",
      tipoSuministro: "Residencial",
      beneficiario: "José Mamani Flores",
      fechaInstalacion: "2026-04-18",
      estadoInstalacion: "En construcción",
      inicioConstruccion: "2026-04-18",
      empresaInstaladora: "Andes Gas Contratistas",
    },
    {
      suministro: "SUM-ARQ-0003",
      tipoSuministro: "No residencial",
      beneficiario: "Bodega San Lázaro",
      fechaInstalacion: "2026-04-10",
      estadoInstalacion: "Conectado",
      inicioConstruccion: "2026-03-28",
      empresaInstaladora: "RedGas Perú S.A.C.",
    },
    {
      suministro: "SUM-ARQ-0004",
      tipoSuministro: "Residencial",
      beneficiario: "Rosa Condori Arias",
      fechaInstalacion: "2026-04-26",
      estadoInstalacion: "En construcción",
      inicioConstruccion: "2026-04-26",
      empresaInstaladora: "TecnoGas Arequipa",
    },
    {
      suministro: "SUM-ARQ-0005",
      tipoSuministro: "Residencial",
      beneficiario: "Luis Apaza Quispe",
      fechaInstalacion: "2026-04-05",
      estadoInstalacion: "Conectado",
      inicioConstruccion: "2026-03-20",
      empresaInstaladora: "GasSur Instalaciones S.A.C.",
    },
  ];
  return {
    type: "FeatureCollection",
    features: [
      polygonBox(
        centerLat + 0.003,
        centerLng - 0.004,
        0.0022,
        0.0014,
        Object.assign(
          { estrato: "Alto", hogares: 45, estado: "Validado" },
          supplies[0],
        ),
      ),
      polygonBox(
        centerLat - 0.002,
        centerLng + 0.003,
        0.0025,
        0.0016,
        Object.assign(
          { estrato: "Medio", hogares: 73, estado: "En evaluación" },
          supplies[1],
        ),
      ),
      polygonBox(
        centerLat + 0.001,
        centerLng + 0.006,
        0.0017,
        0.0013,
        Object.assign(
          { estrato: "Bajo", hogares: 39, estado: "Prioritario" },
          supplies[2],
        ),
      ),
      polygonBox(
        centerLat - 0.004,
        centerLng - 0.002,
        0.0021,
        0.0012,
        Object.assign(
          { estrato: "Medio", hogares: 51, estado: "Observado" },
          supplies[3],
        ),
      ),
      polygonBox(
        centerLat + 0.005,
        centerLng + 0.001,
        0.0016,
        0.0011,
        Object.assign(
          { estrato: "Bajo", hogares: 27, estado: "Prioritario" },
          supplies[4],
        ),
      ),
    ],
  };
}
function styleEstrato(f) {
  const e = f.properties.estrato;
  return {
    color: e === "Bajo" ? "#ef4444" : e === "Medio" ? "#f59e0b" : "#a7f3d0",
    weight: 2,
    fillColor: e === "Bajo" ? "#dc2626" : e === "Medio" ? "#d97706" : "#d9f99d",
    fillOpacity: 0.45,
  };
}
function buildBeneficiaries(lat, lng, total = 22) {
  const group = L.layerGroup();
  currentSupplyRecords = [];
  const names = [
    "Ana Torres",
    "Carlos Paredes",
    "Lucía Vargas",
    "Miguel Salas",
    "Juana Rojas",
    "Pedro Gutiérrez",
    "Elena Chávez",
    "Raúl Medina",
  ];
  const companies = [
    "GasSur Instalaciones S.A.C.",
    "Andes Gas Contratistas",
    "RedGas Perú S.A.C.",
    "TecnoGas Arequipa",
  ];
  for (let i = 0; i < total; i++) {
    const dLat = (Math.random() - 0.5) * 0.012;
    const dLng = (Math.random() - 0.5) * 0.014;
    const pointLat = lat + dLat,
      pointLng = lng + dLng;
    const connected = i % 4 !== 0;
    const delayed = !connected && (i % 8 === 0 || i % 11 === 0);
    const supply = {
      suministro: "SUM-ARQ-" + String(1000 + i).padStart(4, "0"),
      tipoSuministro: i % 5 === 0 ? "No residencial" : "Residencial",
      beneficiario: names[i % names.length],
      fechaInstalacion: connected
        ? "2026-04-" + String(5 + (i % 24)).padStart(2, "0")
        : "Pendiente de habilitación",
      estadoInstalacion: connected ? "Conectado" : "En construcción",
      inicioConstruccion: connected
        ? "2026-04-" + String(1 + (i % 26)).padStart(2, "0")
        : delayed
          ? "2026-01-" + String(3 + (i % 18)).padStart(2, "0")
          : "2026-04-" + String(1 + (i % 26)).padStart(2, "0"),
      empresaInstaladora: companies[i % companies.length],
      servicioElectrico: i % 3 === 0 ? "Sin servicio" : "Con servicio",
      cocinaGLP: i % 4 === 0 ? "No" : "Sí",
      tipoCombustible: i % 5 === 0 ? "GLP" : "Gas natural",
      sexo: i % 2 === 0 ? "Masculino" : "Femenino",
      lat: pointLat,
      lng: pointLng,
      beneficiarios: 1,
      liquidacion: connected ? 1200 + (i % 6) * 180 : 650 + (i % 5) * 130,
    };
    supply.montoPendiente = connected
      ? i % 6 === 0
        ? 260 + (i % 4) * 120
        : i % 3 === 0
          ? 120
          : 0
      : 780 + (i % 7) * 210;
    supply.nivelMorosidad =
      supply.montoPendiente >= 1700
        ? "Crítica"
        : supply.montoPendiente >= 1000
          ? "Alta"
          : supply.montoPendiente >= 350
            ? "Media"
            : "Baja";
    currentSupplyRecords.push(supply);
    const marker = L.circleMarker([pointLat, pointLng], {
      radius: 7,
      color: connected ? "#22d3ee" : "#ef4444",
      weight: 2,
      fillColor: connected ? "#67e8f9" : "#f87171",
      fillOpacity: 0.9,
    })
      .bindTooltip(
        connected ? "Vivienda conectada" : "Vivienda en construcción",
        { direction: "top", className: "beneficiary-label" },
      )
      .bindPopup(
        `<b>${supply.suministro}</b><br>${supply.beneficiario}<br>${supply.estadoInstalacion}<br>Tiempo: ${formatElapsed(supply.inicioConstruccion, supply.estadoInstalacion)}<br>Liquidación: ${formatMoney(supply.liquidacion)}`,
      )
      .on("click", (e) => selectMapObject(supply, e.target, e.originalEvent))
      .addTo(group);
    supply._layer = marker;
  }
  return group;
}
function buildGasNetwork(lat, lng) {
  return L.polyline(
    [
      [lat - 0.006, lng - 0.006],
      [lat - 0.003, lng - 0.003],
      [lat, lng - 0.001],
      [lat + 0.002, lng + 0.002],
      [lat + 0.005, lng + 0.005],
    ],
    { color: "#22d3ee", weight: 5, opacity: 0.75, dashArray: "8 8" },
  ).bindPopup(
    "<b>Red de gas proyectada</b><br>Tramo referencial para la maqueta FISE.",
  );
}
function buildCoberturaLayer(lat, lng) {
  return L.circle([lat, lng], {
    radius: 650,
    color: "#2563eb",
    weight: 2,
    fillColor: "#60a5fa",
    fillOpacity: 0.15,
  }).bindPopup(
    "<b>Cobertura</b><br>Área de cobertura referencial del sistema de distribución.",
  );
}
function buildTroncalLayer(lat, lng) {
  return L.polyline(
    [
      [lat - 0.01, lng - 0.008],
      [lat - 0.006, lng - 0.004],
      [lat - 0.002, lng - 0.001],
      [lat + 0.003, lng + 0.003],
      [lat + 0.008, lng + 0.006],
    ],
    { color: "#f97316", weight: 6, opacity: 0.95 },
  ).bindPopup(
    "<b>Troncal de gas</b><br>Infraestructura principal de conducción.",
  );
}
function buildRamalesLayer(lat, lng) {
  return L.layerGroup([
    L.polyline(
      [
        [lat - 0.002, lng - 0.001],
        [lat - 0.004, lng + 0.003],
      ],
      { color: "#22c55e", weight: 4, opacity: 0.9 },
    ).bindPopup("<b>Ramal</b><br>Instalación secundaria"),
    L.polyline(
      [
        [lat + 0.001, lng + 0.001],
        [lat + 0.004, lng - 0.002],
      ],
      { color: "#22c55e", weight: 4, opacity: 0.9 },
    ).bindPopup("<b>Ramal</b><br>Instalación secundaria"),
    L.polyline(
      [
        [lat + 0.003, lng + 0.003],
        [lat + 0.006, lng + 0.006],
      ],
      { color: "#22c55e", weight: 4, opacity: 0.9 },
    ).bindPopup("<b>Ramal</b><br>Instalación secundaria"),
  ]);
}
function buildConcesionariaLayer(lat, lng) {
  return L.layerGroup([
    L.polyline(
      [
        [lat - 0.011, lng - 0.01],
        [lat - 0.007, lng - 0.006],
        [lat - 0.003, lng - 0.003],
        [lat + 0.001, lng - 0.001],
        [lat + 0.006, lng + 0.003],
      ],
      { color: "#8b5cf6", weight: 5, opacity: 0.9 },
    ).bindPopup(
      "<b>Red por concesionaria</b><br>Concesionaria: GasSur<br>Tipo: Red principal<br>Estado: Operativa",
    ),
    L.polyline(
      [
        [lat - 0.008, lng + 0.007],
        [lat - 0.004, lng + 0.004],
        [lat + 0.001, lng + 0.002],
        [lat + 0.005, lng + 0.006],
        [lat + 0.009, lng + 0.009],
      ],
      { color: "#06b6d4", weight: 5, opacity: 0.9, dashArray: "8 5" },
    ).bindPopup(
      "<b>Red por concesionaria</b><br>Concesionaria: RedGas Perú<br>Tipo: Red secundaria<br>Estado: En expansión",
    ),
    L.polyline(
      [
        [lat + 0.007, lng - 0.008],
        [lat + 0.004, lng - 0.005],
        [lat + 0.002, lng - 0.002],
        [lat - 0.001, lng + 0.001],
        [lat - 0.005, lng + 0.005],
      ],
      { color: "#f43f5e", weight: 5, opacity: 0.88, dashArray: "3 6" },
    ).bindPopup(
      "<b>Red por concesionaria</b><br>Concesionaria: Andes Gas<br>Tipo: Ramal concesionado<br>Estado: Programada",
    ),
  ]);
}
function morosityColor(amount) {
  if (amount >= 5200) return "#7f1d1d";
  if (amount >= 3000) return "#ef4444";
  if (amount >= 1200) return "#f59e0b";
  return "#22c55e";
}
function morosityLevel(amount) {
  if (amount >= 5200) return "Crítica";
  if (amount >= 3000) return "Alta";
  if (amount >= 1200) return "Media";
  return "Baja";
}
function createNativeHeatLayer(points, options = {}) {
  if (!window.L) return null;
  const NativeHeatLayer = L.Layer.extend({
    initialize: function (pts, opts) {
      this._points = pts || [];
      this._opts = Object.assign({ radius: 76, maxOpacity: 0.64 }, opts || {});
    },
    onAdd: function (map) {
      this._map = map;
      this._canvas = L.DomUtil.create("canvas", "native-heat-layer");
      this._canvas.style.position = "absolute";
      this._canvas.style.pointerEvents = "none";
      map.getPane("overlayPane").appendChild(this._canvas);
      map.on("moveend zoomend resize", this._reset, this);
      this._reset();
    },
    onRemove: function (map) {
      map.off("moveend zoomend resize", this._reset, this);
      if (this._canvas && this._canvas.parentNode)
        this._canvas.parentNode.removeChild(this._canvas);
      this._canvas = null;
    },
    _rgba: function (hex, alpha) {
      const h = hex.replace("#", "");
      const r = parseInt(h.slice(0, 2), 16),
        g = parseInt(h.slice(2, 4), 16),
        b = parseInt(h.slice(4, 6), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    },
    _color: function (t) {
      if (t >= 0.88) return "#7f1d1d";
      if (t >= 0.58) return "#ef4444";
      if (t >= 0.28) return "#f59e0b";
      return "#22c55e";
    },
    _reset: function () {
      if (!this._map || !this._canvas) return;
      const size = this._map.getSize();
      const topLeft = this._map.containerPointToLayerPoint([0, 0]);
      this._canvas.width = size.x;
      this._canvas.height = size.y;
      L.DomUtil.setPosition(this._canvas, topLeft);
      this._draw(topLeft);
    },
    _draw: function (topLeft) {
      const ctx = this._canvas.getContext("2d");
      ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
      ctx.globalCompositeOperation = "source-over";
      this._points.forEach((pt) => {
        const intensity = Math.max(0.08, Math.min(1, Number(pt[2] || 0)));
        const layerPoint = this._map.latLngToLayerPoint([pt[0], pt[1]]);
        const x = layerPoint.x - topLeft.x,
          y = layerPoint.y - topLeft.y;
        const radius = this._opts.radius * (0.72 + intensity * 0.55);
        const color = this._color(intensity);
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, this._rgba(color, this._opts.maxOpacity));
        gradient.addColorStop(
          0.28,
          this._rgba(color, this._opts.maxOpacity * 0.58),
        );
        gradient.addColorStop(
          0.66,
          this._rgba(color, this._opts.maxOpacity * 0.22),
        );
        gradient.addColorStop(1, this._rgba(color, 0));
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  });
  return new NativeHeatLayer(points, options);
}
function buildMorosityHeatLayer(lat, lng) {
  const group = L.layerGroup();
  const records = currentSupplyRecords.filter(
    (r) => (r.montoPendiente || 0) > 0,
  );
  const maxPendiente = Math.max(
    ...records.map((r) => r.montoPendiente || 0),
    1,
  );
  const heatPoints = records.map((r) => [
    r.lat,
    r.lng,
    Math.max(0.18, (r.montoPendiente || 0) / maxPendiente),
  ]);
  const heatLayer = createNativeHeatLayer(heatPoints, {
    radius: 82,
    maxOpacity: 0.66,
  });
  if (heatLayer) heatLayer.addTo(group);
  const cells = [
    { id: "MZ-01", dx: -0.004, dy: 0.003, w: 0.0021, h: 0.0015 },
    { id: "MZ-02", dx: 0.002, dy: 0.002, w: 0.0023, h: 0.0014 },
    { id: "MZ-03", dx: 0.005, dy: -0.001, w: 0.0021, h: 0.0015 },
    { id: "MZ-04", dx: -0.003, dy: -0.004, w: 0.0024, h: 0.0016 },
    { id: "MZ-05", dx: 0.001, dy: -0.005, w: 0.0022, h: 0.0014 },
    { id: "MZ-06", dx: 0.006, dy: 0.004, w: 0.002, h: 0.0013 },
  ];
  cells.forEach((c, idx) => {
    const bounds = [
      [lat + c.dy - c.h, lng + c.dx - c.w],
      [lat + c.dy + c.h, lng + c.dx + c.w],
    ];
    const cellRecords = currentSupplyRecords.filter(
      (r) =>
        r.lat >= bounds[0][0] &&
        r.lat <= bounds[1][0] &&
        r.lng >= bounds[0][1] &&
        r.lng <= bounds[1][1],
    );
    const pendienteBase = cellRecords.reduce(
      (s, r) => s + (r.montoPendiente || 0),
      0,
    );
    const pendiente = pendienteBase + (idx % 3) * 850 + (idx === 2 ? 2500 : 0);
    const morosos =
      cellRecords.filter((r) => (r.montoPendiente || 0) > 0).length +
      (idx === 2 || idx === 4 ? 2 : 0);
    const level = morosityLevel(pendiente);
    const action =
      level === "Crítica"
        ? "Priorizar cobranza, visita domiciliaria y bloqueo preventivo"
        : level === "Alta"
          ? "Programar campaña de cobro y notificación masiva"
          : level === "Media"
            ? "Enviar recordatorio y seguimiento telefónico"
            : "Monitoreo regular";
    const center = [lat + c.dy, lng + c.dx];
    const hotspot = L.circleMarker(center, {
      radius: 18,
      color: "transparent",
      fillColor: "transparent",
      fillOpacity: 0.01,
      weight: 0,
    }).bindPopup(
      `<b>Zona de calor ${c.id}</b><br>Nivel de morosidad: <b>${level}</b><br>Monto pendiente: <b>${formatMoney(pendiente)}</b><br>Suministros morosos: ${morosos}<br>Acción sugerida: ${action}`,
    );
    hotspot.bindTooltip(`${c.id} · ${formatMoney(pendiente)}`, {
      permanent: false,
      direction: "top",
      className: "morosity-label",
    });
    hotspot.on("click", () => {
      const enriched = cellRecords.map((r) =>
        Object.assign({}, r, {
          manzana: c.id,
          nivelMorosidad: r.nivelMorosidad || level,
        }),
      );
      const stats = summarizeRecords(enriched);
      stats.pendiente = pendiente;
      setActiveAreaRecords(
        enriched,
        `Morosidad · Zona ${c.id}`,
        "Mapa temático de morosidad · " +
          level +
          " · " +
          formatMoney(pendiente),
      );
      if (enriched[0]) renderSupplyDetails(enriched[0]);
      showToast(`Zona ${c.id}: ${level} · ${formatMoney(pendiente)}`);
    });
    hotspot.addTo(group);
  });
  return group;
}
function setSatelliteDateVisible(visible) {
  const box = qs("#dateSelectBox");
  if (box) box.classList.toggle("open", !!visible);
}
function satelliteModeLabel(mode) {
  return mode === "ndvi"
    ? "NDVI"
    : mode === "builtup"
      ? "Built Up"
      : "Satélite";
}
function buildSatelliteAnalysisLayer(mode, lat, lng) {
  if (!window.L || !mode || mode === "satellite") return null;
  const date = qs("#dateLayerSelect")?.value || "";
  if (mode === "ndvi") {
    return L.layerGroup([
      L.circle([lat + 0.002, lng - 0.003], {
        radius: 390,
        color: "#22c55e",
        weight: 2,
        fillColor: "#22c55e",
        fillOpacity: 0.26,
      }).bindTooltip("NDVI alto · " + date, {
        direction: "top",
        className: "beneficiary-label",
      }),
      L.circle([lat - 0.003, lng + 0.004], {
        radius: 310,
        color: "#84cc16",
        weight: 2,
        fillColor: "#84cc16",
        fillOpacity: 0.22,
      }).bindTooltip("NDVI medio · " + date, {
        direction: "top",
        className: "beneficiary-label",
      }),
      L.circle([lat + 0.004, lng + 0.005], {
        radius: 230,
        color: "#f59e0b",
        weight: 2,
        fillColor: "#f59e0b",
        fillOpacity: 0.2,
      }).bindTooltip("NDVI bajo · " + date, {
        direction: "top",
        className: "beneficiary-label",
      }),
    ]);
  }
  return L.layerGroup([
    L.rectangle(
      [
        [lat + 0.001, lng - 0.006],
        [lat + 0.004, lng - 0.001],
      ],
      { color: "#f97316", weight: 2, fillColor: "#f97316", fillOpacity: 0.3 },
    ).bindTooltip("Built Up · zona consolidada · " + date, {
      direction: "top",
      className: "beneficiary-label",
    }),
    L.rectangle(
      [
        [lat - 0.004, lng + 0.002],
        [lat - 0.001, lng + 0.007],
      ],
      { color: "#ef4444", weight: 2, fillColor: "#ef4444", fillOpacity: 0.26 },
    ).bindTooltip("Built Up · expansión urbana · " + date, {
      direction: "top",
      className: "beneficiary-label",
    }),
    L.rectangle(
      [
        [lat + 0.004, lng + 0.002],
        [lat + 0.0065, lng + 0.006],
      ],
      { color: "#f59e0b", weight: 2, fillColor: "#f59e0b", fillOpacity: 0.24 },
    ).bindTooltip("Built Up · densidad media · " + date, {
      direction: "top",
      className: "beneficiary-label",
    }),
  ]);
}
function clearSatelliteMode() {
  activeSatelliteMode = null;
  if (
    satelliteAnalysisLayer &&
    leafletMap &&
    leafletMap.hasLayer(satelliteAnalysisLayer)
  )
    leafletMap.removeLayer(satelliteAnalysisLayer);
  satelliteAnalysisLayer = null;
  setSatelliteDateVisible(false);
  qs("#satellitePanel")?.classList.remove("open");
  qs("#sateliteBtn")?.classList.remove("active");
  updateActiveLayerLabel();
}
function refreshSatelliteAnalysisLayer() {
  if (!leafletMap) return;
  if (satelliteAnalysisLayer && leafletMap.hasLayer(satelliteAnalysisLayer))
    leafletMap.removeLayer(satelliteAnalysisLayer);
  satelliteAnalysisLayer = null;
  if (!activeSatelliteMode) {
    setSatelliteDateVisible(false);
    qs("#sateliteBtn")?.classList.remove("active");
    updateActiveLayerLabel();
    return;
  }
  const p = currentProject();
  setSatelliteDateVisible(true);
  if (activeBase !== "sat") setBaseLayer("sat");
  satelliteAnalysisLayer = buildSatelliteAnalysisLayer(
    activeSatelliteMode,
    p.lat,
    p.lng,
  );
  if (satelliteAnalysisLayer) satelliteAnalysisLayer.addTo(leafletMap);
  qs("#sateliteBtn")?.classList.add("active");
  updateActiveLayerLabel();
}
function setSatelliteLayerMode(mode) {
  activeSatelliteMode = mode || "satellite";
  qsa('input[name="satelliteMode"]').forEach(
    (r) => (r.checked = r.value === activeSatelliteMode),
  );
  refreshSatelliteAnalysisLayer();
  showToast("Análisis satelital: " + satelliteModeLabel(activeSatelliteMode));
}
function toggleSatellitePanel() {
  const panel = qs("#satellitePanel"),
    btn = qs("#sateliteBtn");
  if (!panel || !btn) return;
  const alreadyOpen = panel.classList.contains("open");
  closeMapPanels();
  if (alreadyOpen) {
    if (!activeSatelliteMode) setSatelliteDateVisible(false);
    return;
  }
  panel.classList.add("open");
  btn.classList.add("active");
  if (!activeSatelliteMode) {
    const checked =
      qs('input[name="satelliteMode"]:checked')?.value || "satellite";
    activeSatelliteMode = checked;
    refreshSatelliteAnalysisLayer();
  } else {
    setSatelliteDateVisible(true);
  }
}
function closeMapPanels() {
  qs("#mapsPanel")?.classList.remove("open");
  qs("#layersPanel")?.classList.remove("open");
  qs("#themesPanel")?.classList.remove("open");
  qs("#satellitePanel")?.classList.remove("open");
  qs("#mapasBtn")?.classList.remove("active");
  qs("#capasBtn")?.classList.remove("active");
  qs("#tematicosBtn")?.classList.remove("active");
  if (!activeSatelliteMode) qs("#sateliteBtn")?.classList.remove("active");
}
function toggleMapPanel(panelId, buttonId) {
  const panel = qs(panelId),
    btn = qs(buttonId);
  if (!panel || !btn) return;
  const alreadyOpen = panel.classList.contains("open");
  closeMapPanels();
  if (!alreadyOpen) {
    panel.classList.add("open");
    btn.classList.add("active");
  }
}
const peruLocations = [
  {
    name: "Arequipa",
    type: "Departamento / Provincia",
    lat: -16.3989,
    lng: -71.535,
    zoom: 13,
  },
  {
    name: "Lima",
    type: "Departamento / Provincia",
    lat: -12.0464,
    lng: -77.0428,
    zoom: 12,
  },
  {
    name: "Cusco",
    type: "Departamento / Provincia",
    lat: -13.5319,
    lng: -71.9675,
    zoom: 13,
  },
  {
    name: "Trujillo",
    type: "Ciudad · La Libertad",
    lat: -8.1116,
    lng: -79.0287,
    zoom: 13,
  },
  {
    name: "Chiclayo",
    type: "Ciudad · Lambayeque",
    lat: -6.7714,
    lng: -79.8409,
    zoom: 13,
  },
  {
    name: "Piura",
    type: "Departamento / Ciudad",
    lat: -5.1945,
    lng: -80.6328,
    zoom: 13,
  },
  {
    name: "Iquitos",
    type: "Ciudad · Loreto",
    lat: -3.7437,
    lng: -73.2516,
    zoom: 13,
  },
  {
    name: "Huancayo",
    type: "Ciudad · Junín",
    lat: -12.0686,
    lng: -75.2103,
    zoom: 13,
  },
  {
    name: "Tacna",
    type: "Departamento / Ciudad",
    lat: -18.0066,
    lng: -70.2463,
    zoom: 13,
  },
  {
    name: "Av. Javier Prado, Lima",
    type: "Calle / avenida",
    lat: -12.0906,
    lng: -77.0219,
    zoom: 16,
  },
  {
    name: "Av. Arequipa, Lima",
    type: "Calle / avenida",
    lat: -12.0931,
    lng: -77.0346,
    zoom: 16,
  },
  {
    name: "Av. Brasil, Lima",
    type: "Calle / avenida",
    lat: -12.0772,
    lng: -77.0507,
    zoom: 16,
  },
  {
    name: "San Isidro, Lima",
    type: "Distrito",
    lat: -12.0977,
    lng: -77.0365,
    zoom: 15,
  },
  {
    name: "Miraflores, Lima",
    type: "Distrito",
    lat: -12.1211,
    lng: -77.0297,
    zoom: 15,
  },
  {
    name: "Cayma, Arequipa",
    type: "Distrito",
    lat: -16.3634,
    lng: -71.5458,
    zoom: 15,
  },
  {
    name: "Yanahuara, Arequipa",
    type: "Distrito",
    lat: -16.3893,
    lng: -71.5446,
    zoom: 15,
  },
  {
    name: "Av. Ejército, Arequipa",
    type: "Calle / avenida",
    lat: -16.3909,
    lng: -71.5427,
    zoom: 16,
  },
];
function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}
function localLocationMatches(query) {
  const q = normalizeText(query);
  if (!q) return [];
  return peruLocations
    .filter((item) => normalizeText(item.name + " " + item.type).includes(q))
    .slice(0, 8);
}
function renderLocationResults(results) {
  const box = qs("#locationSearchResults");
  if (!box) return;
  if (!results.length) {
    box.innerHTML =
      '<div class="location-result"><b>No se encontraron resultados locales</b><span>Pruebe con departamento, distrito, avenida o calle del Perú.</span></div>';
    box.classList.add("open");
    return;
  }
  box.innerHTML = results
    .map(
      (r, idx) =>
        `<button class="location-result" type="button" data-location-idx="${idx}"><b>${r.name}</b><span>${r.type}</span></button>`,
    )
    .join("");
  box.classList.add("open");
  qsa("[data-location-idx]").forEach((btn) =>
    btn.addEventListener("click", () =>
      goToLocation(results[Number(btn.dataset.locationIdx)]),
    ),
  );
}
function goToLocation(loc) {
  if (!loc || !leafletMap) return;
  leafletMap.setView([loc.lat, loc.lng], loc.zoom || 15, { animate: true });
  if (searchLocationMarker && leafletMap.hasLayer(searchLocationMarker))
    leafletMap.removeLayer(searchLocationMarker);
  searchLocationMarker = L.marker([loc.lat, loc.lng], {
    icon: L.divIcon({
      className: "",
      html: '<div class="search-marker"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    }),
  })
    .addTo(leafletMap)
    .bindPopup("<b>" + loc.name + "</b><br>" + loc.type)
    .openPopup();
  qs("#locationSearchInput").value = loc.name;
  qs("#locationSearchResults")?.classList.remove("open");
  showToast("Ubicación encontrada: " + loc.name);
}
async function searchLocation() {
  const input = qs("#locationSearchInput");
  const query = (input?.value || "").trim();
  if (!query) {
    showToast("Ingrese una ubicación");
    return;
  }
  const local = localLocationMatches(query);
  if (local.length) {
    renderLocationResults(local);
    return;
  }
  renderLocationResults([]);
  try {
    const url =
      "https://nominatim.openstreetmap.org/search?format=json&limit=6&countrycodes=pe&q=" +
      encodeURIComponent(query + ", Perú");
    const response = await fetch(url);
    const data = await response.json();
    const results = (data || [])
      .map((x) => ({
        name: x.display_name.split(",").slice(0, 3).join(","),
        type: "Resultado OSM · Perú",
        lat: Number(x.lat),
        lng: Number(x.lon),
        zoom: 16,
      }))
      .filter((x) => !Number.isNaN(x.lat) && !Number.isNaN(x.lng));
    renderLocationResults(results);
  } catch (err) {
    showToast("Búsqueda externa no disponible en esta previsualización");
  }
}
const districtCatalog = {
  Arequipa: {
    Arequipa: [
      {
        id: "yanahuara",
        name: "Yanahuara",
        province: "Arequipa",
        department: "Arequipa",
        center: [-16.3893, -71.5446],
        polygon: [
          [-16.3848, -71.5518],
          [-16.3831, -71.5452],
          [-16.386, -71.5398],
          [-16.3927, -71.5393],
          [-16.3954, -71.5448],
          [-16.3938, -71.5519],
        ],
      },
      {
        id: "cayma",
        name: "Cayma",
        province: "Arequipa",
        department: "Arequipa",
        center: [-16.3634, -71.5458],
        polygon: [
          [-16.357, -71.5552],
          [-16.3548, -71.5458],
          [-16.3589, -71.5369],
          [-16.3678, -71.5359],
          [-16.3714, -71.5443],
          [-16.3685, -71.5537],
        ],
      },
      {
        id: "cercado-arequipa",
        name: "Cercado de Arequipa",
        province: "Arequipa",
        department: "Arequipa",
        center: [-16.3988, -71.5369],
        polygon: [
          [-16.3945, -71.5438],
          [-16.3937, -71.534],
          [-16.3986, -71.5292],
          [-16.4046, -71.5311],
          [-16.4054, -71.5407],
          [-16.4002, -71.5447],
        ],
      },
      {
        id: "cerro-colorado",
        name: "Cerro Colorado",
        province: "Arequipa",
        department: "Arequipa",
        center: [-16.3767, -71.558],
        polygon: [
          [-16.3715, -71.5672],
          [-16.3696, -71.5562],
          [-16.3744, -71.5487],
          [-16.382, -71.5486],
          [-16.385, -71.5565],
          [-16.3824, -71.5668],
        ],
      },
    ],
  },
};
function getDistrictsBySelection() {
  const dep = qs("#districtDepartmentSelect")?.value || "Arequipa";
  const prov = qs("#districtProvinceSelect")?.value || "Arequipa";
  return districtCatalog[dep]?.[prov] || [];
}
function districtNameById(id) {
  return getDistrictsBySelection().find((d) => d.id === id)?.name || "";
}
function renderDistrictList() {
  const box = qs("#districtList");
  if (!box) return;
  const districts = getDistrictsBySelection();
  if (!districts.length) {
    box.innerHTML =
      '<div class="district-item"><b>Sin resultados</b><span>No hay distritos cargados.</span></div>';
    return;
  }
  box.innerHTML = districts
    .map(
      (d) =>
        `<button class="district-item ${selectedDistrictId === d.id ? "active" : ""}" type="button" data-district-id="${d.id}"><b>${d.name}</b><span>${d.province} · ${d.department}</span></button>`,
    )
    .join("");
  qsa("[data-district-id]").forEach((btn) =>
    btn.addEventListener("click", () =>
      selectDistrictById(btn.dataset.districtId, true),
    ),
  );
}
function buildDistrictLayer() {
  if (!window.L) return null;
  const districts = getDistrictsBySelection();
  return L.layerGroup(
    districts.map((d) => {
      const poly = L.polygon(d.polygon, {
        color: "#64748b",
        weight: 2,
        fillColor: "#94a3b8",
        fillOpacity: 0.1,
      })
        .bindPopup(`<b>${d.name}</b><br>${d.province}, ${d.department}`)
        .bindTooltip(d.name, {
          direction: "center",
          className: "district-label",
        });
      poly.on("click", () => selectDistrictById(d.id, true));
      poly._districtId = d.id;
      return poly;
    }),
  );
}
function refreshDistrictLayer() {
  if (!leafletMap) return;
  if (districtLayer && leafletMap.hasLayer(districtLayer))
    leafletMap.removeLayer(districtLayer);
  districtLayer = buildDistrictLayer();
  const on = !!qs("#layerDistritos")?.checked;
  if (on && districtLayer) districtLayer.addTo(leafletMap);
  if (selectedDistrictLayer && leafletMap.hasLayer(selectedDistrictLayer))
    leafletMap.removeLayer(selectedDistrictLayer);
  selectedDistrictLayer = null;
  if (on && selectedDistrictId) {
    const exists = getDistrictsBySelection().some(
      (d) => d.id === selectedDistrictId,
    );
    if (exists) selectDistrictById(selectedDistrictId, false);
  }
  updateActiveLayerLabel();
}
function selectDistrictById(id, fit = true) {
  const district = getDistrictsBySelection().find((d) => d.id === id);
  if (!district || !leafletMap) return;
  selectedDistrictId = district.id;
  if (selectedDistrictLayer && leafletMap.hasLayer(selectedDistrictLayer))
    leafletMap.removeLayer(selectedDistrictLayer);
  selectedDistrictLayer = L.polygon(district.polygon, {
    color: "#0ea5e9",
    weight: 3,
    fillColor: "#38bdf8",
    fillOpacity: 0.24,
  })
    .addTo(leafletMap)
    .bindPopup(
      `<b>${district.name}</b><br>${district.province}, ${district.department}<br>Distrito delimitado`,
    );
  if (fit) {
    leafletMap.fitBounds(selectedDistrictLayer.getBounds(), {
      padding: [28, 28],
    });
    selectedDistrictLayer.openPopup();
  }
  const polyPoints = district.polygon.map((p) => ({ lat: p[0], lng: p[1] }));
  const records = recordsInsidePolygon(polyPoints);
  setActiveAreaRecords(
    records,
    "Distrito seleccionado: " + district.name,
    "Distrito delimitado · " + district.province + " – " + district.department,
  );
  renderDistrictList();
  updateActiveLayerLabel();
  showToast("Distrito seleccionado: " + district.name);
}
function toggleDistrictsFeature(enabled) {
  if (enabled) {
    qs("#districtsPanel")?.classList.add("open");
    renderDistrictList();
    refreshDistrictLayer();
  } else {
    qs("#districtsPanel")?.classList.remove("open");
    if (districtLayer && leafletMap?.hasLayer(districtLayer))
      leafletMap.removeLayer(districtLayer);
    if (selectedDistrictLayer && leafletMap?.hasLayer(selectedDistrictLayer))
      leafletMap.removeLayer(selectedDistrictLayer);
    districtLayer = null;
    selectedDistrictLayer = null;
    selectedDistrictId = null;
    activeAreaRecords = [];
    renderAreaStats(null);
    updateStatsByCurrentSelection();
  }
  updateActiveLayerLabel();
}
function enableDistrictPanelDrag() {
  const panel = qs("#districtsPanel"),
    handle = qs("#districtsPanelHandle"),
    shell = qs(".map-shell");
  if (!panel || !handle || !shell || panel.dataset.dragReady === "1") return;
  panel.dataset.dragReady = "1";
  let dragging = false,
    startX = 0,
    startY = 0,
    startLeft = 0,
    startTop = 0;
  function onMove(e) {
    if (!dragging) return;
    panel.style.left = startLeft + e.clientX - startX + "px";
    panel.style.top = startTop + e.clientY - startY + "px";
  }
  function onUp() {
    if (!dragging) return;
    dragging = false;
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    const shellRect = shell.getBoundingClientRect(),
      rect = panel.getBoundingClientRect();
    let left = rect.left - shellRect.left,
      top = rect.top - shellRect.top;
    left = Math.max(8, Math.min(left, shellRect.width - rect.width - 8));
    top = Math.max(8, Math.min(top, shellRect.height - rect.height - 8));
    panel.style.left = left + "px";
    panel.style.top = top + "px";
  }
  handle.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    startLeft = parseFloat(panel.style.left || 92);
    startTop = parseFloat(panel.style.top || 92);
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  });
}
function updateOverlayVisibility() {
  if (!leafletMap) return;
  [
    coberturaLayer,
    troncalLayer,
    ramalesLayer,
    concesionariaLayer,
    districtLayer,
    selectedDistrictLayer,
    morosityLayer,
    estratoLayer,
    beneficiaryLayer,
  ].forEach((layer) => {
    if (layer && leafletMap.hasLayer(layer)) leafletMap.removeLayer(layer);
  });
  const coberturaOn = qs("#layerCobertura")?.checked ?? true;
  const troncalOn = qs("#layerTroncal")?.checked ?? true;
  const ramalesOn = qs("#layerRamales")?.checked ?? true;
  const concesionariaOn = qs("#layerConcesionaria")?.checked ?? true;
  const distritosOn = qs("#layerDistritos")?.checked ?? false;
  const morosidadOn = qs("#layerMorosidad")?.checked ?? false;
  const estratoOn = qs("#layerEstrato")?.checked ?? true;
  const beneficiariosOn = qs("#layerBeneficiarios")?.checked ?? true;
  if (coberturaLayer && coberturaOn) coberturaLayer.addTo(leafletMap);
  if (troncalLayer && troncalOn) troncalLayer.addTo(leafletMap);
  if (ramalesLayer && ramalesOn) ramalesLayer.addTo(leafletMap);
  if (concesionariaLayer && concesionariaOn)
    concesionariaLayer.addTo(leafletMap);
  if (districtLayer && distritosOn) districtLayer.addTo(leafletMap);
  if (selectedDistrictLayer && selectedDistrictId && distritosOn)
    selectedDistrictLayer.addTo(leafletMap);
  if (morosityLayer && morosidadOn) morosityLayer.addTo(leafletMap);
  qs("#morosityLegend")?.classList.toggle("open", !!morosidadOn);
  if (estratoLayer && estratoOn) estratoLayer.addTo(leafletMap);
  if (beneficiaryLayer && beneficiariosOn) beneficiaryLayer.addTo(leafletMap);
  uploadedMapLayers.forEach((item) => {
    if (item.layer && item.visible && !leafletMap.hasLayer(item.layer))
      item.layer.addTo(leafletMap);
  });
  if (projectMarker && !leafletMap.hasLayer(projectMarker))
    projectMarker.addTo(leafletMap);
  updateActiveLayerLabel();
}
function getLayerExtension(filename = "") {
  return filename.split(".").pop().toLowerCase();
}
function baseFilename(filename) {
  const dot = filename.lastIndexOf(".");
  return dot > 0 ? filename.slice(0, dot) : filename;
}
function splitCoordinateText(text) {
  return text
    .trim()
    .split(String.fromCharCode(10))
    .join(" ")
    .split(String.fromCharCode(9))
    .join(" ")
    .split(" ")
    .filter(Boolean);
}
function friendlyLayerType(ext) {
  if (ext === "gpx") return "GPX";
  if (ext === "geojson" || ext === "json") return "GeoJSON";
  if (ext === "kml") return "KML";
  if (ext === "zip") return "ZIP / SHP";
  return "Desconocido";
}
function randomLayerColor(index) {
  const palette = [
    "#f97316",
    "#22c55e",
    "#8b5cf6",
    "#ef4444",
    "#0ea5e9",
    "#eab308",
  ];
  return palette[index % palette.length];
}
function parseGeoJSONLayer(text, name, color) {
  const json = JSON.parse(text);
  return L.geoJSON(json, {
    style: () => ({ color, weight: 3, fillColor: color, fillOpacity: 0.18 }),
    pointToLayer: (feature, latlng) =>
      L.circleMarker(latlng, {
        radius: 6,
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: 0.9,
      }),
    onEachFeature: (feature, layer) =>
      layer.bindPopup(`<b>${name}</b><br>Tipo: GeoJSON`),
  });
}
function parseGPXLayer(text, name, color) {
  const xml = new DOMParser().parseFromString(text, "text/xml");
  const layers = [];
  xml.querySelectorAll("trkseg").forEach((seg) => {
    const pts = [...seg.querySelectorAll("trkpt")]
      .map((p) => [
        parseFloat(p.getAttribute("lat")),
        parseFloat(p.getAttribute("lon")),
      ])
      .filter((x) => !Number.isNaN(x[0]) && !Number.isNaN(x[1]));
    if (pts.length)
      layers.push(
        L.polyline(pts, { color, weight: 4, opacity: 0.95 }).bindPopup(
          `<b>${name}</b><br>Tipo: GPX · Track`,
        ),
      );
  });
  xml.querySelectorAll("rte").forEach((route) => {
    const pts = [...route.querySelectorAll("rtept")]
      .map((p) => [
        parseFloat(p.getAttribute("lat")),
        parseFloat(p.getAttribute("lon")),
      ])
      .filter((x) => !Number.isNaN(x[0]) && !Number.isNaN(x[1]));
    if (pts.length)
      layers.push(
        L.polyline(pts, {
          color,
          weight: 4,
          dashArray: "6 6",
          opacity: 0.95,
        }).bindPopup(`<b>${name}</b><br>Tipo: GPX · Ruta`),
      );
  });
  xml.querySelectorAll("wpt").forEach((wpt) => {
    const lat = parseFloat(wpt.getAttribute("lat")),
      lon = parseFloat(wpt.getAttribute("lon"));
    if (!Number.isNaN(lat) && !Number.isNaN(lon))
      layers.push(
        L.circleMarker([lat, lon], {
          radius: 6,
          color,
          weight: 2,
          fillColor: color,
          fillOpacity: 0.95,
        }).bindPopup(`<b>${name}</b><br>Tipo: GPX · Punto`),
      );
  });
  return L.featureGroup(layers);
}
function parseKMLLayer(text, name, color) {
  const xml = new DOMParser().parseFromString(text, "text/xml");
  const layers = [];
  xml.querySelectorAll("LineString").forEach((line) => {
    const coordsText = line.querySelector("coordinates")?.textContent || "";
    const coords = splitCoordinateText(coordsText)
      .map((c) => {
        const parts = c.split(",").map(Number);
        return [parts[1], parts[0]];
      })
      .filter((x) => !Number.isNaN(x[0]) && !Number.isNaN(x[1]));
    if (coords.length)
      layers.push(
        L.polyline(coords, { color, weight: 4, opacity: 0.95 }).bindPopup(
          `<b>${name}</b><br>Tipo: KML · Línea`,
        ),
      );
  });
  xml.querySelectorAll("Polygon").forEach((poly) => {
    const coordsText = poly.querySelector("coordinates")?.textContent || "";
    const coords = splitCoordinateText(coordsText)
      .map((c) => {
        const parts = c.split(",").map(Number);
        return [parts[1], parts[0]];
      })
      .filter((x) => !Number.isNaN(x[0]) && !Number.isNaN(x[1]));
    if (coords.length)
      layers.push(
        L.polygon(coords, {
          color,
          weight: 3,
          fillColor: color,
          fillOpacity: 0.18,
        }).bindPopup(`<b>${name}</b><br>Tipo: KML · Polígono`),
      );
  });
  xml.querySelectorAll("Point").forEach((point) => {
    const coordsText = point.querySelector("coordinates")?.textContent || "";
    const parts = coordsText.trim().split(",").map(Number);
    const lon = parts[0],
      lat = parts[1];
    if (!Number.isNaN(lat) && !Number.isNaN(lon))
      layers.push(
        L.circleMarker([lat, lon], {
          radius: 6,
          color,
          weight: 2,
          fillColor: color,
          fillOpacity: 0.95,
        }).bindPopup(`<b>${name}</b><br>Tipo: KML · Punto`),
      );
  });
  return L.featureGroup(layers);
}
function buildLayerFromFile(fileText, ext, name, color) {
  if (ext === "geojson" || ext === "json")
    return parseGeoJSONLayer(fileText, name, color);
  if (ext === "gpx") return parseGPXLayer(fileText, name, color);
  if (ext === "kml") return parseKMLLayer(fileText, name, color);
  return null;
}
function layerScopeLabel(scope) {
  return scope === "shared"
    ? "Compartida · Equipo"
    : "Individual · Solo usuario";
}
function layerScopeBadge(scope) {
  const cls = scope === "shared" ? "shared" : "individual";
  return `<span class="layer-scope-badge ${cls}">${layerScopeLabel(scope)}</span>`;
}
function renderUploadedLayersList() {
  const box = qs("#uploadedLayersList");
  if (!box) return;
  if (!uploadedMapLayers.length) {
    box.innerHTML = '<div class="uploaded-empty">No hay capas cargadas</div>';
    return;
  }
  box.innerHTML = uploadedMapLayers
    .map(
      (item, idx) =>
        `<div class="uploaded-layer-item"><div class="uploaded-layer-top"><div><div class="uploaded-layer-name">${item.name}</div><div class="uploaded-layer-meta">${item.type} · ${item.filename}</div>${layerScopeBadge(item.scope)}</div></div><div class="uploaded-layer-actions"><label><input type="checkbox" data-upload-layer="${idx}" ${item.visible ? "checked" : ""} ${item.layer ? "" : "disabled"}> Visible</label>${item.layer ? `<button type="button" data-zoom-layer="${idx}">Zoom</button>` : ""}<button class="remove-layer" type="button" data-remove-layer="${idx}">Eliminar</button></div></div>`,
    )
    .join("");
  qsa("[data-upload-layer]").forEach((input) =>
    input.addEventListener("change", (e) => {
      const idx = Number(e.target.dataset.uploadLayer),
        item = uploadedMapLayers[idx];
      if (!item || !item.layer || !leafletMap) return;
      item.visible = e.target.checked;
      item.visible
        ? item.layer.addTo(leafletMap)
        : leafletMap.removeLayer(item.layer);
      updateOverlayVisibility();
    }),
  );
  qsa("[data-zoom-layer]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      const item = uploadedMapLayers[Number(e.target.dataset.zoomLayer)];
      if (!item || !item.layer || !leafletMap) return;
      try {
        const b = item.layer.getBounds?.();
        if (b && b.isValid()) leafletMap.fitBounds(b, { padding: [30, 30] });
      } catch (err) {
        showToast("La capa no tiene extensión para zoom");
      }
    }),
  );
  qsa("[data-remove-layer]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      const idx = Number(e.target.dataset.removeLayer),
        item = uploadedMapLayers[idx];
      if (item?.layer && leafletMap?.hasLayer(item.layer))
        leafletMap.removeLayer(item.layer);
      uploadedMapLayers.splice(idx, 1);
      renderUploadedLayersList();
      updateOverlayVisibility();
      showToast("Capa eliminada");
    }),
  );
}
function resetUploadLayerForm() {
  pendingLayerFile = null;
  if (qs("#selectedLayerFileName"))
    qs("#selectedLayerFileName").textContent = "Ningún archivo seleccionado";
  if (qs("#layerDisplayName")) qs("#layerDisplayName").value = "";
  if (qs("#layerDetectedType")) qs("#layerDetectedType").value = "";
  if (qs("#layerFileInput")) qs("#layerFileInput").value = "";
  const individual = qs(
    'input[name="layerVisibilityScope"][value="individual"]',
  );
  if (individual) individual.checked = true;
}
function openUploadLayerWorkflow() {
  resetUploadLayerForm();
  openModal("uploadLayerModal");
}
async function confirmLayerUpload() {
  if (!pendingLayerFile) {
    showToast("Seleccione un archivo");
    return;
  }
  const ext = getLayerExtension(pendingLayerFile.name),
    type = friendlyLayerType(ext),
    displayName = (
      qs("#layerDisplayName").value || baseFilename(pendingLayerFile.name)
    ).trim(),
    scope =
      qs('input[name="layerVisibilityScope"]:checked')?.value || "individual";
  if (!displayName) {
    showToast("Ingrese un nombre para la capa");
    return;
  }
  const color = randomLayerColor(uploadedMapLayers.length);
  if (ext === "zip") {
    uploadedMapLayers.push({
      name: displayName,
      filename: pendingLayerFile.name,
      type,
      scope,
      visible: false,
      layer: null,
    });
    renderUploadedLayersList();
    closeModal("uploadLayerModal");
    showToast(
      scope === "shared"
        ? "Capa ZIP compartida registrada"
        : "Capa ZIP individual registrada",
    );
    return;
  }
  try {
    const text = await pendingLayerFile.text();
    const layer = buildLayerFromFile(text, ext, displayName, color);
    if (!layer) {
      showToast("Formato no soportado");
      return;
    }
    uploadedMapLayers.push({
      name: displayName,
      filename: pendingLayerFile.name,
      type,
      scope,
      visible: true,
      layer,
    });
    if (leafletMap) {
      layer.addTo(leafletMap);
      const b = layer.getBounds?.();
      if (b && b.isValid()) leafletMap.fitBounds(b, { padding: [30, 30] });
    }
    renderUploadedLayersList();
    updateOverlayVisibility();
    closeModal("uploadLayerModal");
    showToast(
      scope === "shared"
        ? "Capa compartida cargada"
        : "Capa individual cargada",
    );
  } catch (err) {
    console.error(err);
    showToast("No se pudo cargar la capa");
  }
}

function distanceMeters(a, b) {
  const R = 6371000,
    rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad,
    dLng = (b.lng - a.lng) * rad;
  const lat1 = a.lat * rad,
    lat2 = b.lat * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function totalDistance(points) {
  let d = 0;
  for (let i = 1; i < points.length; i++)
    d += distanceMeters(points[i - 1], points[i]);
  return d;
}
function formatDistance(m) {
  return m >= 1000 ? (m / 1000).toFixed(2) + " km" : Math.round(m) + " m";
}
function projectPoint(p) {
  const R = 6378137,
    rad = Math.PI / 180;
  return {
    x: R * p.lng * rad,
    y: R * Math.log(Math.tan(Math.PI / 4 + (p.lat * rad) / 2)),
  };
}
function polygonAreaMeters(points) {
  if (points.length < 3) return 0;
  const projected = points.map(projectPoint);
  let sum = 0;
  for (let i = 0; i < projected.length; i++) {
    const a = projected[i],
      b = projected[(i + 1) % projected.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum / 2);
}
function formatArea(a) {
  return a >= 10000 ? (a / 10000).toFixed(2) + " ha" : Math.round(a) + " m²";
}
function clearTempShape() {
  if (tempShape && drawLayer) drawLayer.removeLayer(tempShape);
  tempShape = null;
}
function setMapTool(tool) {
  activeMapTool = tool;
  drawingPoints = [];
  circleCenter = null;
  clearTempShape();
  qsa(".tool-utility").forEach((b) => b.classList.remove("active"));
  const btn = {
    select: "#selectToolBtn",
    measure: "#measureToolBtn",
    polygon: "#polygonToolBtn",
    circle: "#circleToolBtn",
  }[tool];
  if (btn && qs(btn)) qs(btn).classList.add("active");
  const hint = qs("#toolHint"),
    text = qs("#toolHintText");
  if (!hint || !text) return;
  const messages = {
    select:
      "Herramienta: Seleccionar objetos. Clic selecciona uno; Ctrl + clic agrega o retira varios.",
    measure: "Medición activa: haga clic en el mapa para trazar distancia.",
    polygon:
      "Dibujo de área: marque vértices del polígono y presione Finalizar.",
    circle: "Círculo activo: primer clic centro, segundo clic radio.",
  };
  text.textContent = messages[tool];
  hint.classList.toggle("open", tool !== "select");
  if (leafletMap)
    leafletMap.getContainer().style.cursor =
      tool === "select" ? "" : "crosshair";
}
function addMeasureTooltip(layer, label) {
  layer.bindTooltip(label, {
    permanent: true,
    direction: "center",
    className: "measure-label",
  });
}
function updateDrawingPreview(extraPoint) {
  if (!drawLayer) return;
  clearTempShape();
  const pts = extraPoint ? [...drawingPoints, extraPoint] : drawingPoints;
  if (activeMapTool === "measure" && pts.length > 1) {
    tempShape = L.polyline(pts, {
      color: "#0ea5e9",
      weight: 4,
      dashArray: "6 6",
    }).addTo(drawLayer);
    addMeasureTooltip(tempShape, formatDistance(totalDistance(pts)));
  }
  if (activeMapTool === "polygon" && pts.length > 1) {
    tempShape = (
      pts.length > 2
        ? L.polygon(pts, {
            color: "#f59e0b",
            weight: 3,
            fillColor: "#f59e0b",
            fillOpacity: 0.22,
          })
        : L.polyline(pts, { color: "#f59e0b", weight: 3, dashArray: "6 6" })
    ).addTo(drawLayer);
    if (pts.length > 2)
      addMeasureTooltip(tempShape, formatArea(polygonAreaMeters(pts)));
  }
  if (activeMapTool === "circle" && circleCenter && extraPoint) {
    const r = distanceMeters(circleCenter, extraPoint);
    tempShape = L.circle(circleCenter, {
      radius: r,
      color: "#22d3ee",
      weight: 3,
      fillColor: "#22d3ee",
      fillOpacity: 0.18,
    }).addTo(drawLayer);
    addMeasureTooltip(tempShape, "Radio " + formatDistance(r));
  }
}
function handleMapToolClick(e) {
  if (activeMapTool === "select") return;
  if (!drawLayer) return;
  if (e && e.originalEvent) L.DomEvent.stopPropagation(e.originalEvent);
  if (activeMapTool === "measure") {
    drawingPoints.push(e.latlng);
    L.circleMarker(e.latlng, {
      radius: 4,
      color: "#0ea5e9",
      fillColor: "#e0f2fe",
      fillOpacity: 1,
      weight: 2,
    }).addTo(drawLayer);
    updateDrawingPreview();
    showToast(
      drawingPoints.length > 1
        ? "Distancia: " + formatDistance(totalDistance(drawingPoints))
        : "Punto inicial de medición",
    );
  }
  if (activeMapTool === "polygon") {
    drawingPoints.push(e.latlng);
    L.circleMarker(e.latlng, {
      radius: 4,
      color: "#f59e0b",
      fillColor: "#fde68a",
      fillOpacity: 1,
      weight: 2,
    }).addTo(drawLayer);
    updateDrawingPreview();
    showToast(
      drawingPoints.length > 2
        ? "Área: " + formatArea(polygonAreaMeters(drawingPoints))
        : "Vértice agregado",
    );
  }
  if (activeMapTool === "circle") {
    if (!circleCenter) {
      circleCenter = e.latlng;
      L.circleMarker(circleCenter, {
        radius: 5,
        color: "#22d3ee",
        fillColor: "#cffafe",
        fillOpacity: 1,
        weight: 2,
      }).addTo(drawLayer);
      showToast("Centro del círculo definido");
    } else {
      const r = distanceMeters(circleCenter, e.latlng);
      clearTempShape();
      const records = recordsInsideCircle(circleCenter, r);
      const stats = summarizeRecords(records);
      setActiveAreaRecords(
        records,
        "Selección por círculo",
        "Radio: " +
          formatDistance(r) +
          " · Área: " +
          formatArea(Math.PI * r * r),
      );
      const c = L.circle(circleCenter, {
        radius: r,
        color: "#22d3ee",
        weight: 3,
        fillColor: "#22d3ee",
        fillOpacity: 0.18,
      })
        .addTo(drawLayer)
        .bindPopup(
          "<b>Círculo dibujado</b><br>Radio: " +
            formatDistance(r) +
            "<br>Área: " +
            formatArea(Math.PI * r * r) +
            "<br>Suministros: " +
            stats.total +
            "<br>Conectados: " +
            stats.conectados +
            "<br>En construcción: " +
            stats.construccion +
            "<br>Beneficiarios: " +
            stats.beneficiarios +
            "<br>Liquidaciones: " +
            formatMoney(stats.liquidacion) +
            "<br>Total morosidad: " +
            formatMoney(stats.pendiente || 0),
        );
      addMeasureTooltip(
        c,
        "Suministros " +
          stats.total +
          " · Morosidad " +
          formatMoney(stats.pendiente || 0),
      );
      circleCenter = null;
      showToast("Círculo creado: " + stats.total + " suministros dentro");
    }
  }
}
function handleMapToolMove(e) {
  if (activeMapTool === "select") return;
  if (activeMapTool === "measure" && drawingPoints.length > 0)
    updateDrawingPreview(e.latlng);
  if (activeMapTool === "polygon" && drawingPoints.length > 0)
    updateDrawingPreview(e.latlng);
  if (activeMapTool === "circle" && circleCenter)
    updateDrawingPreview(e.latlng);
}
function finishDrawing() {
  if (!drawLayer) return;
  if (activeMapTool === "measure" && drawingPoints.length > 1) {
    clearTempShape();
    const line = L.polyline(drawingPoints, { color: "#0ea5e9", weight: 4 })
      .addTo(drawLayer)
      .bindPopup(
        "<b>Medición</b><br>Distancia: " +
          formatDistance(totalDistance(drawingPoints)),
      );
    addMeasureTooltip(line, formatDistance(totalDistance(drawingPoints)));
    showToast("Medición finalizada");
  }
  if (activeMapTool === "polygon" && drawingPoints.length > 2) {
    clearTempShape();
    const records = recordsInsidePolygon(drawingPoints);
    const stats = summarizeRecords(records);
    setActiveAreaRecords(
      records,
      "Selección por área / polígono",
      "Área: " + formatArea(polygonAreaMeters(drawingPoints)),
    );
    const poly = L.polygon(drawingPoints, {
      color: "#f59e0b",
      weight: 3,
      fillColor: "#f59e0b",
      fillOpacity: 0.24,
    })
      .addTo(drawLayer)
      .bindPopup(
        "<b>Polígono / área</b><br>Área: " +
          formatArea(polygonAreaMeters(drawingPoints)) +
          "<br>Suministros: " +
          stats.total +
          "<br>Conectados: " +
          stats.conectados +
          "<br>En construcción: " +
          stats.construccion +
          "<br>Beneficiarios: " +
          stats.beneficiarios +
          "<br>Liquidaciones: " +
          formatMoney(stats.liquidacion) +
          "<br>Total morosidad: " +
          formatMoney(stats.pendiente || 0),
      );
    addMeasureTooltip(
      poly,
      "Suministros " +
        stats.total +
        " · Morosidad " +
        formatMoney(stats.pendiente || 0),
    );
    showToast("Polígono finalizado: " + stats.total + " suministros dentro");
  }
  drawingPoints = [];
  circleCenter = null;
  tempShape = null;
}
function clearDrawings() {
  if (drawLayer) drawLayer.clearLayers();
  drawingPoints = [];
  circleCenter = null;
  tempShape = null;
  activeAreaRecords = [];
  clearObjectSelection(false);
  renderSupplyDetails(null);
  renderAreaStats(null);
  updateStatsByCurrentSelection();
  showToast("Dibujos, selecciones y estadísticas limpiados");
}
function setBaseLayer(name) {
  if (!leafletMap) return;
  Object.values(baseLayers).forEach((layer) => {
    if (layer && leafletMap.hasLayer(layer)) leafletMap.removeLayer(layer);
  });
  if (baseLayers[name]) baseLayers[name].addTo(leafletMap);
  activeBase = name;
  updateActiveLayerLabel();
}
function updateActiveLayerLabel() {
  const label = qs("#activeLayerLabel");
  if (!label) return;
  const baseLabels = {
    osm: "OpenStreetMap",
    dark: "Carto Dark",
    sat: "Satélite",
  };
  const active = [];
  const coberturaOn = qs("#layerCobertura")?.checked ?? true;
  const troncalOn = qs("#layerTroncal")?.checked ?? true;
  const ramalesOn = qs("#layerRamales")?.checked ?? true;
  const concesionariaOn = qs("#layerConcesionaria")?.checked ?? true;
  const morosidadOn = qs("#layerMorosidad")?.checked ?? false;
  const estratoOn = qs("#layerEstrato")?.checked ?? true;
  const beneficiariosOn = qs("#layerBeneficiarios")?.checked ?? true;
  const distritosOn = qs("#layerDistritos")?.checked ?? false;
  if (estratoOn) active.push("Estrato INEI");
  if (beneficiariosOn) active.push("Beneficiarios");
  if (coberturaOn) active.push("Cobertura");
  if (troncalOn) active.push("Troncal");
  if (ramalesOn) active.push("Ramales");
  if (concesionariaOn) active.push("Redes por concesionaria");
  if (distritosOn)
    active.push(
      selectedDistrictId
        ? "Distrito: " + districtNameById(selectedDistrictId)
        : "Distritos delimitados",
    );
  if (morosidadOn) active.push("Temático: mapa de calor morosidad");
  if (activeSatelliteMode)
    active.push("Satelital: " + satelliteModeLabel(activeSatelliteMode));
  const userLayers = (uploadedMapLayers || []).filter((x) => x.visible).length;
  if (userLayers) active.push(userLayers + " capa(s) cargada(s)");
  label.innerHTML =
    'Capas activas: <span style="color:#67e8f9">' +
    (active.join(" · ") || "Sin capas") +
    '</span><br><span style="color:#cbd5e1;font-size:10px">Mapa base: ' +
    (baseLabels[activeBase] || activeBase) +
    "</span>";
}

function cycleBaseLayer() {
  const order = ["osm", "dark", "sat"];
  setBaseLayer(order[(order.indexOf(activeBase) + 1) % order.length]);
  showToast("Capa base cambiada a " + activeBase.toUpperCase());
}
function syncMapToProject(p) {
  if (!leafletMap) return;
  if (typeof p.lat !== "number" || typeof p.lng !== "number") {
    p.lat = -12.0464;
    p.lng = -77.0428;
  }
  const coords = [p.lat, p.lng];
  leafletMap.setView(coords, 15, { animate: true });
  if (projectMarker) {
    projectMarker
      .setLatLng(coords)
      .setPopupContent(
        `<b>${p.nombre}</b><br>${p.distrito}, ${p.departamento}<br>${p.beneficiarios} beneficiarios estimados`,
      );
  }
  if (estratoLayer) {
    estratoLayer.clearLayers();
    estratoLayer.addData(buildEstratoGeoJSON(p.lat, p.lng));
  }
  if (beneficiaryLayer && leafletMap.hasLayer(beneficiaryLayer))
    leafletMap.removeLayer(beneficiaryLayer);
  beneficiaryLayer = buildBeneficiaries(
    p.lat,
    p.lng,
    Math.min(38, Math.max(16, Math.round(p.beneficiarios / 6))),
  );
  if (gasLayer && leafletMap.hasLayer(gasLayer))
    leafletMap.removeLayer(gasLayer);
  gasLayer = buildGasNetwork(p.lat, p.lng);
  if (coberturaLayer && leafletMap.hasLayer(coberturaLayer))
    leafletMap.removeLayer(coberturaLayer);
  coberturaLayer = buildCoberturaLayer(p.lat, p.lng);
  if (troncalLayer && leafletMap.hasLayer(troncalLayer))
    leafletMap.removeLayer(troncalLayer);
  troncalLayer = buildTroncalLayer(p.lat, p.lng);
  if (ramalesLayer && leafletMap.hasLayer(ramalesLayer))
    leafletMap.removeLayer(ramalesLayer);
  ramalesLayer = buildRamalesLayer(p.lat, p.lng);
  if (concesionariaLayer && leafletMap.hasLayer(concesionariaLayer))
    leafletMap.removeLayer(concesionariaLayer);
  concesionariaLayer = buildConcesionariaLayer(p.lat, p.lng);
  if (morosityLayer && leafletMap.hasLayer(morosityLayer))
    leafletMap.removeLayer(morosityLayer);
  morosityLayer = buildMorosityHeatLayer(p.lat, p.lng);
  refreshDistrictLayer();
  updateOverlayVisibility();
  refreshSatelliteAnalysisLayer();
}
function initLeafletMap() {
  if (!window.L) {
    qs("#map").innerHTML =
      '<div class="map-fallback">No se pudo cargar Leaflet desde CDN.<br>La maqueta mantiene el contenedor GIS listo para conexión.</div>';
    return;
  }
  const first = projects[0];
  leafletMap = L.map("map", { zoomControl: true, preferCanvas: true }).setView(
    [first.lat, first.lng],
    15,
  );
  baseLayers.osm = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    { maxZoom: 19, attribution: "© OpenStreetMap" },
  );
  baseLayers.dark = L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    { maxZoom: 19, attribution: "© OpenStreetMap · © CARTO" },
  );
  baseLayers.sat = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    { maxZoom: 19, attribution: "Tiles © Esri" },
  );
  setBaseLayer("osm");
  estratoLayer = L.geoJSON(buildEstratoGeoJSON(first.lat, first.lng), {
    style: styleEstrato,
    onEachFeature: (f, l) => {
      l.bindPopup(
        `<b>Lote · Estrato ${f.properties.estrato}</b><br>Suministro: ${f.properties.suministro}<br>Estado: ${f.properties.estadoInstalacion}`,
      );
      l.on("click", (e) => selectMapObject(f.properties, l, e.originalEvent));
    },
  });
  beneficiaryLayer = buildBeneficiaries(first.lat, first.lng, 24);
  gasLayer = buildGasNetwork(first.lat, first.lng);
  coberturaLayer = buildCoberturaLayer(first.lat, first.lng);
  troncalLayer = buildTroncalLayer(first.lat, first.lng);
  ramalesLayer = buildRamalesLayer(first.lat, first.lng);
  concesionariaLayer = buildConcesionariaLayer(first.lat, first.lng);
  morosityLayer = buildMorosityHeatLayer(first.lat, first.lng);
  districtLayer = buildDistrictLayer();
  projectMarker = L.marker([first.lat, first.lng], {
    icon: L.divIcon({
      className: "",
      html: '<div class="project-pin"></div>',
      iconSize: [46, 46],
      iconAnchor: [15, 15],
    }),
  })
    .addTo(leafletMap)
    .bindPopup(
      `<b>${first.nombre}</b><br>${first.distrito}, ${first.departamento}<br>${first.beneficiarios} beneficiarios estimados`,
    );
  updateOverlayVisibility();
  drawLayer = L.layerGroup().addTo(leafletMap);
  leafletMap.on("click", handleMapToolClick);
  leafletMap.on("mousemove", handleMapToolMove);
  setTimeout(() => leafletMap.invalidateSize(), 120);
}
function renderAll() {
  renderProjects();
  renderInfo();
}
function openModal(id) {
  const modal = qs("#" + id);
  if (modal) modal.classList.add("open");
}
function closeModal(id) {
  const modal = qs("#" + id);
  if (modal) modal.classList.remove("open");
}
qsa("[data-close]").forEach(
  (b) => (b.onclick = () => closeModal(b.dataset.close)),
);
qsa(".modal").forEach((m) =>
  m.addEventListener("click", (e) => {
    if (e.target === m) m.classList.remove("open");
  }),
);
function openProjectModal(id) {
  editingId = id || null;
  qs("#modalTitle").textContent = id ? "Modificar proyecto" : "Crear proyecto";
  const f = qs("#projectForm");
  const p = id
    ? projects.find((x) => x.id === id)
    : {
        id: "FISE-2026-004",
        nombre: "Red de Gas Natural - Sector 010101",
        lider: "",
        responsables: [],
        departamento: "Lima",
        provincia: "Lima",
        distrito: "Magdalena",
        tipo: "Masificación de gas FISE",
        estado: "En evaluación",
        beneficiarios: 0,
        area: "-",
      };
  [
    "id",
    "nombre",
    "lider",
    "departamento",
    "provincia",
    "distrito",
    "tipo",
    "estado",
    "beneficiarios",
    "area",
  ].forEach((k) => (f.elements[k].value = p[k] ?? ""));
  f.elements.responsables.value = (p.responsables || []).join(", ");
  openModal("projectModal");
}
document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "openFullInstallerRankingBtn") {
    openInstallerRanking(
      qs("#valInstallerMiniDetail h4")?.textContent ||
        "Instalaciones del Norte S.A.C.",
    );
  }
});
qs("#projectForm").onsubmit = (e) => {
  e.preventDefault();
  const f = e.target;
  const obj = {
    id: f.id.value,
    nombre: f.nombre.value,
    lider: f.lider.value,
    responsables: f.responsables.value
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    departamento: f.departamento.value,
    provincia: f.provincia.value,
    distrito: f.distrito.value,
    tipo: f.tipo.value,
    estado: f.estado.value,
    beneficiarios: Number(f.beneficiarios.value || 0),
    area: f.area.value,
  };
  const idx = projects.findIndex((p) => p.id === editingId);
  if (idx >= 0) {
    projects[idx] = Object.assign({}, projects[idx], obj, {
      lat: projects[idx].lat,
      lng: projects[idx].lng,
    });
  } else {
    projects.unshift(Object.assign({ lat: -12.0464, lng: -77.0428 }, obj));
  }
  selectedId = obj.id;
  closeModal("projectModal");
  showToast("Proyecto guardado en bandeja");
  renderAll();
};
qs("#confirmDelete").onclick = () => {
  const idx = projects.findIndex((p) => p.id === deletingId);
  if (idx >= 0) projects.splice(idx, 1);
  selectedId = projects[0]?.id;
  closeModal("deleteModal");
  showToast("Proyecto eliminado");
  renderAll();
};
function showToast(t) {
  const toast = qs("#toast");
  if (!toast) return;
  toast.textContent = t;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}
function solStatusClass(estado) {
  return estado === "Nueva"
    ? "nueva"
    : estado === "En validación"
      ? "validacion"
      : estado === "Aprobada"
        ? "aprobada"
        : "observada";
}
function valRiskClass(riesgo) {
  return normalizeText(riesgo) === "alto"
    ? "alto"
    : normalizeText(riesgo) === "medio"
      ? "medio"
      : "bajo";
}
function renderValidaciones() {
  const q = normalizeText(qs("#valSearch")?.value || "");
  const paymentRows = [
    {
      id: "FISE-2025-0002489",
      beneficiario: "Juan Carlos Pérez Gómez",
      empresa: "Instalaciones del Norte S.A.C.",
      distrito: "Ate",
      fecha: "20/05/2025",
      monto: 1560,
      estado: "Pendiente de pago",
      chip: "pending",
      base: validaciones[0],
    },
    {
      id: "FISE-2025-0002441",
      beneficiario: "María Elena Rodríguez Díaz",
      empresa: "Gas & Hogar E.I.R.L.",
      distrito: "San Juan de Lurigancho",
      fecha: "20/05/2025",
      monto: 1520,
      estado: "Pendiente de pago",
      chip: "pending",
      base: validaciones[1],
    },
    {
      id: "FISE-2025-0002418",
      beneficiario: "Luis Alberto Quispe Huamaní",
      empresa: "Conexiones Seguras S.A.C.",
      distrito: "Villa El Salvador",
      fecha: "19/05/2025",
      monto: 1480,
      estado: "Pendiente de pago",
      chip: "pending",
      base: validaciones[2],
    },
    {
      id: "FISE-2025-0002387",
      beneficiario: "Rosa Amelia Torres Flores",
      empresa: "Instalagas Perú S.A.C.",
      distrito: "Comas",
      fecha: "19/05/2025",
      monto: 1600,
      estado: "Observado",
      chip: "obs",
      base: validaciones[3],
    },
    {
      id: "FISE-2025-0002362",
      beneficiario: "Carmen Julia Ríos Mendoza",
      empresa: "Gas & Hogar E.I.R.L.",
      distrito: "Los Olivos",
      fecha: "19/05/2025",
      monto: 1520,
      estado: "Pendiente de pago",
      chip: "pending",
      base: validaciones[4],
    },
  ];
  window.paymentRows = paymentRows;
  const filtered = paymentRows.filter(
    (r) =>
      !q ||
      normalizeText(
        r.id + " " + r.beneficiario + " " + r.empresa + " " + r.distrito,
      ).includes(q),
  );
  const body = qs("#validacionesTableBody");
  if (body) {
    body.innerHTML =
      filtered
        .map(
          (r) =>
            `<tr><td><input type="checkbox" aria-label="Seleccionar expediente"></td><td><b>${r.id}</b></td><td>${r.beneficiario}</td><td><button class="installer-link" type="button" data-installer-name="${r.empresa}" title="Ver ranking e histórico trimestral"><span class="rank-mini">★</span>${r.empresa}</button></td><td>${r.distrito}</td><td>${r.fecha}</td><td>${formatMoney(r.monto)}</td><td><span class="pay-status ${r.chip}">${r.estado}</span></td><td><button class="sol-action-btn" type="button" data-val-id="${r.id}">⋮</button></td></tr>`,
        )
        .join("") ||
      '<tr><td colspan="9">No se encontraron expedientes.</td></tr>';
  }
  qs("#valPaymentCount") &&
    (qs("#valPaymentCount").textContent = filtered.length);
  qsa("[data-val-id]").forEach((btn) =>
    btn.addEventListener("click", () => selectValidacion(btn.dataset.valId)),
  );
  qsa("[data-installer-name]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openInstallerRanking(btn.dataset.installerName);
    }),
  );
  selectValidacion(
    selectedValidacionId && String(selectedValidacionId).startsWith("FISE-")
      ? selectedValidacionId
      : "FISE-2025-0002489",
    false,
  );
}
const installerRankingData = [
  {
    name: "Instalaciones del Norte S.A.C.",
    score: 94,
    aptitud: "Apta",
    estado: "Apta para nuevos proyectos",
    expedientes: 186,
    conformidad: 97,
    retrabajos: 2.1,
    plazo: 4.2,
    observaciones: 3,
    capacidad: "Alta",
    historico: [88, 91, 93, 94],
    criteria: { calidad: 96, plazo: 92, documentacion: 98, seguridad: 95 },
    recomendacion:
      "Empresa recomendada para nuevos proyectos por alta conformidad técnica, baja tasa de retrabajos y cumplimiento sostenido en los últimos trimestres.",
  },
  {
    name: "Gas & Hogar E.I.R.L.",
    score: 88,
    aptitud: "Apta",
    estado: "Apta con seguimiento",
    expedientes: 142,
    conformidad: 92,
    retrabajos: 4.4,
    plazo: 5.1,
    observaciones: 6,
    capacidad: "Media",
    historico: [82, 84, 87, 88],
    criteria: { calidad: 90, plazo: 86, documentacion: 89, seguridad: 87 },
    recomendacion:
      "Apta para nuevos proyectos de volumen medio. Recomendable mantener seguimiento documental y control de plazos.",
  },
  {
    name: "Conexiones Seguras S.A.C.",
    score: 91,
    aptitud: "Apta",
    estado: "Apta para nuevos proyectos",
    expedientes: 158,
    conformidad: 95,
    retrabajos: 3.2,
    plazo: 4.7,
    observaciones: 4,
    capacidad: "Alta",
    historico: [85, 89, 90, 91],
    criteria: { calidad: 93, plazo: 90, documentacion: 94, seguridad: 92 },
    recomendacion:
      "Empresa apta para asignación prioritaria en nuevos frentes por estabilidad trimestral y buen desempeño operativo.",
  },
  {
    name: "Instalagas Perú S.A.C.",
    score: 73,
    aptitud: "Observada",
    estado: "Observada temporalmente",
    expedientes: 96,
    conformidad: 81,
    retrabajos: 9.8,
    plazo: 7.4,
    observaciones: 15,
    capacidad: "Media",
    historico: [79, 76, 74, 73],
    criteria: { calidad: 78, plazo: 70, documentacion: 74, seguridad: 72 },
    recomendacion:
      "No priorizar para nuevos proyectos hasta cerrar observaciones, reducir retrabajos y mejorar tiempos de atención.",
  },
  {
    name: "GasSur Instalaciones S.A.C.",
    score: 86,
    aptitud: "Apta",
    estado: "Apta con capacidad regional",
    expedientes: 121,
    conformidad: 91,
    retrabajos: 4.9,
    plazo: 5.4,
    observaciones: 7,
    capacidad: "Media",
    historico: [80, 83, 84, 86],
    criteria: { calidad: 89, plazo: 84, documentacion: 87, seguridad: 86 },
    recomendacion:
      "Apta para nuevos proyectos regionales con control de carga operativa y supervisión por lote.",
  },
  {
    name: "Andes Gas Contratistas",
    score: 68,
    aptitud: "No apta",
    estado: "No apta temporal",
    expedientes: 74,
    conformidad: 76,
    retrabajos: 12.5,
    plazo: 8.1,
    observaciones: 18,
    capacidad: "Baja",
    historico: [72, 70, 69, 68],
    criteria: { calidad: 70, plazo: 65, documentacion: 67, seguridad: 69 },
    recomendacion:
      "No asignar nuevos proyectos hasta que presente plan de mejora y cierre de observaciones críticas.",
  },
  {
    name: "RedGas Perú S.A.C.",
    score: 84,
    aptitud: "Apta",
    estado: "Apta condicionada",
    expedientes: 108,
    conformidad: 89,
    retrabajos: 5.6,
    plazo: 5.8,
    observaciones: 8,
    capacidad: "Media",
    historico: [78, 81, 82, 84],
    criteria: { calidad: 87, plazo: 82, documentacion: 85, seguridad: 84 },
    recomendacion:
      "Apta para nuevos proyectos con evaluación mensual de cumplimiento y evidencias.",
  },
  {
    name: "TecnoGas Arequipa",
    score: 79,
    aptitud: "Observada",
    estado: "Observada con mejora reciente",
    expedientes: 83,
    conformidad: 85,
    retrabajos: 7.1,
    plazo: 6.6,
    observaciones: 11,
    capacidad: "Media",
    historico: [73, 75, 77, 79],
    criteria: { calidad: 82, plazo: 77, documentacion: 80, seguridad: 78 },
    recomendacion:
      "Puede participar en proyectos pequeños piloto, sujeto a control de calidad y validación documental reforzada.",
  },
];
function installerClass(item) {
  return item.aptitud === "Apta"
    ? "good"
    : item.aptitud === "Observada"
      ? "warn"
      : "bad";
}
function installerStatusClass(item) {
  return item.aptitud === "Apta"
    ? "apta"
    : item.aptitud === "Observada"
      ? "observada"
      : "noapta";
}
function renderInstallerRanking(selectedName) {
  const list = qs("#installerRankList");
  if (!list) return;
  const sorted = [...installerRankingData].sort((a, b) => b.score - a.score);
  const selected = sorted.find((x) => x.name === selectedName) || sorted[0];
  const aptas = installerRankingData.filter((x) => x.aptitud === "Apta").length;
  const obs = installerRankingData.filter((x) => x.aptitud !== "Apta").length;
  const avg = Math.round(
    installerRankingData.reduce((s, x) => s + x.score, 0) /
      installerRankingData.length,
  );
  qs("#installerKpiTotal") &&
    (qs("#installerKpiTotal").textContent = installerRankingData.length);
  qs("#installerKpiAptas") && (qs("#installerKpiAptas").textContent = aptas);
  qs("#installerKpiScore") && (qs("#installerKpiScore").textContent = avg);
  qs("#installerKpiObs") && (qs("#installerKpiObs").textContent = obs);
  list.innerHTML = sorted
    .map(
      (item, idx) =>
        `<button class="installer-rank-row ${installerClass(item)} ${item.name === selected.name ? "selected" : ""}" type="button" data-installer-select="${item.name}"><span class="installer-rank-pos">${idx + 1}</span><span class="installer-rank-name"><b>${item.name}</b><span>${item.estado} · ${item.expedientes} expedientes · capacidad ${item.capacidad}</span></span><span class="installer-rank-score"><b>${item.score}</b><small class="${installerStatusClass(item)}">${item.aptitud}</small></span></button>`,
    )
    .join("");
  qsa("[data-installer-select]").forEach((btn) =>
    btn.addEventListener("click", () =>
      renderInstallerRanking(btn.dataset.installerSelect),
    ),
  );
  renderInstallerDetail(selected);
}
function renderInstallerDetail(item) {
  if (!item) return;
  qs("#installerDetailName") &&
    (qs("#installerDetailName").textContent = item.name);
  const kpis = qs("#installerDetailKpis");
  if (kpis) {
    kpis.innerHTML = `<div class="installer-detail-kpi"><span>Score actual</span><b>${item.score}/100</b></div><div class="installer-detail-kpi"><span>Conformidad</span><b>${item.conformidad}%</b></div><div class="installer-detail-kpi"><span>Retrabajos</span><b>${item.retrabajos}%</b></div><div class="installer-detail-kpi"><span>Plazo promedio</span><b>${item.plazo} días</b></div>`;
  }
  const quarters = ["2025-I", "2025-II", "2025-III", "2025-IV"];
  const bars = qs("#installerQuarterBars");
  if (bars) {
    bars.innerHTML =
      "<h3>Histórico trimestral</h3>" +
      item.historico
        .map(
          (v, i) =>
            `<div class="installer-bar"><span>${quarters[i]}</span><div class="installer-bar-track"><div class="installer-bar-fill" style="width:${v}%"></div></div><b>${v}</b></div>`,
        )
        .join("");
  }
  const criteria = qs("#installerCriteria");
  if (criteria) {
    criteria.innerHTML = `<div class="installer-criterion"><span>Calidad técnica</span><b>${item.criteria.calidad}%</b></div><div class="installer-criterion"><span>Cumplimiento de plazo</span><b>${item.criteria.plazo}%</b></div><div class="installer-criterion"><span>Documentación conforme</span><b>${item.criteria.documentacion}%</b></div><div class="installer-criterion"><span>Seguridad / incidentes</span><b>${item.criteria.seguridad}%</b></div><div class="installer-criterion"><span>Observaciones abiertas</span><b>${item.observaciones}</b></div>`;
  }
  const rec = qs("#installerRecommendation");
  if (rec) {
    rec.className =
      "installer-recommendation " +
      (item.aptitud === "Apta"
        ? ""
        : item.aptitud === "Observada"
          ? "warn"
          : "bad");
    rec.textContent = item.recomendacion;
  }
}
function renderInstallerInline(selectedName) {
  const list = qs("#valInstallerMiniList"),
    detail = qs("#valInstallerMiniDetail");
  if (!list || !detail || !window.installerRankingData) return;
  const sorted = [...installerRankingData]
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
  const selected =
    installerRankingData.find((x) => x.name === selectedName) || sorted[0];
  list.innerHTML = sorted
    .map(
      (item, idx) =>
        `<button class="val-installer-mini-card ${item.name === selected.name ? "selected" : ""}" type="button" data-mini-installer="${item.name}"><b>#${idx + 1} ${item.name}</b><span>${item.expedientes} expedientes · ${item.conformidad}% conforme</span><small class="${installerStatusClass(item)}">${item.aptitud} · ${item.score}/100</small></button>`,
    )
    .join("");
  qsa("[data-mini-installer]").forEach((btn) =>
    btn.addEventListener("click", () =>
      renderInstallerInline(btn.dataset.miniInstaller),
    ),
  );
  const recClass =
    selected.aptitud === "Apta"
      ? ""
      : selected.aptitud === "Observada"
        ? "warn"
        : "bad";
  detail.innerHTML = `<h4>${selected.name}</h4><div class="mini-score-row"><span>Score actual</span><b>${selected.score}/100</b></div><div class="mini-score-track"><div class="mini-score-fill" style="width:${selected.score}%"></div></div><div class="mini-score-row"><span>Histórico trimestral</span><b>${selected.historico.join(" · ")}</b></div><div class="mini-score-row"><span>Retrabajos</span><b>${selected.retrabajos}%</b></div><div class="mini-score-row"><span>Plazo promedio</span><b>${selected.plazo} días</b></div><div class="mini-recommendation ${recClass}">${selected.recomendacion}</div>`;
}
function openInstallerRanking(companyName) {
  openModal("installerRankingModal");
  renderInstallerRanking(companyName);
  renderInstallerInline(companyName);
  showToast("Ranking abierto: " + companyName);
}
function selectValidacion(id, toast = true) {
  const rows = window.paymentRows || [];
  const r = rows.find((x) => x.id === id) || rows[0];
  if (!r) return;
  selectedValidacionId = r.id;
  const v = r.base || validaciones[0];
  const derecho = 200,
    costo = 360,
    financiado = 1980,
    subsidio = 720,
    total = r.monto;
  qs("#valMapBeneficiary") &&
    (qs("#valMapBeneficiary").textContent = r.beneficiario);
  qs("#valMapDistrict") && (qs("#valMapDistrict").textContent = r.distrito);
  qs("#valMapDate") && (qs("#valMapDate").textContent = r.fecha);
  const card = qs("#valDetailCard"),
    checkBox = qs("#valChecklist"),
    tags = qs("#valAdminTags"),
    trace = qs("#valTraceBox");
  if (card) {
    card.innerHTML = `<div class="pay-row"><span>ID Expediente</span><b>${r.id}</b></div><div class="pay-row"><span>Beneficiario</span><b>${r.beneficiario}</b></div><div class="pay-row"><span>Empresa instaladora</span><b>${r.empresa}</b></div><div class="pay-row"><span>Cuenta / Convenio</span><b>Convenio FISE-2025-IND-0178</b></div><div class="pay-row"><span>Fecha conformidad técnica</span><b>${r.fecha} 09:15</b></div><div class="pay-row"><span>Monto financiado referencial</span><b>${formatMoney(financiado)}</b></div><div class="pay-row"><span>Derecho de conexión</span><b>${formatMoney(derecho)}</b></div><div class="pay-row"><span>Costo de acometida</span><b>${formatMoney(costo)}</b></div><div class="pay-row discount"><span>Subsidio FISE</span><b>- ${formatMoney(subsidio)}</b></div><div class="pay-row money"><span>Monto a pagar</span><b>${formatMoney(total)}</b></div><div class="pay-row"><span>Estado</span><b><span class="pay-status ${r.chip}">${r.estado}</span></b></div>`;
  }
  if (checkBox) {
    const docs = [
      "Expediente técnico",
      "Declaración jurada",
      "Fotos de instalación",
      "Acta de conformidad",
      "Validación técnica",
      "Datos bancarios del beneficiario",
    ];
    checkBox.innerHTML = docs
      .map(
        (d) =>
          `<div class="pay-doc"><i>▧</i><b>${d}</b><small>✓ Validado</small><em>◉</em></div>`,
      )
      .join("");
  }
  if (tags) {
    tags.innerHTML = [
      "Documentación completa",
      "Monto consistente",
      "Sin duplicidad de pago",
      "Beneficiario elegible",
      "Convenio vigente",
    ]
      .map((t) => `<span>✓ ${t}</span>`)
      .join("");
  }
  if (trace) {
    trace.innerHTML = [
      ["Revisión técnica", "19/05/2025<br>15:40", "done"],
      ["Generación de expediente", "19/05/2025<br>16:05", "done"],
      ["Validación administrativa", "20/05/2025<br>09:10", "done"],
      ["Orden de pago emitida", "Pendiente", "pending"],
    ]
      .map(
        (t) =>
          `<div class="trace-step ${t[2] === "pending" ? "pending" : ""}"><div class="trace-dot">${t[2] === "pending" ? "○" : "✓"}</div><b>${t[0]}</b><span>${t[1]}</span></div>`,
      )
      .join("");
  }
  if (toast) showToast("Expediente seleccionado: " + r.id);
}
function liqNumber(id) {
  return Number(qs(id)?.value || 0);
}
function updateLiquidationSummary(status) {
  const financiado = liqNumber("#liqFinanciado"),
    subsidio = liqNumber("#liqSubsidio"),
    derecho = liqNumber("#liqDerecho"),
    acometida = liqNumber("#liqAcometida"),
    penalidad = liqNumber("#liqPenalidad");
  const bruto = financiado + derecho + acometida;
  const total = Math.max(0, bruto - subsidio - penalidad);
  qs("#liqGross") && (qs("#liqGross").textContent = formatMoney(bruto));
  qs("#liqTotal") && (qs("#liqTotal").textContent = formatMoney(total));
  const badge = qs("#liqStatusBadge");
  if (badge) {
    badge.textContent = status || qs("#liqEstado")?.value || "Preliquidación";
    badge.className =
      "sync-status " +
      (badge.textContent === "Orden de pago emitida"
        ? "ok"
        : badge.textContent === "Observada"
          ? "off"
          : "warn");
  }
  const progress = qs("#liqProgress");
  if (progress)
    progress.style.width =
      badge && badge.textContent === "Orden de pago emitida"
        ? "100%"
        : badge && badge.textContent === "Lista para validación"
          ? "72%"
          : "45%";
  return { bruto, total };
}
function addLiquidationLog(action) {
  const box = qs("#liqLogRows");
  if (!box) return;
  const exp = qs("#liqExpediente")?.value || "Expediente";
  const total = updateLiquidationSummary(action).total;
  box.insertAdjacentHTML(
    "afterbegin",
    `<div class="sync-log-row"><span>${exp}</span><b>${action} · ${formatMoney(total)}</b></div>`,
  );
}
function openLiquidationModal() {
  openModal("liquidationModal");
  updateLiquidationSummary();
}
let signatureCaptured = false;
let docGenerated = 2,
  docSigned = 1,
  docSentTray = 1;
function docEsc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
function updateDocKpis() {
  const pending = Math.max(0, docGenerated - docSentTray);
  qs("#docKpiGenerated") && (qs("#docKpiGenerated").textContent = docGenerated);
  qs("#docKpiSigned") && (qs("#docKpiSigned").textContent = docSigned);
  qs("#docKpiTray") && (qs("#docKpiTray").textContent = docSentTray);
  qs("#docKpiPending") && (qs("#docKpiPending").textContent = pending);
  qs("#docTrayCount") &&
    (qs("#docTrayCount").textContent =
      docSentTray + " enviado" + (docSentTray === 1 ? "" : "s"));
}
function currentDocData() {
  return {
    type: qs("#docType")?.value || "Informe Técnico",
    project: qs("#docProject")?.value || "",
    number: qs("#docNumber")?.value || "",
    signer: qs("#docSigner")?.value || "",
    subject: qs("#docSubject")?.value || "",
    support: qs("#docSupport")?.value || "",
    conclusion: qs("#docConclusion")?.value || "",
  };
}
function refreshDocPreview(stamp) {
  const d = currentDocData();
  const signedText = signatureCaptured
    ? "Firmado digitalmente por " + d.signer
    : "Firma pendiente";
  const stampText = stamp || (signatureCaptured ? "FIRMADO" : "BORRADOR");
  const preview = qs("#docPreview");
  if (!preview) return;
  preview.innerHTML = `<div class="doc-preview-stamp ${stampText === "ENVIADO" ? "sent" : ""}">${docEsc(stampText)}</div><h4>${docEsc(d.type).toUpperCase()}</h4><p><b>N°:</b> ${docEsc(d.number)}</p><p><b>Expediente / proyecto:</b> ${docEsc(d.project)}</p><p><b>Asunto:</b> ${docEsc(d.subject)}</p><p>${docEsc(d.support)}</p><p><b>Conclusión / resolución:</b> ${docEsc(d.conclusion)}</p><div class="doc-preview-sign ${signatureCaptured ? "signed" : ""}">${docEsc(signedText)}</div>`;
}
function clearSignatureCanvas() {
  const canvas = qs("#signatureCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(10, 18, canvas.width - 20, canvas.height - 36);
  ctx.setLineDash([]);
  ctx.fillStyle = "#64748b";
  ctx.font = "700 13px Arial";
  ctx.fillText("Firme aquí", 24, 38);
  signatureCaptured = false;
  qs("#signatureStatus") &&
    (qs("#signatureStatus").textContent = "Sin firma registrada");
  qs("#signatureTimestamp") && (qs("#signatureTimestamp").textContent = "--");
  refreshDocPreview("BORRADOR");
}
function setupSignaturePad() {
  const canvas = qs("#signatureCanvas");
  if (!canvas || canvas.dataset.ready === "1") return;
  canvas.dataset.ready = "1";
  const ctx = canvas.getContext("2d");
  let drawing = false,
    last = null;
  function pos(ev) {
    const rect = canvas.getBoundingClientRect();
    const p = ev.touches ? ev.touches[0] : ev;
    return {
      x: (p.clientX - rect.left) * (canvas.width / rect.width),
      y: (p.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  function start(ev) {
    drawing = true;
    last = pos(ev);
    ev.preventDefault();
  }
  function move(ev) {
    if (!drawing) return;
    const p = pos(ev);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
    ev.preventDefault();
  }
  function end() {
    if (drawing) {
      signatureCaptured = true;
      qs("#signatureStatus") &&
        (qs("#signatureStatus").textContent =
          "Firma capturada, pendiente de registro");
    }
    drawing = false;
    last = null;
  }
  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", move);
  window.addEventListener("mouseup", end);
  canvas.addEventListener("touchstart", start, { passive: false });
  canvas.addEventListener("touchmove", move, { passive: false });
  window.addEventListener("touchend", end);
  clearSignatureCanvas();
}
function openReportsModal() {
  openModal("reportsModal");
  setupSignaturePad();
  refreshDocPreview();
  updateDocKpis();
}
function registerDocumentSignature() {
  if (!signatureCaptured) {
    showToast("Primero dibuje una firma en el recuadro");
    return;
  }
  const now = new Date().toLocaleString("es-PE");
  qs("#signatureStatus") &&
    (qs("#signatureStatus").textContent = "Firma registrada");
  qs("#signatureTimestamp") && (qs("#signatureTimestamp").textContent = now);
  docSigned += 1;
  docGenerated += 1;
  refreshDocPreview("FIRMADO");
  updateDocKpis();
  showToast("Documento firmado digitalmente");
}
function sendDocumentToTray() {
  const d = currentDocData();
  if (!signatureCaptured) {
    showToast("Debe registrar una firma antes de enviar a bandeja");
    return;
  }
  docSentTray += 1;
  const rows = qs("#docTrayRows");
  if (rows) {
    rows.insertAdjacentHTML(
      "afterbegin",
      `<div class="doc-tray-row"><div><b>${docEsc(d.type)} N° ${docEsc(d.number)}</b><span>Enviada a bandeja · Firmada · ${new Date().toLocaleDateString("es-PE")}</span></div><small>Revisión</small></div>`,
    );
  }
  refreshDocPreview("ENVIADO");
  updateDocKpis();
  showToast("Documento enviado a bandeja de revisión");
}
function renderSolicitudes() {
  const q = normalizeText(qs("#solSearch")?.value || ""),
    estado = qs("#solEstadoFilter")?.value || "",
    distrito = qs("#solDistritoFilter")?.value || "",
    origen = qs("#solOrigenFilter")?.value || "";
  const filtered = solicitudes.filter(
    (s) =>
      (!estado || s.estado === estado) &&
      (!distrito || s.distrito === distrito) &&
      (!origen || s.origen === origen) &&
      (!q ||
        normalizeText(
          s.id + " " + s.beneficiario + " " + s.dni + " " + s.distrito,
        ).includes(q)),
  );
  const body = qs("#solicitudesTableBody");
  if (body) {
    body.innerHTML =
      filtered
        .map(
          (s) =>
            `<tr class="${s.id === selectedSolicitudId ? "selected" : ""}"><td><b>${s.id}</b></td><td>${s.beneficiario}</td><td>${s.dni}</td><td>${s.distrito}</td><td>${s.origen}</td><td><span class="sol-status ${solStatusClass(s.estado)}">${s.estado}</span></td><td>${s.fecha}</td><td><button class="sol-action-btn" type="button" data-sol-id="${s.id}">Ver</button></td></tr>`,
        )
        .join("") ||
      '<tr><td colspan="8">No se encontraron solicitudes con los filtros seleccionados.</td></tr>';
  }
  const total = solicitudes.length;
  qs("#solKpiTotal") && (qs("#solKpiTotal").textContent = total);
  qs("#solKpiValidation") &&
    (qs("#solKpiValidation").textContent = solicitudes.filter(
      (s) => s.estado === "En validación",
    ).length);
  qs("#solKpiApproved") &&
    (qs("#solKpiApproved").textContent = solicitudes.filter(
      (s) => s.estado === "Aprobada",
    ).length);
  qs("#solKpiObserved") &&
    (qs("#solKpiObserved").textContent = solicitudes.filter(
      (s) => s.estado === "Observada",
    ).length);
  qsa("[data-sol-id]").forEach((btn) =>
    btn.addEventListener("click", () => selectSolicitud(btn.dataset.solId)),
  );
  selectSolicitud(selectedSolicitudId, false);
}
function selectSolicitud(id, toast = true) {
  const s = solicitudes.find((x) => x.id === id) || solicitudes[0];
  selectedSolicitudId = s.id;
  const card = qs("#solDetailCard");
  if (card) {
    card.innerHTML = `<div class="sol-detail-row"><span>Solicitud</span><b>${s.id}</b></div><div class="sol-detail-row"><span>Beneficiario</span><b>${s.beneficiario}</b></div><div class="sol-detail-row"><span>DNI / RUC</span><b>${s.dni}</b></div><div class="sol-detail-row"><span>Tipo</span><b>${s.tipo}</b></div><div class="sol-detail-row"><span>Distrito</span><b>${s.distrito}</b></div><div class="sol-detail-row"><span>Dirección</span><b>${s.direccion}</b></div><div class="sol-detail-row"><span>Teléfono</span><b>${s.telefono}</b></div><div class="sol-detail-row"><span>Origen</span><b>${s.origen}</b></div><div class="sol-detail-row"><span>Estado</span><b><span class="sol-status ${solStatusClass(s.estado)}">${s.estado}</span></b></div><div class="sol-detail-row"><span>Observación</span><b>${s.observacion}</b></div></div><div class="sol-timeline"><div class="sol-step"><span class="sol-dot done">1</span><div><b>Registro recibido</b><span>${s.fecha} · ${s.origen}</span></div></div><div class="sol-step"><span class="sol-dot ${s.estado === "Nueva" ? "current" : "done"}">2</span><div><b>Validación social</b><span>${s.estado === "Nueva" ? "Pendiente de iniciar" : "En revisión / completada"}</span></div></div><div class="sol-step"><span class="sol-dot ${s.estado === "Aprobada" ? "done" : s.estado === "En validación" ? "current" : ""}">3</span><div><b>Validación técnica</b><span>${s.estado === "Aprobada" ? "Conforme" : "Cruce con catastro y elegibilidad"}</span></div></div><div class="sol-step"><span class="sol-dot ${s.estado === "Aprobada" ? "current" : ""}">4</span><div><b>Programación de instalación</b><span>${s.estado === "Aprobada" ? "Lista para cuadrilla" : "Pendiente"}</span></div></div></div><div class="modal-actions" style="margin-top:14px"><button class="btn dark" type="button">Enviar a validación</button><button class="btn" type="button">Aprobar solicitud</button></div>`;
  }
  if (toast) showToast("Solicitud seleccionada: " + s.id);
}
function openSolicitudesEnvironment() {
  const main = qs(".main");
  main?.classList.add("requests-mode");
  main?.classList.remove("validations-mode");
  qs("#navSolicitudes")?.classList.add("active");
  qs("#navValidaciones")?.classList.remove("active");
  const title = qs(".topbar h1"),
    sub = qs(".topbar p");
  if (title) title.textContent = "BONO GAS · SOLICITUDES";
  if (sub)
    sub.textContent =
      "Entorno de gestión de solicitudes, validación social y trazabilidad BONOGAS2.0";
  renderSolicitudes();
  resizeMapAfterLayout();
  showToast("Entorno de Solicitudes abierto");
}
function openValidacionesEnvironment() {
  const main = qs(".main");
  main?.classList.add("validations-mode");
  main?.classList.remove("requests-mode");
  qs("#navValidaciones")?.classList.add("active");
  qs("#navSolicitudes")?.classList.remove("active");
  const title = qs(".topbar h1"),
    sub = qs(".topbar p");
  if (title) title.textContent = "VALIDACIONES";
  if (sub)
    sub.textContent =
      "Proceso No Concesionaria / Instaladora · Expedientes conformes y trazabilidad";
  renderValidaciones();
  renderInstallerInline("Instalaciones del Norte S.A.C.");
  resizeMapAfterLayout();
  showToast("Pantalla de Validaciones abierta");
}
function closeSolicitudesEnvironment() {
  const main = qs(".main");
  main?.classList.remove("requests-mode");
  main?.classList.remove("validations-mode");
  qs("#navSolicitudes")?.classList.remove("active");
  qs("#navValidaciones")?.classList.remove("active");
  const title = qs(".topbar h1"),
    sub = qs(".topbar p");
  if (title) title.textContent = "BONO_GAS_V1";
  if (sub)
    sub.textContent =
      "Gestión territorial, evidencias, documentos, liquidaciones y monitoreo GIS";
  resizeMapAfterLayout();
  showToast("Volviste a SATCONTROL");
}
function appendSyncLog(app, msg) {
  const box = qs("#syncLogRows");
  if (!box) return;
  const time = new Date().toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
  });
  box.insertAdjacentHTML(
    "afterbegin",
    `<div class="sync-log-row"><span>${app} · ${time}</span><b>${msg}</b></div>`,
  );
}
function setSyncCardStatus(app, status, msg, progress) {
  const card = qs(`.sync-card[data-app="${app}"]`);
  if (!card) return;
  const badge = card.querySelector(".sync-status"),
    bar = card.querySelector(".sync-progress span"),
    last = card.querySelector(".last-sync");
  badge.textContent = status;
  badge.className =
    "sync-status " +
    (status === "Conectado"
      ? "ok"
      : status === "Sincronizando"
        ? "warn"
        : status === "Pendiente"
          ? "warn"
          : "off");
  if (typeof progress === "number") bar.style.width = progress + "%";
  if (msg) appendSyncLog(app, msg);
  if (status === "Conectado" && last)
    last.textContent =
      "Hoy " +
      new Date().toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
      });
}
function simulateAppSync(app) {
  setSyncCardStatus(app, "Sincronizando", "Proceso iniciado", 18);
  showToast("Sincronizando " + app + "...");
  setTimeout(
    () =>
      setSyncCardStatus(
        app,
        "Sincronizando",
        "Validando diferencias y registros duplicados",
        54,
      ),
    650,
  );
  setTimeout(
    () =>
      setSyncCardStatus(
        app,
        "Sincronizando",
        "Actualizando beneficiarios, estados y evidencias",
        82,
      ),
    1250,
  );
  setTimeout(() => {
    setSyncCardStatus(
      app,
      "Conectado",
      "Sincronización completada correctamente",
      100,
    );
    showToast(app + " sincronizado correctamente");
  }, 1900);
}
function validateSyncConnection() {
  const app = qs("#syncTargetApp")?.value || "BONOGAS2.0";
  setSyncCardStatus(
    app,
    "Conectado",
    "Conexión validada contra endpoint configurado",
    100,
  );
  showToast("Conexión validada: " + app);
}
function syncTargetNow() {
  const app = qs("#syncTargetApp")?.value || "BONOGAS2.0";
  simulateAppSync(app);
}
function checkSyncDifferences(app) {
  appendSyncLog(
    app,
    "Diferencias detectadas: 12 beneficiarios, 4 evidencias y 2 estados por conciliar",
  );
  showToast("Diferencias calculadas para " + app);
}
function svgToData(svg) {
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}
const evidenceImageData = {
  cabinet: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="w" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#d9d2c0"/><stop offset="1" stop-color="#8a7d68"/></linearGradient><linearGradient id="f" x1="0" x2="1"><stop stop-color="#1f2937"/><stop offset="1" stop-color="#64748b"/></linearGradient></defs><rect width="720" height="480" fill="url(#w)"/><path d="M0 430L720 360v120H0z" fill="#334155" opacity=".65"/><rect x="305" y="90" width="340" height="250" rx="18" fill="#e5e7eb" stroke="#94a3b8" stroke-width="8"/><rect x="330" y="120" width="290" height="150" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><g stroke="#d97706" stroke-width="14" fill="none"><path d="M370 145v70h55"/><path d="M470 145v70h55"/><path d="M570 145v70"/></g><g fill="#e2e8f0" stroke="#334155" stroke-width="6"><circle cx="425" cy="230" r="32"/><circle cx="525" cy="230" r="32"/><circle cx="590" cy="230" r="24"/></g><rect x="330" y="282" width="290" height="34" rx="10" fill="#f1f5f9"/><g transform="translate(135 155)"><circle cx="76" cy="42" r="28" fill="#111827"/><rect x="38" y="67" width="105" height="150" rx="28" fill="#6b7280"/><rect x="62" y="82" width="48" height="126" fill="#1d4ed8" opacity=".85"/><rect x="4" y="180" width="95" height="28" rx="14" fill="#111827"/><rect x="112" y="205" width="92" height="28" rx="14" fill="#111827"/><rect x="130" y="84" width="96" height="70" rx="8" fill="#f8fafc" stroke="#64748b" stroke-width="5"/><path d="M150 104h52M150 124h42M150 144h55" stroke="#334155" stroke-width="6"/></g><rect x="30" y="25" width="260" height="42" rx="21" fill="#0f172a" opacity=".72"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Inspección de gabinete</text></svg>`,
  ),
  meter: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="wall" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#e8dec8"/><stop offset="1" stop-color="#b39b73"/></linearGradient><linearGradient id="m" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f8fafc"/><stop offset="1" stop-color="#94a3b8"/></linearGradient></defs><rect width="720" height="480" fill="url(#wall)"/><rect x="40" y="365" width="680" height="115" fill="#334155" opacity=".35"/><g stroke="#92400e" stroke-width="22" fill="none" stroke-linecap="round"><path d="M160 185H330"/><path d="M490 185H655"/><path d="M330 185v70"/><path d="M490 185v70"/></g><rect x="256" y="250" width="300" height="190" rx="28" fill="url(#m)" stroke="#64748b" stroke-width="8"/><rect x="310" y="302" width="155" height="48" rx="8" fill="#e5e7eb" stroke="#64748b" stroke-width="5"/><rect x="328" y="318" width="80" height="16" rx="4" fill="#111827" opacity=".85"/><circle cx="500" cy="330" r="26" fill="#e2e8f0" stroke="#64748b" stroke-width="5"/><path d="M170 185c0-40 28-66 74-66h300c44 0 70 25 70 66" stroke="#92400e" stroke-width="18" fill="none"/><rect x="300" y="80" width="190" height="100" rx="46" fill="#111827"/><rect x="460" y="145" width="132" height="55" rx="15" fill="#facc15" stroke="#92400e" stroke-width="6"/><path d="M565 120v175" stroke="#6b4f2f" stroke-width="18"/><rect x="30" y="25" width="220" height="42" rx="21" fill="#0f172a" opacity=".72"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Medidor de gas</text></svg>`,
  ),
  connection: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="b" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#d8c7a9"/><stop offset="1" stop-color="#7c6a51"/></linearGradient></defs><rect width="720" height="480" fill="url(#b)"/><g stroke="#7c2d12" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M70 230H250v-70h150"/><path d="M400 160h210v95"/><path d="M250 230v140"/></g><rect x="380" y="102" width="190" height="115" rx="54" fill="#111827"/><rect x="555" y="130" width="120" height="58" rx="12" fill="#fbbf24" stroke="#78350f" stroke-width="7"/><circle cx="252" cy="230" r="50" fill="#e5e7eb" stroke="#475569" stroke-width="8"/><circle cx="252" cy="230" r="22" fill="#38bdf8" opacity=".85"/><rect x="165" y="354" width="310" height="54" rx="16" fill="#e2e8f0" stroke="#64748b" stroke-width="6"/><path d="M205 381h65M300 381h65M395 381h35" stroke="#334155" stroke-width="8"/><rect x="30" y="25" width="255" height="42" rx="21" fill="#0f172a" opacity=".72"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Conexión técnica</text></svg>`,
  ),
};
Object.assign(evidenceImageData, {
  fieldInspection: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#dbeafe"/><stop offset="1" stop-color="#64748b"/></linearGradient></defs><rect width="720" height="480" fill="url(#g)"/><rect x="0" y="335" width="720" height="145" fill="#334155"/><g transform="translate(95 120)"><circle cx="85" cy="45" r="30" fill="#111827"/><rect x="45" y="72" width="115" height="175" rx="28" fill="#94a3b8"/><rect x="74" y="88" width="50" height="140" fill="#0ea5e9"/><rect x="160" y="118" width="120" height="85" rx="10" fill="#f8fafc" stroke="#475569" stroke-width="6"/><path d="M180 145h70M180 170h52" stroke="#334155" stroke-width="8"/></g><rect x="355" y="125" width="260" height="195" rx="20" fill="#e2e8f0" stroke="#475569" stroke-width="8"/><g stroke="#f97316" stroke-width="16" fill="none"><path d="M395 165v80h70"/><path d="M510 165v80h58"/></g><circle cx="465" cy="263" r="28" fill="#38bdf8"/><circle cx="570" cy="263" r="22" fill="#38bdf8"/><rect x="30" y="25" width="250" height="42" rx="21" fill="#0f172a" opacity=".75"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Inspección en campo</text></svg>`,
  ),
  valve: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="w" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f5e7c8"/><stop offset="1" stop-color="#a16207"/></linearGradient></defs><rect width="720" height="480" fill="url(#w)"/><g stroke="#7c2d12" stroke-width="28" fill="none" stroke-linecap="round"><path d="M70 250H280"/><path d="M450 250H670"/><path d="M360 145v105"/></g><rect x="280" y="120" width="170" height="125" rx="54" fill="#111827"/><rect x="500" y="218" width="135" height="62" rx="16" fill="#facc15" stroke="#78350f" stroke-width="7"/><circle cx="360" cy="250" r="62" fill="#e5e7eb" stroke="#475569" stroke-width="9"/><circle cx="360" cy="250" r="25" fill="#38bdf8"/><rect x="30" y="25" width="210" height="42" rx="21" fill="#0f172a" opacity=".75"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Válvula y red</text></svg>`,
  ),
  kitchen: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="k" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#e5e7eb"/><stop offset="1" stop-color="#94a3b8"/></linearGradient></defs><rect width="720" height="480" fill="url(#k)"/><rect x="80" y="135" width="520" height="245" rx="28" fill="#f8fafc" stroke="#64748b" stroke-width="9"/><rect x="120" y="170" width="445" height="70" rx="18" fill="#1f2937"/><circle cx="185" cy="275" r="36" fill="#111827"/><circle cx="320" cy="275" r="36" fill="#111827"/><circle cx="455" cy="275" r="36" fill="#111827"/><g stroke="#0ea5e9" stroke-width="8"><path d="M185 275c18-25 32-25 50 0"/><path d="M320 275c18-25 32-25 50 0"/></g><path d="M90 410h520" stroke="#334155" stroke-width="14"/><rect x="30" y="25" width="225" height="42" rx="21" fill="#0f172a" opacity=".75"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Cocina habilitada</text></svg>`,
  ),
  street: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><rect width="720" height="480" fill="#cbd5e1"/><path d="M0 340L720 185v295H0z" fill="#475569"/><path d="M0 408L720 255" stroke="#f8fafc" stroke-width="12" stroke-dasharray="55 38"/><g fill="#e2e8f0" stroke="#64748b" stroke-width="6"><rect x="55" y="70" width="155" height="180" rx="10"/><rect x="250" y="40" width="180" height="160" rx="10"/><rect x="480" y="85" width="140" height="150" rx="10"/></g><g stroke="#f97316" stroke-width="18" fill="none"><path d="M85 300c100-30 180-35 260-15s150 55 255 20"/></g><circle cx="360" cy="285" r="18" fill="#22d3ee" stroke="#fff" stroke-width="5"/><rect x="30" y="25" width="235" height="42" rx="21" fill="#0f172a" opacity=".75"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Red en vía pública</text></svg>`,
  ),
  beneficiaryHome: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="h" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fde68a"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs><rect width="720" height="480" fill="url(#h)"/><rect x="120" y="190" width="420" height="220" rx="18" fill="#f8fafc" stroke="#92400e" stroke-width="8"/><path d="M85 205L330 85l255 120" fill="#7c2d12"/><rect x="280" y="285" width="95" height="125" fill="#1f2937"/><rect x="160" y="245" width="90" height="65" fill="#bfdbfe" stroke="#475569" stroke-width="7"/><rect x="415" y="245" width="90" height="65" fill="#bfdbfe" stroke="#475569" stroke-width="7"/><g stroke="#78350f" stroke-width="16" fill="none"><path d="M545 300h90v-80"/><path d="M635 220h45"/></g><rect x="30" y="25" width="250" height="42" rx="21" fill="#0f172a" opacity=".75"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Vivienda beneficiaria</text></svg>`,
  ),
  contractor: svgToData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><rect width="720" height="480" fill="#dbeafe"/><rect y="330" width="720" height="150" fill="#334155"/><g transform="translate(120 110)"><circle cx="90" cy="45" r="30" fill="#111827"/><path d="M45 35h110v22H45z" fill="#fbbf24"/><rect x="44" y="78" width="120" height="170" rx="28" fill="#1d4ed8"/><rect x="75" y="92" width="55" height="140" fill="#94a3b8"/><path d="M165 150h130" stroke="#111827" stroke-width="18" stroke-linecap="round"/></g><rect x="365" y="105" width="265" height="210" rx="20" fill="#f8fafc" stroke="#64748b" stroke-width="8"/><path d="M405 160h190M405 210h160M405 260h115" stroke="#334155" stroke-width="12"/><circle cx="585" cy="265" r="30" fill="#22c55e"/><path d="M570 265l14 14 30-38" stroke="#fff" stroke-width="10" fill="none"/><rect x="30" y="25" width="245" height="42" rx="21" fill="#0f172a" opacity=".75"/><text x="52" y="53" font-family="Arial" font-size="22" fill="#e0f2fe" font-weight="700">Acta contratista</text></svg>`,
  ),
});
const projectEvidenceMap = {
  "FISE-2026-001": [
    {
      key: "cabinet",
      label: "Gabinete",
      title: "Inspección de gabinete",
      meta: "PROYECTO SAUNA 1 · Verificación en campo del gabinete y medidores.",
    },
    {
      key: "meter",
      label: "Medidor",
      title: "Medidor de gas",
      meta: "PROYECTO SAUNA 1 · Registro del medidor e instalación de gas.",
    },
    {
      key: "connection",
      label: "Conexión",
      title: "Validación técnica",
      meta: "PROYECTO SAUNA 1 · Evidencia técnica de tubería, válvula y conexión.",
    },
  ],
  "FISE-2026-002": [
    {
      key: "fieldInspection",
      label: "Inspección",
      title: "Inspección en campo",
      meta: "PRUEBA ABRIL 2026 · Validación técnica realizada por cuadrilla.",
    },
    {
      key: "valve",
      label: "Válvula",
      title: "Válvula y red interna",
      meta: "PRUEBA ABRIL 2026 · Revisión de válvula, regulador y conexión.",
    },
    {
      key: "kitchen",
      label: "Cocina",
      title: "Cocina habilitada",
      meta: "PRUEBA ABRIL 2026 · Evidencia de cocina conectada al servicio.",
    },
  ],
  "FISE-2026-003": [
    {
      key: "street",
      label: "Red vial",
      title: "Red en vía pública",
      meta: "PROYECTO ELECTRO 6 · Instalación y trazado de red en vía pública.",
    },
    {
      key: "beneficiaryHome",
      label: "Vivienda",
      title: "Vivienda beneficiaria",
      meta: "PROYECTO ELECTRO 6 · Fachada y punto de conexión del beneficiario.",
    },
    {
      key: "contractor",
      label: "Acta",
      title: "Acta de contratista",
      meta: "PROYECTO ELECTRO 6 · Registro de conformidad de contratista y supervisión.",
    },
  ],
};
function getProjectEvidences(project) {
  return projectEvidenceMap[project?.id] || projectEvidenceMap["FISE-2026-001"];
}
function renderProjectEvidences(project) {
  const box = qs("#evidencePhotos"),
    count = qs("#evidenceCount");
  if (!box) return;
  const evidences = getProjectEvidences(project);
  if (count) count.textContent = evidences.length + "/5 fotos";
  box.innerHTML =
    evidences
      .map(
        (ev, idx) =>
          `<button class="photo has-image" type="button" onclick="openEvidencePreviewByIndex('${project.id}',${idx})"><img data-img-key="${ev.key}" alt="${ev.title}"><span class="photo-label">${ev.label}</span></button>`,
      )
      .join("") +
    '<label class="empty-photo">📷<input type="file" hidden></label><label class="empty-photo">📷<input type="file" hidden></label>';
  initEvidenceImages();
}
function openEvidencePreviewByIndex(projectId, index) {
  const p = projects.find((x) => x.id === projectId) || currentProject();
  const ev = getProjectEvidences(p)[index];
  if (!ev) return;
  qs("#previewTitle").textContent = ev.title || "Vista de evidencia";
  qs("#previewMeta").textContent =
    ev.meta || "Registro fotográfico asociado a " + p.nombre;
  qs("#previewImage").src = evidenceImageData[ev.key] || "";
  openModal("evidencePreviewModal");
}
function initEvidenceImages() {
  qsa("img[data-img-key]").forEach((img) => {
    img.src = evidenceImageData[img.dataset.imgKey] || "";
  });
}
initEvidenceImages();
renderProjectEvidences(currentProject());
qs("#createBtn").onclick = () => openProjectModal();
qs("#docsBtn").onclick = () => openModal("docsModal");
qs("#liquidationBtn")?.addEventListener("click", openLiquidationModal);
qs("#reportsBtn")?.addEventListener("click", openReportsModal);
qsa(
  "#docType,#docProject,#docNumber,#docSigner,#docSubject,#docSupport,#docConclusion",
).forEach((el) => el?.addEventListener("input", () => refreshDocPreview()));
qs("#docPreviewBtn")?.addEventListener("click", () => {
  refreshDocPreview();
  showToast("Vista previa actualizada");
});
qs("#clearSignatureBtn")?.addEventListener("click", clearSignatureCanvas);
qs("#docSignBtn")?.addEventListener("click", registerDocumentSignature);
qs("#docSendTrayBtn")?.addEventListener("click", sendDocumentToTray);
[
  "#liqFinanciado",
  "#liqSubsidio",
  "#liqDerecho",
  "#liqAcometida",
  "#liqPenalidad",
  "#liqEstado",
].forEach((id) =>
  qs(id)?.addEventListener("input", () => updateLiquidationSummary()),
);
qs("#liqCalcBtn")?.addEventListener("click", () => {
  updateLiquidationSummary("Preliquidación");
  showToast("Liquidación calculada");
});
qs("#liqGenerateBtn")?.addEventListener("click", () => {
  if (qs("#liqEstado")) qs("#liqEstado").value = "Lista para validación";
  addLiquidationLog("Liquidación generada");
  showToast("Liquidación generada y registrada");
});
qs("#liqPayOrderBtn")?.addEventListener("click", () => {
  if (qs("#liqEstado")) qs("#liqEstado").value = "Orden de pago emitida";
  addLiquidationLog("Orden de pago emitida");
  showToast("Orden de pago emitida");
});
qs("#liqAttachBtn")?.addEventListener("click", () =>
  showToast("Sustento adjuntado a la liquidación"),
);
qs("#liqExportBtn")?.addEventListener("click", () =>
  showToast("Reporte de liquidación exportado"),
);
qs("#syncAppsBtn")?.addEventListener("click", () => openModal("syncAppsModal"));
qs("#validateSyncBtn")?.addEventListener("click", validateSyncConnection);
qs("#syncNowBtn")?.addEventListener("click", syncTargetNow);
document.addEventListener("click", (e) => {
  const syncBtn = e.target.closest("[data-sync-app]");
  if (syncBtn) simulateAppSync(syncBtn.dataset.syncApp);
  const checkBtn = e.target.closest("[data-check-app]");
  if (checkBtn) checkSyncDifferences(checkBtn.dataset.checkApp);
});
qs("#profileBtn").onclick = () => openModal("profileModal");
qs("#navSolicitudes")?.addEventListener("click", openSolicitudesEnvironment);
qs("#navValidaciones")?.addEventListener("click", openValidacionesEnvironment);
qs("#backSatcontrolBtn")?.addEventListener(
  "click",
  closeSolicitudesEnvironment,
);
qs("#backSatcontrolValidationBtn")?.addEventListener(
  "click",
  closeSolicitudesEnvironment,
);
qs("#newSolicitudBtn")?.addEventListener("click", () => {
  selectedSolicitudId = "SOL-2026-0002";
  renderSolicitudes();
  selectSolicitud(selectedSolicitudId);
  showToast("Formulario de nueva solicitud preparado");
});
qs("#massValidateBtn")?.addEventListener("click", () => {
  showToast("Validación masiva preparada para expedientes filtrados");
});
[
  "#solSearch",
  "#solEstadoFilter",
  "#solDistritoFilter",
  "#solOrigenFilter",
].forEach((id) => qs(id)?.addEventListener("input", renderSolicitudes));
[
  "#valSearch",
  "#valTipoFilter",
  "#valRiskFilter",
  "#valResponsableFilter",
].forEach((id) => qs(id)?.addEventListener("input", renderValidaciones));
qs("#uploadedBtn").onclick = () => qs("#uploadedPop").classList.toggle("open");
qs("#aiRobotBtn")?.addEventListener("click", () =>
  openModal("aiAssistantModal"),
);
qs("#aiSendBtn")?.addEventListener("click", () => {
  const input = qs("#aiChatInput");
  handleAiQuery(input?.value || "");
  if (input) input.value = "";
});
qs("#aiChatInput")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    qs("#aiSendBtn")?.click();
  }
});
qsa("[data-ai-query]").forEach((btn) =>
  btn.addEventListener("click", () => handleAiQuery(btn.dataset.aiQuery)),
);
qs("#searchInput").oninput = renderProjects;
qs("#locationSearchBtn")?.addEventListener("click", searchLocation);
qs("#locationSearchInput")?.addEventListener("input", (e) => {
  const value = e.target.value.trim();
  if (value.length >= 2) renderLocationResults(localLocationMatches(value));
  else qs("#locationSearchResults")?.classList.remove("open");
});
qs("#locationSearchInput")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    searchLocation();
  }
});
qs("#mapasBtn")?.addEventListener("click", () =>
  toggleMapPanel("#mapsPanel", "#mapasBtn"),
);
qs("#capasBtn")?.addEventListener("click", () =>
  toggleMapPanel("#layersPanel", "#capasBtn"),
);
qs("#tematicosBtn")?.addEventListener("click", () =>
  toggleMapPanel("#themesPanel", "#tematicosBtn"),
);
qs("#sateliteBtn")?.addEventListener("click", toggleSatellitePanel);
qsa('input[name="satelliteMode"]').forEach((radio) =>
  radio.addEventListener("change", (e) =>
    setSatelliteLayerMode(e.target.value),
  ),
);
qs("#uploadLayerBtn")?.addEventListener("click", openUploadLayerWorkflow);
qs("#chooseLayerFileBtn")?.addEventListener("click", () =>
  qs("#layerFileInput")?.click(),
);
qs("#layerFileInput")?.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  pendingLayerFile = file;
  const ext = getLayerExtension(file.name);
  qs("#selectedLayerFileName").textContent = file.name;
  qs("#layerDetectedType").value = friendlyLayerType(ext);
  if (!qs("#layerDisplayName").value)
    qs("#layerDisplayName").value = baseFilename(file.name);
});
qs("#confirmLayerUploadBtn")?.addEventListener("click", confirmLayerUpload);
qs("#mapPanelToggleBtn")?.addEventListener("click", () => {
  clearRightPanelForMapSelection(true);
});
qs("#compareMapBtn").onclick = () => {
  if (leafletMap && estratoLayer)
    leafletMap.fitBounds(estratoLayer.getBounds(), { padding: [40, 40] });
};
qsa('input[name="baseMap"]').forEach((radio) =>
  radio.addEventListener("change", (e) => {
    clearSatelliteMode();
    setBaseLayer(e.target.value);
    closeMapPanels();
    showToast("Mapa base: " + e.target.parentElement.innerText.trim());
  }),
);
[
  "#layerEstrato",
  "#layerBeneficiarios",
  "#layerCobertura",
  "#layerTroncal",
  "#layerRamales",
  "#layerConcesionaria",
  "#layerMorosidad",
].forEach((id) =>
  qs(id)?.addEventListener("change", () => {
    updateOverlayVisibility();
    showToast("Capas actualizadas");
  }),
);
qs("#layerDistritos")?.addEventListener("change", (e) => {
  toggleDistrictsFeature(e.target.checked);
  showToast(
    e.target.checked ? "Capa Distritos activada" : "Capa Distritos desactivada",
  );
});
qs("#districtDepartmentSelect")?.addEventListener("change", () => {
  selectedDistrictId = null;
  renderDistrictList();
  refreshDistrictLayer();
});
qs("#districtProvinceSelect")?.addEventListener("change", () => {
  selectedDistrictId = null;
  renderDistrictList();
  refreshDistrictLayer();
});
qs("#closeDistrictsPanelBtn")?.addEventListener("click", () => {
  const chk = qs("#layerDistritos");
  if (chk) chk.checked = false;
  toggleDistrictsFeature(false);
});
enableDistrictPanelDrag();
renderDistrictList();
document.addEventListener("click", (e) => {
  const insideToolbar = e.target.closest(".gis-toolbar");
  const insidePanel = e.target.closest(".map-floating-panel");
  if (!insideToolbar && !insidePanel) closeMapPanels();
});
const satelliteDateSelect = qs("#dateLayerSelect");
if (satelliteDateSelect) {
  satelliteDateSelect.onchange = (e) => {
    if (activeSatelliteMode) refreshSatelliteAnalysisLayer();
    showToast("Fecha de análisis satelital: " + e.target.value);
  };
}
qs("#closeTimelineBtn")?.addEventListener("click", () =>
  renderMapTimeline(null),
);
qs("#timelineDockBottomBtn")?.addEventListener("click", () =>
  setTimelineDock("bottom"),
);
qs("#timelineDockRightBtn")?.addEventListener("click", () =>
  setTimelineDock("right"),
);
enableTimelineDrag();
qsa(".ge-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    if (btn.id === "uploadLayerBtn") return;
    qsa(".ge-btn").forEach((x) => x.classList.remove("active"));
    btn.classList.add("active");
  }),
);
qs("#selectToolBtn").onclick = () => setMapTool("select");
qs("#measureToolBtn").onclick = () => setMapTool("measure");
qs("#polygonToolBtn").onclick = () => setMapTool("polygon");
qs("#circleToolBtn").onclick = () => setMapTool("circle");
qs("#finishDrawBtn").onclick = finishDrawing;
qs("#clearDrawBtn").onclick = clearDrawings;
qsa(".chip-filter").forEach((btn) =>
  btn.addEventListener("click", () => {
    qsa(".chip-filter").forEach((x) => x.classList.remove("active"));
    btn.classList.add("active");
    currentStatsFilter = btn.dataset.filter;
    updateStatsByCurrentSelection();
  }),
);
qs("#exportExcelBtn")?.addEventListener("click", exportRightPanelExcel);
function resizeMapAfterLayout() {
  if (typeof leafletMap !== "undefined" && leafletMap) {
    setTimeout(() => leafletMap.invalidateSize(), 280);
  }
}
function updateCollapseIcons() {
  const app = qs(".app"),
    content = qs(".content");
  if (!app || !content) return;
  const sidebarHidden = app.classList.contains("sidebar-hidden");
  const leftHidden = content.classList.contains("left-hidden");
  const rightHidden = content.classList.contains("right-hidden");
  const sb2 = qs("#toggleSidebarBtn2"),
    lp2 = qs("#toggleProjectsBtn2"),
    rp2 = qs("#toggleInfoBtn2"),
    mp = qs("#mapPanelToggleBtn");
  if (sb2) sb2.textContent = sidebarHidden ? "›" : "‹";
  if (lp2) lp2.textContent = leftHidden ? "›" : "‹";
  if (rp2) rp2.textContent = rightHidden ? "‹" : "›";
  if (mp) mp.classList.toggle("active", !rightHidden);
}
function toggleSidebar() {
  qs(".app")?.classList.toggle("sidebar-hidden");
  updateCollapseIcons();
  resizeMapAfterLayout();
  showToast(
    qs(".app")?.classList.contains("sidebar-hidden")
      ? "Menú lateral oculto"
      : "Menú lateral visible",
  );
}
function toggleProjects() {
  qs(".content")?.classList.toggle("left-hidden");
  updateCollapseIcons();
  resizeMapAfterLayout();
  showToast(
    qs(".content")?.classList.contains("left-hidden")
      ? "Panel de proyectos oculto"
      : "Panel de proyectos visible",
  );
}
function toggleInfo() {
  qs(".content")?.classList.toggle("right-hidden");
  updateCollapseIcons();
  resizeMapAfterLayout();
  showToast(
    qs(".content")?.classList.contains("right-hidden")
      ? "Panel derecho oculto"
      : "Panel derecho visible",
  );
}
qs("#toggleSidebarBtn")?.addEventListener("click", toggleSidebar);
qs("#toggleSidebarBtn2")?.addEventListener("click", toggleSidebar);
qs("#toggleProjectsBtn")?.addEventListener("click", toggleProjects);
qs("#toggleProjectsBtn2")?.addEventListener("click", toggleProjects);
qs("#toggleInfoBtn")?.addEventListener("click", toggleInfo);
qs("#toggleInfoBtn2")?.addEventListener("click", toggleInfo);
initLeafletMap();
renderAll();
setMapTool("select");
updateStatsByCurrentSelection();
updateCollapseIcons();

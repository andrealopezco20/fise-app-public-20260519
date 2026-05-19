import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import {
  distanceMeters,
  isPointInCircle,
  isPointInPolygon,
  doesLineIntersectCircle,
  doesLineIntersectPolygon
} from "./geometryUtils";

const initialProjects = [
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
    lng: -71.5350,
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
    lat: -5.2304,
    lng: -78.4438,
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
    lat: -6.3667,
    lng: -78.8000,
  },
];

// Normalize selected record (supplies, lots, or pipeline features)
function normalizeSelectedRecord(raw) {
  if (!raw) return {};
  const isLine = !!raw.pipeType || raw.geometryType === 'LineString' || raw.geometryType === 'MultiLineString' || (raw.type && String(raw.type).toLowerCase().includes('line'));
  if (isLine) {
    return Object.assign({}, raw, {
      objectType: 'Tubería / infraestructura lineal',
      pipeType: raw.pipeType || raw.tipoRed || raw.type || 'proyectada',
      length: raw.length || raw.longitud || 0,
      estado: raw.estado || raw.status || 'Operativa',
      proyecto: raw.proyecto || raw.project || raw.label || '',
      classification: raw.classification || raw.clasificacion || ''
    });
  }
  const isLot = !!raw.estrato && !raw.lat;
  const estado = raw.estadoInstalacion || raw.estado || 'En evaluación';
  return Object.assign({}, raw, {
    objectType: isLot ? 'Lote / área censal' : 'Vivienda / suministro',
    beneficiarios: raw.beneficiarios || raw.hogares || 1,
    liquidacion: raw.liquidacion || (raw.hogares || 1) * (estado === 'Conectado' ? 950 : 520),
    estadoInstalacion: estado,
    servicioElectrico: raw.servicioElectrico || (raw.estrato === 'Bajo' ? 'Sin servicio' : 'Con servicio'),
    cocina: raw.cocina || raw.cocinaGLP || (estado === 'Conectado' ? 'Sí' : 'No'),
    tipo: raw.tipo || raw.tipoSuministro || (raw.tipoSuministro === 'No residencial' ? 'No residencial' : 'Residencial'),
  });
}

// Helpers GIS básicos
function totalDistance(pts) {
  if (!pts || pts.length < 2) return 0;
  let d = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    d += distanceMeters(a, b);
  }
  return d;
}

function polygonAreaMeters(pts) {
  if (!pts || pts.length < 3) return 0;
  // Simple shoelace on lon/lat projected roughly (adequate for small polygons)
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    area += pts[i].lng * pts[j].lat - pts[j].lng * pts[i].lat;
  }
  // Convert degrees to meters roughly using Earth's radius
  const meters = Math.abs(area) * (111320 * 111320) / 2;
  return meters;
}

function formatDistance(m) {
  if (!m && m !== 0) return '-';
  return m >= 1000 ? (m / 1000).toFixed(2) + ' km' : Math.round(m) + ' m';
}

function formatArea(a) {
  if (!a && a !== 0) return '-';
  return a >= 10000 ? (a / 10000).toFixed(2) + ' ha' : Math.round(a) + ' m²';
}

function formatMoney(value, digits = 2) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number(value || 0));
}

function getSelectedRecordLabel(record) {
  if (!record) return 'Elemento seleccionado';
  if (record.objectType === 'Tubería / infraestructura lineal' || record.pipeType) {
    if (record.label) return record.label;
    if (record.pipeType === 'principal') return 'Troncal principal de gas';
    if (record.pipeType === 'secundaria') return 'Ramal de instalación';
    if (record.pipeType === 'concesionaria') return 'Red por concesionaria';
    return 'Tubería / infraestructura lineal';
  }
  if (record.objectType === 'Lote / área censal') {
    return record.suministro || record.beneficiario || `Lote estrato ${record.estrato || '-'}`;
  }
  return record.suministro || record.beneficiario || record.id || 'Vivienda / suministro';
}

/**
 * Genera datos de todos los elementos del mapa para un proyecto
 * Esto permite detectar qué elementos están dentro de áreas dibujadas
 */
function generateMapElements(lat, lng, projectName) {
  // Crear una semilla determinística desde las coordenadas
  const hashSeed = (lat * 73856093) ^ (lng * 19349663);

  // Generador pseudoaleatorio con semilla (Lehmer RNG)
  let seed = Math.abs(hashSeed) % 2147483647;
  if (seed <= 0) seed += 2147483646;

  const seededRandom = (min, max) => {
    seed = (seed * 16807) % 2147483647;
    const rnd = (seed - 1) / 2147483646;
    return min + (rnd - 0.5) * max;
  };

  // 1. BENEFICIARIOS (22 viviendas/suministros)
  const beneficiarios = [];
  for (let i = 0; i < 22; i++) {
    const connected = i % 4 !== 0;
    const blat = lat + seededRandom(0, 0.012);
    const blng = lng + seededRandom(0, 0.014);
    const estado = connected ? "Conectado" : "En construcción";
    const phase = connected ? (i % 2 === 0 ? 5 : 4) : (i % 2 === 0 ? 2 : 1);

    beneficiarios.push({
      id: `SUM-ARQ-${1000 + i}`,
      type: 'beneficiario',
      lat: blat,
      lng: blng,
      beneficiario: ["Carlos Paredes", "Pedro Gutiérrez", "Raúl Medina", "Miguel Salas"][i % 4],
      estado,
      phase,
      liquidacion: 1380 + i * 10,
      morosidad: connected ? 0 : 120,
      tipo: i % 3 === 0 ? "No residencial" : "Residencial",
      empresa: "Andes Gas Contratistas",
      servicioElectrico: "Con servicio",
      cocina: "Sí",
      combustible: "Gas natural",
      sexo: "Femenino",
      beneficiarios: 1,
    });
  }

  // 2. ESTRATOS / LOTES (5 polígonos)
  const estratos = [
    { estrato: 'Alto', dlat: 0.003, dlng: -0.004, w: 0.0022, h: 0.0014, label: 'Estrato Alto - Validado' },
    { estrato: 'Medio', dlat: -0.002, dlng: 0.003, w: 0.0025, h: 0.0016, label: 'Estrato Medio - En evaluación' },
    { estrato: 'Bajo', dlat: 0.001, dlng: 0.006, w: 0.0017, h: 0.0013, label: 'Estrato Bajo - Prioritario' },
    { estrato: 'Medio', dlat: -0.004, dlng: -0.002, w: 0.0021, h: 0.0012, label: 'Estrato Medio - Observado' },
    { estrato: 'Bajo', dlat: 0.005, dlng: 0.001, w: 0.0016, h: 0.0011, label: 'Estrato Bajo - Prioritario' },
  ];

  const lots = estratos.map((e, idx) => {
    const clat = lat + e.dlat;
    const clng = lng + e.dlng;
    const polygon = [
      { lat: clat - e.h, lng: clng - e.w },
      { lat: clat - e.h, lng: clng + e.w },
      { lat: clat + e.h, lng: clng + e.w },
      { lat: clat + e.h, lng: clng - e.w },
    ];
    return {
      id: `LOTE-${idx + 1}`,
      type: 'lote',
      estrato: e.estrato,
      label: e.label,
      polygon,
      color: { 'Alto': '#10b981', 'Medio': '#f59e0b', 'Bajo': '#ef4444' }[e.estrato],
      fillColor: { 'Alto': '#a7f3d0', 'Medio': '#fde68a', 'Bajo': '#fca5a5' }[e.estrato],
    };
  });

  // 3. TUBERÍAS (Infraestructura de gas)
  const pipelines = [
    {
      id: 'TRONCAL-1',
      type: 'tuberia',
      pipeType: 'troncal',
      label: 'Troncal principal de gas',
      classification: 'Infraestructura',
      points: [
        { lat: lat - 0.012, lng: lng - 0.008 },
        { lat: lat + 0.012, lng: lng + 0.010 },
      ],
      color: '#f97316',
      estado: 'Operativa',
    },
    {
      id: 'RAMAL-1',
      type: 'tuberia',
      pipeType: 'secundaria',
      label: 'Ramal de instalación 1',
      classification: 'Red secundaria',
      points: [
        { lat: lat - 0.004, lng: lng + 0.002 },
        { lat: lat + 0.005, lng: lng - 0.004 },
      ],
      color: '#22c55e',
      estado: 'Instalada',
    },
    {
      id: 'RAMAL-2',
      type: 'tuberia',
      pipeType: 'secundaria',
      label: 'Ramal de instalación 2',
      classification: 'Red secundaria',
      points: [
        { lat: lat + 0.002, lng: lng - 0.006 },
        { lat: lat - 0.003, lng: lng + 0.007 },
      ],
      color: '#22c55e',
      estado: 'Instalada',
    },
    {
      id: 'CONC-1',
      type: 'tuberia',
      pipeType: 'concesionaria',
      label: 'Red por concesionaria',
      classification: 'Red concesionaria',
      points: [
        { lat: lat - 0.009, lng: lng + 0.005 },
        { lat: lat + 0.009, lng: lng - 0.007 },
      ],
      color: '#8b5cf6',
      estado: 'Operativa',
    },
  ];

  // Calcular longitudes de tuberías
  pipelines.forEach(pipe => {
    pipe.length = Math.round(totalDistance(pipe.points));
  });

  return {
    beneficiarios,
    lots,
    pipelines,
  };
}

/**
 * Detecta todos los elementos dentro de un círculo
 */
function detectElementsInCircle(center, radius, elements) {
  const selected = {
    beneficiarios: [],
    lots: [],
    pipelines: [],
  };

  if (elements.beneficiarios) {
    selected.beneficiarios = elements.beneficiarios.filter(b =>
      isPointInCircle({ lat: b.lat, lng: b.lng }, center, radius)
    );
  }

  if (elements.lots) {
    selected.lots = elements.lots.filter(lot =>
      lot.polygon.some(point => isPointInCircle(point, center, radius))
    );
  }

  if (elements.pipelines) {
    selected.pipelines = elements.pipelines.filter(pipe =>
      doesLineIntersectCircle(pipe.points, center, radius)
    );
  }

  return selected;
}

/**
 * Detecta todos los elementos dentro de un polígono
 */
function detectElementsInPolygon(polygon, elements) {
  const selected = {
    beneficiarios: [],
    lots: [],
    pipelines: [],
  };

  if (elements.beneficiarios) {
    selected.beneficiarios = elements.beneficiarios.filter(b =>
      isPointInPolygon({ lat: b.lat, lng: b.lng }, polygon)
    );
  }

  if (elements.lots) {
    selected.lots = elements.lots.filter(lot =>
      lot.polygon.some(point => isPointInPolygon(point, polygon))
    );
  }

  if (elements.pipelines) {
    selected.pipelines = elements.pipelines.filter(pipe =>
      doesLineIntersectPolygon(pipe.points, polygon)
    );
  }

  return selected;
}

function Icon({ children, active }) {
  return (
    <span
      className={`grid h-7 w-7 place-items-center rounded-lg border text-sm ${active
          ? "border-cyan-300/60 bg-cyan-500/20 text-cyan-200"
          : "border-slate-600/40 bg-slate-900/30 text-slate-300"
        }`}
    >
      {children}
    </span>
  );
}

function LayersIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3L3 8L12 13L21 8L12 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M3 12L12 17L21 12" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M3 16L12 21L21 16" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 16V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 8L12 4L16 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 20H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 16V19H17V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WeatherIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 18H17C19.7614 18 22 15.7614 22 13C22 10.2386 19.7614 8 17 8C16.5161 8 16.0498 8.0707 15.6087 8.2024C14.6758 5.7348 12.2954 4 9.5 4C5.9101 4 3 6.9101 3 10.5C3 10.665 3.0061 10.8286 3.0182 10.9905C1.2559 11.6332 0 13.3228 0 15.3056C0 17.8385 2.0565 19.8949 4.5893 19.8949H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CompareIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="7" height="16" rx="1" stroke="currentColor" strokeWidth="2" />
      <rect x="14" y="4" width="7" height="16" rx="1" stroke="currentColor" strokeWidth="2" />
      <path d="M10 12H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ToolbarIconButton({ title, active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`grid h-12 w-12 place-items-center border-2 border-slate-950 text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-cyan-700 [&_svg]:h-5 [&_svg]:w-5 ${active ? "bg-cyan-500 ring-2 ring-cyan-200/50" : "bg-[#1b6f8a]"
        }`}
    >
      {children}
    </button>
  );
}

function StatCard({ label, value, tone = "blue" }) {
  const tones = {
    blue: "bg-sky-400/10 border-sky-300/30 text-sky-100",
    green: "bg-emerald-400/10 border-emerald-300/30 text-emerald-100",
    amber: "bg-amber-400/10 border-amber-300/30 text-amber-100",
    red: "bg-red-400/10 border-red-300/30 text-red-100",
  };
  return (
    <div className={`rounded-2xl border p-4 shadow-lg ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">{label}</p>
      <p className="mt-2 text-2xl font-black">{value}</p>
    </div>
  );
}

function ProjectCard({ project, selected, onClick, onEdit, onDelete }) {
  return (
    <div
      onClick={() => onClick(project)}
      role="button"
      tabIndex={0}
      className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-cyan-300/70 hover:bg-slate-700/40 ${selected ? "border-cyan-300/80 bg-cyan-500/15" : "border-slate-600/40 bg-[#22345d]"
        }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-black uppercase text-sky-100">{project.nombre}</h3>
          <p className="mt-1 text-xs font-semibold text-slate-400">{project.id}</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold ${project.estado === "Aprobado"
                ? "bg-emerald-400/20 text-emerald-200"
                : project.estado === "Observado"
                  ? "bg-amber-400/20 text-amber-200"
                  : "bg-sky-400/20 text-sky-200"
              }`}
          >
            {project.estado}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              title="Modificar proyecto"
              onClick={(event) => {
                event.stopPropagation();
                onEdit(project);
              }}
              className="grid h-8 w-8 place-items-center rounded-lg border border-cyan-400/30 bg-cyan-500/10 text-sm text-cyan-200 transition hover:bg-cyan-500/25"
            >
              ✎
            </button>
            <button
              type="button"
              title="Eliminar proyecto"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(project);
              }}
              className="grid h-8 w-8 place-items-center rounded-lg border border-red-400/30 bg-red-500/10 text-sm text-red-200 transition hover:bg-red-500/25"
            >
              🗑
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-300">
        <p><span className="text-slate-500">Líder:</span> {project.lider}</p>
        <p><span className="text-slate-500">Ubicación:</span> {project.departamento}</p>
      </div>
    </div>
  );
}

// ── Real Leaflet Map ─────────────────────────────────────────────────────────

const TILE_LAYERS = {
  osm: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    label: "OpenStreetMap",
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '© <a href="https://carto.com/">CARTO</a>',
    label: "Modo oscuro",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "© Esri",
    label: "Satélite",
  },
};

function FakeSatelliteMap({
  selectedProject,
  fullMap,
  layersOpen = false,
  setLayersOpen = () => { },
  selectedLayer = "Estrato INEI",
  setSelectedLayer = () => { },
  uploadedLayers = [],
  setUploadLayersOpen = () => { },
  setWeatherOpen = () => { },
  setCompareOpen = () => { },
  projectPanelOpen,
  infoPanelOpen,
  setInfoPanelOpen,
  activeTool,
  setActiveTool,
  areaStats,
  setAreaStats,
  selectedSupply,
  setSelectedSupply,
  selectedSupplies,
  setSelectedSupplies,
}) {
  const mapRef = useRef(null);
  const leafletRef = useRef(null);
  const tileRef = useRef(null);
  const markerRef = useRef(null);
  const containerRef = useRef(null);
  // GIS layer group refs
  const estratoLayerRef = useRef(null);
  const benefLayerRef = useRef(null);
  const coberturaLayerRef = useRef(null);
  const troncalLayerRef = useRef(null);
  const ramalesLayerRef = useRef(null);
  const concesionariaLayerRef = useRef(null);

  // Map elements data (for detection)
  const mapElementsRef = useRef(null);

  // Custom drawing tool refs
  const drawLayerRef = useRef(null);
  const tempShapeRef = useRef(null);
  const drawingPointsRef = useRef([]);
  const circleCenterRef = useRef(null);

  // Selection styling refs
  const highlightedLayersRef = useRef(new Set());
  const originalStyleRef = useRef(new Map());

  // Ref para leer herramienta activa dentro de listeners sin re-registrarlos
  const activeToolRef = useRef(activeTool);
  useEffect(() => { activeToolRef.current = activeTool; }, [activeTool]);

  const clearObjectSelection = useCallback((closePanel = true) => {
    highlightedLayersRef.current.forEach((layer) => {
      const orig = originalStyleRef.current.get(layer);
      if (orig && layer && typeof layer.setStyle === 'function') {
        try { layer.setStyle(orig); } catch (e) { }
      }
    });
    highlightedLayersRef.current.clear();
    originalStyleRef.current.clear();
    if (setSelectedSupply) setSelectedSupply(null);
    if (setSelectedSupplies) setSelectedSupplies([]);
    if (setAreaStats) setAreaStats(null);
    if (closePanel && typeof setInfoPanelOpen === 'function') setInfoPanelOpen(false);
  }, [setSelectedSupply, setSelectedSupplies, setAreaStats, setInfoPanelOpen]);

  const selectMapObject = useCallback((raw, layer, originalEvent) => {
    const record = normalizeSelectedRecord(raw);
    const multiSelect = !!(originalEvent && (originalEvent.ctrlKey || originalEvent.metaKey));

    if (!multiSelect) {
      clearObjectSelection(false);
      if (setSelectedSupplies) setSelectedSupplies([record]);
      if (setSelectedSupply) setSelectedSupply(record);
    } else {
      if (setSelectedSupplies) {
        setSelectedSupplies((prev = []) => {
          const exists = prev.some((r) => r.id === record.id);
          if (exists) {
            const filtered = prev.filter((r) => r.id !== record.id);
            if (setSelectedSupply) setSelectedSupply(filtered[filtered.length - 1] || null);
            return filtered;
          }
          if (setSelectedSupply) setSelectedSupply(record);
          return [...prev, record];
        });
      }
    }

    // style the layer
    if (layer) {
      const highlight = { color: '#ffffff', weight: (layer.options?.weight || 3) + 3, opacity: 1 };
      if (multiSelect) {
        if (highlightedLayersRef.current.has(layer)) {
          const orig = originalStyleRef.current.get(layer);
          if (orig && layer.setStyle) { try { layer.setStyle(orig); } catch (e) { } }
          originalStyleRef.current.delete(layer);
          highlightedLayersRef.current.delete(layer);
        } else {
          const orig = { color: layer.options?.color, weight: layer.options?.weight, dashArray: layer.options?.dashArray, opacity: layer.options?.opacity };
          originalStyleRef.current.set(layer, orig);
          if (layer.setStyle) { try { layer.setStyle(highlight); } catch (e) { } }
          highlightedLayersRef.current.add(layer);
        }
      } else {
        const orig = { color: layer.options?.color, weight: layer.options?.weight, dashArray: layer.options?.dashArray, opacity: layer.options?.opacity };
        originalStyleRef.current.set(layer, orig);
        if (layer.setStyle) { try { layer.setStyle(highlight); } catch (e) { } }
        highlightedLayersRef.current.add(layer);
      }
    }

    if (setAreaStats) setAreaStats(null);
    if (typeof setInfoPanelOpen === 'function') setInfoPanelOpen(true);
    return record;
  }, [clearObjectSelection, setSelectedSupply, setSelectedSupplies, setAreaStats, setInfoPanelOpen]);

  const [activeTab, setActiveTab] = useState("mapas");
  const [baseMap, setBaseMap] = useState("osm");
  const [mapsDropOpen, setMapsDropOpen] = useState(false);
  const [capasOpen, setCapasOpen] = useState(false);
  const [tematicosOpen, setTematicosOpen] = useState(false);
  const [sateliteOpen, setSateliteOpen] = useState(false);
  const [activeLayers, setActiveLayers] = useState({
    estrato: true, beneficiarios: true, cobertura: true,
    troncal: true, ramales: true, concesionaria: true, distritos: false,
  });
  const [morosityActive, setMorosityActive] = useState(false);
  const [satelliteMode, setSatelliteMode] = useState("satellite");
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const closeAllPanels = () => {
    setMapsDropOpen(false); setCapasOpen(false);
    setTematicosOpen(false); setSateliteOpen(false);
  };

  const toggleLayer = (key) =>
    setActiveLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  const allLayers = useMemo(
    () => ["Estrato INEI", "Otros", ...uploadedLayers.map((l) => l.name)],
    [uploadedLayers]
  );

  // ── Draws all GIS layers for a given project center ──────────────────────
  const drawProjectLayers = useCallback((L, map, lat, lng, layers, currentTool, mapElements, { setSelectedSupply, setSelectedSupplies, setInfoPanelOpen, setAreaStats } = {}) => {
    const estratoColors = { Alto: '#a7f3d0', Medio: '#fde68a', Bajo: '#fca5a5' };
    const estratoBorder = { Alto: '#10b981', Medio: '#f59e0b', Bajo: '#ef4444' };

    // Asegurar que existan datos de elementos; si no, generarlos para evitar fallos en HMR
    if (!mapElements) {
      try {
        mapElements = generateMapElements(lat, lng, 'Proyecto');
      } catch (e) {
        mapElements = { beneficiarios: [], lots: [], pipelines: [] };
      }
    }

    // Clear old layers
    [estratoLayerRef, benefLayerRef, coberturaLayerRef, troncalLayerRef, ramalesLayerRef, concesionariaLayerRef]
      .forEach(ref => { if (ref.current) { map.removeLayer(ref.current); ref.current = null; } });

    const estratos = [
      { estrato: 'Alto', dlat: 0.003, dlng: -0.004, w: 0.0022, h: 0.0014, label: 'Estrato Alto - Validado' },
      { estrato: 'Medio', dlat: -0.002, dlng: 0.003, w: 0.0025, h: 0.0016, label: 'Estrato Medio - En evaluación' },
      { estrato: 'Bajo', dlat: 0.001, dlng: 0.006, w: 0.0017, h: 0.0013, label: 'Estrato Bajo - Prioritario' },
      { estrato: 'Medio', dlat: -0.004, dlng: -0.002, w: 0.0021, h: 0.0012, label: 'Estrato Medio - Observado' },
      { estrato: 'Bajo', dlat: 0.005, dlng: 0.001, w: 0.0016, h: 0.0011, label: 'Estrato Bajo - Prioritario' },
    ];

    // Estrato polygons
    if (layers.estrato) {
      const g = L.layerGroup();
      estratos.forEach((e, idx) => {
        const clat = lat + e.dlat, clng = lng + e.dlng;
        const poly = L.polygon([
          [clat - e.h, clng - e.w], [clat - e.h, clng + e.w],
          [clat + e.h, clng + e.w], [clat + e.h, clng - e.w],
        ], { color: estratoBorder[e.estrato], weight: 2, fillColor: estratoColors[e.estrato], fillOpacity: 0.45 })
          .bindPopup(`<b>${e.label}</b>`, { className: 'leaflet-popup-dark' })
          .addTo(g);

        poly.on('click', (ev) => {
          const suppliesData = [
            {
              suministro: 'SUM-ARQ-0001',
              tipoSuministro: 'Residencial',
              beneficiario: 'María Quispe Huamán',
              fechaInstalacion: '2026-04-23',
              estadoInstalacion: 'Conectado',
              inicioConstruccion: '2026-04-01',
              empresaInstaladora: 'GasSur Instalaciones S.A.C.',
              servicioElectrico: 'Con servicio',
              cocinaGLP: 'Sí',
              tipoCombustible: 'Gas natural',
              sexo: 'Femenino',
              hogares: 45,
              liquidacion: 42750,
              montoPendiente: 0,
              estado: 'Validado',
              estrato: 'Alto',
              phase: 5,
              dates: {
                registro: "01/04/2026 09:15",
                instalacion: "23/04/2026 10:30",
                evidencia: "24/04/2026 11:05",
                revision: "27/04/2026 09:18",
                liquidacion: "Finalizada"
              }
            },
            {
              suministro: 'SUM-ARQ-0002',
              tipoSuministro: 'Residencial',
              beneficiario: 'José Mamani Flores',
              fechaInstalacion: '2026-04-18',
              estadoInstalacion: 'En construcción',
              inicioConstruccion: '2026-04-18',
              empresaInstaladora: 'Andes Gas Contratistas',
              servicioElectrico: 'Con servicio',
              cocinaGLP: 'Sí',
              tipoCombustible: 'Gas natural',
              sexo: 'Masculino',
              hogares: 73,
              liquidacion: 37960,
              montoPendiente: 8760,
              estado: 'En evaluación',
              estrato: 'Medio',
              phase: 2,
              dates: {
                registro: "18/04/2026 09:15",
                instalacion: "18/04/2026 10:30",
                evidencia: "Pendiente",
                revision: "Pendiente",
                liquidacion: "Pendiente"
              }
            },
            {
              suministro: 'SUM-ARQ-0003',
              tipoSuministro: 'No residencial',
              beneficiario: 'Bodega San Lázaro',
              fechaInstalacion: '2026-04-10',
              estadoInstalacion: 'Conectado',
              inicioConstruccion: '2026-03-28',
              empresaInstaladora: 'RedGas Perú S.A.C.',
              servicioElectrico: 'Sin servicio',
              cocinaGLP: 'Sí',
              tipoCombustible: 'GLP',
              sexo: 'No aplica',
              hogares: 39,
              liquidacion: 37050,
              montoPendiente: 0,
              estado: 'Prioritario',
              estrato: 'Bajo',
              phase: 5,
              dates: {
                registro: "28/03/2026 09:15",
                instalacion: "10/04/2026 10:30",
                evidencia: "11/04/2026 11:05",
                revision: "13/04/2026 09:18",
                liquidacion: "Finalizada"
              }
            },
            {
              suministro: 'SUM-ARQ-0004',
              tipoSuministro: 'Residencial',
              beneficiario: 'Rosa Condori Arias',
              fechaInstalacion: '2026-04-26',
              estadoInstalacion: 'En construcción',
              inicioConstruccion: '2026-04-26',
              empresaInstaladora: 'TecnoGas Arequipa',
              servicioElectrico: 'Con servicio',
              cocinaGLP: 'Sí',
              tipoCombustible: 'Gas natural',
              sexo: 'Femenino',
              hogares: 51,
              liquidacion: 26520,
              montoPendiente: 6120,
              estado: 'Observado',
              estrato: 'Medio',
              phase: 2,
              dates: {
                registro: "26/04/2026 09:15",
                instalacion: "26/04/2026 10:30",
                evidencia: "Pendiente",
                revision: "Pendiente",
                liquidacion: "Pendiente"
              }
            },
            {
              suministro: 'SUM-ARQ-0005',
              tipoSuministro: 'Residencial',
              beneficiario: 'Luis Apaza Quispe',
              fechaInstalacion: '2026-04-05',
              estadoInstalacion: 'Conectado',
              inicioConstruccion: '2026-03-20',
              empresaInstaladora: 'GasSur Instalaciones S.A.C.',
              servicioElectrico: 'Sin servicio',
              cocinaGLP: 'Sí',
              tipoCombustible: 'Gas natural',
              sexo: 'Masculino',
              hogares: 27,
              liquidacion: 25650,
              montoPendiente: 0,
              estado: 'Prioritario',
              estrato: 'Bajo',
              phase: 5,
              dates: {
                registro: "20/03/2026 09:15",
                instalacion: "05/04/2026 10:30",
                evidencia: "06/04/2026 11:05",
                revision: "09/04/2026 09:18",
                liquidacion: "Finalizada"
              }
            }
          ];

          const sData = suppliesData[idx % suppliesData.length];
          const record = {
            id: sData.suministro,
            suministro: sData.suministro,
            tipoSuministro: sData.tipoSuministro,
            beneficiario: sData.beneficiario,
            fechaInstalacion: sData.fechaInstalacion,
            estadoInstalacion: sData.estadoInstalacion,
            inicioConstruccion: sData.inicioConstruccion,
            empresaInstaladora: sData.empresaInstaladora,
            servicioElectrico: sData.servicioElectrico,
            cocinaGLP: sData.cocinaGLP,
            tipoCombustible: sData.tipoCombustible,
            sexo: sData.sexo,
            hogares: sData.hogares,
            beneficiarios: sData.hogares,
            liquidacion: sData.liquidacion,
            montoPendiente: sData.montoPendiente,
            estado: sData.estado,
            estrato: sData.estrato,
            phase: sData.phase,
            dates: sData.dates,
            morosidad: sData.montoPendiente,
            tipo: sData.tipoSuministro,
            empresa: sData.empresaInstaladora,
            cocina: sData.cocinaGLP,
            combustible: sData.tipoCombustible,
            area: "0.25 ha",
            objectType: 'Lote / área censal'
          };
          selectMapObject(record, poly, ev.originalEvent);
        });
      });
      g.addTo(map);
      estratoLayerRef.current = g;
    }

    // Cobertura circle
    if (layers.cobertura) {
      coberturaLayerRef.current = L.circle([lat, lng], {
        radius: 700, color: '#2563eb', weight: 2.5,
        fill: false,
        interactive: false,
        bubblingMouseEvents: false,
      }).bindPopup('<b>Cobertura referencial</b>').addTo(map);
    }

    // Troncal de gas (thick orange diagonal line)
    if (layers.troncal) {
      const ptsT = [[lat - 0.012, lng - 0.008], [lat + 0.012, lng + 0.010]];
      const plT = L.polyline(ptsT, { color: '#f97316', weight: 6, opacity: 0.85 }).bindPopup('<b>Troncal principal de gas</b>').addTo(map);
      const lenT = totalDistance(ptsT.map(p => ({ lat: p[0], lng: p[1] })));
      plT.on('click', (e) => {
        const record = { 
          id: 'TRONCAL-1', 
          tipo: 'Infraestructura lineal',
          objectType: 'Tubería / infraestructura lineal',
          pipeType: 'principal', 
          length: Math.round(lenT), 
          estado: 'Operativa', 
          estadoInstalacion: 'Operativa',
          proyecto: selectedProject?.nombre || 'Troncal',
          classification: 'Infraestructura',
          beneficiarios: 'N/A',
          empresa: selectedProject?.lider || 'Empresa',
          descripcion: 'Red principal de conducción de gas',
          liquidacion: 0,
          morosidad: 0,
          montoPendiente: 0
        };
        selectMapObject(record, plT, e.originalEvent);
      });
      troncalLayerRef.current = plT;
    }

    // Ramales (green lines)
    if (layers.ramales) {
      const g = L.layerGroup();
      [
        [[lat - 0.004, lng + 0.002], [lat + 0.005, lng - 0.004]],
        [[lat + 0.002, lng - 0.006], [lat - 0.003, lng + 0.007]],
      ].forEach((pts, idx) => {
        const pl = L.polyline(pts, { color: '#22c55e', weight: 3.5, opacity: 0.85 }).bindPopup('<b>Ramal de instalación</b>').addTo(g);
        const len = totalDistance(pts.map(p => ({ lat: p[0], lng: p[1] })));
        pl.on('click', (e) => {
          const record = { 
            id: `RAMAL-${idx + 1}`, 
            tipo: 'Infraestructura lineal',
            objectType: 'Tubería / infraestructura lineal',
            pipeType: 'secundaria', 
            length: Math.round(len), 
            estado: 'Instalada', 
            estadoInstalacion: 'Instalada',
            proyecto: selectedProject?.nombre || 'Ramal', 
            classification: 'Red secundaria',
            beneficiarios: 'N/A',
            empresa: selectedProject?.lider || 'Empresa',
            descripcion: 'Red secundaria de distribución de gas',
            liquidacion: 0,
            morosidad: 0,
            montoPendiente: 0
          };
          selectMapObject(record, pl, e.originalEvent);
        });
      });
      g.addTo(map);
      ramalesLayerRef.current = g;
    }

    // Redes por concesionaria (purple line)
    if (layers.concesionaria) {
      const ptsC = [[lat - 0.009, lng + 0.005], [lat + 0.009, lng - 0.007]];
      const plC = L.polyline(ptsC, { color: '#8b5cf6', weight: 4, opacity: 0.85 }).bindPopup('<b>Red por concesionaria</b>').addTo(map);
      const lenC = totalDistance(ptsC.map(p => ({ lat: p[0], lng: p[1] })));
      plC.on('click', (e) => {
        const record = { 
          id: 'CONC-1', 
          tipo: 'Infraestructura lineal',
          objectType: 'Tubería / infraestructura lineal',
          pipeType: 'concesionaria', 
          length: Math.round(lenC), 
          estado: 'Operativa', 
          estadoInstalacion: 'Operativa',
          proyecto: 'Concesionaria', 
          classification: 'Red concesionaria',
          beneficiarios: 'N/A',
          empresa: 'Concesionaria de gas',
          descripcion: 'Red bajo concesión de terceros',
          liquidacion: 0,
          morosidad: 0,
          montoPendiente: 0
        };
        selectMapObject(record, plC, e.originalEvent);
      });
      concesionariaLayerRef.current = plC;
    }

    // Beneficiary dots
    if (layers.beneficiarios && mapElements?.beneficiarios) {
      const g = L.layerGroup();

      // Usar datos de referencia para consistencia en detección
      const benefData = mapElements.beneficiarios;

      for (let i = 0; i < benefData.length; i++) {
        const bdata = benefData[i];
        const blat = bdata.lat;
        const blng = bdata.lng;
        const connected = bdata.estado === "Conectado";

        const m = L.circleMarker([blat, blng], {
          radius: 7, color: connected ? '#22d3ee' : '#ef4444',
          weight: 2, fillColor: connected ? '#67e8f9' : '#f87171', fillOpacity: 0.9,
        }).addTo(g);

        const estadoLabel = bdata.estado === "Conectado" ? "conectada" : bdata.estado.toLowerCase();
        m.bindTooltip(`Vivienda ${estadoLabel}`, {
          permanent: false,
          direction: 'top',
          className: 'custom-map-tooltip',
          offset: [0, -5]
        });

        m.on('click', (e) => {
          // Usar datos de referencia del beneficiario
          const estado = bdata.estado;
          const phase = bdata.phase;
          const supply = {
            id: bdata.id,
            beneficiario: bdata.beneficiario,
            estado,
            phase,
            dates: {
              registro: "14/04/2026 09:15",
              instalacion: phase >= 2 ? "18/04/2026 10:30" : "Pendiente",
              evidencia: phase >= 3 ? "19/04/2026 11:05" : "Pendiente",
              revision: phase >= 4 ? "21/04/2026 09:18" : "Pendiente",
              liquidacion: phase === 5 ? "25/04/2026 14:00" : "Pendiente de liquidación"
            },
            liquidacion: bdata.liquidacion,
            morosidad: bdata.morosidad,
            tipo: bdata.tipo,
            fechaInstalacion: phase >= 2 ? "2026-04-18" : "-",
            tiempo: phase === 5 ? "Finalizada" : "En curso",
            empresa: bdata.empresa,
            servicioElectrico: bdata.servicioElectrico,
            cocina: bdata.cocina,
            combustible: bdata.combustible,
            sexo: bdata.sexo,
            beneficiarios: bdata.beneficiarios,
          };

          selectMapObject(supply, m, e.originalEvent);
        });
      }
      g.addTo(map);
      benefLayerRef.current = g;
    }
  }, [selectMapObject, selectedProject]);

  // Init Leaflet once
  useEffect(() => {
    if (leafletRef.current) return;
    import("leaflet").then((L) => {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
      const initLat = selectedProject?.lat || -16.3989;
      const initLng = selectedProject?.lng || -71.5350;
      const map = L.map(mapRef.current, {
        center: [initLat, initLng],
        zoom: 14,
        zoomControl: false,
        attributionControl: true,
        dragging: true,
        touchZoom: true,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        boxZoom: true,
      });

      const tile = L.tileLayer(TILE_LAYERS.osm.url, { attribution: TILE_LAYERS.osm.attribution, maxZoom: 19 }).addTo(map);

      const pinIcon = L.divIcon({
        className: '',
        html: `<div style="width:18px;height:18px;background:#ef4444;border:3px solid #fff;border-radius:50%;box-shadow:0 4px 12px #0008"></div>`,
        iconSize: [18, 18], iconAnchor: [9, 9],
      });
      const marker = L.marker([initLat, initLng], { icon: pinIcon }).addTo(map);
      marker.bindPopup(`<b>${selectedProject?.nombre || 'Proyecto'}</b><br/>${selectedProject?.distrito || ''}`);

      leafletRef.current = { L, map };
      tileRef.current = tile;
      markerRef.current = marker;

      mapElementsRef.current = generateMapElements(initLat, initLng, selectedProject?.nombre || 'Proyecto');

      drawProjectLayers(L, map, initLat, initLng, {
        estrato: true, beneficiarios: true, cobertura: true,
        troncal: true, ramales: true, concesionaria: true, distritos: false,
      }, activeTool, mapElementsRef.current, { setSelectedSupply, setSelectedSupplies, setInfoPanelOpen, setAreaStats });

      const dLayer = L.layerGroup().addTo(map);
      drawLayerRef.current = dLayer;

      // ── Map tool listeners (registered once, like BASE_script.js) ──
      const updateDrawingPreview = (extraPoint) => {
        if (tempShapeRef.current && drawLayerRef.current) {
          drawLayerRef.current.removeLayer(tempShapeRef.current);
          tempShapeRef.current = null;
        }
        const pts = extraPoint ? [...drawingPointsRef.current, extraPoint] : drawingPointsRef.current;
        const tool = activeToolRef.current;

        if (tool === "Medir distancia" && pts.length > 1) {
          tempShapeRef.current = L.polyline(pts, {
            color: "#0ea5e9", weight: 4, dashArray: "6 6",
          }).addTo(drawLayerRef.current);
          addMeasureTooltip(L, tempShapeRef.current, formatDistance(totalDistance(pts)));
        }
        if (tool === "Dibujar área o polígono" && pts.length > 1) {
          tempShapeRef.current = (
            pts.length > 2
              ? L.polygon(pts, { color: "#f59e0b", weight: 3, fillColor: "#f59e0b", fillOpacity: 0.22 })
              : L.polyline(pts, { color: "#f59e0b", weight: 3, dashArray: "6 6" })
          ).addTo(drawLayerRef.current);
          if (pts.length > 2)
            addMeasureTooltip(L, tempShapeRef.current, formatArea(polygonAreaMeters(pts)));
        }
        if (tool === "Dibujar círculo" && circleCenterRef.current && extraPoint) {
          const r = distanceMeters(circleCenterRef.current, extraPoint);
          tempShapeRef.current = L.circle(circleCenterRef.current, {
            radius: r, color: "#22d3ee", weight: 3, fillColor: "#22d3ee", fillOpacity: 0.18,
          }).addTo(drawLayerRef.current);
          addMeasureTooltip(L, tempShapeRef.current, "Radio " + formatDistance(r));
        }
      };

      const onMapClick = (e) => {
        const tool = activeToolRef.current;
        if (tool === "Seleccionar lote o vivienda") return;
        if (!drawLayerRef.current) return;
        if (e && e.originalEvent) L.DomEvent.stopPropagation(e.originalEvent);

        if (tool === "Medir distancia") {
          drawingPointsRef.current.push(e.latlng);
          L.circleMarker(e.latlng, { radius: 4, color: "#0ea5e9", fillColor: "#e0f2fe", fillOpacity: 1, weight: 2 }).addTo(drawLayerRef.current);
          updateDrawingPreview();
        }
        if (tool === "Dibujar área o polígono") {
          drawingPointsRef.current.push(e.latlng);
          L.circleMarker(e.latlng, { radius: 4, color: "#f59e0b", fillColor: "#fde68a", fillOpacity: 1, weight: 2 }).addTo(drawLayerRef.current);
          updateDrawingPreview();
        }
        if (tool === "Dibujar círculo") {
          if (!circleCenterRef.current) {
            circleCenterRef.current = e.latlng;
            L.circleMarker(e.latlng, { radius: 4, color: "#22d3ee", fillColor: "#cffafe", fillOpacity: 1, weight: 2 }).addTo(drawLayerRef.current);
            setAreaStats(null);
            if (setSelectedSupply) setSelectedSupply(null);
            if (setSelectedSupplies) setSelectedSupplies([]);
          } else {
            updateDrawingPreview(e.latlng);
            const r = distanceMeters(circleCenterRef.current, e.latlng);
            const areaSqMeters = Math.PI * r * r;
            const detected = mapElementsRef.current
              ? detectElementsInCircle(circleCenterRef.current, r, mapElementsRef.current)
              : { beneficiarios: [], lots: [], pipelines: [] };
            const allRecords = [];
            const seenIds = new Set();
            detected.beneficiarios.forEach(b => {
              const normalized = normalizeSelectedRecord(b);
              if (!seenIds.has(normalized.id)) { allRecords.push(normalized); seenIds.add(normalized.id); }
            });
            detected.lots.forEach(l => {
              const normalized = normalizeSelectedRecord(l);
              if (!seenIds.has(normalized.id)) { allRecords.push(normalized); seenIds.add(normalized.id); }
            });
            detected.pipelines.forEach(p => {
              const normalized = normalizeSelectedRecord(p);
              if (!seenIds.has(normalized.id)) { allRecords.push(normalized); seenIds.add(normalized.id); }
            });
            const beneficiarios = detected.beneficiarios.filter(b => b.estado === "Conectado").length;
            const construccion = detected.beneficiarios.filter(b => b.estado === "En construcción").length;
            const penalizados = detected.beneficiarios.filter(b => b.morosidad > 0).length;
            const totalBeneficiarios = detected.beneficiarios.reduce((sum, b) => sum + (b.beneficiarios || 1), 0);
            const liquidacionTotal = detected.beneficiarios.reduce((sum, b) => sum + (b.liquidacion || 0), 0);
            const pendiente = detected.beneficiarios.reduce((sum, b) => sum + (b.morosidad || 0), 0);
            setAreaStats({
              type: "círculo",
              title: "Radio: " + formatDistance(r) + " · Área: " + formatArea(areaSqMeters),
              total: allRecords.length, conectados: beneficiarios, construccion, penalizados,
              beneficiarios: totalBeneficiarios, liquidacion: liquidacionTotal, pendiente,
              records: allRecords,
              detected: { beneficiaries: allRecords.filter(r => r.objectType !== 'Tubería / infraestructura lineal' && !r.pipeType), lots: allRecords.filter(r => r.objectType === 'Lote / área censal'), pipelines: allRecords.filter(r => r.objectType === 'Tubería / infraestructura lineal' || r.pipeType), raw: detected },
            });
            if (setSelectedSupplies) setSelectedSupplies(allRecords);
            setInfoPanelOpen(true);
            circleCenterRef.current = null;
          }
        }
      };

      const onMapMouseMove = (e) => {
        const tool = activeToolRef.current;
        if (tool === "Seleccionar lote o vivienda") return;
        if (tool === "Medir distancia" && drawingPointsRef.current.length > 0) updateDrawingPreview(e.latlng);
        if (tool === "Dibujar área o polígono" && drawingPointsRef.current.length > 0) updateDrawingPreview(e.latlng);
        if (tool === "Dibujar círculo" && circleCenterRef.current) updateDrawingPreview(e.latlng);
      };

      map.on('click', onMapClick);
      map.on('mousemove', onMapMouseMove);

      // Redimensionar mapa después de estabilizar layout
      const resize = () => {
        requestAnimationFrame(() => {
          map.invalidateSize({ animate: false, pan: false });
          if (map.dragging && !map.dragging.enabled()) {
            map.dragging.enable();
          }
        });
      };

      // Múltiples intentos para asegurar que Leaflet detecte el tamaño correcto
      const timers = [0, 100, 300, 600, 1000].map((ms) => setTimeout(resize, ms));

      // ResizeObserver para cambios de layout continuos
      let ro = null;
      if (typeof ResizeObserver !== "undefined" && mapRef.current) {
        ro = new ResizeObserver(resize);
        ro.observe(mapRef.current);
      }

      return () => {
        timers.forEach(clearTimeout);
        if (ro && mapRef.current) ro.unobserve(mapRef.current);
      };
    });
    return () => {
      if (leafletRef.current) {
        try { leafletRef.current.map.remove(); } catch (e) {}
        leafletRef.current = null;
      }
    };
  }, []);

  // Switch base tile layer
  useEffect(() => {
    if (!leafletRef.current) return;
    const { L, map } = leafletRef.current;
    if (tileRef.current) map.removeLayer(tileRef.current);
    const cfg = TILE_LAYERS[baseMap];
    tileRef.current = L.tileLayer(cfg.url, { attribution: cfg.attribution, maxZoom: 19 }).addTo(map);
  }, [baseMap]);

  // Pan + center when project changes (only triggers on project changes)
  useEffect(() => {
    if (!leafletRef.current || !selectedProject) return;
    const { L, map } = leafletRef.current;
    const lat = selectedProject.lat || -16.3989;
    const lng = selectedProject.lng || -71.5350;

    // Regenerate map elements
    mapElementsRef.current = generateMapElements(lat, lng, selectedProject?.nombre || 'Proyecto');

    map.flyTo([lat, lng], 14, { duration: 1.2 });
    if (markerRef.current) {
      const pinIcon = L.divIcon({
        className: '',
        html: `<div style="width:18px;height:18px;background:#ef4444;border:3px solid #fff;border-radius:50%;box-shadow:0 4px 12px #0008"></div>`,
        iconSize: [18, 18], iconAnchor: [9, 9],
      });
      markerRef.current.setIcon(pinIcon);
      markerRef.current.setLatLng([lat, lng]);
      markerRef.current.bindPopup(`<b>${selectedProject.nombre}</b><br/>${selectedProject.distrito}`).openPopup();
    }
  }, [selectedProject]);

  // Redraw when layer checkboxes change or tools change
  useEffect(() => {
    if (!leafletRef.current || !selectedProject) return;
    const { L, map } = leafletRef.current;
    const lat = selectedProject.lat || -16.3989;
    const lng = selectedProject.lng || -71.5350;
    drawProjectLayers(L, map, lat, lng, activeLayers, activeTool, mapElementsRef.current, { setSelectedSupply, setSelectedSupplies, setInfoPanelOpen, setAreaStats });
  }, [activeLayers, activeTool, selectedProject, selectMapObject, setSelectedSupply, setSelectedSupplies, setInfoPanelOpen, setAreaStats]);

  // Corregir tamaño del mapa cuando se abre/cierra el panel de información
  useEffect(() => {
    if (!leafletRef.current) return;
    const { map } = leafletRef.current;
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [infoPanelOpen]);

  // ── Drawing Tool Event Handlers ────────────────────────────────────────────
  const clearDraw = useCallback(() => {
    if (leafletRef.current && drawLayerRef.current) {
      drawLayerRef.current.clearLayers();
    }
    drawingPointsRef.current = [];
    circleCenterRef.current = null;
    tempShapeRef.current = null;
    setAreaStats(null);
    if (setSelectedSupply) setSelectedSupply(null);
    if (setSelectedSupplies) setSelectedSupplies([]);
    clearObjectSelection(false);
  }, [clearObjectSelection]);

  const addMeasureTooltip = (L, layer, label) => {
    layer.bindTooltip(label, {
      permanent: true,
      direction: "center",
      className: "measure-label bg-white px-2 py-1 rounded shadow text-xs font-bold text-slate-800",
    });
  };

  // Actualizar cursor del mapa según herramienta activa
  useEffect(() => {
    if (!leafletRef.current) return;
    const cursor = activeTool === "Seleccionar lote o vivienda" ? "" : "crosshair";
    leafletRef.current.map.getContainer().style.cursor = cursor;
  }, [activeTool]);

  // Fix basado exactamente en BASE.html:
  // Se espera 280ms después de cualquier cambio en los paneles antes de redibujar
  useEffect(() => {
    if (!leafletRef.current) return;
    const { map } = leafletRef.current;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 280);

    return () => clearTimeout(timer);
  }, [projectPanelOpen, infoPanelOpen]);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim() || !leafletRef.current) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery + ", Peru")}&format=json&limit=1`
      );
      const data = await res.json();
      if (data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const { L, map } = leafletRef.current;
        map.flyTo([parseFloat(lat), parseFloat(lon)], 14, { duration: 1.5 });
        if (markerRef.current) {
          markerRef.current.setLatLng([parseFloat(lat), parseFloat(lon)]);
          markerRef.current.bindPopup(`<b>${display_name}</b>`).openPopup();
        }
      }
    } catch (_) { }
    setSearching(false);
  }, [searchQuery]);

  const handleZoomIn = () => leafletRef.current?.map.zoomIn();
  const handleZoomOut = () => leafletRef.current?.map.zoomOut();

  return (
    <div className="relative h-full overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950 shadow-2xl">
      {/* ── Leaflet map canvas ── */}
      <div ref={mapRef} className="absolute inset-0 z-0" style={{ width: "100%", height: "100%" }} />

      {/* ── Top toolbar ── */}
      <div className="absolute left-4 top-4 z-10 flex items-center gap-2.5">
        {/* Map-type tabs */}
        {[
          {
            id: "mapas",
            label: "Mapas",
            svg: <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 stroke-current fill-none stroke-2"><path d="M12 3L3 8L12 13L21 8L12 3Z" strokeLinejoin="round" /><path d="M3 12L12 17L21 12" strokeLinejoin="round" /><path d="M3 16L12 21L21 16" strokeLinejoin="round" /></svg>
          },
          {
            id: "capas",
            label: "Capas",
            svg: <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 stroke-current fill-none stroke-2"><path d="M12 3L3 8L12 13L21 8L12 3Z" strokeLinejoin="round" /><path d="M3 12L12 17L21 12" strokeLinejoin="round" /><path d="M3 16L12 21L21 16" strokeLinejoin="round" /></svg>
          },
          {
            id: "tematicos",
            label: "Temáticos",
            svg: <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 stroke-current fill-none stroke-2"><path d="M5 19h14" /><path d="M7 16c2-7 4-10 6-10s4 3 6 10" /><circle className="fill-current" cx="8" cy="16" r="1.6" /><circle className="fill-current" cx="13" cy="8" r="1.6" /><circle className="fill-current" cx="18" cy="16" r="1.6" /></svg>
          },
          {
            id: "satelite",
            label: "Satélite",
            svg: <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 stroke-current fill-none stroke-2"><path d="M12 3l7 4v6c0 4-3 7-7 8-4-1-7-4-7-8V7l7-4z" strokeLinejoin="round" /><path d="M8 12h8" /><path d="M12 8v8" /></svg>
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              const isCurrentTabOpen = activeTab === tab.id;
              if (isCurrentTabOpen) {
                closeAllPanels();
                setActiveTab("");
              } else {
                closeAllPanels();
                setActiveTab(tab.id);
                if (tab.id === "mapas") setMapsDropOpen(true);
                if (tab.id === "capas") setCapasOpen(true);
                if (tab.id === "tematicos") setTematicosOpen(true);
                if (tab.id === "satelite") { setSateliteOpen(true); setBaseMap("satellite"); }
              }
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition shadow-md font-bold text-sm ${activeTab === tab.id
                ? "bg-white text-[#4aa6ea]"
                : "bg-white text-slate-700 hover:text-slate-900"
              }`}
            title={tab.label}
          >
            <span className="w-5 h-5">{tab.svg}</span>
            <span>{tab.label}</span>
          </button>
        ))}

        {/* Divider */}
        <div className="mx-2 h-8 w-px bg-slate-300/40" />

        {/* Map icon button */}
        <button
          onClick={() => {
            clearDraw();
            if (setActiveTool) setActiveTool("Seleccionar lote o vivienda");
          }}
          className="flex items-center justify-center h-10 w-10 rounded-xl bg-white text-slate-700 hover:text-slate-900 transition shadow-md"
          title="Limpiar y restablecer mapa"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 stroke-current fill-none stroke-2"><path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6z" strokeLinejoin="round" /><path d="M9 4v14" strokeLinecap="round" /><path d="M15 6v14" strokeLinecap="round" /></svg>
        </button>

        {/* Upload/export */}
        <button onClick={() => setUploadLayersOpen(true)} className="flex items-center justify-center h-10 w-10 rounded-xl bg-white text-slate-700 hover:text-slate-900 transition shadow-md">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 stroke-current fill-none stroke-2"><path d="M12 16V5" strokeLinecap="round" /><path d="M8 9l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 19h14" strokeLinecap="round" /></svg>
        </button>

        {/* Compare button */}
        <button className="flex items-center justify-center h-10 w-10 rounded-xl bg-white text-slate-700 hover:text-slate-900 transition shadow-md">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 stroke-current fill-none stroke-2"><rect x="5" y="6" width="6" height="12" rx="1.5" /><rect x="13" y="6" width="6" height="12" rx="1.5" /></svg>
        </button>
      </div>

      {/* ── Search bar (top right) ── */}
      <div className="absolute right-4 top-4 z-10 w-80 rounded-2xl border border-slate-300 bg-white shadow-lg p-2">
        <div className="flex items-center gap-2">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Buscar ubicación en Perú"
            className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          <button
            onClick={handleSearch}
            disabled={searching}
            className="grid h-8 w-8 place-items-center rounded-lg bg-cyan-500 text-white text-sm font-black hover:bg-cyan-600 disabled:opacity-60"
            title="Buscar"
          >
            🔍
          </button>
        </div>
        <small className="block mt-1 text-[10px] text-slate-500">Ej.: Arequipa, Cusco, Av. Javier Prado</small>
      </div>

      {mapsDropOpen && (
        <div className="absolute left-4 top-20 z-20 w-64 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl p-3">
          <p className="mb-2 text-xs font-black uppercase tracking-wide text-slate-400 px-2">Mapas base</p>
          {Object.entries(TILE_LAYERS).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => { setBaseMap(key); setMapsDropOpen(false); }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition ${baseMap === key ? "bg-white text-[#4aa6ea]" : "text-slate-300 hover:bg-slate-800"
                }`}
            >
              <span className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${baseMap === key ? "border-cyan-400" : "border-slate-600"}`}>
                {baseMap === key && <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />}
              </span>
              {cfg.label}
            </button>
          ))}
        </div>
      )}

      {/* ── Capas panel (BASE.html style) ── */}
      {capasOpen && (
        <div className="absolute left-4 top-20 z-20 w-72 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl p-3 text-slate-100">
          <p className="mb-2 text-xs font-black uppercase tracking-wide text-slate-400">Capas superpuestas</p>
          {[
            { key: "estrato", label: "Estrato / lotes" },
            { key: "beneficiarios", label: "Beneficiarios" },
            { key: "cobertura", label: "Cobertura" },
            { key: "troncal", label: "Troncal de gas" },
            { key: "ramales", label: "Ramales / instalaciones" },
            { key: "concesionaria", label: "Redes por concesionaria" },
            { key: "distritos", label: "Distritos delimitados" },
          ].map(({ key, label }) => (
            <label key={key} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1.5 text-sm font-bold cursor-pointer transition ${activeLayers[key] ? "bg-white text-[#4aa6ea] border border-[#4aa6ea]" : "bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-cyan-600"
              }`}>
              <input type="checkbox" checked={activeLayers[key]} onChange={() => toggleLayer(key)} className="accent-cyan-400 h-4 w-4" />
              {label}
            </label>
          ))}
          {/* Leyenda */}
          <div className="mt-3 pt-3 border-t border-slate-700 grid gap-2">
            <p className="text-[10px] font-black uppercase text-slate-500 mb-1">Leyenda</p>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="inline-block h-4 w-4 rounded-full bg-blue-400/50 border-2 border-blue-600" />Cobertura referencial
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="inline-block h-1 w-6 rounded bg-orange-500" />Troncal principal
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="inline-block h-1 w-6 rounded bg-green-500" />Ramales secundarios
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="inline-block h-1 w-6 rounded bg-violet-500" />Redes por concesionaria
            </div>
          </div>
          <button onClick={() => setUploadLayersOpen(true)} className="mt-3 w-full rounded-xl border border-cyan-600/60 bg-cyan-500/10 px-3 py-2 text-xs font-black text-cyan-200 hover:bg-cyan-500/20">
            + Añadir capa GPX / GeoJSON
          </button>
          <button onClick={() => setCapasOpen(false)} className="mt-2 w-full rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-slate-400 hover:bg-slate-700">Cerrar</button>
        </div>
      )}

      {/* ── Temáticos panel ── */}
      {tematicosOpen && (
        <div className="absolute left-4 top-20 z-20 w-72 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl p-3 text-slate-100">
          <p className="mb-3 text-xs font-black uppercase tracking-wide text-slate-400">Mapas temáticos</p>
          <label className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm font-bold cursor-pointer hover:bg-slate-700 hover:border-orange-600">
            <input type="checkbox" checked={morosityActive} onChange={() => setMorosityActive((v) => !v)} className="accent-orange-400 h-4 w-4" />
            Mapa de calor · Morosidad
          </label>
          {/* Leyenda morosidad */}
          <div className="mt-3 pt-3 border-t border-slate-700 grid gap-2">
            <p className="text-[10px] font-black uppercase text-slate-500 mb-1">Leyenda · Pendiente de recaudación</p>
            <div className="h-3.5 w-full rounded-full" style={{ background: 'linear-gradient(90deg,#22c55e 0%,#f59e0b 38%,#ef4444 70%,#7f1d1d 100%)' }} />
            <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-0.5">
              <span>Baja</span><span>Media</span><span>Alta</span><span>Crítica</span>
            </div>
            {[
              { color: "#22c55e", label: "Baja morosidad" },
              { color: "#f59e0b", label: "Morosidad media" },
              { color: "#ef4444", label: "Alta morosidad" },
              { color: "#7f1d1d", label: "Morosidad crítica" },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <span className="inline-block h-3 w-5 rounded" style={{ background: color }} />{label}
              </div>
            ))}
          </div>
          <button onClick={() => setTematicosOpen(false)} className="mt-3 w-full rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-slate-400 hover:bg-slate-700">Cerrar</button>
        </div>
      )}

      {/* ── Satélite / análisis panel ── */}
      {sateliteOpen && (
        <div className="absolute left-4 top-20 z-20 w-72 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl p-3 text-slate-100">
          <p className="mb-3 text-xs font-black uppercase tracking-wide text-slate-400">Análisis satelital</p>
          {[
            { value: "satellite", label: "Satélite" },
            { value: "ndvi", label: "NDVI" },
            { value: "builtup", label: "Built Up" },
          ].map(({ value, label }) => (
            <label key={value} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1.5 text-sm font-bold cursor-pointer transition ${satelliteMode === value ? "bg-white text-[#4aa6ea] border border-[#4aa6ea]" : "bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-cyan-600"
              }`}>
              <input
                type="radio" name="satMode" value={value}
                checked={satelliteMode === value}
                onChange={() => { setSatelliteMode(value); setBaseMap("satellite"); }}
                className="accent-cyan-400 h-4 w-4"
              />
              {label}
            </label>
          ))}
          {/* Leyenda */}
          <div className="mt-3 pt-3 border-t border-slate-700 grid gap-2">
            <p className="text-[10px] font-black uppercase text-slate-500 mb-1">Leyenda</p>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="inline-block h-1 w-6 rounded bg-green-500" />NDVI / vigor referencial
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="inline-block h-1 w-6 rounded bg-orange-500" />Built Up / zona urbanizada
            </div>
            <p className="text-[10px] text-slate-500 font-bold mt-1">Al activar una opción se habilita el selector de fechas.</p>
          </div>
          {/* Selector de fechas cuando hay modo activo */}
          {satelliteMode !== "" && (
            <div className="mt-3 rounded-xl border border-slate-700 bg-slate-800 p-3">
              <p className="text-[10px] font-black uppercase text-slate-400 mb-1.5">Selector de fechas</p>
              <select className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 outline-none">
                <option>2026-04-23 (20.0%)</option>
                <option>2026-03-18 (35.0%)</option>
                <option>2026-02-10 (50.0%)</option>
              </select>
            </div>
          )}
          <button onClick={() => setSateliteOpen(false)} className="mt-3 w-full rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-slate-400 hover:bg-slate-700">Cerrar</button>
        </div>
      )}

      {/* ── Zoom controls ── */}
      <div className="absolute right-4 top-24 z-10 flex flex-col overflow-hidden rounded-xl shadow-lg border border-slate-700">
        <button onClick={handleZoomIn} className="grid h-10 w-10 place-items-center bg-slate-800 text-xl font-black text-slate-200 hover:bg-slate-700 border-b border-slate-700">+</button>
        <button onClick={handleZoomOut} className="grid h-10 w-10 place-items-center bg-slate-800 text-xl font-black text-slate-200 hover:bg-slate-700">−</button>
      </div>

      {/* ── Active layers badge (bottom right) ── */}
      <div className="absolute right-4 bottom-10 z-10 max-w-[360px] rounded-xl border border-slate-700/60 bg-[#09101fdc] px-3 py-2 text-xs font-black text-slate-200 backdrop-blur shadow-lg">
        <span className="text-slate-400">Capas activas: </span>
        {Object.entries(activeLayers)
          .filter(([, v]) => v)
          .map(([k]) => ({
            estrato: 'Estrato INEI', beneficiarios: 'Beneficiarios', cobertura: 'Cobertura',
            troncal: 'Troncal', ramales: 'Ramales', concesionaria: 'Redes por concesionaria', distritos: 'Distritos',
          }[k]))
          .filter(Boolean)
          .map((name, i, arr) => (
            <span key={name} className="text-cyan-300">{name}{i < arr.length - 1 ? ' · ' : ''}</span>
          ))}
        <div className="mt-0.5 text-slate-500">Mapa base: {TILE_LAYERS[baseMap]?.label}</div>
      </div>

      {/* ── Draw Tool Hint ── */}
      {activeTool && activeTool !== "Seleccionar lote o vivienda" && (
        <div className="absolute left-4 bottom-14 z-20 flex items-center justify-between gap-4 max-w-[360px] rounded-2xl border border-slate-700 bg-white/95 p-2.5 text-xs font-black text-slate-900 shadow-2xl backdrop-blur">
          <span>Herramienta: {activeTool}</span>
          <div className="flex gap-1.5">
            <button
              onClick={() => {
                if (activeTool === "Dibujar área o polígono" && drawingPointsRef.current.length > 2) {
                  const pts = drawingPointsRef.current;
                  const areaSqMeters = polygonAreaMeters(pts);

                  // DETECCIÓN REAL: buscar todos los elementos dentro del polígono
                  const detected = mapElementsRef.current
                    ? detectElementsInPolygon(pts, mapElementsRef.current)
                    : { beneficiarios: [], lots: [], pipelines: [] };

                  // Compilar todos los registros detectados (sin duplicados)
                  const allRecords = [];
                  const seenIds = new Set();

                  // Agregar beneficiarios
                  detected.beneficiarios.forEach(b => {
                    const normalized = normalizeSelectedRecord(b);
                    if (!seenIds.has(normalized.id)) {
                      allRecords.push(normalized);
                      seenIds.add(normalized.id);
                    }
                  });

                  // Agregar lotes
                  detected.lots.forEach(l => {
                    const normalized = normalizeSelectedRecord(l);
                    if (!seenIds.has(normalized.id)) {
                      allRecords.push(normalized);
                      seenIds.add(normalized.id);
                    }
                  });

                  // Agregar tuberías
                  detected.pipelines.forEach(p => {
                    const normalized = normalizeSelectedRecord(p);
                    if (!seenIds.has(normalized.id)) {
                      allRecords.push(normalized);
                      seenIds.add(normalized.id);
                    }
                  });

                  // Calcular estadísticas solo con beneficiarios
                  const beneficiarios = detected.beneficiarios.filter(b => b.estado === "Conectado").length;
                  const construccion = detected.beneficiarios.filter(b => b.estado === "En construcción").length;
                  const penalizados = detected.beneficiarios.filter(b => b.morosidad > 0).length;
                  const totalBeneficiarios = detected.beneficiarios.reduce((sum, b) => sum + (b.beneficiarios || 1), 0);
                  const liquidacionTotal = detected.beneficiarios.reduce((sum, b) => sum + (b.liquidacion || 0), 0);
                  const pendiente = detected.beneficiarios.reduce((sum, b) => sum + (b.morosidad || 0), 0);

                  setAreaStats({
                    type: "polígono",
                    title: "Área: " + formatArea(areaSqMeters),
                    total: allRecords.length,
                    conectados: beneficiarios,
                    construccion: construccion,
                    penalizados: penalizados,
                    beneficiarios: totalBeneficiarios,
                    liquidacion: liquidacionTotal,
                    pendiente: pendiente,
                    records: allRecords,
                    detected: detected,
                  });

                  // Seleccionar automáticamente los elementos detectados
                  if (setSelectedSupplies) {
                    setSelectedSupplies(allRecords);
                  }

                  setInfoPanelOpen(true);
                } else {
                  setAreaStats(null);
                }
                setActiveTool("Seleccionar lote o vivienda");
                drawingPointsRef.current = [];
                circleCenterRef.current = null;
              }}
              className="rounded-lg bg-slate-200 px-2.5 py-1.5 hover:bg-slate-300 text-[11px]"
            >
              Finalizar
            </button>
            <button
              onClick={clearDraw}
              className="rounded-lg bg-slate-200 px-2.5 py-1.5 hover:bg-slate-300 text-[11px] text-red-600"
            >
              Limpiar
            </button>
          </div>
        </div>
      )}

      {selectedSupply && !selectedSupply.pipeType && (
        <div className="absolute left-4 bottom-14 z-30 flex flex-col rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
          <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[9px] font-black text-slate-900 uppercase">Expediente • {selectedSupply.beneficiario} • {selectedSupply.id}</span>
            <div className="flex gap-1 ml-4">
              <button className="w-4 h-4 rounded bg-slate-100 grid place-items-center text-slate-400 text-[8px]">🗗</button>
              <button className="w-4 h-4 rounded bg-slate-100 grid place-items-center text-slate-400 text-[8px] font-bold">_</button>
              <button onClick={() => setSelectedSupply(null)} className="w-4 h-4 rounded bg-slate-100 hover:bg-red-100 hover:text-red-600 transition grid place-items-center text-slate-400 text-[8px] font-bold">✕</button>
            </div>
          </div>
          <div className="flex items-start px-6 py-4 gap-0">
            {/* Timeline nodes */}
            {/* Step 1: Registro */}
            <div className="flex flex-col items-center text-center">
              <div className={`w-5 h-5 rounded-full text-white grid place-items-center text-[10px] ${selectedSupply.phase >= 1 ? 'bg-emerald-500' : 'bg-slate-300'}`}>✓</div>
              <span className="mt-1.5 text-[8px] font-black text-slate-900">Registro</span>
              <span className="text-[7px] text-slate-500 font-bold mt-0.5">{selectedSupply.dates.registro}</span>
            </div>

            <div className={`h-0.5 w-10 mt-2.5 ${selectedSupply.phase >= 2 ? 'bg-emerald-500' : (selectedSupply.phase === 1 ? 'bg-blue-400' : 'bg-slate-200')}`}></div>

            {/* Step 2: Instalación */}
            <div className="flex flex-col items-center text-center">
              <div className={`w-5 h-5 rounded-full grid place-items-center text-[10px] ${selectedSupply.phase >= 2 ? 'bg-emerald-500 text-white' : (selectedSupply.phase === 1 ? 'bg-blue-600 text-white font-bold' : 'bg-slate-200 text-slate-400')}`}>
                {selectedSupply.phase >= 2 ? '✓' : (selectedSupply.phase === 1 ? '🖊' : '○')}
              </div>
              <span className={`mt-1.5 text-[8px] font-black ${selectedSupply.phase >= 2 ? 'text-slate-900' : (selectedSupply.phase === 1 ? 'text-blue-900' : 'text-slate-400')}`}>Instalación</span>
              <span className={`text-[7px] font-bold mt-0.5 ${selectedSupply.phase === 1 ? 'text-blue-500' : 'text-slate-500'}`}>{selectedSupply.dates.instalacion}</span>
            </div>

            <div className={`h-0.5 w-10 mt-2.5 ${selectedSupply.phase >= 3 ? 'bg-emerald-500' : (selectedSupply.phase === 2 ? 'bg-blue-400' : 'bg-slate-200')}`}></div>

            {/* Step 3: Evidencia cargada */}
            <div className="flex flex-col items-center text-center">
              <div className={`w-5 h-5 rounded-full grid place-items-center text-[10px] ${selectedSupply.phase >= 3 ? 'bg-emerald-500 text-white' : (selectedSupply.phase === 2 ? 'bg-blue-600 text-white font-bold' : 'bg-slate-200 text-slate-400')}`}>
                {selectedSupply.phase >= 3 ? '✓' : (selectedSupply.phase === 2 ? '🖊' : '○')}
              </div>
              <span className={`mt-1.5 text-[8px] font-black ${selectedSupply.phase >= 3 ? 'text-slate-900' : (selectedSupply.phase === 2 ? 'text-blue-900' : 'text-slate-400')}`}>Evidencia</span>
              <span className={`text-[7px] font-bold mt-0.5 ${selectedSupply.phase === 2 ? 'text-blue-500' : 'text-slate-500'}`}>{selectedSupply.dates.evidencia}</span>
            </div>

            <div className={`h-0.5 w-10 mt-2.5 ${selectedSupply.phase >= 4 ? 'bg-emerald-500' : (selectedSupply.phase === 3 ? 'bg-blue-400' : 'bg-slate-200')}`}></div>

            {/* Step 4: Revisión supervisora */}
            <div className="flex flex-col items-center text-center">
              <div className={`w-5 h-5 rounded-full grid place-items-center text-[10px] ${selectedSupply.phase >= 4 ? 'bg-emerald-500 text-white' : (selectedSupply.phase === 3 ? 'bg-blue-600 text-white font-bold' : 'bg-slate-200 text-slate-400')}`}>
                {selectedSupply.phase >= 4 ? '✓' : (selectedSupply.phase === 3 ? '🖊' : '○')}
              </div>
              <span className={`mt-1.5 text-[8px] font-black ${selectedSupply.phase >= 4 ? 'text-slate-900' : (selectedSupply.phase === 3 ? 'text-blue-900' : 'text-slate-400')}`}>Revisión</span>
              <span className={`text-[7px] font-bold mt-0.5 ${selectedSupply.phase === 3 ? 'text-blue-500' : 'text-slate-500'}`}>{selectedSupply.dates.revision}</span>
            </div>

            <div className={`h-0.5 w-10 mt-2.5 ${selectedSupply.phase >= 5 ? 'bg-emerald-500' : (selectedSupply.phase === 4 ? 'bg-blue-400' : 'bg-slate-200')}`}></div>

            {/* Step 5: Liquidación */}
            <div className="flex flex-col items-center text-center">
              <div className={`w-5 h-5 rounded-full grid place-items-center text-[10px] ${selectedSupply.phase >= 5 ? 'bg-emerald-500 text-white' : (selectedSupply.phase === 4 ? 'bg-blue-600 text-white font-bold' : 'bg-slate-200 text-slate-400')}`}>
                {selectedSupply.phase >= 5 ? '✓' : (selectedSupply.phase === 4 ? '📄' : '○')}
              </div>
              <span className={`mt-1.5 text-[8px] font-black ${selectedSupply.phase >= 5 ? 'text-slate-900' : (selectedSupply.phase === 4 ? 'text-blue-900' : 'text-slate-400')}`}>Liquidación</span>
              <span className={`text-[7px] font-bold mt-0.5 leading-tight ${selectedSupply.phase === 4 ? 'text-slate-500' : 'text-slate-400'}`}>{selectedSupply.dates.liquidacion}</span>
              {selectedSupply.phase === 4 && <span className="text-[7px] text-blue-500 font-bold mt-0.5">Pendiente</span>}
            </div>
          </div>
        </div>
      )}



      {/* ── Leaflet · OSM · GeoJSON status ── */}
      <div className="absolute right-4 bottom-3 z-10 rounded-md bg-slate-900/90 px-2 py-0.5 text-[10px] font-black text-slate-400 border border-slate-700">
        Leaflet · OSM · GeoJSON
      </div>
    </div>
  );
}

function EvidenceUploader() {
  const evidenceLabels = ["Fachada", "Medidor", "Conexión interna", "Foto adicional", "Foto adicional"];

  const [photos, setPhotos] = useState([
    {
      id: 1,
      name: "fachada.jpg",
      preview: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: 2,
      name: "medidor.jpg",
      preview: "https://images.unsplash.com/photo-1600352706622-cb5221ea6153?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: 3,
      name: "conexion-gas.jpg",
      preview: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=400&auto=format&fit=crop",
    },
  ]);

  const [error, setError] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const handleUpload = (event) => {
    const files = Array.from(event.target.files || []);
    setError("");

    if (!files.length) return;

    const validFiles = files.filter((file) => file.type.startsWith("image/"));

    if (validFiles.length !== files.length) {
      setError("Solo se permiten archivos de imagen cargados desde cámara o galería.");
    }

    const newPhotos = validFiles.map((file, index) => ({
      id: Date.now() + index,
      name: file.name,
      preview: URL.createObjectURL(file),
      uploadedAt: new Date().toLocaleString(),
    }));

    setPhotos((prev) => [...prev, ...newPhotos].slice(0, 5));
    event.target.value = "";
  };

  const removePhoto = (id) => {
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
  };

  return (
    <>
      <div className="mt-5 rounded-2xl border border-[#293b67] bg-[#0d1630] p-4 shadow-inner">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-white">Evidencia</h3>
            <p className="text-[11px] font-semibold text-slate-400">Mínimo 3 fotos obligatorias</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-[10px] font-black ${photos.length >= 3 ? "bg-emerald-400/15 text-emerald-200" : "bg-amber-400/15 text-amber-200"}`}>
            {photos.length}/5 fotos
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div
            className="grid grid-flow-col gap-2 pr-2"
            style={{ gridAutoColumns: "calc((100% - 1rem) / 3)" }}
          >
            {Array.from({ length: 5 }).map((_, index) => {
              const photo = photos[index];

              if (photo) {
                return (
                  <div key={photo.id} className="min-w-0">
                    <div
                      onClick={() => setSelectedPhoto(photo)}
                      className="relative h-20 cursor-zoom-in overflow-hidden rounded-xl border border-slate-600 bg-slate-900 shadow transition hover:border-cyan-300 hover:brightness-110"
                      title="Ver evidencia en tamaño normal"
                    >
                      <img src={photo.preview} alt={photo.name} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          removePhoto(photo.id);
                          if (selectedPhoto?.id === photo.id) setSelectedPhoto(null);
                        }}
                        className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/95 text-sm font-black text-slate-700 shadow hover:bg-red-100"
                        title="Eliminar evidencia"
                      >
                        ×
                      </button>
                    </div>
                    <p className="mt-2 truncate text-[10px] font-bold text-slate-400">• {evidenceLabels[index]}</p>
                  </div>
                );
              }

              return (
                <div key={`empty-${index}`} className="min-w-0">
                  <label
                    className="flex h-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-500 bg-slate-900/40 text-slate-400 transition hover:border-cyan-300 hover:text-cyan-300"
                    title="Cargar foto desde móvil"
                  >
                    <span className="text-2xl">📷</span>
                    <span className="mt-1 text-[9px] font-black uppercase tracking-wide">Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      multiple
                      className="hidden"
                      onChange={handleUpload}
                    />
                  </label>
                  <p className="mt-2 truncate text-[10px] font-bold text-slate-400">• {evidenceLabels[index]}</p>
                </div>
              );
            })}
          </div>
        </div>

        {error && <p className="mt-3 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-200">{error}</p>}
      </div>

      {selectedPhoto && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-6 backdrop-blur-sm" onClick={() => setSelectedPhoto(null)}>
          <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-[#293b67] bg-[#111a31] shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#293b67] px-5 py-4">
              <div>
                <h3 className="text-lg font-black text-white">Evidencia fotográfica</h3>
                <p className="text-xs font-semibold text-slate-400">{selectedPhoto.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="grid h-10 w-10 place-items-center rounded-full bg-slate-700 text-xl font-black text-white transition hover:bg-red-500/40"
                title="Cerrar vista"
              >
                ×
              </button>
            </div>

            <div className="flex max-h-[76vh] items-center justify-center bg-black p-4">
              <img src={selectedPhoto.preview} alt={selectedPhoto.name} className="max-h-[72vh] max-w-full object-contain" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ProjectInfoPanel({
  selectedProject,
  onOpenCompare,
  onOpenProfile,
  onOpenLiquidacion,
  onOpenInformeTecnico,
  onOpenSavedDocs,
  activeTool,
  setActiveTool,
  areaStats,
  setAreaStats,
  selectedSupply,
  setSelectedSupply,
  selectedSupplies,
  setSelectedSupplies,
  onExportSelection,
}) {
  const [activeChart, setActiveChart] = useState("kmRed");
  const [activeDonutFilter, setActiveDonutFilter] = useState("Beneficiarios");

  const selectedSupplySummary = useMemo(() => {
    const records = (selectedSupplies && selectedSupplies.length > 0)
      ? selectedSupplies
      : (selectedSupply ? [selectedSupply] : []);
    if (!records.length) return null;
    const conectados = records.filter((r) => r.estadoInstalacion === "Conectado" || r.estado === "Conectado").length;
    const penalizados = records.filter((r) => r.estadoInstalacion === "Penalizado" || r.estado === "Penalizado").length;
    const total = records.length;
    const construccion = Math.max(0, total - conectados - penalizados);
    return {
      type: records.length > 1 ? "selección múltiple" : "objeto seleccionado",
      title: records.length > 1 ? `Selección múltiple (${records.length})` : "Objeto seleccionado",
      total,
      conectados,
      construccion,
      penalizados,
      beneficiarios: records.reduce((acc, record) => acc + Number(record.beneficiarios || record.hogares || 1), 0),
      liquidacion: records.reduce((acc, record) => acc + Number(record.liquidacion || 0), 0),
      pendiente: records.reduce((acc, record) => acc + Number(record.morosidad || record.montoPendiente || 0), 0),
      records,
    };
  }, [selectedSupplies, selectedSupply]);

  const donutData = useMemo(() => {
    const records = areaStats?.records || selectedSupplySummary?.records || (selectedSupply ? [selectedSupply] : null);
    if (!records?.length) return null;
    let title = '', leftLabel = '', rightLabel = '', leftValue = 0, rightValue = 0;

    if (activeDonutFilter === 'Servicio eléctrico') {
      title = 'Servicio eléctrico';
      leftLabel = 'Con servicio';
      rightLabel = 'Sin servicio';
      leftValue = records.filter(r => r.servicioElectrico === 'Con servicio').length;
      rightValue = records.filter(r => r.servicioElectrico === 'Sin servicio').length;
    } else if (activeDonutFilter === 'Cocina GLP') {
      title = 'Cocina GLP';
      leftLabel = 'Sí';
      rightLabel = 'No';
      leftValue = records.filter(r => r.cocina === 'Sí' || r.cocinaGLP === 'Sí').length;
      rightValue = records.filter(r => r.cocina === 'No' || r.cocinaGLP === 'No').length;
    } else if (activeDonutFilter === 'Tipo combustible') {
      title = 'Tipo combustible';
      leftLabel = 'Gas natural';
      rightLabel = 'GLP';
      leftValue = records.filter(r => r.combustible === 'Gas natural' || r.tipoCombustible === 'Gas natural').length;
      rightValue = records.filter(r => r.combustible === 'GLP' || r.tipoCombustible === 'GLP').length;
    } else if (activeDonutFilter === 'Estado beneficiario') {
      title = 'Estado beneficiario';
      leftLabel = 'Conectado';
      rightLabel = 'Pendiente / penalizado';
      leftValue = records.filter(r => r.estado === 'Conectado' || r.estadoInstalacion === 'Conectado').length;
      rightValue = records.filter(r => r.estado !== 'Conectado' && r.estadoInstalacion !== 'Conectado').length;
    } else if (activeDonutFilter === 'Sexo') {
      title = 'Sexo';
      leftLabel = 'Femenino';
      rightLabel = 'Masculino';
      leftValue = records.filter(r => r.sexo === 'Femenino').length;
      rightValue = records.filter(r => r.sexo === 'Masculino').length;
    } else if (activeDonutFilter === 'Beneficiarios') {
      title = 'Beneficiarios';
      leftLabel = 'Titulares';
      rightLabel = 'Registros';
      leftValue = records.reduce((acc, curr) => acc + (curr.beneficiarios || curr.hogares || 1), 0);
      rightValue = records.length;
    }

    const total = leftValue + rightValue || 1;
    const percent = Math.round((leftValue / total) * 100);

    return { title, leftLabel, rightLabel, leftValue, rightValue, percent };
  }, [areaStats, selectedSupplySummary, activeDonutFilter]);



  return (
    <aside className="flex w-[390px] max-w-[390px] flex-col rounded-2xl border border-[#293b67] bg-[#17233f] shadow-2xl overflow-hidden" style={{ height: '100%' }}>
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-700">
        <div className="rounded-3xl border border-cyan-500/30 bg-transparent p-4 text-center shadow-xl">
          <p className="text-xs font-semibold text-slate-200">Proyecto:</p>
          <h2 className="text-lg font-black leading-tight text-white">{selectedProject.nombre}</h2>
          <p className="mt-1 text-xs font-bold text-slate-200">{selectedProject.provincia} – {selectedProject.departamento}</p>
        </div>

        <div className="mt-3 rounded-2xl border border-[#293b67] bg-[#0d1630] p-3 shadow-inner">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-white">Utilitarios</h3>
              <p className="text-[11px] font-semibold text-slate-400">Herramientas del proyecto</p>
            </div>
            <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-[10px] font-black text-cyan-200">
              13 módulos
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[
              { icon: "📁", label: "Documentos guardados", action: onOpenSavedDocs },
              { icon: "🖼️", label: "Imágenes", action: () => alert("Módulo de imágenes (en construcción)") },
              { icon: "📍", label: "Ubicación", action: () => alert("Ubicación del proyecto") },
              { icon: "PDF", label: "PDF", action: () => alert("Generar reporte PDF (en construcción)") },
              { icon: "👥", label: "Beneficiarios", action: () => alert("Visualizar lista de beneficiarios") },
              { icon: "▣", label: "Módulos", action: () => alert("Administrar módulos") },
              { icon: "🧾", label: "Liquidaciones", action: onOpenLiquidacion },
              { icon: "📝", label: "Informes técnicos y resoluciones", action: onOpenInformeTecnico },
              { icon: "🔄", label: "Sincronizar aplicativos externos como BONOGAS2.0", action: () => alert("Sincronizando con BONOGAS2.0...") },
              { icon: "☝", label: "Seleccionar lote o vivienda", isMapTool: true },
              { icon: "📏", label: "Medir distancia", isMapTool: true },
              { icon: "⬠", label: "Dibujar área o polígono", isMapTool: true },
              { icon: "○", label: "Dibujar círculo", isMapTool: true },
            ].map((item, idx) => {
              const isActive = item.isMapTool && activeTool === item.label;
              return (
                <button
                  key={idx}
                  title={item.label}
                  onClick={() => {
                    if (item.isMapTool) setActiveTool(item.label);
                    if (item.action) item.action();
                  }}
                  className={`grid min-h-[38px] place-items-center rounded-lg px-1 py-2 text-xs font-black shadow ${isActive ? "bg-[#0ea5e9] text-white ring-2 ring-inset ring-sky-300/25" : "bg-[#1f2e4f] text-white hover:bg-[#1b6f8a]"}`}
                >
                  {item.icon}
                </button>
              );
            })}
          </div>

            {selectedSupply && (!selectedSupplies || selectedSupplies.length <= 1) && (
              <div className="mt-3 rounded-xl border border-[#293b67] bg-[#0d1630] p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-black text-white">Objeto seleccionado</h3>
                  <button onClick={() => setSelectedSupply(null)} className="rounded-lg bg-slate-800 px-3 py-1.5 text-[11px] font-black text-slate-300 hover:bg-slate-700 hover:text-white transition">
                    Limpiar
                  </button>
                </div>

                <div className="space-y-3 text-[11px] text-slate-300">
                  {selectedSupply.pipeType ? (
                    <>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Objeto</span> <b className="text-white">Tubería / infraestructura lineal</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Nombre</span> <b className="text-white">{getSelectedRecordLabel(selectedSupply)}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">ID</span> <b className="text-white">{selectedSupply.id}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Tipo de red</span> <b className="text-white">{selectedSupply.pipeType}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Longitud</span> <b className="text-white">{selectedSupply.length ? formatDistance(selectedSupply.length) : '-'}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Estado</span> <b className="text-white">{selectedSupply.estado}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Concesionaria</span> <b className="text-white">{selectedSupply.proyecto}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Calidad</span> <b className="text-white">{selectedSupply.pipeType === 'principal' ? 'Troncal principal' : selectedSupply.pipeType === 'secundaria' ? 'Secundaria' : 'Ramal'}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Clasificación</span> <b className="text-white">{selectedSupply.classification || selectedSupply.clasificacion || '-'}</b></div>
                    </>
                  ) : selectedSupply.objectType === 'Lote / área censal' ? (
                    <>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Objeto</span> <b className="text-white">Lote / área censal</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Nombre</span> <b className="text-white">{getSelectedRecordLabel(selectedSupply)}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">N° de suministro</span> <b className="text-white">{selectedSupply.suministro}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Tipo</span> <b className="text-white">{selectedSupply.tipoSuministro}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Beneficiario</span> <b className="text-white">{selectedSupply.beneficiario}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Estrato</span> <b className="text-white">{selectedSupply.estrato}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Hogares</span> <b className="text-white">{selectedSupply.hogares}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Estado territorial</span> <b className="text-white">{selectedSupply.estado}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Fecha instalación</span> <b className="text-white">{selectedSupply.fechaInstalacion}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5 items-center"><span className="font-bold text-slate-400">Estado instalación</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          selectedSupply.estadoInstalacion === "Conectado" 
                            ? "bg-emerald-500/20 text-emerald-400" 
                            : (selectedSupply.estadoInstalacion === "En construcción" ? "bg-sky-500/20 text-sky-400" : "bg-amber-500/20 text-amber-400")
                        }`}>{selectedSupply.estadoInstalacion}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Tiempo</span> <b className="text-white">{selectedSupply.estadoInstalacion === 'Conectado' ? 'Finalizada' : 'En curso'}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Empresa instaladora</span> <b className="text-white">{selectedSupply.empresaInstaladora}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Servicio eléctrico</span> <b className="text-white">{selectedSupply.servicioElectrico}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Cocina GLP</span> <b className="text-white">{selectedSupply.cocinaGLP}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Tipo combustible</span> <b className="text-white">{selectedSupply.tipoCombustible}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Sexo</span> <b className="text-white">{selectedSupply.sexo}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Liquidación</span> <b className="text-white">S/ {formatMoney(selectedSupply.liquidacion)}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Monto pendiente recaudación</span> <b className="text-white">S/ {formatMoney(selectedSupply.montoPendiente)}</b></div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Objeto</span> <b className="text-white">Vivienda / suministro</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Nombre</span> <b className="text-white">{getSelectedRecordLabel(selectedSupply)}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">N° de suministro</span> <b className="text-white">{selectedSupply.id}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Tipo</span> <b className="text-white">{selectedSupply.tipo}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Beneficiario</span> <b className="text-white">{selectedSupply.beneficiario}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Fecha instalación</span> <b className="text-white">{selectedSupply.fechaInstalacion}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5 items-center"><span className="font-bold text-slate-400">Estado instalación</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${selectedSupply.estado === "Conectado" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>{selectedSupply.estado}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Tiempo</span> <b className="text-white">{selectedSupply.tiempo}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Empresa instaladora</span> <b className="text-white">{selectedSupply.empresa}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Servicio eléctrico</span> <b className="text-white">{selectedSupply.servicioElectrico}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Cocina GLP</span> <b className="text-white">{selectedSupply.cocina}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Tipo combustible</span> <b className="text-white">{selectedSupply.combustible}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Sexo</span> <b className="text-white">{selectedSupply.sexo}</b></div>
                      <div className="flex justify-between border-b border-slate-800 pb-1.5"><span className="font-bold text-slate-400">Liquidación</span> <b className="text-white">S/ {formatMoney(selectedSupply.liquidacion)}</b></div>
                    </>
                  )}
                </div>
              </div>
            )}
        </div>

        {!areaStats && selectedSupplySummary?.total > 1 && (
          <div className="mt-4 space-y-3">
            {/* Encabezado informativo */}
            <div className="rounded-2xl border border-[#293b67] bg-[#0d1630] p-3">
              <p className="text-[11px] text-slate-300 space-y-1">
                <span className="block"><span className="font-black text-slate-400">Origen:</span> Dedo de selección</span>
                <span className="block"><span className="font-black text-slate-400">Área de selección:</span> Objetos individuales seleccionados</span>
                <span className="block"><span className="font-black text-slate-400">Registros seleccionados:</span> {selectedSupplySummary.total}</span>
                <span className="block"><span className="font-black text-slate-400">Beneficiarios:</span> {selectedSupplySummary.beneficiarios}</span>
                <span className="block"><span className="font-black text-slate-400">Liquidaciones:</span> S/ {formatMoney(selectedSupplySummary.liquidacion)}</span>
                <span className="block"><span className="font-black text-slate-400">Total morosidad:</span> S/ {formatMoney(selectedSupplySummary.pendiente || 0)}</span>
              </p>
            </div>

            {/* Sección de objetos seleccionados */}
            <div className="rounded-2xl border border-[#293b67] bg-transparent p-1">
              <div className="mb-4 rounded-xl border border-[#293b67] bg-[#0d1630] p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-black text-white">Objetos seleccionados ({selectedSupplySummary.total})</h3>
                  <button onClick={() => { setSelectedSupply(null); setSelectedSupplies([]); }} className="rounded-lg bg-slate-800 px-3 py-1.5 text-[11px] font-black text-slate-300 hover:bg-slate-700 hover:text-white transition">
                    Limpiar
                  </button>
                </div>
                <p className="mb-5 text-[11px] font-bold text-slate-400">
                  Selección múltiple activa. Use Ctrl + clic para agregar o retirar elementos del conjunto (viviendas, lotes, tuberías).
                </p>

                <div className="mb-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-800/60 p-2">
                    <span className="block text-[10px] font-black uppercase text-slate-400">Suministros / lotes</span>
                    <b className="mt-1 block text-base text-white">{selectedSupplySummary.total}</b>
                  </div>
                  <div className="rounded-lg bg-slate-800/60 p-2">
                    <span className="block text-[10px] font-black uppercase text-slate-400">Beneficiarios</span>
                    <b className="mt-1 block text-base text-white">{selectedSupplySummary.beneficiarios}</b>
                  </div>
                  <div className="rounded-lg bg-slate-800/60 p-2">
                    <span className="block text-[10px] font-black uppercase text-slate-400">Conectados</span>
                    <b className="mt-1 block text-base text-white">{selectedSupplySummary.conectados}</b>
                  </div>
                  <div className="rounded-lg bg-slate-800/60 p-2">
                    <span className="block text-[10px] font-black uppercase text-slate-400">Liquidación</span>
                    <b className="mt-1 block text-sm text-white">S/ {formatMoney(selectedSupplySummary.liquidacion)}</b>
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedSupplies?.map((rec, i) => (
                    <div key={`${rec.id}-${i}`} className="rounded-lg border border-slate-700/50 bg-[#17233f] p-2">
                      <b className="block text-[11px] font-black text-white">{getSelectedRecordLabel(rec)}</b>
                      <span className="block mt-0.5 text-[10px] text-slate-400">
                        {rec.objectType || rec.tipo} · {rec.estadoInstalacion || rec.estado} · S/ {formatMoney(rec.liquidacion || 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {areaStats && (
          <div className="mt-4 rounded-2xl border border-[#293b67] bg-transparent p-1">
            <div className="mb-4 text-xs text-slate-300 space-y-1">
              <p><span className="font-bold text-slate-500">Origen:</span> Utilitario GIS</p>
              <p><span className="font-bold text-slate-500">Área de selección:</span> {areaStats.title}</p>
              <p><span className="font-bold text-slate-500">Registros encontrados:</span> {areaStats.total}</p>
              <p><span className="font-bold text-slate-500">Beneficiarios:</span> {areaStats.beneficiarios}</p>
              <p><span className="font-bold text-slate-500">Liquidaciones:</span> S/ {formatMoney(areaStats.liquidacion)}</p>
              <p><span className="font-bold text-slate-500">Total morosidad:</span> S/ {formatMoney(areaStats.pendiente)}</p>
            </div>

            <div className="rounded-xl border border-slate-700/50 bg-[#111a31] p-3 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black text-white">Información de la selección</h3>
                <button onClick={() => setAreaStats(null)} className="rounded-lg bg-slate-800 px-3 py-1.5 text-[11px] font-black text-slate-300 hover:bg-slate-700 hover:text-white transition">
                  Limpiar
                </button>
              </div>
              <p className="mb-4 text-[11px] text-slate-400">
                Selección por {areaStats.type} · {areaStats.total} suministros encontrados. Se muestra la información estadística y las características principales.
              </p>

              <div className="mb-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-800/60 p-2">
                  <span className="block text-[10px] font-black uppercase text-slate-400">Suministros</span>
                  <b className="mt-1 block text-base text-white">{areaStats.total}</b>
                </div>
                <div className="rounded-lg bg-slate-800/60 p-2">
                  <span className="block text-[10px] font-black uppercase text-slate-400">Beneficiarios</span>
                  <b className="mt-1 block text-base text-white">{areaStats.beneficiarios}</b>
                </div>
                <div className="rounded-lg bg-slate-800/60 p-2">
                  <span className="block text-[10px] font-black uppercase text-slate-400">Conectados</span>
                  <b className="mt-1 block text-base text-white">{areaStats.conectados}</b>
                </div>
                <div className="rounded-lg bg-slate-800/60 p-2">
                  <span className="block text-[10px] font-black uppercase text-slate-400">En construcción</span>
                  <b className="mt-1 block text-base text-white">{areaStats.construccion}</b>
                </div>
                <div className="rounded-lg bg-slate-800/60 p-2">
                  <span className="block text-[10px] font-black uppercase text-slate-400">Liquidaciones</span>
                  <b className="mt-1 block text-sm text-white">S/ {formatMoney(areaStats.liquidacion)}</b>
                </div>
                <div className="rounded-lg bg-slate-800/60 p-2">
                  <span className="block text-[10px] font-black uppercase text-slate-400">Morosidad</span>
                  <b className="mt-1 block text-sm text-white">S/ {formatMoney(areaStats.pendiente)}</b>
                </div>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {areaStats.records?.map((rec, i) => (
                  <div key={i} className="rounded-lg border border-slate-700/50 bg-[#17233f] p-2">
                    <b className="block text-[11px] font-black text-white">{rec.id}</b>
                    <span className="block mt-0.5 text-[10px] text-slate-400">
                      {rec.objectType || rec.tipo} · {rec.estadoInstalacion || rec.estado} {rec.pipeType ? `· ${rec.pipeType}` : ''} {rec.length ? `· ${formatDistance(rec.length)}` : ''} {rec.pendiente ? `· S/ ${rec.pendiente} pdte.` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!areaStats && !selectedSupply && (
          <div className="mt-4 space-y-2.5 text-xs font-bold text-slate-200">
            <p><span className="text-slate-400">Código:</span> {selectedProject.id}</p>
            <p><span className="text-slate-400">Tipo:</span> {selectedProject.tipo}</p>
            <p><span className="text-slate-400">Área:</span> {selectedProject.area}</p>
            <p><span className="text-slate-400">Beneficiarios:</span> {selectedProject.beneficiarios}</p>
            <p><span className="text-slate-400">Líder:</span> {selectedProject.lider}</p>
            <p><span className="text-slate-400">Responsables:</span> {selectedProject.responsables.join(", ")}</p>
          </div>
        )}

        {!areaStats && !selectedSupply && <EvidenceUploader />}

        {(areaStats || selectedSupplySummary) && (() => {
          const stats = areaStats || selectedSupplySummary;
          return (
            <>
              <div className="mt-5 rounded-2xl border border-[#293b67] bg-[#0d1630] p-5 shadow-inner">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-black text-white capitalize">
                    {stats.type === "objeto seleccionado" ? "Resumen objeto seleccionado" :
                      stats.type === "selección múltiple" ? "Resumen selección múltiple" :
                        `Selección por ${stats.type}`}
                  </h3>
                </div>
                <p className="mb-4 text-xs font-bold text-slate-400">
                  {areaStats || (selectedSupply && selectedSupply.objectType === 'Lote / área censal')
                    ? "Estadística calculada con los suministros ubicados dentro del área circunscrita."
                    : "Estadística calculada con los suministros seleccionados manualmente."}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="rounded-xl border border-[#293b67] bg-[#111a31] p-3">
                    <span className="block text-[11px] font-black text-slate-400">Suministros</span>
                    <b className="mt-1 block text-xl text-white">{stats.total}</b>
                  </div>
                  <div className="rounded-xl border border-[#293b67] bg-[#111a31] p-3">
                    <span className="block text-[11px] font-black text-slate-400">Conectados</span>
                    <b className="mt-1 block text-xl text-white">{stats.conectados}</b>
                  </div>
                  <div className="rounded-xl border border-[#293b67] bg-[#111a31] p-3">
                    <span className="block text-[11px] font-black text-slate-400">En construcción</span>
                    <b className="mt-1 block text-xl text-white">{stats.construccion}</b>
                  </div>
                  <div className="rounded-xl border border-[#293b67] bg-[#111a31] p-3">
                    <span className="block text-[11px] font-black text-slate-400">Penalizados</span>
                    <b className="mt-1 block text-xl text-white">{stats.penalizados || 0}</b>
                  </div>
                  <div className="rounded-xl border border-[#293b67] bg-[#111a31] p-3">
                    <span className="block text-[11px] font-black text-slate-400">Beneficiarios</span>
                    <b className="mt-1 block text-xl text-white">{stats.beneficiarios}</b>
                  </div>
                </div>

                <div className="space-y-3 mb-5">
                  <div className="flex items-center justify-between rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3">
                    <span className="text-[11px] font-black text-slate-400">Total liquidaciones</span>
                    <b className="text-lg text-cyan-300">S/ {formatMoney(stats.liquidacion)}</b>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3">
                    <span className="text-[11px] font-black text-slate-400">Total morosidad</span>
                    <b className="text-lg text-cyan-300">S/ {formatMoney(stats.pendiente)}</b>
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-700/50 pt-5">
                  {[
                    { label: "Suministros", value: stats.total, max: stats.total, color: "bg-cyan-400" },
                    { label: "Conectados", value: stats.conectados, max: stats.total, color: "bg-emerald-400" },
                    { label: "Construcción", value: stats.construccion, max: stats.total, color: "bg-emerald-400/80" },
                    { label: "Penalizados", value: stats.penalizados || 0, max: stats.total, color: "bg-emerald-300" },
                    { label: "Beneficiarios", value: stats.beneficiarios, max: stats.total, color: "bg-emerald-400" },
                  ].map((bar, i) => (
                    <div key={i} className="flex items-center text-xs font-black">
                      <span className="w-24 text-slate-300">{bar.label}</span>
                      <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden mx-3">
                        <div className={`h-full ${bar.color}`} style={{ width: `${bar.max > 0 ? (bar.value / bar.max) * 100 : 0}%` }}></div>
                      </div>
                      <span className="w-6 text-right text-white">{bar.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Button Group */}
              <div className="mt-5 grid grid-cols-2 gap-2">
                {["Servicio eléctrico", "Cocina GLP", "Tipo combustible", "Estado beneficiario", "Sexo", "Beneficiarios"].map((btn, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDonutFilter(btn)}
                    className={`py-2 px-2 text-[10px] font-black rounded-xl transition shadow-sm ${activeDonutFilter === btn
                        ? "bg-[#3b82f6] text-white border border-white"
                        : "bg-[#293b67]/40 text-slate-100 border border-transparent hover:bg-[#293b67]/80"
                      }`}
                  >
                    {btn}
                  </button>
                ))}
              </div>

              {/* Doughnut Chart Section */}
              {donutData && (
                <div className="mt-4 rounded-2xl border border-slate-700/50 bg-[#111a31] p-5 shadow-sm">
                  <h3 className="text-[13px] font-black text-white">Estadística • {donutData.title}</h3>
                  <p className="text-[11px] font-bold text-slate-400 mb-6">Fuente: {areaStats ? "Área seleccionada" : "Objetos seleccionados"}</p>

                  <div className="relative w-40 h-40 mx-auto mb-6">
                    <div className="absolute inset-0 rounded-full" style={{
                      background: `conic-gradient(#38bdf8 0% ${donutData.percent}%, #4ade80 ${donutData.percent}% 100%)`
                    }}></div>
                    <div className="absolute inset-5 rounded-full bg-[#111a31] flex flex-col items-center justify-center">
                      <span className="text-[11px] text-white">Total</span>
                      <span className="text-3xl font-black text-white leading-none">{donutData.leftValue + donutData.rightValue}</span>
                    </div>
                  </div>

                  <div className="flex justify-center gap-4 text-[11px] font-black mb-6">
                    <div className="flex items-center gap-1.5 text-cyan-200">
                      <div className="w-2.5 h-2.5 bg-[#38bdf8]"></div>
                      {donutData.leftLabel} ({donutData.leftValue})
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-300">
                      <div className="w-2.5 h-2.5 bg-[#4ade80]"></div>
                      {donutData.rightLabel} ({donutData.rightValue})
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 pt-2 pb-2">
                    <button onClick={onOpenCompare} className="rounded-xl bg-cyan-500 px-4 py-3 text-sm font-black text-white shadow hover:bg-cyan-400">Comparar índices</button>
                    <button onClick={onOpenProfile} className="rounded-xl bg-slate-800 px-4 py-3 text-sm font-black text-white shadow hover:bg-slate-700">Ver perfil</button>
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={() => {
                        const records = stats?.records || selectedSupplies || (selectedSupply ? [selectedSupply] : []);
                        if (onExportSelection) onExportSelection(records);
                      }}
                      className="mt-4 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-black text-white shadow hover:bg-emerald-500"
                    >
                      📊 Exportar selección en Excel
                    </button>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </div>
    </aside>
  );
}

function CreateProjectModal({ open, onClose, onSave, initialData = null, mode = "create" }) {
  const baseForm = {
    id: "FISE-2026-004",
    nombre: "Red de Gas Natural - Sector 010101",
    lider: "",
    responsables: "",
    departamento: "Lima",
    provincia: "Lima",
    distrito: "Magdalena",
    tipo: "Masificación de gas FISE",
    estado: "En evaluación",
    beneficiarios: 0,
    area: "-",
  };

  const [form, setForm] = useState(baseForm);

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      setForm({
        ...baseForm,
        ...initialData,
        responsables: Array.isArray(initialData.responsables)
          ? initialData.responsables.join(", ")
          : initialData.responsables || "",
      });
    } else {
      setForm(baseForm);
    }
  }, [open, initialData]);

  if (!open) return null;

  const change = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      beneficiarios: Number(form.beneficiarios || 0),
      responsables: String(form.responsables || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    });
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-6 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-6xl rounded-3xl border border-[#293b67] bg-[#22304f] p-7 shadow-2xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white">{mode === "edit" ? "Modificar proyecto" : "Crear proyecto"}</h2>
            <p className="mt-1 text-sm font-semibold text-slate-400">Bandeja mínima para masificación de gas FISE.</p>
          </div>
          <div className="flex gap-3">
            <button type="button" className="rounded-xl bg-[#111a31] px-5 py-3 text-sm font-black text-white hover:bg-slate-800">⇩ Descargar formato masivo</button>
            <button type="button" className="rounded-xl bg-[#111a31] px-5 py-3 text-sm font-black text-white hover:bg-slate-800">⇧ Generar masivos</button>
            <button type="button" onClick={onClose} className="rounded-xl bg-red-500/15 px-5 py-3 text-sm font-black text-red-200 hover:bg-red-500/25">Cerrar</button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Field label="Código de proyecto" value={form.id} onChange={(v) => change("id", v)} required />
          <Field label="Nombre del proyecto" value={form.nombre} onChange={(v) => change("nombre", v)} required />
          <Field label="Responsable líder" value={form.lider} onChange={(v) => change("lider", v)} placeholder="Nombre y apellido" required />
          <Field label="Responsables" value={form.responsables} onChange={(v) => change("responsables", v)} placeholder="Separar por coma" required />
          <Field label="Departamento" value={form.departamento} onChange={(v) => change("departamento", v)} />
          <Field label="Provincia" value={form.provincia} onChange={(v) => change("provincia", v)} />
          <Field label="Distrito" value={form.distrito} onChange={(v) => change("distrito", v)} />
          <SelectField label="Tipo de proyecto" value={form.tipo} onChange={(v) => change("tipo", v)} options={["Masificación de gas FISE", "Servicio GLP", "Conversión energética", "Validación de beneficiarios"]} />
          <SelectField label="Estado" value={form.estado} onChange={(v) => change("estado", v)} options={["En evaluación", "Aprobado", "Observado", "En campo"]} />
          <Field label="Beneficiarios estimados" value={form.beneficiarios} onChange={(v) => change("beneficiarios", v)} type="number" />
          <Field label="Área de influencia" value={form.area} onChange={(v) => change("area", v)} placeholder="Ej. 0.21 ha" />
          <Field label="Ubigeo" value="010101" onChange={() => { }} />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-600/40 pt-5">
          <p className="max-w-2xl text-sm text-slate-400">Luego de guardar, el proyecto aparece en la bandeja y se puede seleccionar para visualizar su ficha, mapa, indicadores y herramientas de validación.</p>
          <button className="rounded-xl bg-[#1b6f8a] px-8 py-4 text-sm font-black uppercase tracking-wide text-white shadow-lg hover:bg-cyan-700">
            {mode === "edit" ? "Actualizar proyecto" : "Guardar en bandeja"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, required, type = "text" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-400">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-4 text-sm font-bold text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-cyan-300"
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-4 text-sm font-bold text-slate-100 outline-none transition focus:border-cyan-300"
      >
        {options.map((op) => (
          <option key={op}>{op}</option>
        ))}
      </select>
    </label>
  );
}

function DeleteProjectModal({ open, onClose, onConfirm, project }) {
  if (!open || !project) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-red-400/30 bg-[#17233f] p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white">Eliminar proyecto</h2>
            <p className="mt-2 text-sm font-semibold text-slate-400">
              Esta acción retirará el proyecto de la bandeja y del menú lateral.
            </p>
          </div>
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-red-500/10 text-2xl">🗑</div>
        </div>

        <div className="mt-6 rounded-2xl border border-[#293b67] bg-[#0d1630] p-4">
          <p className="text-sm font-bold text-slate-300">¿Realmente quieres eliminar este proyecto?</p>
          <p className="mt-3 text-lg font-black text-white">{project.nombre}</p>
          <p className="mt-1 text-sm font-semibold text-cyan-300">{project.id}</p>
        </div>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-5 py-3 text-sm font-black text-slate-200 hover:bg-slate-700"
          >
            No, cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-red-500 px-5 py-3 text-sm font-black text-white hover:bg-red-600"
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

function UploadLayersModal({ open, onClose, onAddLayer }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [layerName, setLayerName] = useState("");

  if (!open) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setError("");
    setSelectedFile(null);
    setLayerName("");

    if (!file) return;

    const allowed = ["gpx", "geojson", "json"];
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!allowed.includes(extension || "")) {
      setError("Formato no permitido. Solo se aceptan archivos GPX, GEOJSON o JSON.");
      return;
    }

    setSelectedFile(file);
    setLayerName(file.name.replace(/\.(gpx|geojson|json)$/i, ""));
  };

  const save = () => {
    if (!selectedFile) {
      setError("Selecciona un archivo antes de guardar la actualización.");
      return;
    }

    onAddLayer({
      name: layerName || selectedFile.name,
      fileName: selectedFile.name,
      type: selectedFile.name.split(".").pop()?.toUpperCase(),
      uploadedAt: new Date().toLocaleString(),
    });

    setSelectedFile(null);
    setLayerName("");
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl border border-[#293b67] bg-[#17233f] p-7 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white">Actualizar capas</h2>
            <p className="mt-1 text-sm font-semibold text-slate-400">Carga de archivos GPX / GeoJSON para capas territoriales FISE.</p>
          </div>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-700 text-xl text-white hover:bg-red-500/40">×</button>
        </div>

        <div className="rounded-2xl border border-dashed border-cyan-400/50 bg-[#111a31] p-6">
          <label className="block cursor-pointer rounded-xl bg-[#1b6f8a] px-5 py-5 text-center text-sm font-black uppercase tracking-wide text-white hover:bg-cyan-700">
            Seleccionar archivo GPX / GEOJSON
            <input type="file" accept=".gpx,.geojson,.json,application/geo+json,application/json" className="hidden" onChange={handleFileChange} />
          </label>

          <div className="mt-4 rounded-xl bg-slate-900/60 p-4 text-sm text-slate-300">
            {selectedFile ? (
              <div className="space-y-3">
                <p><span className="font-black text-cyan-300">Archivo cargado:</span> {selectedFile.name}</p>
                <p><span className="font-black text-cyan-300">Tipo:</span> {selectedFile.name.split(".").pop()?.toUpperCase()}</p>
                <label className="block">
                  <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Nombre de capa</span>
                  <input value={layerName} onChange={(e) => setLayerName(e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#09101f] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" />
                </label>
              </div>
            ) : (
              <p>No se ha seleccionado ningún archivo.</p>
            )}
          </div>

          {error && <p className="mt-3 rounded-xl bg-red-500/15 px-4 py-3 text-sm font-bold text-red-200">{error}</p>}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-700/60 bg-[#0d1630] p-4 text-sm text-slate-300">
          <p className="font-black text-white">Validaciones consideradas:</p>
          <p className="mt-1">Formato permitido, nombre de capa, registro de actualización y visualización simulada sobre el mapa.</p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-xl bg-slate-700 px-5 py-3 text-sm font-black text-white hover:bg-slate-600">Cancelar</button>
          <button onClick={save} className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-black text-white hover:bg-cyan-400">Guardar actualización</button>
        </div>
      </div>
    </div>
  );
}

function WeatherModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-3xl border border-[#293b67] bg-[#17233f] p-7 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white">Meteorología</h2>
            <p className="mt-1 text-sm font-semibold text-slate-400">Condiciones referenciales para la zona del proyecto.</p>
          </div>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-700 text-xl text-white hover:bg-red-500/40">×</button>
        </div>

        <div className="grid gap-4">
          <div className="rounded-xl bg-[#111a31] p-4 text-slate-200"><p className="font-black text-cyan-300">Temperatura</p><p className="text-2xl font-black">21°C</p></div>
          <div className="rounded-xl bg-[#111a31] p-4 text-slate-200"><p className="font-black text-cyan-300">Humedad</p><p className="text-2xl font-black">68%</p></div>
          <div className="rounded-xl bg-[#111a31] p-4 text-slate-200"><p className="font-black text-cyan-300">Probabilidad de lluvia</p><p className="text-2xl font-black">15%</p></div>
          <div className="rounded-xl bg-[#111a31] p-4 text-slate-200"><p className="font-black text-cyan-300">Viento</p><p className="text-2xl font-black">9 km/h</p></div>
        </div>
      </div>
    </div>
  );
}

function CompareModal({ open, onClose, selectedLayer, uploadedLayers }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-6 backdrop-blur-sm">
      <div className="relative h-[82vh] w-full max-w-7xl overflow-hidden rounded-3xl border border-[#293b67] bg-[#09101f] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#293b67] bg-[#0b1328] px-7 py-5">
          <h2 className="text-2xl font-black text-white">Comparación de índices</h2>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-700 text-xl font-black text-slate-200 hover:bg-red-500/40">×</button>
        </div>
        <div className="relative h-full">
          <FakeSatelliteMap fullMap selectedLayer={selectedLayer} uploadedLayers={uploadedLayers} />
          <div className="absolute left-8 top-8 rounded-none border-2 border-slate-900 bg-[#1b6f8a] px-16 py-8 text-3xl font-light text-white shadow-xl">Tipo de comparación</div>
          <div className="absolute left-8 top-36 w-72 rounded-xl bg-slate-950/75 p-4 text-white backdrop-blur">
            <p className="mb-2 font-black">NDVI: 2026-01-02 (50.0%)</p>
            <select className="w-full rounded-lg bg-[#111a31] p-3"><option>2026-01-02 (50.0%)</option></select>
            <MiniTable />
          </div>
          <div className="absolute right-8 top-36 w-72 rounded-xl bg-slate-950/75 p-4 text-white backdrop-blur">
            <p className="mb-2 font-black">NDVI: 2025-12-10 (40.0%)</p>
            <select className="w-full rounded-lg bg-[#111a31] p-3"><option>2025-12-10 (40.0%)</option></select>
            <MiniTable />
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-56 bg-black/70 p-5 text-white backdrop-blur">
            <p className="text-lg font-black">Evolución temporal de índices</p>
            <div className="mt-4 h-32 rounded-xl border border-slate-600/50 bg-[linear-gradient(to_right,rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:80px_32px]">
              <div className="relative h-full">
                <div className="absolute left-8 right-8 top-[42%] h-1 rounded bg-cyan-400" />
                <div className="absolute left-8 right-8 top-[56%] h-1 rounded bg-emerald-400" />
                <div className="absolute left-8 right-8 top-[28%] h-1 rounded bg-amber-400" />
              </div>
            </div>
          </div>
          <div className="absolute bottom-[-5px] left-8 rounded-none border-2 border-slate-900 bg-[#1b6f8a] px-28 py-8 text-3xl font-light text-white shadow-xl">Fechas</div>
        </div>
      </div>
    </div>
  );
}

function MiniTable() {
  return (
    <table className="mt-4 w-full text-left text-xs font-bold text-slate-200">
      <thead><tr className="text-slate-400"><th>Nivel</th><th>Área</th><th>%</th></tr></thead>
      <tbody>
        {[1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2].map((n, idx) => (
          <tr key={n} className="border-t border-white/10">
            <td><span className={`mr-2 inline-block h-2 w-2 rounded-full ${idx < 3 ? 'bg-emerald-400' : idx < 6 ? 'bg-amber-300' : 'bg-red-400'}`} />{n}</td>
            <td>{idx > 6 ? '0.02 ha' : '0 ha'}</td>
            <td>{idx > 6 ? '19.78%' : '0%'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LiquidacionesModal({ open, onClose, project }) {
  const [meta, setMeta] = useState({
    codigoProyecto: "",
    codigoMalla: "PPEO-25-0594 CL-SECTOR-000100-MALLA-000",
    concesion: "LIMA Y CALLAO",
    fecha: new Date().toISOString().slice(0, 10),
    porcentajeParcial: 60,
  });

  const [items, setItems] = useState([
    {
      codigoVNR: "010210010101",
      partida: "Tubería de Polietileno de 200 mm Alta Densidad Terreno Normal Pavimento Afirmado",
      unidad: "m",
      cantidad: 94.37,
      costoUnitario: 123.17185,
    },
    {
      codigoVNR: "010210010102",
      partida: "Tubería de Polietileno de 200 mm Alta Densidad Terreno Normal Pavimento Flexible",
      unidad: "m",
      cantidad: 364.7,
      costoUnitario: 150.89658,
    },
    {
      codigoVNR: "010210010401",
      partida: "Tubería de Polietileno de 200 mm Alta Densidad Terreno Rocoso Pavimento Afirmado",
      unidad: "m",
      cantidad: 397.33,
      costoUnitario: 178.91137,
    },
    {
      codigoVNR: "040210010401",
      partida: "Válvula de Polietileno de 200mm de Alta densidad de 5 bar de tipo Bola",
      unidad: "und",
      cantidad: 1,
      costoUnitario: 1086.02552,
    },
  ]);

  const [excelFile, setExcelFile] = useState(null);
  const [excelError, setExcelError] = useState("");

  useEffect(() => {
    if (open && project?.id) {
      setMeta((prev) => ({ ...prev, codigoProyecto: project.id }));
    }
  }, [open, project?.id]);

  if (!open) return null;

  const updateMeta = (key, value) => setMeta((prev) => ({ ...prev, [key]: value }));

  const updateItem = (index, key, value) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [key]: key === "cantidad" || key === "costoUnitario" ? Number(value) : value }
          : item
      )
    );
  };

  const handleExcelUpload = (event) => {
    const file = event.target.files?.[0];
    setExcelError("");
    setExcelFile(null);

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowed = ["xls", "xlsx"];

    if (!allowed.includes(extension || "")) {
      setExcelError("Formato no permitido. Solo se aceptan los dos formatos Excel: .xls y .xlsx.");
      event.target.value = "";
      return;
    }

    setExcelFile({
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toLocaleString(),
    });
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { codigoVNR: "", partida: "", unidad: "m", cantidad: 0, costoUnitario: 0 },
    ]);
  };

  const removeItem = (index) => setItems((prev) => prev.filter((_, i) => i !== index));

  const subtotal = items.reduce((acc, item) => acc + Number(item.cantidad || 0) * Number(item.costoUnitario || 0), 0);
  const igv = subtotal * 0.18;
  const totalConIgv = subtotal + igv;
  const liquidacionParcial = totalConIgv * (Number(meta.porcentajeParcial || 0) / 100);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-6 backdrop-blur-sm">
      <div className="h-[90vh] w-full max-w-7xl overflow-auto rounded-3xl border border-[#293b67] bg-[#17233f] p-7 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white">Liquidaciones</h2>
            <p className="mt-1 text-sm font-semibold text-slate-400">Liquidación de inversiones en bienes de capital con recursos FISE.</p>
          </div>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-700 text-xl text-white hover:bg-red-500/40">×</button>
        </div>

        <div className="rounded-2xl border border-[#293b67] bg-[#0d1630] p-5">
          <div className="text-center">
            <p className="text-sm font-black uppercase tracking-wide text-slate-200">ANEXO 1: LIQUIDACIÓN DE LAS INVERSIONES EN BIENES DE CAPITAL CON RECURSOS DEL FISE</p>
            <p className="mt-2 text-lg font-black text-white">PARA EL SUMINISTRO DE GAS NATURAL DE USUARIOS RESIDENCIALES EN LA CONCESIÓN DE</p>
            <p className="text-lg font-black text-cyan-300">{meta.concesion}</p>
            <p className="mt-3 text-sm font-bold text-slate-300">Reporte de Transferencia – Malla Código N° {meta.codigoMalla}</p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
            <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Código de proyecto</span><input value={meta.codigoProyecto} onChange={(e) => updateMeta("codigoProyecto", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
            <label className="block md:col-span-2"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Código de malla</span><input value={meta.codigoMalla} onChange={(e) => updateMeta("codigoMalla", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
            <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Concesión</span><input value={meta.concesion} onChange={(e) => updateMeta("concesion", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
            <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Fecha</span><input type="date" value={meta.fecha} onChange={(e) => updateMeta("fecha", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
            <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">% Liquidación parcial</span><input type="number" value={meta.porcentajeParcial} onChange={(e) => updateMeta("porcentajeParcial", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black text-white">Reporte de Proyecto – Código N° {meta.codigoProyecto || "----"}</h3>
            {excelFile && (
              <p className="mt-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-200">
                Excel cargado: {excelFile.name} · {(excelFile.size / 1024).toFixed(1)} KB · {excelFile.uploadedAt}
              </p>
            )}
            {excelError && (
              <p className="mt-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-200">
                {excelError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-black text-emerald-100 transition hover:bg-emerald-500/25">
              📊 Subir Excel (.xls / .xlsx)
              <input
                type="file"
                accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="hidden"
                onChange={handleExcelUpload}
              />
            </label>
            <button onClick={addItem} className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-black text-white hover:bg-cyan-400">+ Agregar partida</button>
          </div>
        </div>

        <div className="mt-4 overflow-auto rounded-2xl border border-[#293b67]">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#1b6f8a] text-white">
              <tr>
                <th className="px-3 py-3">Código del VNR</th>
                <th className="px-3 py-3">Partida</th>
                <th className="px-3 py-3">Unidad</th>
                <th className="px-3 py-3">Cantidad</th>
                <th className="px-3 py-3">Costo Unitario (US$)</th>
                <th className="px-3 py-3">Monto Parcial (US$)</th>
                <th className="px-3 py-3">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 bg-[#17233f]">
              {items.map((item, index) => {
                const montoParcial = Number(item.cantidad || 0) * Number(item.costoUnitario || 0);
                return (
                  <tr key={index}>
                    <td className="px-3 py-3 align-top"><input value={item.codigoVNR} onChange={(e) => updateItem(index, "codigoVNR", e.target.value)} className="w-[150px] rounded-lg border border-[#293b67] bg-[#111a31] px-3 py-2 text-white outline-none" /></td>
                    <td className="px-3 py-3 align-top"><textarea value={item.partida} onChange={(e) => updateItem(index, "partida", e.target.value)} rows={3} className="w-[420px] rounded-lg border border-[#293b67] bg-[#111a31] px-3 py-2 text-white outline-none" /></td>
                    <td className="px-3 py-3 align-top"><input value={item.unidad} onChange={(e) => updateItem(index, "unidad", e.target.value)} className="w-[70px] rounded-lg border border-[#293b67] bg-[#111a31] px-3 py-2 text-white outline-none" /></td>
                    <td className="px-3 py-3 align-top"><input type="number" step="0.01" value={item.cantidad} onChange={(e) => updateItem(index, "cantidad", e.target.value)} className="w-[110px] rounded-lg border border-[#293b67] bg-[#111a31] px-3 py-2 text-white outline-none" /></td>
                    <td className="px-3 py-3 align-top"><input type="number" step="0.000001" value={item.costoUnitario} onChange={(e) => updateItem(index, "costoUnitario", e.target.value)} className="w-[140px] rounded-lg border border-[#293b67] bg-[#111a31] px-3 py-2 text-white outline-none" /></td>
                    <td className="px-3 py-3 align-top font-black text-cyan-200">{formatMoney(montoParcial, 6)}</td>
                    <td className="px-3 py-3 align-top"><button onClick={() => removeItem(index)} className="rounded-lg bg-red-500/15 px-3 py-2 text-xs font-black text-red-200 hover:bg-red-500/25">Eliminar</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_420px]">
          <div className="rounded-2xl border border-[#293b67] bg-[#0d1630] p-5">
            <p className="text-sm font-black uppercase tracking-wide text-cyan-300">Observaciones / validación</p>
            <textarea rows={8} placeholder="Registrar observaciones de la liquidación, validación técnica, sustento o comentarios..." className="mt-4 w-full rounded-2xl border border-[#293b67] bg-[#111a31] px-4 py-4 text-white outline-none placeholder:text-slate-600" />
          </div>

          <div className="rounded-2xl border border-[#293b67] bg-[#0d1630] p-5">
            <h4 className="mb-4 text-lg font-black text-white">Resumen de liquidación</h4>
            <div className="overflow-hidden rounded-xl border border-[#293b67]">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-700/60">
                  <tr className="bg-[#17233f]"><td className="px-4 py-3 font-black text-slate-200">TOTAL SIN RETENCIÓN</td><td className="px-4 py-3 text-right font-black text-cyan-200">{formatMoney(subtotal, 6)}</td></tr>
                  <tr className="bg-[#111a31]"><td className="px-4 py-3 font-black text-slate-200">IGV (18%)</td><td className="px-4 py-3 text-right font-black text-cyan-200">{formatMoney(igv, 6)}</td></tr>
                  <tr className="bg-[#17233f]"><td className="px-4 py-3 font-black text-slate-200">TOTAL CON IGV</td><td className="px-4 py-3 text-right font-black text-cyan-200">{formatMoney(totalConIgv, 6)}</td></tr>
                  <tr className="bg-[#111a31]"><td className="px-4 py-3 font-black text-slate-200">Total Monto a Transferir al Concesionario</td><td className="px-4 py-3 text-right font-black text-cyan-200">{formatMoney(totalConIgv, 6)}</td></tr>
                  <tr className="bg-[#17233f]"><td className="px-4 py-3 font-black text-slate-200">Liquidación Parcial ({meta.porcentajeParcial}%)</td><td className="px-4 py-3 text-right text-xl font-black text-emerald-300">{formatMoney(liquidacionParcial, 2)}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button className="rounded-xl bg-slate-700 px-4 py-3 text-sm font-black text-white hover:bg-slate-600">Guardar borrador</button>
              <button className="rounded-xl bg-cyan-500 px-4 py-3 text-sm font-black text-white hover:bg-cyan-400">Generar liquidación</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InformeTecnicoModal({ open, onClose, project, onRegisterDocument }) {
  const fechaActual = new Date().toISOString().slice(0, 10);
  const [doc, setDoc] = useState({
    tipo: "Informe Técnico Legal",
    numeroInforme: "0218-2026/FISE",
    numeroResolucion: "0106-2026-FISE",
    destinatario: "Director Ejecutivo – FISE",
    remitentes: "Analista Técnico – FISE; Especialista Técnico – FISE; Coordinador de Masificación de Gas Natural – FISE; Coordinador de Finanzas – FISE; Especialista Legal – FISE",
    asunto: "Liquidación Parcial FISE - Redes para Concesionario Gas Natural de Lima y Callao S.A.",
    referencia: "Expediente N° I-10512-2024",
    lugarFecha: `San Borja, ${fechaActual}`,
    concesionario: "Gas Natural de Lima y Callao S.A.",
    convenio: "Convenio para ejecutar las inversiones en bienes de capital con recursos del FISE para el suministro de gas natural de usuarios residenciales",
    monto: "US$ 98,291.11",
    malla: "PPE0-25-0594 CIE-SECTOR-000100-MALLA-000",
    objetivo: "Elaborar y sustentar la Liquidación Parcial FISE - Redes correspondiente al proyecto seleccionado, verificando la consistencia técnica, económica, documental y geoespacial de la información presentada por el concesionario.",
    baseLegal: [
      "2.1 Ley N° 29852, Ley que crea el Sistema de Seguridad Energética en Hidrocarburos y el Fondo de Inclusión Social Energético - FISE.",
      "2.2 Decreto Supremo N° 021-2012-EM, Reglamento de la Ley N° 29852.",
      "2.3 Resolución Vice Ministerial N° 035-2023-MINEM-VMH, que aprueba el procedimiento que regula los desembolsos referidos a proyectos de inversiones en bienes de capital financiados con recursos del FISE.",
      "2.4 Ley N° 32315, que establece medidas para impulsar la masificación del gas natural y modifica aspectos vinculados a la organización del FISE."
    ].join("\n"),
    antecedentes: [
      "3.1 El FISE tiene por finalidad promover el acceso universal a la energía, incluyendo la masificación del uso de gas natural mediante el financiamiento de conexiones, sistemas o medios de distribución.",
      "3.2 El concesionario presentó la solicitud de transferencia y la documentación sustentatoria correspondiente al proyecto seleccionado.",
      "3.3 La información fue registrada y revisada en la plataforma Paulet SATCONTROL, considerando ubicación, área de influencia, beneficiarios, evidencia fotográfica, capas geoespaciales y partidas de liquidación."
    ].join("\n"),
    analisis: [
      "4.1 Se verificó que el proyecto cuenta con código, malla, ubicación, área de influencia, beneficiarios registrados y evidencia mínima obligatoria.",
      "4.2 Se revisó la información de partidas, cantidades, unidades, costos unitarios y montos parciales, conforme al esquema de liquidación FISE - Redes.",
      "4.3 De la revisión técnica y geoespacial, no se advierten observaciones críticas que impidan continuar con el trámite, sin perjuicio de la validación documental final.",
      "4.4 La liquidación parcial se calcula sobre el porcentaje aprobado y considera los montos a transferir al concesionario según la información registrada."
    ].join("\n"),
    conclusiones: [
      "5.1 El concesionario cumplió con presentar la documentación correspondiente para la evaluación de la Liquidación Parcial FISE - Redes.",
      "5.2 La información técnica, económica y geoespacial registrada permite sustentar la aprobación de la liquidación parcial del proyecto.",
      "5.3 El monto referencial a transferir asciende a US$ 98,291.11, sujeto a validación financiera y legal final."
    ].join("\n"),
    recomendaciones: [
      "6.1 Aprobar la Liquidación Parcial FISE - Redes a favor del concesionario, correspondiente al proyecto y malla indicados.",
      "6.2 Disponer la publicación del informe técnico legal y la resolución correspondiente en el portal institucional.",
      "6.3 Instruir al fiduciario para que efectúe la transferencia correspondiente conforme al informe aprobado."
    ].join("\n"),
    visto: "El Informe Técnico Legal que sustenta la Liquidación Parcial FISE - Redes del proyecto seleccionado, correspondiente a inversiones en bienes de capital financiadas con recursos del FISE.",
    considerando: [
      "Que, mediante la Ley N° 29852, se crea el Fondo de Inclusión Social Energético - FISE, destinado, entre otros fines, a la masificación del uso de gas natural.",
      "Que, conforme al procedimiento aplicable, corresponde aprobar la liquidación parcial mediante resolución, siempre que la documentación técnica, económica y legal se encuentre sustentada.",
      "Que, el Informe Técnico Legal recomienda aprobar la Liquidación Parcial FISE - Redes a favor del concesionario por el monto consignado en el informe."
    ].join("\n"),
    articulo1: "Aprobar la Liquidación Parcial FISE - Redes del proyecto indicado, según el monto consignado en el Informe Técnico Legal correspondiente.",
    articulo2: "Disponer la publicación de la presente resolución y del Informe Técnico Legal que forma parte integrante de esta, en el portal institucional del FISE.",
    articulo3: "Remitir oficio de instrucción al fiduciario para que realice la transferencia conforme al informe aprobado.",
  });
  const [savedAt, setSavedAt] = useState("");
  const [signed, setSigned] = useState(false);
  const [sent, setSent] = useState(false);
  const [activePreview, setActivePreview] = useState("informe");

  useEffect(() => {
    if (open && project?.id) {
      setDoc((prev) => ({
        ...prev,
        numeroInforme: `ITL-${project.id}`,
        numeroResolucion: `RD-${project.id}`,
        asunto: `Liquidación Parcial FISE - Redes del proyecto ${project.nombre}`,
        malla: "PPE0-25-0594 CIE-SECTOR-000100-MALLA-000",
        conclusiones: `5.1 El concesionario cumplió con presentar la documentación correspondiente para la evaluación de la Liquidación Parcial FISE - Redes.
5.2 La información técnica, económica y geoespacial registrada permite sustentar la aprobación de la liquidación parcial del proyecto ${project.nombre}.
5.3 El monto referencial a transferir asciende a US$ 98,291.11, sujeto a validación financiera y legal final.`,
      }));
      setSavedAt("");
      setSigned(false);
      setSent(false);
      setActivePreview("informe");
    }
  }, [open, project?.id, project?.nombre]);

  if (!open) return null;

  const updateDoc = (key, value) => setDoc((prev) => ({ ...prev, [key]: value }));

  const buildDocumentRecord = (estado) => ({
    id: `${activePreview}-${Date.now()}`,
    tipo: activePreview === "informe" ? "Informe Técnico Legal" : "Resolución de Dirección Ejecutiva",
    codigo: activePreview === "informe" ? doc.numeroInforme : doc.numeroResolucion,
    asunto: doc.asunto,
    proyecto: project?.nombre || "",
    estado,
    fecha: new Date().toLocaleString(),
    vista: activePreview,
    contenido:
      activePreview === "informe"
        ? {
          destinatario: doc.destinatario,
          remitentes: doc.remitentes,
          asunto: doc.asunto,
          referencia: doc.referencia,
          lugarFecha: doc.lugarFecha,
          objetivo: doc.objetivo,
          baseLegal: doc.baseLegal,
          antecedentes: doc.antecedentes,
          analisis: doc.analisis,
          conclusiones: doc.conclusiones,
          recomendaciones: doc.recomendaciones,
        }
        : {
          asunto: doc.asunto,
          lugarFecha: doc.lugarFecha,
          visto: doc.visto,
          considerando: doc.considerando,
          articulo1: doc.articulo1,
          articulo2: doc.articulo2,
          articulo3: doc.articulo3,
        },
  });

  const saveDoc = () => {
    const stamp = new Date().toLocaleString();
    setSavedAt(stamp);
    onRegisterDocument?.(buildDocumentRecord("Guardado"));
  };

  const signDoc = () => {
    const stamp = new Date().toLocaleString();
    setSavedAt((prev) => prev || stamp);
    setSigned(true);
    onRegisterDocument?.(buildDocumentRecord("Firmado electrónicamente"));
  };

  const sendToTray = () => {
    const stamp = new Date().toLocaleString();
    setSavedAt((prev) => prev || stamp);
    setSent(true);
    onRegisterDocument?.(buildDocumentRecord("Enviado a bandeja"));
  };

  const plainLines = (text) => String(text || "").split("\n").filter(Boolean);

  const exportDoc = () => {
    const informeHtml = `
      <h1>INFORME TÉCNICO LEGAL N° ${doc.numeroInforme}</h1>
      <p><b>A:</b> ${doc.destinatario}</p>
      <p><b>De:</b> ${doc.remitentes}</p>
      <p><b>Asunto:</b> ${doc.asunto}</p>
      <p><b>Referencia:</b> ${doc.referencia}</p>
      <p><b>Fecha:</b> ${doc.lugarFecha}</p>
      <h2>1. OBJETIVO</h2><p>${doc.objetivo}</p>
      <h2>2. BASE LEGAL</h2>${plainLines(doc.baseLegal).map((x) => `<p>${x}</p>`).join("")}
      <h2>3. ANTECEDENTES</h2>${plainLines(doc.antecedentes).map((x) => `<p>${x}</p>`).join("")}
      <h2>4. ANÁLISIS</h2>${plainLines(doc.analisis).map((x) => `<p>${x}</p>`).join("")}
      <h2>5. CONCLUSIONES</h2>${plainLines(doc.conclusiones).map((x) => `<p>${x}</p>`).join("")}
      <h2>6. RECOMENDACIONES</h2>${plainLines(doc.recomendaciones).map((x) => `<p>${x}</p>`).join("")}
    `;
    const resolucionHtml = `
      <h1>RESOLUCIÓN DE DIRECCIÓN EJECUTIVA N° ${doc.numeroResolucion}</h1>
      <p style="text-align:right">Lima, ${doc.lugarFecha}</p>
      <h2>VISTO:</h2><p>${doc.visto}</p>
      <h2>CONSIDERANDO:</h2>${plainLines(doc.considerando).map((x) => `<p>${x}</p>`).join("")}
      <h2>SE RESUELVE:</h2>
      <p><b>Artículo 1.-</b> ${doc.articulo1}</p>
      <p><b>Artículo 2.-</b> ${doc.articulo2}</p>
      <p><b>Artículo 3.-</b> ${doc.articulo3}</p>
      <p><b>Regístrese y comuníquese.</b></p>
    `;
    const html = `<html><head><meta charset="utf-8"><title>${doc.numeroInforme}</title></head><body style="font-family: Arial, sans-serif; padding: 36px; color: #111827; line-height: 1.45;">${activePreview === "informe" ? informeHtml : resolucionHtml}<p style="margin-top:40px;"><b>Firma electrónica:</b> ${signed ? "Firmado electrónicamente" : "Pendiente de firma"}</p></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activePreview === "informe" ? doc.numeroInforme : doc.numeroResolucion}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const statusText = sent ? "Enviado a bandeja" : signed ? "Firmado electrónicamente" : savedAt ? "Guardado" : "Borrador";

  const SectionTextarea = ({ title, field, rows = 5 }) => (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">{title}</span>
      <textarea value={doc[field]} onChange={(e) => updateDoc(field, e.target.value)} rows={rows} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 text-sm font-bold leading-relaxed text-white outline-none focus:border-cyan-300" />
    </label>
  );

  const DocumentButton = ({ children, active, onClick }) => (
    <button onClick={onClick} className={`rounded-xl px-4 py-3 text-sm font-black transition ${active ? "bg-cyan-500 text-white shadow-lg" : "bg-[#111a31] text-slate-300 hover:bg-slate-800"}`}>{children}</button>
  );

  const TopIconButton = ({ title, onClick, tone = "default", children }) => {
    const toneClasses =
      tone === "save"
        ? "bg-slate-700 text-white hover:bg-slate-600"
        : tone === "sign"
          ? "bg-emerald-500 text-white hover:bg-emerald-400"
          : tone === "export"
            ? "bg-cyan-500 text-white hover:bg-cyan-400"
            : tone === "tray"
              ? "bg-[#1b6f8a] text-white hover:bg-cyan-700"
              : "bg-[#111a31] text-slate-200 hover:bg-slate-800";

    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={title}
        className={`grid h-11 w-11 place-items-center rounded-xl text-lg font-black shadow-lg transition hover:-translate-y-0.5 ${toneClasses}`}
      >
        {children}
      </button>
    );
  };

  const SignatureBlock = () => (
    <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-300 pt-6 text-sm md:grid-cols-2">
      <div>
        <p className="font-black">Responsable técnico</p>
        <p>{project?.lider}</p>
        <p className="mt-2 text-xs text-slate-500">SATCONTROL · Paulet</p>
      </div>
      <div className="text-right">
        <div className={`inline-block rounded-xl border px-5 py-3 text-center text-xs font-black ${signed ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-300 bg-slate-50 text-slate-500"}`}>{signed ? "✓ FIRMADO DIGITALMENTE" : "PENDIENTE DE FIRMA"}</div>
        {signed && <p className="mt-2 text-[11px] text-slate-500">Motivo: Doy V° B° · Fecha: {new Date().toLocaleString()}</p>}
      </div>
    </div>
  );

  const InformePreview = () => (
    <div className="rounded-2xl bg-white p-8 text-slate-950 shadow-xl">
      <div className="flex items-start justify-between border-b border-slate-300 pb-4">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-slate-500">FISE · Fondo de Inclusión Social Energético</p>
          <h2 className="mt-3 text-xl font-black underline">INFORME TÉCNICO LEGAL N° {doc.numeroInforme}</h2>
        </div>
        <div className="rounded-xl border border-cyan-500 px-4 py-2 text-sm font-black text-cyan-700">FISE</div>
      </div>

      <div className="mt-5 grid gap-2 text-sm">
        <p><b>A:</b> {doc.destinatario}</p>
        <p><b>De:</b> {doc.remitentes}</p>
        <p><b>Asunto:</b> {doc.asunto}</p>
        <p><b>Referencia:</b> {doc.referencia}</p>
        <p><b>Fecha:</b> {doc.lugarFecha}</p>
      </div>

      <div className="mt-6 space-y-5 text-sm leading-relaxed">
        <DocumentSection title="1. OBJETIVO" text={doc.objetivo} />
        <DocumentSection title="2. BASE LEGAL" text={doc.baseLegal} />
        <DocumentSection title="3. ANTECEDENTES" text={doc.antecedentes} />
        <DocumentSection title="4. ANÁLISIS" text={doc.analisis} />
        <DocumentSection title="5. CONCLUSIONES" text={doc.conclusiones} />
        <DocumentSection title="6. RECOMENDACIONES" text={doc.recomendaciones} />
      </div>
      <SignatureBlock />
    </div>
  );

  const ResolucionPreview = () => (
    <div className="rounded-2xl bg-white p-8 text-slate-950 shadow-xl">
      <div className="flex items-start justify-between border-b border-slate-300 pb-4">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-slate-500">FISE · Fondo de Inclusión Social Energético</p>
          <h2 className="mt-3 text-xl font-black uppercase">RESOLUCIÓN DE DIRECCIÓN EJECUTIVA N° {doc.numeroResolucion}</h2>
        </div>
        <div className="rounded-xl border border-cyan-500 px-4 py-2 text-sm font-black text-cyan-700">FISE</div>
      </div>
      <p className="mt-5 text-right text-sm font-semibold">Lima, {doc.lugarFecha}</p>
      <div className="mt-6 space-y-5 text-sm leading-relaxed">
        <DocumentSection title="VISTO:" text={doc.visto} />
        <DocumentSection title="CONSIDERANDO:" text={doc.considerando} prefix="Que, " />
        <div>
          <h3 className="font-black">SE RESUELVE:</h3>
          <p className="mt-2"><b>Artículo 1.-</b> {doc.articulo1}</p>
          <p className="mt-2"><b>Artículo 2.-</b> {doc.articulo2}</p>
          <p className="mt-2"><b>Artículo 3.-</b> {doc.articulo3}</p>
        </div>
        <p className="font-black">Regístrese y comuníquese.</p>
      </div>
      <SignatureBlock />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-6 backdrop-blur-sm">
      <div className="h-[90vh] w-full max-w-7xl overflow-auto rounded-3xl border border-[#293b67] bg-[#17233f] p-7 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white">Informes técnicos y resoluciones</h2>
            <p className="mt-1 text-sm font-semibold text-slate-400">Plantilla tipo FISE: Informe Técnico Legal + Resolución de Dirección Ejecutiva, con firma electrónica, exportación y envío a bandeja.</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <TopIconButton title="Guardar" onClick={saveDoc} tone="save">💾</TopIconButton>
            <TopIconButton title="Firmar electrónicamente" onClick={signDoc} tone="sign">✍</TopIconButton>
            <TopIconButton title="Exportar" onClick={exportDoc} tone="export">⬇</TopIconButton>
            <TopIconButton title="Enviar a bandeja" onClick={sendToTray} tone="tray">📥</TopIconButton>
            <button onClick={onClose} title="Cerrar" className="grid h-11 w-11 place-items-center rounded-xl bg-slate-700 text-xl text-white shadow-lg transition hover:bg-red-500/40">×</button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[430px_1fr]">
          <div className="rounded-2xl border border-[#293b67] bg-[#0d1630] p-5">
            <h3 className="mb-4 text-lg font-black text-white">Datos del expediente</h3>
            <div className="grid gap-4">
              <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Vista del documento</span><div className="grid grid-cols-2 gap-2"><DocumentButton active={activePreview === "informe"} onClick={() => setActivePreview("informe")}>Informe Técnico Legal</DocumentButton><DocumentButton active={activePreview === "resolucion"} onClick={() => setActivePreview("resolucion")}>Resolución</DocumentButton></div></label>
              <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">N° Informe Técnico Legal</span><input value={doc.numeroInforme} onChange={(e) => updateDoc("numeroInforme", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
              <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">N° Resolución de Dirección Ejecutiva</span><input value={doc.numeroResolucion} onChange={(e) => updateDoc("numeroResolucion", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
              <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Asunto</span><input value={doc.asunto} onChange={(e) => updateDoc("asunto", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
              <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Referencia</span><input value={doc.referencia} onChange={(e) => updateDoc("referencia", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
              <label className="block"><span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Proyecto / Malla</span><input value={doc.malla} onChange={(e) => updateDoc("malla", e.target.value)} className="w-full rounded-xl border border-[#293b67] bg-[#111a31] px-4 py-3 font-bold text-white outline-none focus:border-cyan-300" /></label>
            </div>

            <div className="mt-5 rounded-2xl border border-[#293b67] bg-[#111a31] p-4 text-sm font-bold text-slate-300">
              <p><span className="text-slate-500">Proyecto:</span> {project?.nombre}</p>
              <p className="mt-2"><span className="text-slate-500">Código:</span> {project?.id}</p>
              <p className="mt-2"><span className="text-slate-500">Estado:</span> {statusText}</p>
              {savedAt && <p className="mt-2"><span className="text-slate-500">Último guardado:</span> {savedAt}</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-[#293b67] bg-[#0d1630] p-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="text-lg font-black text-white">Modelo editable estilo FISE</h3>
              <div className="flex flex-wrap gap-2 text-[11px] font-black"><span className="rounded-full bg-slate-700 px-3 py-1 text-slate-200">Borrador</span>{savedAt && <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-cyan-200">Guardado</span>}{signed && <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-200">Firmado</span>}{sent && <span className="rounded-full bg-amber-400/15 px-3 py-1 text-amber-200">En bandeja</span>}</div>
            </div>

            <div className="mb-5 grid gap-4">
              {activePreview === "informe" ? (
                <>
                  <SectionTextarea title="1. Objetivo" field="objetivo" rows={3} />
                  <SectionTextarea title="2. Base legal" field="baseLegal" rows={5} />
                  <SectionTextarea title="3. Antecedentes" field="antecedentes" rows={6} />
                  <SectionTextarea title="4. Análisis" field="analisis" rows={6} />
                  <SectionTextarea title="5. Conclusiones" field="conclusiones" rows={5} />
                  <SectionTextarea title="6. Recomendaciones" field="recomendaciones" rows={4} />
                </>
              ) : (
                <>
                  <SectionTextarea title="Visto" field="visto" rows={3} />
                  <SectionTextarea title="Considerando" field="considerando" rows={7} />
                  <SectionTextarea title="Artículo 1" field="articulo1" rows={2} />
                  <SectionTextarea title="Artículo 2" field="articulo2" rows={2} />
                  <SectionTextarea title="Artículo 3" field="articulo3" rows={2} />
                </>
              )}
            </div>

            {activePreview === "informe" ? <InformePreview /> : <ResolucionPreview />}

            {sent && (
              <div className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm font-bold text-amber-100">
                Documento enviado a la bandeja de revisión técnica para validación, aprobación y trámite de resolución.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DocumentSection({ title, text, prefix = "" }) {
  const lines = String(text || "").split("\n").filter(Boolean);
  return (
    <div>
      <h3 className="font-black uppercase">{title}</h3>
      <div className="mt-2 space-y-2">
        {lines.length ? lines.map((line, index) => <p key={index}>{prefix && !line.startsWith("Que") ? prefix : ""}{line}</p>) : <p>-</p>}
      </div>
    </div>
  );
}

function DocumentosGuardadosModal({ open, onClose, documents }) {
  const [selectedDoc, setSelectedDoc] = useState(null);

  useEffect(() => {
    if (open) {
      setSelectedDoc(documents?.[0] || null);
    }
  }, [open, documents]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-6 backdrop-blur-sm">
      <div className="h-[88vh] w-full max-w-6xl overflow-hidden rounded-3xl border border-[#293b67] bg-[#17233f] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#293b67] px-6 py-5">
          <div>
            <h2 className="text-2xl font-black text-white">Documentos guardados</h2>
            <p className="mt-1 text-sm font-semibold text-slate-400">
              Informes técnicos y resoluciones almacenados desde el módulo documental.
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full bg-slate-700 text-xl text-white hover:bg-red-500/40"
          >
            ×
          </button>
        </div>

        <div className="grid h-[calc(88vh-82px)] grid-cols-[360px_1fr]">
          <div className="overflow-auto border-r border-[#293b67] bg-[#0d1630] p-4">
            {documents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-600 bg-[#111a31] p-5 text-sm font-bold text-slate-400">
                No hay documentos guardados todavía.
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((docItem) => (
                  <button
                    key={docItem.id}
                    onClick={() => setSelectedDoc(docItem)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${selectedDoc?.id === docItem.id
                        ? "border-cyan-300 bg-cyan-500/10"
                        : "border-slate-700 bg-[#111a31] hover:bg-slate-800"
                      }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-black text-white">{docItem.tipo}</p>
                        <p className="mt-1 text-xs font-bold text-cyan-300">{docItem.codigo}</p>
                      </div>
                      <span className="rounded-full bg-slate-700 px-2 py-1 text-[10px] font-black text-slate-200">
                        {docItem.estado}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs font-semibold text-slate-300">{docItem.asunto}</p>
                    <p className="mt-2 text-[11px] font-bold text-slate-500">{docItem.fecha}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="overflow-auto bg-[#17233f] p-6">
            {!selectedDoc ? (
              <div className="rounded-2xl border border-dashed border-slate-600 bg-[#111a31] p-6 text-sm font-bold text-slate-400">
                Selecciona un documento para visualizarlo.
              </div>
            ) : (
              <div className="rounded-2xl bg-white p-8 text-slate-900 shadow-xl">
                <div className="border-b border-slate-300 pb-4">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-500">FISE · Documento almacenado</p>
                  <h3 className="mt-2 text-xl font-black">{selectedDoc.tipo}</h3>
                  <p className="mt-1 text-sm font-bold text-cyan-700">{selectedDoc.codigo}</p>
                </div>

                <div className="mt-5 grid gap-2 text-sm">
                  <p><b>Proyecto:</b> {selectedDoc.proyecto}</p>
                  <p><b>Asunto:</b> {selectedDoc.asunto}</p>
                  <p><b>Estado:</b> {selectedDoc.estado}</p>
                  <p><b>Fecha:</b> {selectedDoc.fecha}</p>
                </div>

                <div className="mt-6 space-y-4 text-sm leading-relaxed">
                  {selectedDoc.vista === "informe" ? (
                    <>
                      <DocumentSection title="A" text={selectedDoc.contenido.destinatario} />
                      <DocumentSection title="DE" text={selectedDoc.contenido.remitentes} />
                      <DocumentSection title="REFERENCIA" text={selectedDoc.contenido.referencia} />
                      <DocumentSection title="1. OBJETIVO" text={selectedDoc.contenido.objetivo} />
                      <DocumentSection title="2. BASE LEGAL" text={selectedDoc.contenido.baseLegal} />
                      <DocumentSection title="3. ANTECEDENTES" text={selectedDoc.contenido.antecedentes} />
                      <DocumentSection title="4. ANÁLISIS" text={selectedDoc.contenido.analisis} />
                      <DocumentSection title="5. CONCLUSIONES" text={selectedDoc.contenido.conclusiones} />
                      <DocumentSection title="6. RECOMENDACIONES" text={selectedDoc.contenido.recomendaciones} />
                    </>
                  ) : (
                    <>
                      <DocumentSection title="VISTO" text={selectedDoc.contenido.visto} />
                      <DocumentSection title="CONSIDERANDO" text={selectedDoc.contenido.considerando} />
                      <DocumentSection title="ARTÍCULO 1" text={selectedDoc.contenido.articulo1} />
                      <DocumentSection title="ARTÍCULO 2" text={selectedDoc.contenido.articulo2} />
                      <DocumentSection title="ARTÍCULO 3" text={selectedDoc.contenido.articulo3} />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl border border-[#293b67] bg-[#17233f] p-7 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-white">Perfil del usuario</h2>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-700 text-xl text-white">×</button>
        </div>
        <div className="mt-6 grid gap-4">
          <Field label="Nombres y apellidos" value="Oliver Gonzales Zegarra" onChange={() => { }} />
          <Field label="Correo" value="oliver.gonzales@paulet.space" onChange={() => { }} />
          <Field label="Teléfono" value="+51 999 999 999" onChange={() => { }} />
          <Field label="Contraseña" value="********" onChange={() => { }} type="password" />
        </div>
        <button className="mt-6 rounded-xl bg-cyan-500 px-6 py-3 font-black text-white">Modificar contraseña</button>
      </div>
    </div>
  );
}

export default function PauletFiseGasMockup() {
  const [projects, setProjects] = useState(initialProjects);
  const [selectedProject, setSelectedProject] = useState(initialProjects[0]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [deleteProject, setDeleteProject] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [projectPanelOpen, setProjectPanelOpen] = useState(true);
  const [infoPanelOpen, setInfoPanelOpen] = useState(true);
  const [view, setView] = useState("bandeja");
  const [layersOpen, setLayersOpen] = useState(false);
  const [uploadLayersOpen, setUploadLayersOpen] = useState(false);
  const [weatherOpen, setWeatherOpen] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState("Estrato INEI");
  const [uploadedLayers, setUploadedLayers] = useState([]);
  const [liquidacionOpen, setLiquidacionOpen] = useState(false);
  const [informeTecnicoOpen, setInformeTecnicoOpen] = useState(false);
  const [savedDocsOpen, setSavedDocsOpen] = useState(false);
  const [savedDocuments, setSavedDocuments] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTool, setActiveTool] = useState("Seleccionar lote o vivienda");
  const [areaStats, setAreaStats] = useState(null);
  const [selectedSupply, setSelectedSupply] = useState(null);
  const [selectedSupplies, setSelectedSupplies] = useState([]);

  const filtered = useMemo(() => {
    return projects.filter((p) => `${p.id} ${p.nombre} ${p.lider} ${p.responsables.join(" ")}`.toLowerCase().includes(search.toLowerCase()));
  }, [projects, search]);

  const totals = useMemo(() => ({
    total: projects.length,
    aprobados: projects.filter((p) => p.estado === "Aprobado").length,
    evaluacion: projects.filter((p) => p.estado === "En evaluación").length,
    beneficiarios: projects.reduce((a, b) => a + Number(b.beneficiarios || 0), 0),
  }), [projects]);

  const saveProject = (project) => {
    setProjects((prev) => {
      const exists = prev.some((item) => item.id === project.id);
      if (editProject || exists) {
        return prev.map((item) => (item.id === (editProject?.id || project.id) ? project : item));
      }
      return [project, ...prev];
    });
    setSelectedProject(project);
    setModalOpen(false);
    setEditProject(null);
    setView("satcontrol");
    setProjectPanelOpen(true);
    setInfoPanelOpen(true);
  };

  const openCreateModal = () => {
    setEditProject(null);
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditProject(project);
    setModalOpen(true);
  };

  const confirmDeleteProject = () => {
    if (!deleteProject) return;
    setProjects((prev) => {
      const remaining = prev.filter((item) => item.id !== deleteProject.id);
      if (selectedProject?.id === deleteProject.id && remaining.length) {
        setSelectedProject(remaining[0]);
      }
      return remaining;
    });
    setDeleteProject(null);
  };

  const addLayer = (layer) => {
    setUploadedLayers((prev) => [layer, ...prev]);
    setSelectedLayer(layer.name);
    setLayersOpen(false);
  };

  // Export selection (CSV)
  const handleExportSelection = (records) => {
    if (!records || !records.length) return;
    // unify headers for supplies and pipeline features
    const headers = [
      'id', 'beneficiario', 'estado', 'tipo', 'fechaInstalacion', 'empresa', 'servicioElectrico', 'cocina', 'combustible', 'sexo', 'beneficiarios', 'liquidacion', 'morosidad',
      'pipeType', 'length', 'proyecto', 'classification'
    ];
    const rows = records.map(r => headers.map(h => {
      const v = (r[h] === undefined || r[h] === null) ? '' : r[h];
      return `"${String(v).replace(/"/g, '""')}"`;
    }).join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const d = new Date();
    const fname = `seleccion_${d.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#09101f] text-slate-100" style={{ fontFamily: "Inter, ui-sans-serif, system-ui" }}>
      <aside className={`fixed left-0 top-0 z-30 flex h-screen flex-col border-r border-[#1e2c4f] bg-[#07101f] py-8 shadow-2xl transition-all duration-300 ${sidebarOpen ? "w-[232px] px-3" : "w-[76px] px-2"}`}>
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="absolute -right-4 top-8 z-40 grid h-9 w-9 place-items-center rounded-full border border-[#293b67] bg-[#111a31] text-lg font-black text-slate-200 shadow-xl hover:bg-[#1b6f8a]"
          title={sidebarOpen ? "Cerrar menú" : "Abrir menú"}
        >
          {sidebarOpen ? "‹" : "›"}
        </button>

        <div className={`mb-10 flex flex-col items-center ${sidebarOpen ? "gap-3" : "gap-2"}`}>
          <div className={`${sidebarOpen ? "h-28 w-40" : "h-14 w-14"} relative grid place-items-center transition-all duration-300`}>
            {sidebarOpen ? (
              <div className="relative h-full w-full">
                <svg viewBox="0 0 220 150" className="h-full w-full drop-shadow-[0_0_14px_rgba(255,255,255,.16)]" aria-hidden="true">
                  <path d="M24 82 C57 56 73 62 110 14 C147 62 164 56 196 82" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M30 84 C70 74 92 78 110 80 C128 78 151 74 190 84" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
                  <path d="M110 24 C96 45 91 66 93 88 C95 107 105 117 110 120 C115 117 125 107 127 88 C129 66 124 45 110 24Z" fill="none" stroke="white" strokeWidth="6" strokeLinejoin="round" />
                  <path d="M111 43 V112 M111 43 C139 44 139 78 111 80" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" />
                </svg>
                <p className="-mt-4 text-center text-3xl font-light italic tracking-wide text-white">Paulet</p>
              </div>
            ) : (
              <div className="grid h-14 w-14 place-items-center rounded-2xl border border-[#293b67] bg-[#0b1428] text-3xl font-black text-white shadow-inner">P</div>
            )}
          </div>
        </div>

        <nav className="space-y-2 text-sm font-semibold text-slate-100">
          <button
            onClick={() => setView("dashboard")}
            title="Dashboard"
            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#111a31] ${view === "dashboard" ? "bg-[#111a31] text-white" : "text-slate-200"} ${!sidebarOpen ? "justify-center" : ""}`}
          >
            <Icon active={view === "dashboard"}>▦</Icon>
            {sidebarOpen && <span>Dashboard</span>}
          </button>

          <button
            onClick={() => setView("bandeja")}
            title="Proyectos"
            className={`flex w-full items-center justify-between rounded-xl bg-[#111a31] px-3 py-3 text-left transition hover:bg-[#15203a] ${!sidebarOpen ? "justify-center" : ""}`}
          >
            <span className="flex items-center gap-3">
              <Icon active>▱</Icon>
              {sidebarOpen && <span>Proyectos</span>}
            </span>
            {sidebarOpen && <span className="text-xl leading-none">⌄</span>}
          </button>

          <button
            onClick={openCreateModal}
            title="Crear proyecto"
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#111a31] ${sidebarOpen ? "pl-4" : "justify-center"}`}
          >
            <Icon>＋</Icon>
            {sidebarOpen && <span>Crear proyecto</span>}
          </button>

          <button
            onClick={() => setView("bandeja")}
            title="Bandeja"
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#111a31] ${view === "bandeja" ? "bg-[#1b6f8a] text-white shadow-[inset_3px_0_0_#22d3ee]" : ""} ${sidebarOpen ? "pl-4" : "justify-center"}`}
          >
            <Icon active={view === "bandeja"}>☰</Icon>
            {sidebarOpen && <span>Bandeja</span>}
          </button>

          <button
            onClick={() => setView("satcontrol")}
            title="SATCONTROL"
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#111a31] ${view === "satcontrol" ? "bg-[#1b6f8a] text-white shadow-[inset_3px_0_0_#22d3ee]" : ""} ${sidebarOpen ? "pl-4" : "justify-center"}`}
          >
            <Icon active={view === "satcontrol"}>▥</Icon>
            {sidebarOpen && <span>SATCONTROL</span>}
          </button>

          <button
            title="Eliminar proyecto"
            onClick={() => setDeleteProject(selectedProject)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-red-500/10 hover:text-red-200 ${sidebarOpen ? "pl-4" : "justify-center"}`}
          >
            <Icon>🗑</Icon>
            {sidebarOpen && <span>Eliminar proyecto</span>}
          </button>
        </nav>

        <div className="mt-auto border-t border-[#1e2c4f] pt-5 text-sm font-semibold">
          <button
            onClick={() => setProfileOpen(true)}
            title="Ver perfil"
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-slate-100 transition hover:bg-[#111a31] ${!sidebarOpen ? "justify-center" : ""}`}
          >
            <Icon>♙</Icon>
            {sidebarOpen && <span>Ver perfil</span>}
          </button>
          <button
            title="Cerrar sesión"
            className={`mt-2 flex w-full items-center gap-3 rounded-xl bg-[#111a31] px-3 py-3 text-left text-red-400 transition hover:bg-red-500/15 ${!sidebarOpen ? "justify-center" : ""}`}
          >
            <Icon>↪</Icon>
            {sidebarOpen && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      <main className={`min-h-screen transition-all duration-300 ${sidebarOpen ? "ml-[232px]" : "ml-[76px]"}`}>
        <header className="sticky top-0 z-20 flex h-[56px] items-center justify-between border-b border-[#293b67] bg-[#172033] px-7 shadow-md">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen((prev) => !prev)} className="grid h-8 w-8 place-items-center rounded-lg text-xl font-black text-slate-300 transition hover:bg-[#111a31] hover:text-white" title={sidebarOpen ? "Cerrar menú lateral" : "Abrir menú lateral"}>☰</button>
            <h1 className="text-lg font-black text-white">Proyectos &gt; {view === "bandeja" ? "Bandeja" : "SATCONTROL"}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden xl:flex min-w-[210px] items-center gap-3 rounded-2xl border border-[#293b67] bg-[#111a31] px-4 py-2.5 shadow-inner">
              <div className="flex-1">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wide text-slate-400">
                  <span>Espacio</span>
                  <span className="text-cyan-300">72% usado</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-700/60">
                  <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" />
                </div>
              </div>
              <div className="rounded-xl bg-cyan-500/10 px-2.5 py-1.5 text-[11px] font-black text-cyan-200">36 GB</div>
            </div>

            <button className="relative grid h-10 w-10 place-items-center rounded-full border border-[#293b67] bg-[#111a31] text-lg text-slate-200 transition hover:bg-slate-800" title="Notificaciones">
              🔔
              <span className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">12</span>
            </button>

            <button className="grid h-10 w-10 place-items-center rounded-full border border-[#293b67] bg-[#111a31] text-sm font-black text-slate-200 transition hover:bg-slate-800" title="Ayuda">
              ?
            </button>

            <div className="mx-1 h-9 w-px bg-slate-600/50" />

            <button className="flex items-center gap-3 rounded-2xl px-2 py-1.5 transition hover:bg-[#111a31]" title="Perfil del usuario">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-slate-200 via-amber-100 to-slate-400 text-sm font-black text-slate-800 shadow-md ring-2 ring-white/10">
                MF
              </div>
              <div className="text-left leading-tight">
                <p className="text-sm font-bold text-white">María Fernanda</p>
                <p className="text-xs font-semibold text-slate-400">FISE</p>
              </div>
              <span className="text-sm text-slate-400">⌄</span>
            </button>

            <button className="grid h-10 w-10 place-items-center rounded-2xl border border-[#293b67] bg-[#111a31] text-xl text-slate-200 transition hover:bg-slate-800" title="Asistente virtual">
              🤖
            </button>
          </div>
        </header>

        <section className="p-7 flex flex-col" style={{ height: 'calc(100vh - 56px)' }}>
          {view === "bandeja" && (
            <div className="rounded-3xl border border-[#293b67] bg-[#111a31] p-7 shadow-2xl">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-black text-white">Bandeja de usuario</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-400">Registro mínimo de proyectos para masificación de gas FISE.</p>
                </div>
                <button onClick={openCreateModal} className="rounded-xl bg-[#1b6f8a] px-7 py-4 text-sm font-black uppercase tracking-wide text-white shadow hover:bg-cyan-700">+ Nuevo proyecto</button>
              </div>

              <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-4">
                <StatCard label="Proyectos" value={totals.total} />
                <StatCard label="Aprobados" value={totals.aprobados} tone="green" />
                <StatCard label="En evaluación" value={totals.evaluacion} tone="amber" />
                <StatCard label="Beneficiarios" value={totals.beneficiarios} tone="blue" />
              </div>

              <div className="mb-5 flex flex-wrap items-center gap-3">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por código, proyecto, líder o responsable..." className="min-w-[360px] flex-1 rounded-xl border border-[#293b67] bg-[#09101f] px-4 py-4 text-sm font-bold outline-none placeholder:text-slate-600 focus:border-cyan-300" />
                <button className="rounded-xl bg-slate-800 px-5 py-4 text-sm font-black text-slate-200">Exportar Excel</button>
                <button className="rounded-xl bg-slate-800 px-5 py-4 text-sm font-black text-slate-200">Plantilla masiva</button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#293b67]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#1b6f8a] text-white">
                    <tr>
                      <th className="px-5 py-4">Código de proyecto</th>
                      <th className="px-5 py-4">Nombre del proyecto</th>
                      <th className="px-5 py-4">Responsable líder</th>
                      <th className="px-5 py-4">Responsables</th>
                      <th className="px-5 py-4">Estado</th>
                      <th className="px-5 py-4">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60 bg-[#17233f]">
                    {filtered.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-700/30">
                        <td className="px-5 py-4 font-black text-cyan-200">{p.id}</td>
                        <td className="px-5 py-4 font-bold text-white">{p.nombre}</td>
                        <td className="px-5 py-4 text-slate-200">{p.lider}</td>
                        <td className="px-5 py-4 text-slate-300">{p.responsables.join(", ")}</td>
                        <td className="px-5 py-4"><span className="rounded-full bg-sky-400/15 px-3 py-1 text-xs font-black text-sky-200">{p.estado}</span></td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => { setSelectedProject(p); setView("satcontrol"); }} className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-black text-white">Abrir mapa</button>
                            <button onClick={() => openEditModal(p)} className="grid h-8 w-8 place-items-center rounded-lg border border-cyan-400/30 bg-cyan-500/10 text-xs text-cyan-200" title="Modificar proyecto">✎</button>
                            <button onClick={() => setDeleteProject(p)} className="grid h-8 w-8 place-items-center rounded-lg border border-red-400/30 bg-red-500/10 text-xs text-red-200" title="Eliminar proyecto">🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {view === "dashboard" && (
            <div className="rounded-3xl border border-[#293b67] bg-[#f3eddf] p-7 text-slate-950 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-3xl font-black uppercase tracking-wide">City Dashboard · FISE Gas</h2>
                <button className="border border-slate-900 px-4 py-2 text-xs font-black uppercase">← Back to map</button>
              </div>
              <div className="grid grid-cols-5 gap-4">
                <div className="border border-slate-900 bg-pink-300 p-4"><b className="text-3xl">3.6x</b><p className="text-xs font-black">Cobertura potencial por zonas priorizadas.</p></div>
                <div className="border border-slate-900 bg-orange-500 p-4"><b className="text-3xl">#1</b><p className="text-xs font-black">Sector con mayor concentración.</p></div>
                <div className="border border-slate-900 bg-sky-200 p-4"><b className="text-3xl">94%</b><p className="text-xs font-black">Beneficiarios con validación completa.</p></div>
                <div className="border border-slate-900 bg-white p-4"><b className="text-3xl">99</b><p className="text-xs font-black">Manzanas dentro del área de influencia.</p></div>
                <div className="border border-slate-900 bg-black p-4 text-white"><b className="text-3xl">r = -0.08</b><p className="text-xs font-black">Correlación territorial referencial.</p></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <ChartBox title="Distribución TPCI / elegibilidad" />
                <ScatterBox title="Ingreso vs prioridad FISE" />
              </div>
              <ChartBox title="Promedio por barrio / sector" wide />
            </div>
          )}

          {view === "satcontrol" && (
            <div className="relative grid grid-cols-[auto_1fr_auto] gap-5 rounded-3xl border border-[#293b67] bg-[#0d1630] p-5 shadow-2xl flex-1 min-h-0 overflow-hidden">
              {projectPanelOpen && (
                <aside className="w-[300px] rounded-2xl border border-[#293b67] bg-[#17233f] p-4 flex flex-col overflow-hidden">
                  <div className="mb-4 flex items-center gap-3">
                    <h2 className="text-2xl font-black text-white">Proyectos</h2>
                    <button onClick={openCreateModal} className="ml-auto grid h-11 w-8 place-items-center bg-transparent text-3xl font-black text-cyan-300 transition hover:text-white" title="Crear proyecto">+</button>
                    <button className="grid h-11 w-11 place-items-center rounded-full bg-cyan-500/20 text-3xl">🌎</button>
                    <button onClick={() => setProjectPanelOpen(false)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-black">Ocultar</button>
                  </div>

                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar proyecto..." className="mb-4 w-full rounded-xl border border-[#293b67] bg-[#09101f] px-4 py-3 text-sm outline-none placeholder:text-slate-600 focus:border-cyan-300" />
                  <p className="mb-3 text-xs font-bold text-slate-400">Menú de proyectos</p>
                  <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                    {filtered.map((p) => (
                      <ProjectCard
                        key={p.id}
                        project={p}
                        selected={p.id === selectedProject.id}
                        onClick={setSelectedProject}
                        onEdit={openEditModal}
                        onDelete={setDeleteProject}
                      />
                    ))}
                  </div>
                </aside>
              )}
              {!projectPanelOpen && <button onClick={() => setProjectPanelOpen(true)} className="h-full rounded-2xl bg-[#1b6f8a] px-3 text-xs font-black text-white [writing-mode:vertical-rl]">Mostrar proyectos</button>}

              <FakeSatelliteMap
                selectedProject={selectedProject}
                layersOpen={layersOpen}
                setLayersOpen={setLayersOpen}
                selectedLayer={selectedLayer}
                setSelectedLayer={setSelectedLayer}
                uploadedLayers={uploadedLayers}
                setUploadLayersOpen={setUploadLayersOpen}
                setWeatherOpen={setWeatherOpen}
                setCompareOpen={setCompareOpen}
                projectPanelOpen={projectPanelOpen}
                infoPanelOpen={infoPanelOpen}
                setInfoPanelOpen={setInfoPanelOpen}
                activeTool={activeTool}
                setActiveTool={setActiveTool}
                areaStats={areaStats}
                setAreaStats={setAreaStats}
                selectedSupply={selectedSupply}
                setSelectedSupply={setSelectedSupply}
                selectedSupplies={selectedSupplies}
                setSelectedSupplies={setSelectedSupplies}
              />

              {infoPanelOpen && (
                <ProjectInfoPanel
                  selectedProject={selectedProject}
                  onOpenCompare={() => setCompareOpen(true)}
                  onOpenProfile={() => setProfileOpen(true)}
                  onOpenLiquidacion={() => setLiquidacionOpen(true)}
                  onOpenInformeTecnico={() => setInformeTecnicoOpen(true)}
                  onOpenSavedDocs={() => setSavedDocsOpen(true)}
                  activeTool={activeTool}
                  setActiveTool={setActiveTool}
                  areaStats={areaStats}
                  setAreaStats={setAreaStats}
                  selectedSupply={selectedSupply}
                  setSelectedSupply={setSelectedSupply}
                  selectedSupplies={selectedSupplies}
                  setSelectedSupplies={setSelectedSupplies}
                  onExportSelection={handleExportSelection}
                />
              )}
              {!infoPanelOpen && <button onClick={() => setInfoPanelOpen(true)} className="h-full rounded-2xl bg-[#1b6f8a] px-3 text-xs font-black text-white [writing-mode:vertical-rl]">Mostrar información</button>}
              {infoPanelOpen && <button onClick={() => setInfoPanelOpen(false)} className="absolute right-12 top-28 rounded-lg bg-slate-800 px-3 py-2 text-xs font-black text-white">Ocultar info</button>}
            </div>
          )}
        </section>
      </main>

      <CreateProjectModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditProject(null);
        }}
        onSave={saveProject}
        initialData={editProject}
        mode={editProject ? "edit" : "create"}
      />
      <DeleteProjectModal
        open={Boolean(deleteProject)}
        onClose={() => setDeleteProject(null)}
        onConfirm={confirmDeleteProject}
        project={deleteProject}
      />
      <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} selectedLayer={selectedLayer} uploadedLayers={uploadedLayers} />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <UploadLayersModal open={uploadLayersOpen} onClose={() => setUploadLayersOpen(false)} onAddLayer={addLayer} />
      <WeatherModal open={weatherOpen} onClose={() => setWeatherOpen(false)} />
      <LiquidacionesModal open={liquidacionOpen} onClose={() => setLiquidacionOpen(false)} project={selectedProject} />
      <InformeTecnicoModal
        open={informeTecnicoOpen}
        onClose={() => setInformeTecnicoOpen(false)}
        project={selectedProject}
        onRegisterDocument={(docItem) => {
          setSavedDocuments((prev) => {
            const idx = prev.findIndex((d) => d.codigo === docItem.codigo && d.vista === docItem.vista);
            if (idx >= 0) {
              const clone = [...prev];
              clone[idx] = docItem;
              return clone;
            }
            return [docItem, ...prev];
          });
        }}
      />
      <DocumentosGuardadosModal open={savedDocsOpen} onClose={() => setSavedDocsOpen(false)} documents={savedDocuments} />
      <style>{`
        /* Estilos premium personalizados para el tooltip de viviendas del mapa */
        .custom-map-tooltip {
          background: rgba(23, 35, 63, 0.95) !important;
          color: #ffffff !important;
          border: 1.5px solid rgba(255, 255, 255, 0.4) !important;
          border-radius: 9999px !important;
          padding: 6px 14px !important;
          font-family: 'Inter', sans-serif !important;
          font-size: 12px !important;
          font-weight: 800 !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45) !important;
          white-space: nowrap !important;
          opacity: 1 !important;
        }
        
        /* Modificar el color del puntero/flecha del tooltip para que sea blanco */
        .leaflet-tooltip-top.custom-map-tooltip::before {
          border-top-color: rgba(255, 255, 255, 0.9) !important;
        }
        .leaflet-tooltip-bottom.custom-map-tooltip::before {
          border-bottom-color: rgba(255, 255, 255, 0.9) !important;
        }
        .leaflet-tooltip-left.custom-map-tooltip::before {
          border-left-color: rgba(255, 255, 255, 0.9) !important;
        }
        .leaflet-tooltip-right.custom-map-tooltip::before {
          border-right-color: rgba(255, 255, 255, 0.9) !important;
        }
      `}</style>
    </div>
  );
}

function ChartBox({ title, wide }) {
  const bars = [20, 42, 68, 83, 35, 55, 71, 96, 64, 48];
  return (
    <div className={`mt-4 border border-slate-900 bg-white/40 p-4 ${wide ? "col-span-2" : ""}`}>
      <h3 className="mb-4 text-sm font-black uppercase tracking-wide">{title}</h3>
      <div className="flex h-56 items-end gap-3 border-l border-b border-slate-400 p-4">
        {bars.map((b, i) => <div key={i} className="flex-1 bg-orange-500/70" style={{ height: `${b}%` }} />)}
      </div>
    </div>
  );
}

function ScatterBox({ title }) {
  const points = useMemo(() => Array.from({ length: 70 }, () => ({ x: 8 + Math.random() * 84, y: 15 + Math.random() * 70 })), []);
  return (
    <div className="mt-4 border border-slate-900 bg-white/40 p-4">
      <h3 className="mb-4 text-sm font-black uppercase tracking-wide">{title}</h3>
      <div className="relative h-56 border-l border-b border-slate-400 bg-white/30">
        {points.map((p, i) => <span key={i} className="absolute h-2 w-2 rounded-full bg-orange-600" style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
      </div>
    </div>
  );
}

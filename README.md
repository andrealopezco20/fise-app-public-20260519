# FISE Masificación Gas · Paulet SATCONTROL

Aplicación web de maqueteo para la gestión de proyectos de masificación de gas natural FISE, desarrollada en **React + Vite**.

---

## 🛠️ Stack tecnológico

| Tecnología | Uso |
|---|---|
| React 18 | Framework de UI |
| Vite 5 | Bundler y dev server |
| Leaflet 1.9 | Mapa interactivo real |
| TailwindCSS | Estilos utilitarios |
| Nominatim (OSM) | Geocodificación / búsqueda de ubicaciones |

---

## 🚀 Cómo ejecutar

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en: `http://localhost:5173/`

---

## 📋 Registro de cambios

### v1.4 — 2026-05-18 · Paneles Capas, Temáticos y Satélite

#### 🗂️ Panel "Capas"
| Elemento | Archivo | Línea |
|---|---|---|
| Estado `capasOpen` | `App.jsx` | L247 |
| Estado `activeLayers` (checkboxes) | `App.jsx` | L250–253 |
| Función `toggleLayer` | `App.jsx` | L264–265 |
| Render panel Capas (checkboxes + leyenda) | `App.jsx` | L558–595 |

#### 🔥 Panel "Temáticos"
| Elemento | Archivo | Línea |
|---|---|---|
| Estado `tematicosOpen` | `App.jsx` | L248 |
| Estado `morosityActive` | `App.jsx` | L254 |
| Render panel Temáticos (gradiente + leyenda) | `App.jsx` | L597–625 |

#### 🛰️ Panel "Satélite"
| Elemento | Archivo | Línea |
|---|---|---|
| Estado `sateliteOpen` | `App.jsx` | L249 |
| Estado `satelliteMode` (Satélite/NDVI/Built Up) | `App.jsx` | L255 |
| Render panel Satélite (radios + selector de fechas) | `App.jsx` | L627–667 |

#### 🔧 Toolbar con paneles exclusivos
| Elemento | Archivo | Línea |
|---|---|---|
| Función `closeAllPanels()` | `App.jsx` | L258–261 |
| Botones de toolbar (onClick con close) | `App.jsx` | L480–494 |

---

### v1.3b — 2026-05-18 · Capas GIS reales en el mapa

#### 🗺️ Layers dibujados con Leaflet
| Elemento | Archivo | Línea |
|---|---|---|
| Refs de capas (`estratoLayerRef`, `coberturaLayerRef`, etc.) | `App.jsx` | L237–242 |
| Función `drawProjectLayers()` (polígonos, líneas, puntos) | `App.jsx` | L273–360 |
| Polígonos de estrato (Verde/Amarillo/Rojo) | `App.jsx` | L285–305 |
| Círculo de cobertura (azul) | `App.jsx` | L307–313 |
| Línea troncal de gas (naranja gruesa) | `App.jsx` | L315–321 |
| Ramales (líneas verdes) | `App.jsx` | L323–331 |
| Redes concesionaria (línea violeta) | `App.jsx` | L333–339 |
| Puntos beneficiarios (cyan=conectado, rojo=construcción) | `App.jsx` | L341–355 |
| Redibujado al cambiar proyecto | `App.jsx` | L409–426 |
| Redibujado al cambiar checkboxes | `App.jsx` | L429–435 |
| Badge "Capas activas" con nombre del mapa base | `App.jsx` | L680–695 |
| Badge "Leaflet · OSM · GeoJSON" | `App.jsx` | L697–699 |

#### 📍 Marcador de proyecto mejorado
| Elemento | Archivo | Línea |
|---|---|---|
| Pin rojo con borde blanco (divIcon) | `App.jsx` | L377–385 |
| Coordenadas reales del proyecto (`selectedProject.lat/lng`) | `App.jsx` | L412–413 |
| Inicialización centrada en proyecto activo | `App.jsx` | L363–364 |

---

### v1.3 — 2026-05-18 · Mapa real Leaflet + Layout SATCONTROL fijo

#### 🗺️ Mapa real con Leaflet
| Elemento | Archivo | Línea |
|---|---|---|
| Comentario sección Leaflet | `App.jsx` | L199 |
| `TILE_LAYERS` (OSM, Oscuro, Satélite) | `App.jsx` | L201–217 |
| Componente `FakeSatelliteMap` | `App.jsx` | L219 |
| Inicialización del mapa Leaflet | `App.jsx` | L358–396 |
| Cambio de capa base (`baseMap`) | `App.jsx` | L400–407 |
| Búsqueda Nominatim (`flyTo`) | `App.jsx` | L438–458 |

#### 📐 Layout SATCONTROL fijo
| Elemento | Archivo | Línea |
|---|---|---|
| Sección con `height: calc(100vh - 56px)` | `App.jsx` | L2365 |
| Contenedor SATCONTROL `height: calc(100vh - 56px - 56px)` | `App.jsx` | L2446 |
| Panel derecho `ProjectInfoPanel` scroll interno | `App.jsx` | L857 |

---

### v1.2 — 2026-05-15 · Expansión del dataset

| Elemento | Archivo | Línea |
|---|---|---|
| Dataset `initialProjects` ampliado | `App.jsx` | L4 |

---

### v1.1 — 2026-05-15 · Creación inicial de la aplicación React

| Elemento | Archivo | Línea |
|---|---|---|
| Dataset inicial `initialProjects` | `App.jsx` | L4 |
| Componente `ProjectInfoPanel` | `App.jsx` | L857 |
| Vista `satcontrol` (layout 3 columnas) | `App.jsx` | L2445 |
| Componente `FakeSatelliteMap` (mapa) | `App.jsx` | L219 |
| Bandeja de usuario (tabla proyectos) | `App.jsx` | ~L2390 |






## 📁 Estructura del proyecto

```
fise-app/
├── src/
│   ├── App.jsx          # Componente principal (toda la aplicación)
│   └── main.jsx         # Punto de entrada React
├── index.html
├── package.json
├── vite.config.js
└── README.md            # Este archivo
```

---

## 👤 Equipo

**Paulet SATCONTROL** · FISE — Fondo de Inclusión Social Energético  
Maqueteo de interfaz para gestión de proyectos de masificación de gas natural.

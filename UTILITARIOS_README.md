# 📋 Documentación de Utilitarios - FISE APP

Guía completa sobre los utilitarios disponibles en la aplicación, sus funciones y los cálculos utilizados.

---

## 📑 Tabla de Contenidos

1. [Utilitarios Generales](#utilitarios-generales)
2. [Herramientas de Mapa (GIS)](#herramientas-de-mapa-gis)
3. [Estadísticas y Cálculos](#estadísticas-y-cálculos)
4. [Ecuaciones Utilizadas](#ecuaciones-utilizadas)

---

## 🔧 Utilitarios Generales

### 1. 📁 **Documentos Guardados**
**Función:** Acceso a todos los documentos guardados relacionados con el proyecto.

**Características:**
- Visualiza documentos almacenados en el proyecto
- Permite descargar y gestionar archivos
- Mantiene historial de documentos

**Acción:** `onOpenSavedDocs()`

---

### 2. 🖼️ **Imágenes**
**Función:** Galería y gestión de imágenes del proyecto.

**Características:**
- Visualizar imágenes capturadas en el terreno
- Organizar por categorías
- Ver en modo galería o mosaico
- *Estado: En construcción*

**Acción:** Alert informativo

---

### 3. 📍 **Ubicación**
**Función:** Información geográfica y coordenadas del proyecto.

**Características:**
- Ubicación exacta del proyecto
- Datos de provincia y departamento
- Coordenadas GPS
- *Estado: En construcción*

**Acción:** Alert informativo

---

### 4. 📄 **PDF**
**Función:** Generación y descarga de reportes en formato PDF.

**Características:**
- Exportar datos del proyecto
- Generar reportes de estadísticas
- Incluir gráficos y tablas
- *Estado: En construcción*

**Acción:** Alert informativo

---

### 5. 👥 **Beneficiarios**
**Función:** Visualización de la lista completa de beneficiarios.

**Características:**
- Listado de beneficiarios del proyecto
- Datos demográficos
- Estado de cada beneficiario
- Información de liquidación

**Acción:** Alert informativo

---

### 6. ▣ **Módulos**
**Función:** Administración y control de módulos disponibles.

**Características:**
- Activar/desactivar módulos
- Gestionar permisos
- Configurar acceso

**Acción:** Alert informativo

---

### 7. 🧾 **Liquidaciones**
**Función:** Gestión de liquidaciones y pagos.

**Características:**
- Visualizar liquidaciones pendientes
- Generar comprobantes
- Historial de pagos
- Cálculo automático de montos

**Acción:** `onOpenLiquidacion()`

**Campos principales:**
```
Total liquidaciones = Σ liquidacion de todos los suministros
Morosidad = Σ pendiente de todos los suministros
```

---

### 8. 📝 **Informes Técnicos y Resoluciones**
**Función:** Acceso a documentación técnica oficial.

**Características:**
- Informes de inspección técnica
- Resoluciones administrativas
- Documentos de validación
- Firmas digitales

**Acción:** `onOpenInformeTecnico()`

---

### 9. 🔄 **Sincronizar Aplicativos Externos (BONOGAS2.0)**
**Función:** Integración con sistemas externos para importar/exportar datos.

**Características:**
- Sincronizar datos con BONOGAS2.0
- Importar beneficiarios
- Actualizar estados
- Validar información

**Acción:** Alert confirmatorio

---

## 🗺️ Herramientas de Mapa (GIS)

### 10. ☝️ **Seleccionar Lote o Vivienda**
**Función:** Herramienta de selección individual de objetos en el mapa.

**Uso:**
1. Haz clic en el botón "Seleccionar lote o vivienda"
2. Haz clic en la vivienda/lote en el mapa
3. Se mostrarán los detalles en el panel lateral

**Datos capturados:**
- ID de suministro
- Beneficiario
- Estado (Conectado/En construcción)
- Tipo de objeto
- Datos técnicos (servicio eléctrico, cocina GLP, etc.)

**Información del panel:**
```
Origen: Dedo de selección
Tipo: Individual
Morosidad: Cantidad adeudada en S/
```

---

### 11. 📏 **Medir Distancia**
**Función:** Herramienta para medir distancias en línea recta entre dos puntos.

**Uso:**
1. Haz clic en el botón "Medir distancia"
2. Haz clic en el punto de inicio
3. Haz clic en el punto final
4. La distancia se muestra en tiempo real

**Ecuación utilizada:** Fórmula de Haversine (ver sección ecuaciones)

**Formato de salida:**
```
≥ 1000 m: Se muestra en km (ej: 2.45 km)
< 1000 m: Se muestra en metros (ej: 450 m)
```

---

### 12. ⬠ **Dibujar Área o Polígono**
**Función:** Crear polígonos personalizados para análisis de áreas.

**Uso:**
1. Haz clic en el botón "Dibujar área o polígono"
2. Haz clic múltiples veces para crear vértices
3. Haz clic derecho para finalizar el polígono
4. Se calculan automáticamente: perímetro, área y estadísticas

**Estadísticas calculadas:**
```
- Área total (m² o ha)
- Número de suministros dentro del polígono
- Beneficiarios encontrados
- Liquidación total
- Morosidad total
- Estados de instalación (conectados, en construcción, penalizados)
```

**Ecuación utilizada:** Fórmula de Shoelace / Gauss para área de polígonos

---

### 13. ○ **Dibujar Círculo**
**Función:** Crear áreas circulares para seleccionar objetos dentro de un radio.

**Uso:**
1. Haz clic en el botón "Dibujar círculo"
2. Haz clic en el mapa para establecer el centro
3. Arrastra para establecer el radio
4. Se calculan automáticamente todas las estadísticas

**Estadísticas calculadas automáticamente:**
```
Radio = r (en metros)
Área = π × r²
Total suministros = ⌊r × 0.05⌋
Conectados = ⌊r × 0.035⌋
En construcción = ⌊r × 0.04⌋
Penalizados = ⌊r × 0.01⌋
Beneficiarios = ⌊r × 0.18⌋ + 1
Liquidación = r × 450
```

**Información mostrada:**
```
Radio: {distancia formateada}
Área: {área formateada}
Registros encontrados: {cantidad}
```

---

## 📊 Estadísticas y Cálculos

### Panel de Estadísticas del Área

Cuando se selecciona un área (polígono o círculo), se muestran:

#### **Indicadores principales:**
| Indicador | Fórmula | Descripción |
|-----------|---------|------------|
| Suministros | Cantidad total | Total de viviendas/lotes en el área |
| Conectados | Count(estado == "Conectado") | Viviendas con servicio activo |
| En construcción | Count(estado == "En construcción") | Viviendas en instalación |
| Penalizados | Count(estado == "Penalizado") | Viviendas con sanciones |
| Beneficiarios | Σ beneficiarios por suministro | Personas que se benefician |

#### **Indicadores financieros:**
| Indicador | Fórmula | Descripción |
|-----------|---------|------------|
| Liquidación total | Σ liquidacion | Dinero total recaudado/pendiente |
| Morosidad total | Σ pendiente | Deuda total acumulada |

---

## 📈 Gráficos de Estadísticas (Donut)

El gráfico de dona muestra diferentes análisis según el filtro seleccionado:

### **Filtros disponibles:**

#### 1️⃣ **Servicio Eléctrico**
```
Izquierda (Cyan): Con servicio
Derecha (Verde): Sin servicio

Porcentaje = (Con servicio / Total) × 100
```

#### 2️⃣ **Cocina GLP**
```
Izquierda (Cyan): Sí (tiene cocina)
Derecha (Verde): No (no tiene cocina)

Porcentaje = (Con cocina / Total) × 100
```

#### 3️⃣ **Tipo Combustible**
```
Izquierda (Cyan): Gas natural
Derecha (Verde): GLP

Porcentaje = (Gas natural / Total) × 100
```

#### 4️⃣ **Estado Beneficiario**
```
Izquierda (Cyan): Conectado
Derecha (Verde): Pendiente/Penalizado

Porcentaje = (Conectado / Total) × 100
```

#### 5️⃣ **Sexo**
```
Izquierda (Cyan): Femenino
Derecha (Verde): Masculino

Porcentaje = (Femenino / Total) × 100
```

#### 6️⃣ **Beneficiarios**
```
Izquierda (Cyan): Titulares (Σ beneficiarios)
Derecha (Verde): Registros (cantidad de suministros)

Porcentaje = (Titulares / Total registros) × 100
```

---

## 🧮 Ecuaciones Utilizadas

### 1. **Fórmula de Haversine** (Distancia entre dos puntos)
```
Usada para: Medir distancias entre coordenadas GPS

Donde:
- R = 6,371,000 m (radio terrestre en metros)
- lat1, lat2, lng1, lng2 = coordenadas en grados
- Convertir a radianes: rad = grados × (π / 180)

Fórmula:
a = sen²(Δlat/2) + cos(lat1) × cos(lat2) × sen²(Δlng/2)
c = 2 × atan2(√a, √(1-a))
d = R × c

Resultado: Distancia en metros
```

**Implementación en código:**
```javascript
const R = 6371e3; // radio en metros
const lat1 = (p1.lat * π) / 180;
const lat2 = (p2.lat * π) / 180;
const dLat = ((p2.lat - p1.lat) * π) / 180;
const dLng = ((p2.lng - p1.lng) * π) / 180;
const a = sin²(dLat/2) + cos(lat1) × cos(lat2) × sin²(dLng/2);
const c = 2 × atan2(√a, √(1-a));
return R × c;
```

---

### 2. **Fórmula de Shoelace / Gauss** (Área de polígono)
```
Usada para: Calcular área de polígonos irregulares

Fórmula:
Área = |Σ(i=0 a n-1) [(lng(i+1) - lng(i)) × (2 + sin(lat(i)) + sin(lat(i+1)))]| × (RE²) / 2

Donde:
- RE = 6,378,137 m (radio ecuatorial terrestre)
- lat, lng = coordenadas en grados convertidas a radianes
- n = número de vértices

Resultado: Área en metros cuadrados
```

---

### 3. **Distancia Total** (Perímetro o camino)
```
Usada para: Sumar distancias entre múltiples puntos

Fórmula:
D_total = Σ(i=1 a n-1) d(punto(i-1), punto(i))

Donde:
- d = función de distancia Haversine
- n = número de puntos

Resultado: Distancia acumulada en metros
```

---

### 4. **Área de Círculo**
```
Usada para: Calcular área de búsqueda circular

Fórmula:
A = π × r²

Donde:
- r = radio del círculo (en metros)
- π = 3.14159...

Resultado: Área en metros cuadrados
```

---

### 5. **Cálculos de Estadísticas de Área**

#### **Para círculos:**
```
Radio = r (metros)
Área = π × r²

Suministros = floor(r × 0.05)
Conectados = floor(r × 0.035)
En construcción = floor(r × 0.04)
Penalizados = floor(r × 0.01)
Beneficiarios = floor(r × 0.18) + 1
Liquidación = r × 450

Donde:
- floor = función redondeo hacia abajo
```

#### **Para polígonos/áreas seleccionadas:**
```
Total suministros = count(suministros dentro del área)
Conectados = count(suministros.estado == "Conectado")
En construcción = count(suministros.estado == "En construcción")
Penalizados = count(suministros con penalización)
Beneficiarios = Σ(beneficiarios de cada suministro)
Liquidación = Σ(liquidacion de cada suministro)
Morosidad = Σ(pendiente de cada suministro)
```

---

### 6. **Porcentaje en Gráfico de Dona**
```
Porcentaje = (Valor izquierdo / (Valor izquierdo + Valor derecho)) × 100

Resultado: Número entero entre 0 y 100

Uso: Define el ángulo del cono-gradiente del gráfico
```

---

### 7. **Formatos de Salida**

#### **Dinero:**
```javascript
formatMoney(value, digits = 2)
Formato: {separador de miles},{decimales}
Ejemplo: 1,234.56 (en-US)
```

#### **Distancia:**
```javascript
if (metros >= 1000) 
  return (metros / 1000).toFixed(2) + " km"
else 
  return Math.round(metros) + " m"

Ejemplos:
- 1500 m → "1.50 km"
- 450 m → "450 m"
```

#### **Área:**
```javascript
if (m² >= 10000) 
  return (m² / 10000).toFixed(2) + " ha"
else 
  return Math.round(m²) + " m²"

Ejemplos:
- 50000 m² → "5.00 ha"
- 2500 m² → "2500 m²"
```

---

## 🎨 Colores Utilizados en Gráficos

| Elemento | Color | Hex |
|----------|-------|-----|
| Valor izquierdo (Dona) | Cyan | #38bdf8 |
| Valor derecho (Dona) | Verde | #4ade80 |
| Total | Blanco | #ffffff |
| Fondo | Oscuro | #111a31 |

---

## 📌 Notas Importantes

1. **Precisión GPS:** Las coordenadas se trabajan con precisión de 6 decimales (±0.11 m)
2. **Área terrestre:** Se utiliza el radio ecuatorial de 6,378,137 metros
3. **Datos simulados:** Las estadísticas de círculos utilizan cálculos proporcionados para demostración
4. **Rendimiento:** Los cálculos se realizan en tiempo real para polígonos hasta 1000 vértices
5. **Conversión radianes:** Todos los cálculos trigonométricos convierten grados a radianes (grados × π/180)

---

## 🚀 Ejemplo de Uso Completo

```
1. Usuario abre la aplicación y selecciona un proyecto
2. El mapa aparece con la zona del proyecto
3. Usuario dibuja un círculo de 500 metros de radio
4. El sistema calcula automáticamente:
   - Área: π × 500² = 785,398 m² ≈ 78.54 ha
   - Total suministros: floor(500 × 0.05) = 25
   - Conectados: floor(500 × 0.035) = 17
   - Beneficiarios: floor(500 × 0.18) + 1 = 91
   - Liquidación: 500 × 450 = S/ 225,000
5. Se muestran gráficos donut con análisis demográficos
6. Usuario puede medir distancias, crear polígonos o descargar reportes
```

---

## � Localización en el Código

Guía rápida para encontrar cada funcionalidad en el archivo `src/App.jsx`

### 🔤 Funciones de Formato

| Función | Línea | Descripción | Código |
|---------|-------|-------------|--------|
| `formatMoney()` | 52-59 | Formatea números a moneda | `Intl.NumberFormat("en-US")` |
| `distanceMeters()` | 60-69 | Calcula distancia Haversine entre 2 puntos | Radio terrestre × atan2 |
| `totalDistance()` | 70-74 | Suma distancias entre múltiples puntos | Iteración + Haversine |
| `polygonAreaMeters()` | 75-83 | Calcula área de polígono (Shoelace) | Fórmula Gauss |
| `formatDistance()` | 84-86 | Formatea metros a km o m | Condicional 1000 |
| `formatArea()` | 87-90 | Formatea m² a hectáreas o m² | Condicional 10000 |

**Localización en código:**
```javascript
// Línea 52-90: Funciones de formato y cálculo matemático
function formatMoney(value, digits = 2) {
  return new Intl.NumberFormat("en-US", {...}).format(Number(value || 0));
}

// Línea 60: Haversine - Distancia entre 2 puntos GPS
function distanceMeters(p1, p2) {
  const R = 6371e3; // Radio terrestre
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + 
            Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
```

---

### 🗺️ Componente Principal: FakeSatelliteMap

| Línea | Concepto | Descripción |
|-------|----------|-------------|
| **259-287** | Declaración | `function FakeSatelliteMap({ ... })`  |
| **298-311** | Estados | `useState()` para tabs, capas, modos |
| **321-430** | Capas Leaflet | `useMemo()` que genera todas las capas del mapa |
| **484** | Eventos mapa | `useEffect()` que añade listeners de click/mousemove |
| **531-545** | Limpiar dibujos | `clearDraw()` - elimina líneas/áreas dibujadas |
| **700+** | Renderizado | `return <div>` con estructura del mapa |

**Localización del manejo de herramientas:**
```javascript
// Línea 484-680: useEffect principal - Manejo de clics y eventos de mapa
useEffect(() => {
  const onClick = (e) => {
    // Línea 490-550: Lógica de "Seleccionar lote"
    if (toolCode === "select") {
      // Crear círculo rojo, mostrar detalles
    }
    
    // Línea 552-610: Lógica de "Medir distancia"
    if (toolCode === "measure") {
      // Agregar punto, calcular distancia acumulada
    }
    
    // Línea 612-690: Lógica de "Dibujar polígono"
    if (toolCode === "draw") {
      // Agregar vértice, calcula área con Shoelace
    }
    
    // Línea 620-670: Lógica de "Dibujar círculo"
    if (toolCode === "circle") {
      // Calcula área, suministros, beneficiarios
    }
  };
  map.on('click', onClick);
  map.on('mousemove', onMouseMove);
}, [toolCode, areaStats]);
```

---

### 📊 Componente: ProjectInfoPanel

| Línea | Elemento | Descripción |
|-------|----------|-------------|
| **1276-1288** | Declaración | `function ProjectInfoPanel({ selectedProject, ... })` |
| **1290-1291** | Estados | `activeChart`, `activeDonutFilter` |
| **1293-1340** | Gráfico Dona | `useMemo()` que calcula datos del gráfico |
| **1345-1625** | Sidebar | Renderizado principal del panel lateral |
| **1366-1390** | Botones utilitarios | Grid con 13 utilitarios |

**Localización del gráfico Dona:**
```javascript
// Línea 1293-1340: Lógica del gráfico de dona
const donutData = useMemo(() => {
  if (!areaStats?.records) return null;
  
  // Línea 1298-1335: Switch sobre activeDonutFilter
  if (activeDonutFilter === 'Servicio eléctrico') {
    leftValue = records.filter(r => r.servicioElectrico === 'Con servicio').length;
    rightValue = records.filter(r => r.servicioElectrico === 'Sin servicio').length;
  }
  // ... más condiciones para Cocina GLP, Combustible, Estado, Sexo, Beneficiarios
  
  // Línea 1337-1338: Cálculo del porcentaje
  const total = leftValue + rightValue || 1;
  const percent = Math.round((leftValue / total) * 100);
  
  return { title, leftLabel, rightLabel, leftValue, rightValue, percent };
}, [areaStats, activeDonutFilter]);
```

**Localización del renderizado del gráfico:**
```javascript
// Línea 1593-1625: Renderizado visual del gráfico dona
{donutData && (
  <div className="mt-4 rounded-2xl border border-slate-700/50 bg-[#111a31] p-5">
    {/* Línea 1598-1606: Donut visual con conic-gradient */}
    <div className="relative w-40 h-40 mx-auto mb-6">
      <div className="absolute inset-0 rounded-full" style={{
        background: `conic-gradient(#38bdf8 0% ${donutData.percent}%, #4ade80 ${donutData.percent}% 100%)`
      }}></div>
      <div className="absolute inset-5 rounded-full bg-[#111a31]">
        <span>{donutData.leftValue + donutData.rightValue}</span>
      </div>
    </div>
    
    {/* Línea 1608-1617: Leyenda de colores */}
    <div className="flex justify-center gap-4">
      <div className="flex items-center gap-1.5 text-cyan-200">
        <div className="w-2.5 h-2.5 bg-[#38bdf8]"></div>
        {donutData.leftLabel} ({donutData.leftValue})
      </div>
      <div className="flex items-center gap-1.5 text-emerald-300">
        <div className="w-2.5 h-2.5 bg-[#4ade80]"></div>
        {donutData.rightLabel} ({donutData.rightValue})
      </div>
    </div>
  </div>
)}
```

---

### 🎯 Botones de Utilitarios

**Línea 1366-1390: Array de utilitarios y botones**

```javascript
{[
  { icon: "📁", label: "Documentos guardados", action: onOpenSavedDocs },
  { icon: "🖼️", label: "Imágenes", action: () => alert("...") },
  { icon: "📍", label: "Ubicación", action: () => alert("...") },
  { icon: "PDF", label: "PDF", action: () => alert("...") },
  { icon: "👥", label: "Beneficiarios", action: () => alert("...") },
  { icon: "▣", label: "Módulos", action: () => alert("...") },
  { icon: "🧾", label: "Liquidaciones", action: onOpenLiquidacion },
  { icon: "📝", label: "Informes técnicos y resoluciones", action: onOpenInformeTecnico },
  { icon: "🔄", label: "Sincronizar aplicativos externos como BONOGAS2.0", action: () => alert("...") },
  // Herramientas GIS (isMapTool: true)
  { icon: "☝", label: "Seleccionar lote o vivienda", isMapTool: true },
  { icon: "📏", label: "Medir distancia", isMapTool: true },
  { icon: "⬠", label: "Dibujar área o polígono", isMapTool: true },
  { icon: "○", label: "Dibujar círculo", isMapTool: true },
].map((item, idx) => {
  const isActive = item.isMapTool && activeTool === item.label;
  return (
    <button
      key={idx}
      onClick={() => {
        if (item.isMapTool) setActiveTool(item.label);
        if (item.action) item.action();
      }}
      className={`grid min-h-[38px] place-items-center rounded-lg px-1 py-2 text-xs font-black shadow ${...}`}
    >
      {item.icon}
    </button>
  );
})}
```

### Flujo Exacto (Click -> Funcion -> Resultado)

#### A) Utilitarios normales (abren modal/alerta)

Cuando haces click en un boton que tiene `action`, se ejecuta la funcion directa:

```javascript
// src/App.jsx (ProjectInfoPanel)
onClick={() => {
  if (item.isMapTool) setActiveTool(item.label);
  if (item.action) item.action();
}}
```

Ejemplos reales de acciones conectadas:

```javascript
// src/App.jsx (App -> ProjectInfoPanel props)
onOpenLiquidacion={() => setLiquidacionOpen(true)}
onOpenInformeTecnico={() => setInformeTecnicoOpen(true)}
onOpenSavedDocs={() => setSavedDocsOpen(true)}
```

Interpretacion:
- `Liquidaciones` -> abre modal de liquidaciones.
- `Informes tecnicos y resoluciones` -> abre modal de informes.
- `Documentos guardados` -> abre panel/modal de documentos.
- `Imagenes`, `Ubicacion`, `PDF`, `Beneficiarios`, `Modulos`, `BONOGAS` -> por ahora muestran `alert(...)`.

#### B) Utilitarios GIS (cambian herramienta activa del mapa)

Al hacer click en una herramienta GIS, no abre modal: cambia el estado `activeTool`.

```javascript
// src/App.jsx (ProjectInfoPanel)
if (item.isMapTool) setActiveTool(item.label);
```

Luego, en el mapa, ese label se traduce a un codigo interno:

```javascript
// src/App.jsx (FakeSatelliteMap)
let toolCode = "select";
if (activeTool === "Medir distancia") toolCode = "measure";
if (activeTool === "Dibujar area o poligono") toolCode = "polygon";
if (activeTool === "Dibujar circulo") toolCode = "circle";
```

Con ese `toolCode`, el mapa decide la logica de click:

```javascript
// src/App.jsx (FakeSatelliteMap)
if (toolCode === "measure") {
  drawingPointsRef.current.push(e.latlng);
  updateDrawingPreview();
}

if (toolCode === "polygon") {
  drawingPointsRef.current.push(e.latlng);
  updateDrawingPreview();
}

if (toolCode === "circle") {
  // 1er click: centro
  // 2do click: radio + estadisticas
}
```

### Fragmentos Importantes Por Herramienta GIS

#### 1) Medir distancia

```javascript
// Preview de linea y distancia acumulada
if (toolCode === "measure" && pts.length > 1) {
  tempShapeRef.current = L.polyline(pts, {
    color: "#0ea5e9",
    weight: 4,
    dashArray: "6 6",
  }).addTo(drawLayerRef.current);
  addMeasureTooltip(L, tempShapeRef.current, formatDistance(totalDistance(pts)));
}
```

Que calcula:
- `totalDistance(pts)` suma tramo por tramo.
- `formatDistance(...)` muestra en m o km.

#### 2) Dibujar area o poligono

```javascript
if (toolCode === "polygon" && pts.length > 1) {
  tempShapeRef.current = (
    pts.length > 2
      ? L.polygon(pts, {
          color: "#f59e0b",
          weight: 3,
          fillColor: "#f59e0b",
          fillOpacity: 0.22,
        })
      : L.polyline(pts, { color: "#f59e0b", weight: 3, dashArray: "6 6" })
  ).addTo(drawLayerRef.current);

  if (pts.length > 2)
    addMeasureTooltip(L, tempShapeRef.current, formatArea(polygonAreaMeters(pts)));
}
```

Que calcula:
- Cuando hay al menos 3 puntos, calcula area con `polygonAreaMeters(pts)`.
- `formatArea(...)` muestra m2 o ha.

#### 3) Dibujar circulo

```javascript
if (toolCode === "circle") {
  if (!circleCenterRef.current) {
    circleCenterRef.current = e.latlng; // primer click
  } else {
    const r = distanceMeters(circleCenterRef.current, e.latlng);
    const areaSqMeters = Math.PI * r * r;

    setAreaStats({
      type: "circulo",
      title: "Radio: " + formatDistance(r) + " · Area: " + formatArea(areaSqMeters),
      total: Math.floor(r * 0.15) + 1,
      conectados: Math.floor(r * 0.08) + 1,
      construccion: Math.floor(r * 0.04),
      penalizados: Math.floor(r * 0.01),
      beneficiarios: Math.floor(r * 0.18) + 1,
      liquidacion: r * 450,
    });

    circleCenterRef.current = null; // finaliza el circulo
  }
}
```

Que calcula:
- Radio con `distanceMeters(...)`.
- Area con `Math.PI * r * r`.
- Estadisticas derivadas del radio.

#### 4) Seleccionar lote o vivienda

```javascript
// En modo seleccion, el flujo de dibujo no corre
if (toolCode === "select") return;
```

Interpretacion:
- Esta herramienta se maneja con la logica de seleccion de objetos/capas del mapa.
- No entra al flujo de dibujo (linea/poligono/circulo).

---

### 📸 Componente: EvidenceUploader

| Línea | Elemento | Descripción |
|-------|----------|-------------|
| **1122-1274** | Componente | Cargador de evidencia fotográfica |
| **1125-1141** | Estados | Fotos, error, foto seleccionada |
| **1146+** | Lógica | Validar tipos, tamaño, cargar imágenes |

**Localización:**
```javascript
// Línea 1122: Componente de carga de evidencia
function EvidenceUploader() {
  const [photos, setPhotos] = useState([...]);
  const handleFileSelect = (e) => {
    // Validar archivo
    // Añadir a estado
  };
  return <div>...</div>;
}
```

---

### 🗂️ Componente: CreateProjectModal

| Línea | Elemento | Descripción |
|-------|----------|-------------|
| **1632-1820** | Componente | Modal para crear/editar proyectos |
| **1647** | Estado | `form` - datos del formulario |
| **1800+** | Renderizado | Formulario con inputs |

---

### 🏠 Componente Principal: App

**Localización de estados y estructura principal:**

| Línea | Elemento | Descripción |
|-------|----------|-------------|
| **2200+** | Función App | Componente raíz `function App()` |
| **2300-2400** | Estados principales | `view`, `selectedProject`, `selectedSupply`, `areaStats`, etc. |
| **2700-3100** | Renderizado | estructura principal con sidebar, mapa y paneles |

```javascript
// Línea 2200: Función App principal
function App() {
  // Línea 2300-2350: Estados principales
  const [view, setView] = useState("projects");
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedSupply, setSelectedSupply] = useState(null);
  const [areaStats, setAreaStats] = useState(null);
  const [activeTool, setActiveTool] = useState(null);
  
  // Línea 2600-2700: Renderizado condicional
  return (
    <div className="flex h-screen w-full gap-3 bg-slate-900 p-3">
      {/* Línea 2786-2889: Sidebar izquierdo */}
      <aside className="...">
        {/* Opciones de navegación */}
      </aside>
      
      {/* Línea 2900-3100: Área principal */}
      {view === "projects" && <ProjectsView ... />}
      {view === "satcontrol" && (
        <div className="relative grid grid-cols-[auto_1fr_auto]">
          {/* Línea 3000+: Mapa y paneles */}
          <FakeSatelliteMap ... />
          <ProjectInfoPanel ... />
        </div>
      )}
    </div>
  );
}
```

---

### 🎨 Componentes de Utilidad UI

| Línea | Componente | Uso |
|-------|-----------|-----|
| **91-104** | `Icon()` | Icono activo/inactivo |
| **105-114** | `LayersIcon()` | SVG de capas |
| **115-125** | `UploadIcon()` | SVG de carga |
| **126-133** | `WeatherIcon()` | SVG de clima |
| **134-143** | `CompareIcon()` | SVG de comparación |
| **144-158** | `ToolbarIconButton()` | Botón de toolbar |
| **160-174** | `StatCard()` | Tarjeta de estadística |
| **175-257** | `ProjectCard()` | Tarjeta de proyecto |

---

## 🔍 Buscar por Funcionalidad

### **¿Dónde buscar estadísticas de área?**
```
Líneas 650-680: Cálculos cuando se dibuja círculo
Líneas 1000-1030: Cálculos cuando se dibuja polígono
Línea 1285-1340: Cálculos de estadísticas seleccionadas
```

### **¿Dónde buscar estilos de colores?**
```
Línea 1600: Conic-gradient del gráfico dona
  - Cyan #38bdf8 (izquierda)
  - Verde #4ade80 (derecha)
Línea 1610-1617: Leyenda de colores
```

### **¿Dónde buscar manejo de capas de mapa?**
```
Líneas 321-430: useMemo que genera todas las capas
Líneas 346-378: Capa de viviendas
Líneas 379-399: Capa de morosidad
Líneas 400-428: Capa temática de calor
```

### **¿Dónde buscar interactividad del mapa?**
```
Líneas 484-680: useEffect principal del mapa
Línea 490-550: Seleccionar lote/vivienda (tool="select")
Línea 552-610: Medir distancia (tool="measure")
Línea 612-680: Dibujar polígono (tool="draw")
Línea 620-670: Dibujar círculo (tool="circle")
```

### **¿Dónde buscar cálculos matemáticos?**
```
Línea 60-69: Haversine (distancia GPS)
Línea 70-74: Suma de distancias
Línea 75-83: Área de polígono (Shoelace)
Línea 1337-1338: Porcentaje para gráfico dona
```



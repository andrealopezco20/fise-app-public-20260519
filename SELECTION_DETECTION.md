# 🗺️ Guía: Detección Automática de Elementos en Áreas

## ¿Qué es?

Cuando utilizas las herramientas de dibujo (círculo o polígono) en el mapa, el sistema **detecta automáticamente todos los elementos contenidos dentro del área dibujada** y los selecciona.

## Elementos Detectables

### 📍 Viviendas / Suministros (Beneficiarios)
- Puntos cyan (conectado) o rojo (en construcción)
- Se detectan si están completamente dentro del área

### 🏘️ Lotes / Estratos
- Polígonos de colores (verde/amarillo/rojo)
- Se detectan si cualquier parte del lote intersecta con el área

### 🔧 Infraestructura de Gas

| Tipo | Color | Descripción |
|------|-------|-------------|
| **Troncal/Principal** | Naranja | Tubería principal de gas |
| **Ramales/Secundaria** | Verde | Redes secundarias de instalación |
| **Concesionaria** | Violeta | Redes por concesionaria |

Se detectan si la línea intersecta con el área dibujada.

---

## 📖 Cómo Usar

### 1️⃣ Opción A: Dibujar un Círculo

1. Haz click en la herramienta **"Dibujar círculo"** en el toolbar inferior
2. **Primer click** en el mapa: marca el centro del círculo
3. **Segundo click**: marca el radio (dibuja el círculo)
4. ✅ El sistema automáticamente:
   - Detecta todos los beneficiarios dentro
   - Detecta todos los lotes que intersectan
   - Detecta tuberías que atraviesan el círculo
   - Selecciona todos los elementos
   - Muestra estadísticas en el panel derecho

### 2️⃣ Opción B: Dibujar un Polígono/Área

1. Haz click en **"Dibujar área o polígono"** en el toolbar inferior
2. Haz **múltiples clicks** para definir los vértices del polígono (mínimo 3)
3. Haz click en el botón **"Finalizar"** cuando termines
4. ✅ El sistema automáticamente:
   - Detecta todos los beneficiarios dentro del polígono
   - Detecta todos los lotes que intersectan
   - Detecta tuberías que atraviesan el polígono
   - Selecciona todos los elementos
   - Muestra estadísticas en el panel derecho

---

## 📊 Estadísticas Mostradas

Cuando completas un área, ves en el panel derecho:

- **Total**: Cantidad de beneficiarios detectados
- **Conectados**: Beneficiarios ya conectados al servicio
- **En construcción**: Beneficiarios en proceso de instalación
- **Penalizados**: Beneficiarios con morosidad
- **Beneficiarios**: Personas impactadas
- **Liquidación**: Total de liquidaciones
- **Pendiente**: Monto pendiente de recaudación

---

## 🎯 Comportamiento

### Selección Automática
- Todos los elementos detectados se seleccionan automáticamente
- Aparecen resaltados en el mapa con bordes blancos
- Se muestran en la lista del panel derecho

### Panel Derecho
- Se abre automáticamente mostrando todos los elementos
- Puedes hacer scroll para ver todos
- Puedes hacer click en cada elemento para más detalles

### Limpiar Selección
- Usa el botón **"Limpiar"** para borrar la selección
- O usa la herramienta **"Seleccionar lote o vivienda"** para cambiar

---

## ⚙️ Detalles Técnicos

- Las coordenadas de elementos se generan de forma determinística (mismas cada vez)
- La detección usa algoritmos precisos de geometría:
  - Ray Casting para polígonos
  - Distancia Haversine para círculos
  - Intersección línea-geometría
- Todos los elementos están en sistema de coordenadas WGS84 (lat/lng)

---

## 💡 Tips

- **Para cambiar de herramienta**: Haz click en otra herramienta en el toolbar
- **Para anular un círculo/polígono**: Haz click en el botón "Limpiar"
- **Para ver detalles**: Haz click en cualquier elemento en la lista
- **Para seleccionar múltiples**: Usa Ctrl+click en elementos individuales

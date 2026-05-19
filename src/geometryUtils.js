/**
 * Utilitarios de geometría para detección de elementos dentro de áreas
 * Incluye: punto en polígono, punto en círculo, intersección línea-área
 */

/**
 * Calcula la distancia entre dos puntos (lat/lng) en metros usando Haversine
 */
export function distanceMeters(p1, p2) {
  if (!p1 || !p2) return 0;
  const R = 6371e3; // Radio de la Tierra en metros
  const lat1 = (p1.lat * Math.PI) / 180;
  const lat2 = (p2.lat * Math.PI) / 180;
  const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
  const dLng = ((p2.lng - p1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Detecta si un punto está dentro de un círculo
 * @param {Object} point - Punto {lat, lng}
 * @param {Object} center - Centro del círculo {lat, lng}
 * @param {number} radius - Radio en metros
 * @returns {boolean}
 */
export function isPointInCircle(point, center, radius) {
  const distance = distanceMeters(point, center);
  return distance <= radius;
}

/**
 * Algoritmo de Ray Casting para detectar si un punto está dentro de un polígono
 * @param {Object} point - Punto {lat, lng}
 * @param {Array} polygon - Array de puntos [{lat, lng}, ...]
 * @returns {boolean}
 */
export function isPointInPolygon(point, polygon) {
  if (!polygon || polygon.length < 3) return false;

  const x = point.lng;
  const y = point.lat;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

/**
 * Detecta si una línea intersecta con un círculo
 * @param {Array} linePoints - Array de puntos de la línea [{lat, lng}, ...]
 * @param {Object} center - Centro del círculo {lat, lng}
 * @param {number} radius - Radio en metros
 * @returns {boolean}
 */
export function doesLineIntersectCircle(linePoints, center, radius) {
  if (!linePoints || linePoints.length < 2) return false;

  for (let i = 0; i < linePoints.length - 1; i++) {
    const p1 = linePoints[i];
    const p2 = linePoints[i + 1];

    // Distancia del centro a cada segmento de línea
    const dist = distanceToLineSegment(center, p1, p2);
    if (dist <= radius) return true;
  }

  return false;
}

/**
 * Calcula la distancia más corta de un punto a un segmento de línea
 * @param {Object} point - Punto {lat, lng}
 * @param {Object} p1 - Inicio del segmento {lat, lng}
 * @param {Object} p2 - Fin del segmento {lat, lng}
 * @returns {number} Distancia en metros
 */
function distanceToLineSegment(point, p1, p2) {
  const d1 = distanceMeters(point, p1);
  const d2 = distanceMeters(point, p2);
  const d = distanceMeters(p1, p2);

  if (d === 0) return d1;

  let t = ((point.lng - p1.lng) * (p2.lng - p1.lng) + (point.lat - p1.lat) * (p2.lat - p1.lat)) / (d * d);
  t = Math.max(0, Math.min(1, t));

  const closestPoint = {
    lat: p1.lat + t * (p2.lat - p1.lat),
    lng: p1.lng + t * (p2.lng - p1.lng),
  };

  return distanceMeters(point, closestPoint);
}

/**
 * Detecta si una línea intersecta con un polígono
 * @param {Array} linePoints - Array de puntos de la línea [{lat, lng}, ...]
 * @param {Array} polygon - Array de puntos del polígono [{lat, lng}, ...]
 * @returns {boolean}
 */
export function doesLineIntersectPolygon(linePoints, polygon) {
  if (!linePoints || linePoints.length < 2 || !polygon || polygon.length < 3) return false;

  // Verificar si algún punto de la línea está dentro del polígono
  for (const point of linePoints) {
    if (isPointInPolygon(point, polygon)) return true;
  }

  // Verificar si la línea cruza algún borde del polígono
  for (let i = 0; i < linePoints.length - 1; i++) {
    const lineSeg = [linePoints[i], linePoints[i + 1]];
    for (let j = 0; j < polygon.length; j++) {
      const polyEdge = [polygon[j], polygon[(j + 1) % polygon.length]];
      if (doLineSegmentsIntersect(lineSeg[0], lineSeg[1], polyEdge[0], polyEdge[1])) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Detecta si dos segmentos de línea se intersectan
 */
function doLineSegmentsIntersect(p1, p2, p3, p4) {
  const ccw = (A, B, C) => {
    return (C.lat - A.lat) * (B.lng - A.lng) > (B.lat - A.lat) * (C.lng - A.lng);
  };

  return ccw(p1, p3, p4) !== ccw(p2, p3, p4) && ccw(p1, p2, p3) !== ccw(p1, p2, p4);
}

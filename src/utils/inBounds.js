// Longitude ranges on a map that can be scrolled round the globe.
//
// google-map-react reports bounds without wrapping them: a view across the
// antimeridian, or one scrolled a world or more along, has a west or east
// edge past ±180 (west -270 and east -95 for Asia to America across the
// Pacific). Spots and clusters are given in -180…180, so a plain
// west <= lng <= east would leave out everything on the other side of the
// line: Japan's clusters at 139 there, while America's at -120 still showed.

const mod360 = (value) => ((value % 360) + 360) % 360;

// A longitude moved by whole turns to be at or east of west, within one turn.
const eastOf = (west, lng) => west + mod360(lng - west);

// Whether the span west…east (east of west, unwrapped) takes in lng.
export const lngInRange = (lng, west, east) =>
  east - west >= 360 || eastOf(west, lng) <= east;

// Whether the span west…east takes in any of minLng…maxLng (a box that
// doesn't cross the antimeridian itself, as cluster boxes don't).
export const lngRangesOverlap = (minLng, maxLng, west, east) => {
  if (east - west >= 360 || maxLng - minLng >= 360) return true;
  const start = eastOf(west, minLng);
  // Starts inside the view, or starts east of it and runs on round into it.
  return start <= east || start + (maxLng - minLng) >= west + 360;
};

// Whether a point is inside the map's visible area.
// bounds: { nw: {lat,lng}, se: {lat,lng} } (google-map-react's onChange shape).
// Unknown bounds count as in view, so nothing is hidden before the map has
// reported where it is.
export const inBounds = (lat, lng, bounds) => {
  if (!bounds || !bounds.nw || !bounds.se) return true;
  const { nw, se } = bounds;
  return lat <= nw.lat && lat >= se.lat && lngInRange(lng, nw.lng, se.lng);
};

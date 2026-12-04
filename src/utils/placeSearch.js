// The map's place search, from mymizu's own place search (the API's
// GET /api/places/search, MyMizu PlaceSearchController), as the app uses,
// rather than Google Places, which was billed per request.
//
// It finds cities, towns, stations, airports and districts, and refill spots
// by name, each with its position, so picking one needs no second lookup.

// Types the API gives a place, and refill_spot for a spot. A type not listed
// here is shown without a label.
export const RESULT_TYPES = [
  "refill_spot",
  "city",
  "town",
  "village",
  "suburb",
  "quarter",
  "prefecture",
  "station",
  "airport",
];

// Chinese, Japanese and Korean name a place in one or two characters, so one
// is worth searching for. Anything else waits for two.
const CJK = /[぀-ヿ㐀-鿿豈-﫿가-힯]/;
export const isSearchable = (query) => {
  const text = String(query || "").trim();
  return text.length >= 2 || (text.length === 1 && CJK.test(text));
};

// A match from the API, as SearchResults and the map use it, or null when it
// has no position to move the map to.
export const toSearchResult = (match) => {
  const latitude = Number(match?.latitude);
  const longitude = Number(match?.longitude);
  if (!match?.name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }
  return {
    id: String(match.id),
    name: match.name,
    address: match.address || "",
    type: match.type,
    latitude,
    longitude,
    tapId: match.tap_id ?? null,
    slug: match.tap_details?.slug ?? null,
  };
};

export const toSearchResults = (data) =>
  (Array.isArray(data?.matches) ? data.matches : [])
    .map(toSearchResult)
    .filter(Boolean);

// How far to zoom in on a picked result: a whole city, a district, or one
// place (a station, an airport, a refill spot).
export const zoomForResult = (result) => {
  switch (result?.type) {
    case "prefecture":
      return 10;
    case "city":
      return 13;
    case "town":
    case "village":
      return 14;
    case "suburb":
    case "quarter":
      return 15;
    default:
      return 17;
  }
};

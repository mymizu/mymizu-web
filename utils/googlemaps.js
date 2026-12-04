// The map's place search, without Place Details.
//
// Typing asks Autocomplete for suggestions, which carry a name and a
// description but no position. Only the suggestion that's picked is looked up,
// with the Geocoder by its place_id, for where to move the map. Place Details
// used to be fetched for every suggestion before anything was picked, and was
// most of the Places bill.
function googleMapsAPI(map, maps) {
  const autoCompleteService = new maps.places.AutocompleteService();
  const geocoder = new maps.Geocoder();

  const search = (input, callback) => {
    autoCompleteService.getPlacePredictions({ input }, (predictions) => {
      callback(
        (predictions || []).map((prediction) => ({
          place_id: prediction.place_id,
          name: prediction.structured_formatting?.main_text || prediction.description,
          formatted_address: prediction.structured_formatting?.secondary_text || "",
        }))
      );
    });
  };

  // Where a picked suggestion is, as { lat, lng }, or null if the Geocoder
  // can't place it.
  const lookupPlace = (placeId) =>
    geocoder
      .geocode({ placeId })
      .then(({ results }) => {
        const location = results?.[0]?.geometry?.location;
        return location ? { lat: location.lat(), lng: location.lng() } : null;
      })
      .catch(() => null);

  return {
    map,
    maps,
    search,
    lookupPlace,
  };
}

export default googleMapsAPI;

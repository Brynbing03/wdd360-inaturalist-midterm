const placeForm = document.querySelector("#place-form");
const placeSearch = document.querySelector("#place-search");
const placesSection = document.querySelector("#places");
const resultsSection = document.querySelector("#results");

// this will listen for the form submission and prevent the page from refreshing... :)
placeForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const searchTerm = placeSearch.value.trim();

  if (!searchTerm) return;

  placesSection.innerHTML = "<p class='message'>Searching places...</p>";
  resultsSection.innerHTML = "";

  const places = await searchPlaces(searchTerm);
  displayPlaces(places);
});

async function searchPlaces(searchTerm) {


    const url = `https://api.inaturalist.org/v1/places/autocomplete?q=${encodeURIComponent(searchTerm)}`;

  try {
    //this is to send a request to the api and them wait for the response
    const response = await fetch(url);
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error("Error searching places:", error);
    placesSection.innerHTML = "<p class='message'>Something went wrong searching places.</p>";
    return [];
  }
}

function displayPlaces(places) {
  placesSection.innerHTML = "";

  if (places.length === 0) {
    placesSection.innerHTML = "<p class='message'>No places found.</p>";
    return;
  }

  places.forEach((place) => {
    //create a button for each place returned by the api
    const button = document.createElement("button");
    button.classList.add("place-button");
    button.textContent = place.display_name || place.name;

    button.addEventListener("click", () => {
      getIdentifications(place.id);
    });

    placesSection.appendChild(button);
  });
}

async function getIdentifications(placeId) {
    resultsSection.innerHTML = "<p class='message'>Loading identifications...</p>";
// build the api url using the selected place id
    const url = `https://api.inaturalist.org/v1/observations?place_id=${placeId}&per_page=100&photos=true`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    const uniqueObservations = removeDuplicates(data.results);
    displayIdentifications(uniqueObservations);
  } catch (error) {
    console.error("Error getting identifications:", error);
    resultsSection.innerHTML = "<p class='message'>Something went wrong loading identifications.</p>";
  }
}

function removeDuplicates(observations) {
    // use a set to remove the publicates: the extra stretch thing
    const seenTaxonIds = new Set();

  return observations.filter((observation) => {
    const taxon = observation.taxon;

    if (!taxon || seenTaxonIds.has(taxon.id)) {
      return false;
    }

    seenTaxonIds.add(taxon.id);
    return true;
  });
}

function displayIdentifications(observations) {
  resultsSection.innerHTML = "";

  if (observations.length === 0) {
    resultsSection.innerHTML = "<p class='message'>No identifications found.</p>";
    return;
  }

  const grid = document.createElement("div");
  grid.classList.add("grid");

  //display and create cards with species info and the pics
  observations.forEach((observation) => {
    const taxon = observation.taxon;
    const photo = observation.photos?.[0];

    const card = document.createElement("article");
    card.classList.add("card");

    const image = document.createElement("img");

    image.src =
      photo?.url?.replace("square", "medium") ||
      taxon.default_photo?.medium_url ||
      taxon.default_photo?.square_url ||
      "https://placehold.co/300x200?text=No+Image";

    image.alt = taxon.preferred_common_name || taxon.name;

    const name = document.createElement("h3");
    name.textContent = taxon.preferred_common_name || taxon.name;

    const scientificName = document.createElement("p");
    scientificName.textContent = taxon.name;

    card.appendChild(image);
    card.appendChild(name);
    card.appendChild(scientificName);

    grid.appendChild(card);
  });

  resultsSection.appendChild(grid);
}
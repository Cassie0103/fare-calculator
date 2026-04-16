// 🌍 Initialize Map
let map = L.map('map').setView([14.5995, 120.9842], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19
}).addTo(map);

let marker1, marker2, routeLine;

// 📍 Convert place to coordinates
async function getCoordinates(place) {
  let response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${place}`);
  let data = await response.json();

  if (!data || data.length === 0) {
    alert("Location not found: " + place);
    throw new Error("Invalid location");
  }

  return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
}

// 🚗 Get REAL ROUTE distance + geometry
async function getRoute(coord1, coord2) {
  let url = `https://router.project-osrm.org/route/v1/driving/` +
    `${coord1[1]},${coord1[0]};${coord2[1]},${coord2[0]}?overview=full&geometries=geojson`;

  let response = await fetch(url);
  let data = await response.json();

  if (!data.routes || data.routes.length === 0) {
    alert("No route found");
    throw new Error("Routing failed");
  }

  let route = data.routes[0];

  return {
    distance: route.distance / 1000, // meters → km
    geometry: route.geometry.coordinates
  };
}

// 🚀 MAIN FUNCTION
async function calculateFare() {
  try {
    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;

    let coord1 = await getCoordinates(from);
    let coord2 = await getCoordinates(to);

    // 🛣️ Get real route
    let routeData = await getRoute(coord1, coord2);
    let distance = routeData.distance;

    // 📌 Fare Rule
    let roundedKm = Math.ceil(distance);

    let fare;
    if (roundedKm <= 1) {
      fare = 25;
    } else {
      fare = 25 + (roundedKm - 1) * 10;
    }

    // 🧾 Display
    document.getElementById("distance").innerText =
      "Route Distance: " + distance.toFixed(2) + " km";

    document.getElementById("fare").innerText =
      "Fare: ₱" + fare.toFixed(2);

    // 📍 Remove old markers/route
    if (marker1) map.removeLayer(marker1);
    if (marker2) map.removeLayer(marker2);
    if (routeLine) map.removeLayer(routeLine);

    // 📍 Add markers
    marker1 = L.marker(coord1).addTo(map).bindPopup("From").openPopup();
    marker2 = L.marker(coord2).addTo(map).bindPopup("To");

    // 🛣️ Draw route line
    let latlngs = routeData.geometry.map(coord => [coord[1], coord[0]]);
    routeLine = L.polyline(latlngs).addTo(map);

    // 🔍 Fit map to route
    map.fitBounds(routeLine.getBounds());

  } catch (error) {
    console.error(error);
  }
}
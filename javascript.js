const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const statusMessage = document.getElementById("status-message");
const weatherCard = document.getElementById("weather-card");

const cityNameEl = document.getElementById("city-name");
const descriptionEl = document.getElementById("weather-description");
const iconEl = document.getElementById("weather-icon");
const temperatureEl = document.getElementById("temperature");
const humidityEl = document.getElementById("humidity");

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function toggleLoading(isLoading) {
  searchBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? "Loading..." : "Search";
}

function renderWeather(data) {
  const country = data.sys?.country ? `, ${data.sys.country}` : "";
  const description = data.weather?.[0]?.description ?? "No description available";
  const iconCode = data.weather?.[0]?.icon;
  const tempC = Math.round(data.main.temp);
  const humidity = data.main.humidity;

  cityNameEl.textContent = `${data.name}${country}`;
  descriptionEl.textContent = description;
  temperatureEl.textContent = `${tempC}°C`;
  humidityEl.textContent = `${humidity}%`;

  if (iconCode) {
    iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    iconEl.alt = description;
    iconEl.classList.remove("hidden");
  } else {
    iconEl.classList.add("hidden");
  }

  weatherCard.classList.remove("hidden");
}

async function fetchWeatherByCity(city) {
  const endpoint = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${encodeURIComponent(API_KEY)}&units=metric`;
  const response = await fetch(endpoint);

  // fetch() does not reject on HTTP 4xx/5xx responses, so check response.ok explicitly
  if (!response.ok) {
    let errorDetail = "Could not fetch weather data.";
    try {
      const errorBody = await response.json();
      if (errorBody?.message) {
        errorDetail = errorBody.message;
      }
    } catch {
      // Ignore JSON parse errors on error responses
    }

    if (response.status === 404) {
      throw new Error(`City "${city}" was not found. Check spelling and try again.`);
    }
    if (response.status === 401) {
      throw new Error("Invalid API key. Check your OpenWeatherMap API key (new keys can also take a short time to activate).");
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  weatherCard.classList.add("hidden");

  if (!city) {
    setStatus("Please enter a city name.", true);
    cityInput.focus();
    return;
  }

  if (!API_KEY || API_KEY === "YOUR_OPENWEATHERMAP_API_KEY") {
    setStatus("Add your OpenWeatherMap API key in script.js before searching.", true);
    return;
  }

  toggleLoading(true);
  setStatus(`Fetching weather for ${city}...`, false);

  try {
    const data = await fetchWeatherByCity(city);
    renderWeather(data);
    setStatus("");
  } catch (error) {
    // Handles network drops, DNS failures, and HTTP error messages thrown above
    const message =
      error.name === "TypeError"
        ? "Network error. Check your internet connection and try again."
        : error.message;
    setStatus(message, true);
  } finally {
    toggleLoading(false);
  }
});
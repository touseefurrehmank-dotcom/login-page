const weatherKey = "YOUR_OPENWEATHERMAP_API_KEY";
const airKey = "YOUR_AIRVISUAL_API_KEY";

const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

searchBtn.addEventListener("click", () => {
  const city = document.getElementById("cityInput").value;
  if (city) getWeather(city);
});

locationBtn.addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(pos => {
    getWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
  });
});

async function getWeather(city) {
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${weatherKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${weatherKey}&units=metric`;

  const [weatherRes, forecastRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(forecastUrl)
  ]);
  const weatherData = await weatherRes.json();
  const forecastData = await forecastRes.json();
  updateUI(weatherData, forecastData);
  getAirQuality(weatherData.coord.lat, weatherData.coord.lon);
}

async function getWeatherByCoords(lat, lon) {
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${weatherKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${weatherKey}&units=metric`;

  const [weatherRes, forecastRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(forecastUrl)
  ]);
  const weatherData = await weatherRes.json();
  const forecastData = await forecastRes.json();
  updateUI(weatherData, forecastData);
  getAirQuality(lat, lon);
}

async function getAirQuality(lat, lon) {
  const airUrl = `https://api.airvisual.com/v2/nearest_city?lat=${lat}&lon=${lon}&key=${airKey}`;
  const res = await fetch(airUrl);
  const data = await res.json();
  document.getElementById("aqi").textContent = `Air Quality Index: ${data.data.current.pollution.aqius}`;
}

function updateUI(weather, forecast) {
  document.getElementById("cityName").textContent = weather.name;
  document.getElementById("description").textContent = weather.weather[0].description;
  document.getElementById("temperature").textContent = `${weather.main.temp.toFixed(1)}°C`;
  document.getElementById("details").textContent = `Humidity: ${weather.main.humidity}% | Wind: ${weather.wind.speed} m/s`;
  document.getElementById("icon").src = `https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`;

  const forecastDiv = document.getElementById("forecast");
  forecastDiv.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const day = forecast.list[i * 8]; // every 24 hours
    const date = new Date(day.dt_txt).toLocaleDateString('en', { weekday: 'short' });
    forecastDiv.innerHTML += `
      <div class="forecast-day">
        <p>${date}</p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" />
        <p>${day.main.temp.toFixed(1)}°C</p>
      </div>
    `;
  }
}

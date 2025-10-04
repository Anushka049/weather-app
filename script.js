const apiKey = "d3fb6aa6aa5fdd8befff56759feb8727";

// Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const feelsLike = document.getElementById("feelsLike");
const description = document.getElementById("description");
const localTime = document.getElementById("localTime");
const weatherIcon = document.getElementById("weatherIcon");
const forecastContainer = document.getElementById("forecastContainer");
const historyList = document.getElementById("historyList");
const locateBtn = document.getElementById("locateBtn");

// --- Main Weather Fetch ---
async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );
    const data = await res.json();

    if (data.cod !== 200) {
      alert(data.message);
      return;
    }

    displayWeather(data);
    saveHistory(city);
    getForecast(city);
  } catch (error) {
    console.error("Error fetching weather:", error);
  }
}

// --- Display Weather Info ---
function displayWeather(data) {
  cityName.textContent = `${data.name}, ${data.sys.country}`;
  temp.textContent = `🌡 Temp: ${data.main.temp}°C`;
  feelsLike.textContent = `Feels like: ${data.main.feels_like}°C`;
  description.textContent = `☁ ${data.weather[0].description}`;

  // Time
    const timezoneOffset = data.timezone; // in seconds
    const local = new Date(Date.now() + timezoneOffset * 1000 - new Date().getTimezoneOffset() * 60000);
    localTime.textContent = `🕒 Local Time: ${local.toLocaleString()}`;

  // Icon
  const iconCode = data.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  changeBackground(data.weather[0].description);
}

// --- Change Background ---
function changeBackground(desc) {
  let bg = "assets/default.jpg";
  if (desc.includes("rain")) bg = "assets/rainy.jpg";
  else if (desc.includes("cloud")) bg = "assets/cloudy.jpg";
  else if (desc.includes("clear")) bg = "assets/sunny.jpg";
  document.body.style.backgroundImage = `url(${bg})`;
}

// --- Geolocation ---
locateBtn.addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
      );
      const data = await res.json();
      displayWeather(data);
      getForecast(`${data.name}`);
    },
    (err) => {
      alert("Unable to get location.");
    }
  );
});

// --- History ---
function saveHistory(city) {
  let history = JSON.parse(localStorage.getItem("history")) || [];
  if (!history.includes(city)) {
    history.unshift(city);
    if (history.length > 5) history.pop(); // keep last 5
    localStorage.setItem("history", JSON.stringify(history));
    renderHistory();
  }
}

function renderHistory() {
  historyList.innerHTML = "";
  let history = JSON.parse(localStorage.getItem("history")) || [];
  history.forEach((city) => {
    const li = document.createElement("li");
    li.textContent = city;
    li.addEventListener("click", () => getWeather(city));
    historyList.appendChild(li);
  });
}

// --- Forecast ---
async function getForecast(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
  );
  const data = await res.json();
  displayForecast(data);
}

function displayForecast(data) {
  forecastContainer.innerHTML = "";
  const daily = {};

  data.list.forEach((item) => {
    const date = item.dt_txt.split(" ")[0];
    if (!daily[date]) {
      daily[date] = {
        temp: item.main.temp,
        desc: item.weather[0].description,
        icon: item.weather[0].icon,
      };
    }
  });

  Object.keys(daily).slice(0, 5).forEach((date) => {
    const day = daily[date];
    const div = document.createElement("div");
    div.classList.add("forecast-day");
    div.innerHTML = `
      <h4>${date}</h4>
      <img src="https://openweathermap.org/img/wn/${day.icon}.png" alt="">
      <p>${day.temp}°C</p>
      <p>${day.desc}</p>
    `;
    forecastContainer.appendChild(div);
  });
}

// --- Event Listeners ---
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) getWeather(city);
});

renderHistory(); // load history on start

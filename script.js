// bio-climate-monitor JAVASCRIPT

// City search

const cityApiUrl = "https://geocoding-api.open-meteo.com/v1/search";
const weatherApiUrl = "https://api.open-meteo.com/v1/forecast";

const searchBox = document.querySelector("#CityInput");
const searchBtn = document.querySelector("#SearchButton")

// Waiting for api's response to return the correct data.
async function checkCity(city) {
    if (!city.trim()) {
        alert("Please enter a city name.");
        return;
    }

    try {

        const response = await fetch (`${cityApiUrl}?name=${encodeURIComponent(city)}&format=json`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "Weather request failed.");
        }

        const cityData = data.results[0];
        checkWeather(cityData.latitude, cityData.longitude)

    } catch (error) {
        alert(error.message);
    }
}

async function checkWeather(latitude, longitude) {

     try {

        const response = await fetch (`${weatherApiUrl}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=uv_index&format=json`);
        const data = await response.json();

        document.querySelector(".temp-result").textContent =  Math.round(data.current.temperature_2m) + "°c"; // temp
        document.querySelector(".humid-result").textContent =  data.current.relative_humidity_2m + "%"; // humid
        document.querySelector(".wind-speed-result").textContent =  data.current.wind_speed_10m + "km/h"; // windspeed
        document.querySelector(".uv-index-result").textContent = data.hourly.uv_index[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")] // uv index

     } catch (error) {
        alert(error.message);
     }
}

// Search can use enter and the displayed button.
searchBtn.addEventListener("click", (event) => {
    event.preventDefault()
    checkCity(searchBox.value);
});

searchBox.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault()
        checkCity(searchBox.value);
    }
});




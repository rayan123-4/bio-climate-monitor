// bio-climate-monitor JAVASCRIPT

// City search

const apiUrl = "https://geocoding-api.open-meteo.com/v1/search";

const searchBox = document.querySelector("#CityInput");
const searchBtn = document.querySelector("#SearchButton")

// Waiting for api's response to return the correct data.
async function checkCity(city) {
    if (!city.trim()) {
        alert("Please enter a city name.");
        return;
    }

    try {

        const response = await fetch (`${apiUrl}?name=${encodeURIComponent(city)}&format=json`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "Weather request failed.");
        }

        // Api returns returns a lot of data, so only extracting the specific one that we want.
        // document.querySelector(".real-city").textContent =  ;
        console.log(data)

    } catch (error) {
        alert(error.message);
    }
}

// Search can use enter and the displayed button.
searchBtn.addEventListener("click", () => {
        checkCity(searchBox.value);
});

searchBox.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        checkCity(searchBox.value);
    }
});




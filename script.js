// bio-climate-monitor JAVASCRIPT.

// Three.js imports.
import * as THREE from "three";
import { OrbitControls } from "jsm/controls/OrbitControls.js";
import getStarfield from "./getStarfield.js";
import * as maptilersdk from "https://cdn.maptiler.com/maptiler-sdk-js/v5.1.0/maptiler-sdk.min.mjs";

// Api Url's.
const cityApiUrl = "https://geocoding-api.open-meteo.com/v1/search";
const weatherApiUrl = "https://api.open-meteo.com/v1/forecast";
const surfaceApiUrl = "https://api.open-meteo.com/v1/ecmwf";
const aqiApiUrl = "https://air-quality-api.open-meteo.com/v1/air-quality";

// HTML displays.
const searchBox = document.querySelector("#CityInput");
const searchBtn = document.querySelector("#SearchButton");
const weatherIcon = document.querySelector("#WeatherIcon");
const tempResult = document.querySelector("#TempResult");
const chartPlaceholder = document.querySelector("#ChartPlaceholder");
const chart = document.querySelector("#myChart");

// Weather insights cards.
const rainAlert = document.querySelector("#RainAlert");
const windAlert = document.querySelector("#WindAlert");
const uvIndexAlert = document.querySelector("#UvAlert");
const highTempAlert = document.querySelector("#WarmestAlert");
const lowTempAlert = document.querySelector("#ColdestAlert");
const perfectAlert = document.querySelector("#PerfectAlert");

// For the perfect day if to show it.
let card1 = false;
let card2 = false;
let card3 = false;
let card4 = false;
let card5 = false;


// Store chart so we can remove before creating new, to stop the double overlapping chart glitch.
let weatherChart = null;

// Weather condition icons.
const weatherIcons = {
    0: "Images/sun.png",
    1: "Images/sun.png",
    2: "Images/partly-cloudy.png",
    3: "Images/cloudy.png",
    45: "Images/fog.png",
    48: "Images/fog.png",
    51: "Images/drizzle.png",
    53: "Images/drizzle.png",
    55: "Images/drizzle.png",
    56: "Images/drizzle.png",
    57: "Images/drizzle.png",
    61: "Images/shower.png",
    63: "Images/shower.png",
    65: "Images/shower.png",
    66: "Images/shower.png",
    67: "Images/shower.png",
    71: "Images/snow.png",
    73: "Images/snow.png",
    75: "Images/snow.png",
    77: "Images/snow.png",
    80: "Images/shower.png",
    81: "Images/shower.png",
    82: "Images/shower.png",
    85: "Images/snow-showers.png",
    86: "Images/snow-showers.png",
    95: "Images/thunderstorm.png",
    96: "Images/hail.png",
    99: "Images/hail.png"
};

// City search api function.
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
        const cityName = cityData.name;
        const countryName = cityData.country;
        document.querySelector("#TopPlace").textContent = cityName + ", " + countryName;

    } catch (error) {
        alert(error.message);
    }
}

// Weather result api function.
async function checkWeather(latitude, longitude) {

    // To reset the perfect day checker.
    let card1 = false;
    let card2 = false;
    let card3 = false;
    let card4 = false;
    let card5 = false;

     try {

        // Api response data stuff.
        const response = await fetch (`${weatherApiUrl}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature,visibility,pressure_msl&hourly=uv_index,vapour_pressure_deficit,soil_moisture_9_to_27cm,temperature_2m,dew_point_2m,soil_temperature_0cm,pressure_msl&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&past_days=1&timezone=auto&format=json`);
        const response1 = await fetch (`${surfaceApiUrl}?latitude=${latitude}&longitude=${longitude}&hourly=surface_temperature&timezone=auto&format=json`);
        const response2 = await fetch (`${aqiApiUrl}?latitude=${latitude}&longitude=${longitude}&current=us_aqi&timezone=auto&format=json`);
        const data = await response.json();
        const data1 = await response1.json();
        const data2 = await response2.json();

        // For the city time and date.
        const dateAndTime = data.current.time.split("T");
        const cityDate = dateAndTime[0]; // Date
        const cityTime = dateAndTime[1]; // Time

        // Displaying the city time and date.
        document.querySelector("#TopDate").textContent = cityDate;
        document.querySelector("#TopTime").textContent = cityTime;

        // API WEATHER DATA.
        const temp = data.current.temperature_2m;
        const windSpeed = data.current.wind_speed_10m;
        const humidity = data.current.relative_humidity_2m;
        const pressure = data.current.pressure_msl;

        // Variables for the chart min/max temperatures, and the dates.
        const maxTemp = data.daily.temperature_2m_max;
        const minTemp = data.daily.temperature_2m_min;
        const forecastTime = data.daily.time;

        // Variables for the icon to change based on the weather conditions.
        const weatherCode = data.current.weather_code
        const iconPath = weatherIcons[weatherCode]
        weatherIcon.src = iconPath;

        // The Weather main page data stuff.
        tempResult.textContent = Math.round(temp) + "°c"; // Temperature
        document.querySelector("#HumidResult").textContent = humidity + "%"; // Humidity
        document.querySelector("#WindSpeedResult").textContent = windSpeed + "km/h"; // Windspeed
        document.querySelector("#UvIndexResult").textContent = data.hourly.uv_index[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")]; // Uv Index
        document.querySelector("#SunsetResult").textContent = data.daily.sunset[0].split("T")[1]; // Sunset
        document.querySelector("#SunriseResult").textContent = data.daily.sunrise[0].split("T")[1]; // Sunrise

        // Bio Stress Human Physiological Stress Data Information.
        document.querySelector("#RespiratoryResult").textContent = data2.current.us_aqi + " AQI"; // AQI (but respiratory main display)
        const respiratoryRisk = document.querySelector("#RespiratoryRiskFactor"); // Respiratory Risk
        const aqiIndex = data2.current.us_aqi; // AQI

            respiratoryRisk.classList.remove("risk-normal"); // Normal
            respiratoryRisk.classList.remove("risk-low"); // Low
            respiratoryRisk.classList.remove("risk-moderate"); // Moderate
            respiratoryRisk.classList.remove("risk-high"); // High
            respiratoryRisk.classList.remove("risk-very-high"); // Very High

        // Finding the risk factor for the respiratory and airway stress.
        if (aqiIndex > 150 || (temp <= 0 && humidity < 35)) { // Very High
            respiratoryRisk.textContent = "Very High";
            respiratoryRisk.classList.add("risk-very-high");
        } else if (aqiIndex > 100 || (temp <= 5 && humidity < 40) || (temp >= 32 && humidity >= 70)) { // High
            respiratoryRisk.textContent = "High";
            respiratoryRisk.classList.add("risk-high");
        } else if (aqiIndex > 50 || (temp <= 10 && humidity < 45) || (temp >= 28 && humidity >= 65)) { // Moderate
            respiratoryRisk.textContent = "Moderate";
            respiratoryRisk.classList.add("risk-moderate");
        } else if (aqiIndex > 25 || humidity < 35 || humidity > 80) { // Low
            respiratoryRisk.textContent = "Low";
            respiratoryRisk.classList.add("risk-low");
        } else { // Normal
            respiratoryRisk.textContent = "Normal";
            respiratoryRisk.classList.add("risk-normal");
        }



        // Bio Stress Human Physiological Stress Data Information.
        document.querySelector("#BarometricResult").textContent = data.current.pressure_msl + "hPa"; // Barometric Pressure And Migraines
        const mainJointDisplay = document.querySelector("#JointIndexResult"); // Joint
        const jointRisk = document.querySelector("#JointRiskFactor"); // Joint

            jointRisk.classList.remove("risk-normal"); // Normal
            jointRisk.classList.remove("risk-low"); // Low
            jointRisk.classList.remove("risk-moderate"); // Moderate
            jointRisk.classList.remove("risk-high"); // High
            jointRisk.classList.remove("risk-very-high"); // Very High


        // For the Joint Main Display and the Risk display.
        let countTriggers = 0;

        if (pressure < 1008) {
            countTriggers += 1;
        } else {
            countTriggers = countTriggers;
        }

        if (temp <= 12) {
            countTriggers += 1;
        } else {
            countTriggers = countTriggers;
        }

        if (humidity >= 75) {
            countTriggers += 1;
        } else {
            countTriggers = countTriggers;
        }

        // Finding out how many of the triggers are active to find the correct risk factor.
        if (countTriggers === 1) { // Moderate
            mainJointDisplay.textContent = "1/3 Triggers";
            jointRisk.textContent = "Moderate";
            jointRisk.classList.add("risk-moderate");
        } else if (countTriggers === 2 || pressure < 1002 && pressure > 995) { // High
            mainJointDisplay.textContent = "2/3 Triggers";
            jointRisk.textContent = "High";
            jointRisk.classList.add("risk-high");
        } else if (countTriggers === 3 || pressure < 995) { // Very High
            mainJointDisplay.textContent = "3/3 Triggers";
            jointRisk.textContent = "Very High";
            jointRisk.classList.add("risk-very-high");
        } else if (pressure < 1013 && pressure > 1002 || humidity >= 65 && humidity < 75) { // Low
            mainJointDisplay.textContent = "0 Triggers";
            jointRisk.textContent = "Low";
            jointRisk.classList.add("risk-low");
        } else { // None
            mainJointDisplay.textContent = "0 Triggers";
            jointRisk.textContent = "None";
            jointRisk.classList.add("risk-normal");
        }

        // Bio Stress Barometric Pressure Risk Thresholds.
        const hourlyBarometric = data.hourly.pressure_msl[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")]; // Barometric Pressure Hourly

        // Find current hour position in barometric hourly time array.
        const currentHourBarometric = data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00"); // The array with only the times.
        const previousDayBarometric = currentHourBarometric - 24; // Last 24h.
        console.log(currentHourBarometric, previousDayBarometric);
        const previousBarometricPressure = data.hourly.pressure_msl[previousDayBarometric]; // Pressure reading from 24h ago.
        console.log(previousBarometricPressure, hourlyBarometric);
        const barometricDrop = previousBarometricPressure - hourlyBarometric; // Finding the drop.
        console.log(barometricDrop);
        const barometricRisk = document.querySelector("#BarometricRiskFactor");

            barometricRisk.classList.remove("risk-normal"); // Normal
            barometricRisk.classList.remove("risk-low"); // Low
            barometricRisk.classList.remove("risk-moderate"); // Moderate
            barometricRisk.classList.remove("risk-high"); // High
            barometricRisk.classList.remove("risk-very-high"); // Very High

        // Finding the Barometric Pressure and Migraines Risk Level.
         if (barometricDrop < 2) { // normal
            barometricRisk.textContent = "Normal";
            barometricRisk.classList.add("risk-normal");
        } else if (barometricDrop >= 2 && barometricDrop < 5) { // low
            barometricRisk.textContent = "Low";
            barometricRisk.classList.add("risk-low");
        } else if (barometricDrop >= 5 && barometricDrop < 7.5 ) { // Moderate
            barometricRisk.textContent = "Moderate";
            barometricRisk.classList.add("risk-moderate");
        } else if (barometricDrop >= 7.5 && barometricDrop < 10) { // High
            barometricRisk.textContent = "High";
            barometricRisk.classList.add("risk-high");
        } else if (barometricDrop >= 10) { // Very High
            barometricRisk.textContent = "Very High";
            barometricRisk.classList.add("risk-very-high");
        } else { // Placeholder
            barometricRisk.textContent = "--";
        }




        // Bio Stress Air Quality & UV Data Information.
        document.querySelector("#AQIResult").textContent = data2.current.us_aqi; // AQI
        document.querySelector("#VisibilityIndexResult").textContent = data.current.visibility + "m"; //  Visibility
        document.querySelector("#UVDNAResult").textContent = data.hourly.uv_index[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")]; // Uv Dna Damage Risk

        // If statements for the risk thresholds eg: low/high.
        // AQI One is more earlier.
        const visibilityIndex = data.current.visibility;
        const uvDnaIndex = data.hourly.uv_index[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")];

        const aqiRisk = document.querySelector("#AQIRiskFactor"); // AQI Risk Level
        const visibilityRisk = document.querySelector("#VisibilityRiskFactor"); // Visibility Risk Level
        const uvDnaRisk = document.querySelector("#UVDNARiskFactor"); // UV Exposure Risk Level

            // AQI Risk Styles.
            aqiRisk.classList.remove("risk-normal"); // Normale
            aqiRisk.classList.remove("risk-low"); // Low
            aqiRisk.classList.remove("risk-moderate"); // Moderate
            aqiRisk.classList.remove("risk-high"); // High
            aqiRisk.classList.remove("risk-very-high"); // Very High
            aqiRisk.classList.remove("risk-very-cold"); // Very Cold (High)

            // Visibility Risk Styles.
            visibilityRisk.classList.remove("risk-normal"); // Normale
            visibilityRisk.classList.remove("risk-low"); // Low
            visibilityRisk.classList.remove("risk-moderate"); // Moderate
            visibilityRisk.classList.remove("risk-high"); // High
            visibilityRisk.classList.remove("risk-very-high"); // Very High
            visibilityRisk.classList.remove("risk-very-cold"); // Very Cold (High)
            visibilityRisk.classList.remove("risk-cold"); // Cold (Moderate)

            // UV Exposure Risk Styles.
            uvDnaRisk.classList.remove("risk-normal"); // Normale
            uvDnaRisk.classList.remove("risk-low"); // Low
            uvDnaRisk.classList.remove("risk-moderate"); // Moderate
            uvDnaRisk.classList.remove("risk-high"); // High
            uvDnaRisk.classList.remove("risk-very-high"); // Very High
            uvDnaRisk.classList.remove("risk-very-cold"); // Very Cold (High)

        // Finding the AQI Risk Level.
        if (aqiIndex >= 0 && aqiIndex <= 50) { // None
            aqiRisk.textContent = "None";
            aqiRisk.classList.add("risk-normal");
        } else if (aqiIndex >= 51 && aqiIndex <= 100 ) { // Moderate
            aqiRisk.textContent = "Moderate";
            aqiRisk.classList.add("risk-moderate");
        } else if (aqiIndex >= 101 && aqiIndex <= 150) { // High
            aqiRisk.textContent = "Unhealthy for Sensitive Groups";
            aqiRisk.classList.add("risk-high");
        } else if (aqiIndex >= 151 && aqiIndex <= 200) { // Very high
            aqiRisk.textContent = "Unhealthy";
            aqiRisk.classList.add("risk-very-high");
        } else if (aqiIndex >= 201 && aqiIndex <= 300) { // Very high
            aqiRisk.textContent = "Very Unhealthy";
            aqiRisk.classList.add("risk-very-high");
        } else if (aqiIndex > 300) { // Very high
            aqiRisk.textContent = "Hazardous!";
            aqiRisk.classList.add("risk-very-high");
        } else { // Placeholder
            aqiRisk.textContent = "--";
        }

        // Finding the Visibility Risk Level.
        if (visibilityIndex <= 1000) {
            visibilityRisk.textContent = "Very Poor"; //  Very Poor // very high
            visibilityRisk.classList.add("risk-very-high");
        } else if (visibilityIndex > 1000 && visibilityIndex <= 4000 ) { // Poor // high
            visibilityRisk.textContent = "Poor";
            visibilityRisk.classList.add("risk-high");
        } else if (visibilityIndex > 4000 && visibilityIndex <= 10000) { // Moderate
            visibilityRisk.textContent = "Moderate";
            visibilityRisk.classList.add("risk-moderate");
        } else if (visibilityIndex > 10000 && visibilityIndex <= 20000) { // Good // low
            visibilityRisk.textContent = "Good";
            visibilityRisk.classList.add("risk-low");
        } else if (visibilityIndex > 20000) { // Very good // none
            visibilityRisk.textContent = "Very Good";
            visibilityRisk.classList.add("risk-normal");
        } else { // Placeholder
            visibilityRisk.textContent = "--";
        }

        // Finding the UV Exposure Risk Level.
        if (uvDnaIndex >= 0 && uvDnaIndex <= 2) { // low
            uvDnaRisk.textContent = "Low";
            uvDnaRisk.classList.add("risk-low");
        } else if (uvDnaIndex > 2 && uvDnaIndex <= 5 ) { // Moderate
            uvDnaRisk.textContent = "Moderate";
            uvDnaRisk.classList.add("risk-moderate");
        } else if (uvDnaIndex > 5 && uvDnaIndex <= 7) { // High
            uvDnaRisk.textContent = "High";
            uvDnaRisk.classList.add("risk-high");
        } else if (uvDnaIndex > 7 && uvDnaIndex <= 10) { // Very High
            uvDnaRisk.textContent = "Very High";
            uvDnaRisk.classList.add("risk-very-high");
        } else if (uvDnaIndex > 10) { // Very High (Threat)
            uvDnaRisk.textContent = "Extreme!";
            uvDnaRisk.classList.add("risk-very-high");
        } else { // Placeholder
            uvDnaRisk.textContent = "--";
        }

        // Bio Stress Plant Biology Data Information.
        document.querySelector("#SoilResult").textContent = data.hourly.soil_moisture_9_to_27cm[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")]; // Soil Moisture
        document.querySelector("#VPDIndexResult").textContent = data.hourly.vapour_pressure_deficit[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")] + "kPa"; // VPD

        // Dew Point is the temperature that condensations starts to form on outside surfaces, such as grass, and crops.
        // And based on the temperature is when that water droplets, freeze into frost.
        const hourlyTemp = data.hourly.temperature_2m[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")];
        const hourlyDewPoint = data.hourly.dew_point_2m[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")];
        const soilSurfaceTemp = data.hourly.soil_temperature_0cm[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")];


        // Calculations for the Frost Risk to determine how likely it is for frost to occure.

        const sunrises = data.daily.sunrise;
        const sunsets = data.daily.sunset;
        const soilTemp = data.hourly.soil_temperature_0cm;
        const airTemp = data.hourly.temperature_2m;

        // Filtering out the times to only have the ones when its night time.
        const overnightTimes = data.hourly.time.filter(time => time >= sunsets[0] && time < sunrises[1]);

        // Filtering out the soil temperature to only have the ones when its night time.
        const overnightSoilTemps = data.hourly.soil_temperature_0cm.filter((soilTemp, index) =>
            data.hourly.time[index] >= sunsets[0] && data.hourly.time[index] < sunrises[1]);

        // Finding the lowest Soil Temperature in the array.
        let lowestSoilTemp = overnightSoilTemps[0];

        for (let i = 1; i < overnightSoilTemps.length; i++) {
            if (overnightSoilTemps[i] < lowestSoilTemp) {
                lowestSoilTemp = overnightSoilTemps[i];
            }
        }

        // Filtering out the air temperature to only have the ones when its night time.
        const overnightAirTemps = data.hourly.temperature_2m.filter((airTemp, index) =>
            data.hourly.time[index] >= sunsets[0] && data.hourly.time[index] < sunrises[1]);

        // Finding the lowest Air Temperature in the array.
        let lowestAirTemp = overnightAirTemps[0]

        for (let i = 1; i < overnightAirTemps.length; i++) {
            if (overnightAirTemps[i] < lowestAirTemp) {
                lowestAirTemp = overnightAirTemps[i];
            }
        }

        // Bio Stress HTML Display, Plant Biology Data Information.
        document.querySelector("#FrostResult").textContent = Math.round(lowestAirTemp) + "°c";

        // If statments for the plant biology folder risks.
        const soilRisk = document.querySelector("#SoilRiskFactor"); // Soil Moisture Risk Level
        const vpdRisk = document.querySelector("#VPDRiskFactor"); // VPD Risk Level
        const frostRisk = document.querySelector("#FrostRiskFactor"); // Crops Frost Risk Level

        const vpdIndex = data.hourly.vapour_pressure_deficit[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")];
        const soilMoistureIndex = data.hourly.soil_moisture_9_to_27cm[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")];

            // Soil Moisture Risk Styles.
            soilRisk.classList.remove("risk-normal"); // Normale
            soilRisk.classList.remove("risk-low"); // Low
            soilRisk.classList.remove("risk-moderate"); // Moderate
            soilRisk.classList.remove("risk-high"); // High
            soilRisk.classList.remove("risk-very-high"); // Very High
            soilRisk.classList.remove("risk-very-cold"); // Very Cold (High)

            // VPD Risk Styles.
            vpdRisk.classList.remove("risk-normal"); // Normale
            vpdRisk.classList.remove("risk-low"); // Low
            vpdRisk.classList.remove("risk-moderate"); // Moderate
            vpdRisk.classList.remove("risk-high"); // High
            vpdRisk.classList.remove("risk-very-high"); // Very High
            vpdRisk.classList.remove("risk-very-cold"); // Very Cold (High)
            vpdRisk.classList.remove("risk-cold"); // Cold (Moderate)

            // Frost Risk Risk Styles.
            frostRisk.classList.remove("risk-normal"); // Normale
            frostRisk.classList.remove("risk-low"); // Low
            frostRisk.classList.remove("risk-moderate"); // Moderate
            frostRisk.classList.remove("risk-high"); // High
            frostRisk.classList.remove("risk-very-high"); // Very High
            frostRisk.classList.remove("risk-very-cold"); // Very Cold (High)

        // Finding the Soil Moisture Risk Level.
        if (soilMoistureIndex >= 0.35) {
            soilRisk.textContent = "High (Too Wet)";
            soilRisk.classList.add("risk-very-cold");
        } else if (soilMoistureIndex > 0.225 && soilMoistureIndex < 0.35 ) { // None
            soilRisk.textContent = "Normal Soil Stress";
            soilRisk.classList.add("risk-normal");
        } else if (soilMoistureIndex <= 0.225 && soilMoistureIndex >= 0.195) { // Moderate
            soilRisk.textContent = "Moderate Soil Stress";
            soilRisk.classList.add("risk-moderate");
        } else if (soilMoistureIndex <= 0.195 && soilMoistureIndex >= 0.12) { // High
            soilRisk.textContent = "High Soil Stress";
            soilRisk.classList.add("risk-high");
        } else if (soilMoistureIndex <= 0.12) { // Very High (Threat)
            soilRisk.textContent = "Very High Soil Stress";
            soilRisk.classList.add("risk-very-high");
        } else { // Placeholder
            soilRisk.textContent = "--";
        }

        // Finding the Vapour Pressure Deficit Risk Level.
        if (vpdIndex < 0.3) { // Very Low
            vpdRisk.textContent = "Moderate";
            vpdRisk.classList.add("risk-moderate");
        } else if (vpdIndex >= 0.3 && vpdIndex < 0.7) { // Low
            vpdRisk.textContent = "Low";
            vpdRisk.classList.add("risk-low");
        } else if (vpdIndex >= 0.7 && vpdIndex <= 1.5) { // Normal
            vpdRisk.textContent = "Normal";
            vpdRisk.classList.add("risk-normal");
        } else if (vpdIndex > 1.5) { // High
            vpdRisk.textContent = "High";
            vpdRisk.classList.add("risk-high");
        } else { // Placeholder
            vpdRisk.textContent = "--";
        }

        // Finding the Ground Surface Temperature Risk Level.
        if (lowestAirTemp > 0 && lowestSoilTemp > 0 ) { // Low
            frostRisk.textContent = "Low Frost Risk";
            frostRisk.classList.add("risk-low");
        } else if (lowestAirTemp > 0 && lowestSoilTemp <= 0) { // Moderate
            frostRisk.textContent = "Moderate Frost Risk";
            frostRisk.classList.add("risk-moderate");
        } else if (lowestAirTemp <= 0 && lowestSoilTemp > 0) { // High
            frostRisk.textContent = "High Frost Risk";
            frostRisk.classList.add("risk-high");
        } else if (lowestAirTemp <= 0 && lowestSoilTemp <= 0) { // Very High
            frostRisk.textContent = "Very High Frost Risk";
            frostRisk.classList.add("risk-very-high");
        } else { // Placeholder
            frostRisk.textContent = "--";
        }


        // Bio Stress Thermal Data Stuff.
        document.querySelector("#HeatIndexResult").textContent = Math.round(data.current.apparent_temperature) + "°c"; // Apparent Temperature/Feels Like Temperature
        document.querySelector("#GroundHeatResult").textContent = Math.round(data1.hourly.surface_temperature[data1.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")]) + "°c"; // Ground Pavement Surface Temperature


        // Calculations for the Wind Chill Temperature.
        let windChill = temp;
        if (temp <= 10 && windSpeed > 4.8) {
            windChill = 13.12 + 0.6215 * temp - 11.37 * (windSpeed ** 0.16) + 0.3965 * temp * (windSpeed ** 0.16);
        }

        // Bio Stress Thermal Data Information.
        document.querySelector("#WindChillResult").textContent = Math.round(windChill) + "°C"; // Wind Chill Temperature

        // If statements for the thermal block, risks.
        const chillRisk = document.querySelector("#WindChillRiskFactor"); // Wind Chill Risk Level
        const heatRisk = document.querySelector("#HeatRiskFactor"); // Apparent Temp Risk Level
        const groundRisk = document.querySelector("#GroundRiskFactor"); // Ground Temp Risk Level

        let roundedWindChill = Math.round(windChill);
        let roundedHeatIndex = Math.round(data.current.apparent_temperature);
        let roundedSurfaceTemp = Math.round(data1.hourly.surface_temperature[data1.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")]);

            // Chill Risk Styles.
            chillRisk.classList.remove("risk-normal"); // Normale
            chillRisk.classList.remove("risk-low"); // Low
            chillRisk.classList.remove("risk-moderate"); // Moderate
            chillRisk.classList.remove("risk-high"); // High
            chillRisk.classList.remove("risk-very-high"); // Very High

            // Apparent Temperature Risk Styles.
            heatRisk.classList.remove("risk-normal"); // Normale
            heatRisk.classList.remove("risk-low"); // Low
            heatRisk.classList.remove("risk-moderate"); // Moderate
            heatRisk.classList.remove("risk-high"); // High
            heatRisk.classList.remove("risk-very-high"); // Very High
            heatRisk.classList.remove("risk-very-cold"); // Very Cold (High)
            heatRisk.classList.remove("risk-cold"); // Cold (Moderate)

            // Ground Surface Temperature Risk Styles.
            groundRisk.classList.remove("risk-normal"); // Normale
            groundRisk.classList.remove("risk-low"); // Low
            groundRisk.classList.remove("risk-moderate"); // Moderate
            groundRisk.classList.remove("risk-high"); // High
            groundRisk.classList.remove("risk-very-high"); // Very High
            groundRisk.classList.remove("risk-very-cold"); // Very Cold (High)

        // Finding the Wind Chill Risk Level.
        if (roundedWindChill > 0) { // None
            chillRisk.textContent = "None";
            chillRisk.classList.add("risk-normal");
        } else if (roundedWindChill <= 0 && roundedWindChill >= -9) { // Low
            chillRisk.textContent = "Low";
            chillRisk.classList.add("risk-low");
        } else if (roundedWindChill <= -10 && roundedWindChill >= -27) { // Moderate
            chillRisk.textContent = "Moderate";
            chillRisk.classList.add("risk-moderate");
        } else if (roundedWindChill <= -28 && roundedWindChill >= -39) { // High
            chillRisk.textContent = "High";
            chillRisk.classList.add("risk-high");
        } else if (roundedWindChill <= -40) { // Very High (Threat)
            chillRisk.textContent = "Very High (Threat)";
            chillRisk.classList.add("risk-very-high");
        } else { // Placeholder
            chillRisk.textContent = "--";
        }

        // Finding the Apparent Temperature Risk Level.
        if (roundedHeatIndex < 0) { // Very Cold // blue
            heatRisk.textContent = "High (Very Cold)";
            heatRisk.classList.add("risk-very-cold");
        } else if (roundedHeatIndex >= 0 && roundedHeatIndex <= 12) { // Cold // light blue
            heatRisk.textContent = "Low (Cold)";
            heatRisk.classList.add("risk-cold");
        } else if (roundedHeatIndex >= 13 && roundedHeatIndex <= 23) { // Normal // grey
            heatRisk.textContent = "Normal";
            heatRisk.classList.add("risk-normal");
        } else if (roundedHeatIndex >= 24 && roundedHeatIndex <= 29) { // Warm // yellow
            heatRisk.textContent = "Moderate (Warm)";
            heatRisk.classList.add("risk-moderate");
        } else if (roundedHeatIndex >= 30 && roundedHeatIndex <= 39) { // Hot // orange
            heatRisk.textContent = "High (Hot)";
            heatRisk.classList.add("risk-high");
        } else if (roundedHeatIndex >= 40) { // Very Hot // red
            heatRisk.textContent = "Very High (Very Hot)";
            heatRisk.classList.add("risk-very-high");
        } else { // Placeholder
            heatRisk.textContent = "--";
        }

        // Finding the Ground Surface Temperature Risk Level.
        if (roundedSurfaceTemp < 29 && roundedSurfaceTemp >= 0 ) { // None
            groundRisk.textContent = "None";
            groundRisk.classList.add("risk-normal");
        } else if (roundedSurfaceTemp >= 30 && roundedSurfaceTemp <= 34) { // Low
            groundRisk.textContent = "Low";
            groundRisk.classList.add("risk-low");
        } else if (roundedSurfaceTemp >= 35 && roundedSurfaceTemp <= 39) { // Moderate
            groundRisk.textContent = "Moderate";
            groundRisk.classList.add("risk-moderate");
        } else if (roundedSurfaceTemp >= 40 && roundedSurfaceTemp <= 49) { // High
            groundRisk.textContent = "High";
            groundRisk.classList.add("risk-high");
        } else if (roundedSurfaceTemp >= 50) { // Very High (Threat)
            groundRisk.textContent = "Very High (Threat)";
            groundRisk.classList.add("risk-very-high");
        } else if (roundedSurfaceTemp < 0) { // High (Very Cold)
            groundRisk.textContent = "High (Very Cold)";
            groundRisk.classList.add("risk-very-cold");
        } else { // Placeholder
            groundRisk.textContent = "--";
        }


        // If statements for changing the text to a color based on the temperature.
        if (Math.round(data.current.temperature_2m) < 15) {
            tempResult.style.color = "#72BCE8";
        } else if (Math.round(data.current.temperature_2m) > 25) {
            tempResult.style.color = "#F28B82";
       } else {
            tempResult.style.color = "white";
       }

        if (data.current.wind_speed_10m > 30) {
            windAlert.style.display = "flex";
        } else {
            windAlert.style.display = "none";
            card1 = true;
        }

        if (data.hourly.uv_index[data.hourly.time.indexOf(data.current.time.slice(0, 13) + ":00")] > 3) {
            uvIndexAlert.style.display = "flex";
        } else {
            uvIndexAlert.style.display = "none";
            card2 = true;
        }

        if (data.daily.precipitation_probability_max[0] > 50) {
            rainAlert.style.display = "flex";
        } else {
            rainAlert.style.display = "none";
            card3 = true;
        }

        // Finding the highest temp in an array.
        let highestTemp = maxTemp[0];

        for (let i = 1; i < maxTemp.length; i++) {
            if (maxTemp[i] > highestTemp) {
                highestTemp = maxTemp[i];
            }
        }

        if (highestTemp === maxTemp[0]) {
            highTempAlert.style.display = "flex";
        } else {
            highTempAlert.style.display = "none";
            card4 = true;
        }

        // Finding the lowest temp in an array.
        let lowestTemp = minTemp[0]

        for (let i = 1; i < minTemp.length; i++) {
            if (minTemp[i] < lowestTemp) {
                lowestTemp = minTemp[i];
            }
        }

        if (lowestTemp === minTemp[0]) {
            lowTempAlert.style.display = "flex";
        } else {
            lowTempAlert.style.display = "none";
            card5 = true;
        }

        if(card1 && card2 && card3 && card4 && card5) {
            perfectAlert.style.display = "flex";
        } else {
            perfectAlert.style.display = "none";
        }

       // Destroying the chart, to prevent the double overlapping chart glitch.
       if (weatherChart) {
            weatherChart.destroy();
        }

// 7 day weather forecast chart.
weatherChart = new Chart ("myChart", {
    type: "line",
    data: {
        labels: forecastTime,
        datasets: [{
            label: "Max Temp",
            borderColor: "red",
            data: maxTemp,
            fill: false,
        }, {
            label: "Min Temp",
            borderColor: "blue",
            data: minTemp,
            fill: false,
        }]
    },
    options: {
        legend: {display: false},
        responsive: true,
        maintainAspectRatio: false,
        title: {
            display: true,
            text: "🔴 Max Temp        🔵 Min Temp",
            fontColor: "white",
            fontSize: 16
        },
    scales: {
        yAxes: [{
            scaleLabel: {
                    display: true,
                    labelString: "Temperature (°C)",
                    fontColor: "white"
                 },
            ticks: {
                fontColor: "white"
            }
        }],
        xAxes: [{
            ticks: {
                fontColor: "white"
            }
        }]
    }
}
});

        // Placeholder text for the chart, if the chart is not visible.
        if (chart.style.display === "block") {
            chartPlaceholder.style.display = "none"
        }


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

// For the weather insights card carousel.
const cardContainer = document.querySelector("#WeatherAlert");
const leftButton = document.querySelector("#LeftButton");
const rightButton = document.querySelector("#RightButton");

rightButton.addEventListener("click", () => {
    cardContainer.scrollBy({
        left: 371,
        behavior: "smooth"
    });
});

leftButton.addEventListener("click", () => {
    cardContainer.scrollBy({
        left: -371,
        behavior: "smooth"
    });
});


// For switching tabs through the side bar button.
const weatherTab = document.querySelector("#WeatherBar");
const earthTab = document.querySelector("#EarthBar");
const bioTab = document.querySelector("#BioBar");

// The content for the tabs.
const weatherContent = document.querySelector("#WeatherContent");
const earthContent = document.querySelector("#EarthContent");
const bioContent = document.querySelector("#BioContent");
const contentChecker = document.querySelector(".humidity-icon");

weatherTab.addEventListener("click", () => {
    weatherContent.style.display = "block";
    earthContent.style.display = "none";
    bioContent.style.display = "none";
});

earthTab.addEventListener("click", () => {
    weatherContent.style.display = "none";
    earthContent.style.display = "block";
    bioContent.style.display = "none";
});

bioTab.addEventListener("click", () => {
    weatherContent.style.display = "none";
    earthContent.style.display = "none";
    bioContent.style.display = "block";
});

if (contentChecker.style.display === "block") {
    bioContent.style.display = "none";
    earthContent.style.display = "none";
    weatherContent.style.display = "block";
}

// WINDOWS CODE:

// Function for making the windows drag and move.
function dragElement(element) {

    // Tracking elements position.
    var initialX = 0;
    var initialY = 0;

    var currentX = 0;
    var currentY = 0;

    // The if statment that allows the element to be dragged from the header.
    if (document.getElementById(element.id + "Header")) {
        document.getElementById(element.id + "Header").onmousedown = startDragging;
    }

    // Making sure that the only thing that can drag the windows are the header drag image.
    var headerImg = element.querySelector("img[src*='Images/leaf-drag.png']");
    if (headerImg) {
        headerImg.onmousedown = startDragging;
    }

    // Function to handle the mouse down event and initiate dragging.
    function startDragging(e) {

        e = e || window.event;

        e.preventDefault();

        // Making sure window doesn't move randomly.
        initialX = e.clientX;
        initialY = e.clientY;

        document.onmouseup = stopDragging;
        document.onmousemove = elementMove;
    }

    // Function to handle the dragging of the element.
    function elementMove(e) {

        e = e || window.event;

        e.preventDefault();

        // Compare the new mouse movement with the previous one.
        currentX = initialX - e.clientX;
        currentY = initialY - e.clientY;

        initialX = e.clientX;
        initialY = e.clientY;

        // And Calculating the next position first so the boundaries can be appliied before the element moves.
        var newTop = element.offsetTop - currentY;
        var newLeft = element.offsetLeft - currentX;

        // TOP
        if (newTop < 0) {
            newTop = 0;
        }

        // BOTTOM
        if (newTop > window.innerHeight - element.offsetHeight) {
            newTop = window.innerHeight - element.offsetHeight;
        }

        // LEFT
        if (newLeft < 0) {
            newLeft = 0;
        }

        // RIGHT
        if (newLeft > window.innerWidth - element.offsetWidth) {
            newLeft = window.innerWidth - element.offsetWidth;
        }

        element.style.top = newTop + "px";
        element.style.left = newLeft + "px";
    }

    // Function to stop the dragging when the mouse button is released.
    function stopDragging() {

        // Dragging is finished, so remove temporary mouse track.
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

// Adding event listeners to the open and close buttons.
function openWindow(element) {
    element.style.display = "block";
}

function closeWindow(element) {
    element.style.display = "none";
}

// Storing the icon.
var selectedIcon = undefined;

// For selecting the icon.
function selectIcon(element) {
    element.classList.add("selected-icon");
    selectedIcon = element
}

// For deselecting the icon.
function deselectIcon(element) {
    element.classList.remove("selected-icon");
    selectedIcon = undefined
}

// Toggle icon selection, so only one icon is selected at a time.
function handleIconTap(element) {
  if (selectedIcon === element) {
    deselectIcon(element)
  } else {
    if (selectedIcon) {
      deselectIcon(selectedIcon);
    }
    selectIcon(element)
  }
}

// So that all windows can be dragged and opened and closed:

// Find all windows.
var allWindow = document.querySelectorAll('[id$="Window"]');

// Go through each window and find mathing icon and close button.
allWindow.forEach(element =>  {

    // Make every window draggable.
    dragElement(element);

    var windowName = element.id.replace("Window", "");
    var allOpen = document.getElementById(windowName + "More");
    var allClose = document.getElementById(windowName + "Close");

    // Open window when open button is clicked.
    if (allOpen) {
       allOpen.addEventListener("click", function () {
       openWindow(element);
    });
    }

    // Close window when close button is clicked.
    if (allClose) {
        allClose.addEventListener("click", function () {
        closeWindow(element);
    });
    }

});


// Earth And Hazards Three.js movable Earth.

// Adding Configuration for the MapTiler api Key.
maptilersdk.config.apiKey = "1fOxYCGRZneDbuYStDHp";

// Creating the MapTiler map.
const newMap = new maptilersdk.Map({
    container: document.getElementById("EarthGlobe"), // Connecting to the html.
    style: maptilersdk.MapStyle.HYBRID, // The Specific Hybrid styling of the earth textures.
    projection: "globe" // Rendering the map as a 3D globe instead of a flat map.
});





// Setting up the scene and camera.
const w = 660;
const h = 500;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera (75, w / h, 0.1, 1000);
camera.position.z = 1.8; // How far away the earth is to screen.
const renderer = new THREE.WebGLRenderer({ antialias: true }); //  Antialias helps earth be more spherical.
renderer.setSize(w, h);
document.querySelector("#EarthGlobe").appendChild(renderer.domElement)

// Creating the Earth's shape and texture.
const earthGroup = new THREE.Group();
earthGroup.rotation.z = -23.4 * Math.PI / 180;
scene.add(earthGroup);
new OrbitControls(camera, renderer.domElement);
const loader = new THREE.TextureLoader();
const geometry = new THREE.IcosahedronGeometry(1, 12);
const earthTexture = loader.load("Images/8k_earth_daymap1.jpg");
earthTexture.colorSpace = THREE.SRGBColorSpace;
const material = new THREE.MeshStandardMaterial({
    map: earthTexture,
});

const earthMesh = new THREE.Mesh(geometry, material);
earthGroup.add(earthMesh);


// How many stars is added is the number.
const stars = getStarfield({numStars: 2000});
scene.add(stars);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x000000, 2.0);
scene.add(hemiLight);

let isSpinning = true;

// Make earth rotate at a constant speed.
function animate() {
    requestAnimationFrame(animate);

    if (isSpinning) {
        earthMesh.rotation.x += 0.001;
        earthMesh.rotation.y += 0.001;
    }
    renderer.render(scene, camera);
}

animate();

// To make the animation stop and start when spacebar is pressed.
document.addEventListener("keydown", (event) => {
    if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        isSpinning = !isSpinning;
    }
});

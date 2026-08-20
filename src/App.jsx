import { useState } from "react";
import {
  Search,
  MapPin,
  Wind,
  Droplets,
  Thermometer,
  Loader2,
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
} from "lucide-react";

const weatherDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Foggy",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Rain showers",
  82: "Heavy rain showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with hail",
};

function WeatherIcon({ code, isDay }) {
  if (code === 0) {
    return isDay ? (
      <Sun className="h-16 w-16 text-amber-400" strokeWidth={1.5} />
    ) : (
      <CloudSun className="h-16 w-16 text-indigo-400" strokeWidth={1.5} />
    );
  }

  if (code === 1 || code === 2) {
    return (
      <CloudSun className="h-16 w-16 text-sky-400" strokeWidth={1.5} />
    );
  }

  if (code === 3 || code === 45 || code === 48) {
    return <Cloud className="h-16 w-16 text-slate-400" strokeWidth={1.5} />;
  }

  if (code >= 51 && code <= 82) {
    return (
      <CloudRain className="h-16 w-16 text-blue-400" strokeWidth={1.5} />
    );
  }

  return (
    <CloudLightning
      className="h-16 w-16 text-violet-400"
      strokeWidth={1.5}
    />
  );
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchWeather = async (event) => {
    event.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city
        )}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error("Geocoding failed");
      }

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found");
      }

      const location = geoData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature,is_day&timezone=auto`
      );

      if (!weatherResponse.ok) {
        throw new Error("Weather request failed");
      }

      const weatherData = await weatherResponse.json();

      setWeather({
        city: location.name,
        country: location.country,
        temperature: Math.round(
          weatherData.current.temperature_2m
        ),
        feelsLike: Math.round(
          weatherData.current.apparent_temperature
        ),
        humidity: weatherData.current.relative_humidity_2m,
        wind: Math.round(
          weatherData.current.wind_speed_10m
        ),
        code: weatherData.current.weather_code,
        isDay: weatherData.current.is_day,
      });
    } catch (err) {
      setWeather(null);
      setError(
        "We couldn't find this city. Please check the name and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-violet-50 text-slate-800">

      {/* Background decorations */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-blue-300/20 blur-[100px]" />
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-violet-300/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sky-300/20 blur-[110px]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-7 sm:px-8 lg:px-12">

        {/* Navbar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
              <CloudSun
                className="h-6 w-6 text-violet-500"
                strokeWidth={1.8}
              />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Wiam<span className="text-violet-500">eteo</span>
              </h1>

              <p className="text-[11px] text-slate-400">
                Weather, made personal.
              </p>
            </div>

          </div>

          <div className="hidden rounded-full bg-white/70 px-4 py-2 text-xs font-medium text-slate-500 shadow-sm ring-1 ring-slate-200 backdrop-blur-sm sm:block">
            Live Weather
          </div>
        </header>

        {/* Hero */}
        <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-16 text-center">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white/70 px-4 py-2 text-xs font-medium text-violet-600 shadow-sm backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Weather at a glance
          </div>

          <h2 className="text-4xl font-semibold tracking-tight text-slate-800 sm:text-6xl">
            Discover the weather
            <span className="block bg-gradient-to-r from-blue-500 to-violet-500 bg-clip-text text-transparent">
              wherever you are.
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-base leading-7 text-slate-500 sm:text-lg">
            Search for any city and discover its current temperature,
            weather conditions, humidity and wind speed.
          </p>

          {/* Search */}
          <form
            onSubmit={searchWeather}
            className="mt-10 flex w-full max-w-xl flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">

              <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Search a city..."
                className="h-14 w-full rounded-2xl border border-slate-200 bg-white/80 pl-12 pr-4 text-sm shadow-sm outline-none backdrop-blur-xl transition placeholder:text-slate-400 focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
              />

            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-500 to-violet-500 px-7 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}

              {loading ? "Searching..." : "Search"}
            </button>
          </form>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 px-5 py-3 text-sm text-red-500">
              {error}
            </div>
          )}

          {/* Weather Result */}
          {weather && (
            <div className="mt-10 w-full max-w-2xl rounded-[2rem] border border-white/80 bg-white/75 p-6 text-left shadow-xl shadow-slate-200/60 backdrop-blur-xl sm:p-8">

              {/* Main weather */}
              <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <MapPin className="h-4 w-4 text-violet-500" />
                    {weather.city}, {weather.country}
                  </div>

                  <div className="mt-4 flex items-start">

                    <span className="text-7xl font-semibold tracking-tighter text-slate-800">
                      {weather.temperature}
                    </span>

                    <span className="mt-2 text-3xl text-slate-400">
                      °C
                    </span>

                  </div>

                  <p className="mt-2 text-lg font-semibold text-slate-700">
                    {weatherDescriptions[weather.code] || "Unknown"}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Feels like {weather.feelsLike}°C
                  </p>

                </div>

                <div className="flex h-32 w-32 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-50 to-violet-50 shadow-inner">
                  <WeatherIcon
                    code={weather.code}
                    isDay={weather.isDay}
                  />
                </div>

              </div>

              {/* Details */}
              <div className="mt-8 grid grid-cols-2 gap-3">

                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">

                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Droplets className="h-4 w-4 text-blue-500" />
                    Humidity
                  </div>

                  <p className="mt-3 text-2xl font-semibold text-slate-700">
                    {weather.humidity}%
                  </p>

                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">

                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Wind className="h-4 w-4 text-violet-500" />
                    Wind
                  </div>

                  <p className="mt-3 text-2xl font-semibold text-slate-700">
                    {weather.wind}
                    <span className="ml-1 text-sm font-normal text-slate-400">
                      km/h
                    </span>
                  </p>

                </div>

              </div>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="py-5 text-center text-xs text-slate-400">
          Wiameteo 
        </footer>

      </div>
    </main>
  );
}
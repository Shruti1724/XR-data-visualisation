import { Link } from "react-router-dom";
import NavBar from "../components/NavBar";

const cityCards = [
  { city: "Delhi", aqi: 312, category: "Hazardous" },
  { city: "Ghaziabad", aqi: 278, category: "Very Unhealthy" },
  { city: "Patna", aqi: 245, category: "Very Unhealthy" },
  { city: "Lucknow", aqi: 198, category: "Unhealthy" },
  { city: "Mumbai", aqi: 134, category: "Sensitive Groups" },
  { city: "Bengaluru", aqi: 58, category: "Moderate" },
];

export default function CitiesPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <NavBar />

      <main className="px-6 pb-12 pt-8 md:px-12 lg:px-16">
        <h1 className="text-3xl font-medium md:text-4xl">Cities Snapshot</h1>
        <p className="mt-3 max-w-3xl text-gray-300">
          Quick look at representative AQI levels from the India dataset used in
          the immersive WebXR visualization.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cityCards.map((item) => (
            <article
              key={item.city}
              className="liquid-glass rounded-xl border border-white/20 p-5"
            >
              <h2 className="text-xl font-medium">{item.city}</h2>
              <p className="mt-2 text-gray-300">AQI: {item.aqi}</p>
              <p className="mt-1 text-gray-300">Category: {item.category}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="/xr/index.html"
            className="rounded-lg bg-white px-6 py-3 font-medium text-black transition-colors hover:bg-gray-100"
          >
            Open XR Scene
          </a>
          <Link
            to="/insights"
            className="liquid-glass rounded-lg border border-white/20 px-6 py-3 font-medium transition-colors hover:bg-white hover:text-black"
          >
            Go to Insights
          </Link>
        </div>
      </main>
    </div>
  );
}

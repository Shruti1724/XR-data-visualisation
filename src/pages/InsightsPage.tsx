import { Link } from "react-router-dom";
import NavBar from "../components/NavBar";

const highlights = [
  "Northern belt cities show the highest AQI stress in the current snapshot.",
  "PM2.5 dominates severe and very unhealthy zones across major hotspots.",
  "Southern cities mostly remain in moderate to good ranges in this sample.",
  "XR interaction helps compare pollutant intensity and city-level risk quickly.",
];

export default function InsightsPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <NavBar />

      <main className="px-6 pb-12 pt-8 md:px-12 lg:px-16">
        <h1 className="text-3xl font-medium md:text-4xl">Insights</h1>
        <p className="mt-3 max-w-3xl text-gray-300">
          Narrative takeaways from the India AQI dataset and the immersive 3D
          representation in WebXR.
        </p>

        <section className="mt-8 space-y-4">
          {highlights.map((item) => (
            <article
              key={item}
              className="liquid-glass rounded-xl border border-white/20 p-5"
            >
              <p className="text-gray-100">{item}</p>
            </article>
          ))}
        </section>

        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="/assets/data/pollution.csv"
            className="rounded-lg bg-white px-6 py-3 font-medium text-black transition-colors hover:bg-gray-100"
          >
            Open Dataset CSV
          </a>
          <Link
            to="/cities"
            className="liquid-glass rounded-lg border border-white/20 px-6 py-3 font-medium transition-colors hover:bg-white hover:text-black"
          >
            Go to Cities
          </Link>
        </div>
      </main>
    </div>
  );
}

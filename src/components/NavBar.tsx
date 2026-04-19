import { Link, NavLink } from "react-router-dom";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `transition-colors hover:text-gray-300 ${isActive ? "text-white" : "text-gray-200"}`;

export default function NavBar() {
  return (
    <header className="px-6 pt-6 md:px-12 lg:px-16">
      <nav className="liquid-glass flex items-center justify-between rounded-xl px-4 py-2">
        <Link to="/" className="text-2xl font-semibold tracking-tight">
          AQI XR
        </Link>

        <div className="hidden items-center gap-8 text-sm md:flex">
          <a href="/xr/index.html" className="transition-colors hover:text-gray-300">
            XR Scene
          </a>
          <a
            href="/assets/data/pollution.csv"
            className="transition-colors hover:text-gray-300"
          >
            Dataset
          </a>
          <NavLink to="/cities" className={navLinkClass}>
            Cities
          </NavLink>
          <NavLink to="/insights" className={navLinkClass}>
            Insights
          </NavLink>
        </div>

        <a
          href="/xr/index.html"
          className="rounded-lg bg-white px-6 py-2 text-sm font-medium text-black transition-colors hover:bg-gray-100"
        >
          Enter XR
        </a>
      </nav>
    </header>
  );
}

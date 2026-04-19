import AnimatedHeading from "../components/AnimatedHeading";
import FadeIn from "../components/FadeIn";
import NavBar from "../components/NavBar";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white font-sans">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4"
        autoPlay
        loop
        muted
        playsInline
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <NavBar />

        <main className="flex-1 px-6 pb-12 pt-12 md:px-12 md:pt-16 lg:px-16 lg:pb-16">
          <div className="flex h-full flex-col items-center justify-center">
            <div className="mx-auto max-w-5xl text-center">
              <AnimatedHeading
                text={"Explore India's AQI\nin immersive XR."}
                initialDelay={200}
                charDelay={30}
                duration={500}
                className="mb-4 text-4xl font-normal md:text-5xl lg:text-6xl xl:text-7xl"
              />

              <FadeIn delay={800} duration={1000}>
                <p className="mx-auto mb-5 max-w-4xl text-base text-gray-300 md:text-lg">
                  Explore AQI, PM2.5, PM10, and NO2 across Indian cities through
                  a real-time-feel 3D WebXR environment.
                </p>
              </FadeIn>

              <FadeIn delay={1200} duration={1000}>
                <div className="flex flex-wrap justify-center gap-4">
                  <a
                    href="/xr/index.html"
                    className="rounded-lg bg-white px-8 py-3 font-medium text-black transition-colors hover:bg-gray-100"
                  >
                    Open XR Scene
                  </a>
                  <a
                    href="/assets/data/pollution.csv"
                    className="liquid-glass rounded-lg border border-white/20 px-8 py-3 font-medium text-white transition-colors hover:bg-white hover:text-black"
                  >
                    View Data Snapshot
                  </a>
                </div>
              </FadeIn>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

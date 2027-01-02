import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./app.css";
import "./polish.css";
import "./elevate.css";
import Preloader from "./components/Preloader";
import Intro from "./components/Intro";
import ScrollProgress from "./components/ScrollProgress";
import CursorDot from "./components/CursorDot";
import BackgroundFX from "./components/BackgroundFX";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import CommandPalette from "./components/CommandPalette";
import EasterEgg from "./components/EasterEgg";
import Assistant from "./components/Assistant";
import ScrollToTop from "./components/ScrollToTop";
import { AppearanceProvider } from "./context/AppearanceProvider";
import { playIntro } from "./hooks/introState";
import { lazyWithRetry } from "./utils/lazyWithRetry";

// Home is the landing route for most visits, so it stays eagerly bundled.
// CaseStudy and Resume are secondary routes — split them into their own
// chunks so a first-time visitor on "/" never pays for their JS.
const CaseStudy = lazyWithRetry(() => import("./pages/CaseStudy"), "CaseStudy");
const UnderTheHood = lazyWithRetry(() => import("./pages/UnderTheHood"), "UnderTheHood");
const Resume = lazyWithRetry(() => import("./pages/Resume"), "Resume");

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppearanceProvider>
        <div className="min-h-screen flex flex-col">
          <ScrollToTop />
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <Intro />
          {!playIntro && <Preloader />}
          <ScrollProgress />
          <CursorDot />
          <BackgroundFX />
          <Navbar />
          <CommandPalette />
          <EasterEgg />
          <Assistant />
          <main id="main-content" className="flex-1">
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/project/:id" element={<CaseStudy />} />
                <Route path="/under-the-hood" element={<UnderTheHood />} />
                <Route path="/resume" element={<Resume />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </AppearanceProvider>
    </BrowserRouter>
  );
}

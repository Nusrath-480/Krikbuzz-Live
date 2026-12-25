import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";

import ScrollToSection from "./components/common/ScrollToSection";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import LiveMatch from "./pages/LiveMatch";

function NotFound() {
  return (
    <main className="min-h-[75vh]
      flex items-center justify-center
      px-4 py-10">

      <div className="glass-card soft-glow
        max-w-md w-full p-10 text-center">

        <h1 className="page-title text-7xl
          text-[#B8A5D6]">

          404

        </h1>

        <h2 className="page-title text-2xl mt-4">

          Page not found

        </h2>

        <p className="text-sm text-[#A5A4B2]
          leading-6 mt-3">

          The page you are looking for does not exist.
          Return home to continue exploring Krikbuzz Live.

        </p>

        <Link
          to="/"
          className="inline-block mt-6
            rounded-xl bg-[#B8A5D6]
            text-[#171923] px-6 py-3
            text-sm font-semibold"
        >

          Back to home

        </Link>

      </div>

    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>

      <ScrollToSection />

      <Navbar />

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        <Route
          path="/match/demo"
          element={<LiveMatch />}
        />

        <Route path="*" element={<NotFound />} />

      </Routes>

    </BrowserRouter>
  );
}
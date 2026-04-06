import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Nav from "./components/Nav";
import Home from "./components/Home";
import Burn from "./components/Burn";
import Mass from "./components/Mass";
import Perform from "./components/Perform";
import Cart from "./components/Cart";
import ProductPage from "./pages/ProductPage";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";

function Layout() {
  const location = useLocation();
  const hiddenNavRoutes = ["/dashboard"];
  const showNav = !hiddenNavRoutes.some((r) => location.pathname.startsWith(r));

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      {showNav && <Nav />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/burn" element={<Burn />} />
        <Route path="/mass" element={<Mass />} />
        <Route path="/perform" element={<Perform />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route
          path="*"
          element={
            <div className="flex items-center justify-center min-h-screen text-center px-4">
              <div>
                <p className="text-8xl font-black text-yellow-400 mb-4">404</p>
                <p className="text-gray-400 text-xl mb-6">Page not found</p>
                <a href="/" className="inline-block px-6 py-3 bg-yellow-500 text-black font-bold rounded-xl hover:bg-yellow-400 transition">
                  Go Home
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </div>
  );
}

export default function App() {
  return <Layout />;
}

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";

export default function Nav() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart.items);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="bg-black flex justify-between items-center px-6 py-4 shadow-[0_4px_15px_rgba(255,191,0,0.15)] border-b border-yellow-500/20 sticky top-0 z-40">
      <Link
        to="/"
        className="transition-transform duration-300 hover:scale-105 hover:drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]"
      >
        <img className="w-40" src="/assets/TITAN.png.png" alt="logo" />
      </Link>

      <nav>
        <ul className="flex gap-6 uppercase tracking-wide text-lg font-bold text-amber-400 items-center">
          {["HOME", "BURN", "MASS", "PERFORM"].map((item) => (
            <li key={item} className="relative group">
              <Link
                to={`/${item === "HOME" ? "" : item.toLowerCase()}`}
                className="transition-all duration-300 hover:text-yellow-300"
              >
                {item}
              </Link>
              <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-yellow-400 rounded-full transition-all duration-300 group-hover:w-full"></span>
            </li>
          ))}

          <li className="relative group">
            <Link
              to="/cart"
              className="transition-all duration-300 hover:text-yellow-300 flex items-center gap-1"
            >
              CART
              <span className="ml-1 bg-yellow-500 text-black text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">
                {cartItems.length}
              </span>
            </Link>
            <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-yellow-400 rounded-full transition-all duration-300 group-hover:w-full"></span>
          </li>

          {user ? (
            <>
              <li>
                <Link
                  to="/profile"
                  className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded-lg transition-all duration-300 hover:bg-yellow-400 hover:shadow-[0_0_15px_rgba(255,215,0,0.6)] flex items-center gap-2"
                >
                  <span className="w-6 h-6 rounded-full bg-black/30 flex items-center justify-center text-xs font-black">
                    {user.username?.charAt(0).toUpperCase()}
                  </span>
                  {user.username}
                  {user.isAdmin && (
                    <span className="text-[10px] bg-black/30 px-1.5 py-0.5 rounded-full">ADMIN</span>
                  )}
                </Link>
              </li>
              {user.isAdmin && (
                <li>
                  <Link
                    to="/dashboard"
                    className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg transition-all duration-300 hover:bg-purple-500 hover:shadow-[0_0_15px_rgba(168,85,247,0.5)]"
                  >
                    Dashboard
                  </Link>
                </li>
              )}
              <li>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg transition-all duration-300 hover:bg-red-500 hover:shadow-[0_0_15px_rgba(255,0,0,0.5)]"
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link
                to="/login"
                className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded-lg transition-all duration-300 hover:bg-yellow-400 hover:shadow-[0_0_15px_rgba(255,215,0,0.6)]"
              >
                Login
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </div>
  );
}

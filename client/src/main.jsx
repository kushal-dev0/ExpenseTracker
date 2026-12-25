import { lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider, useStore } from "./store";
import Layout from "./Layout";
import Auth from "./pages/Auth";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Transactions = lazy(() => import("./pages/Transactions"));
const Categories = lazy(() => import("./pages/Categories"));
const Analytics = lazy(() => import("./pages/Analytics"));
import { Profile } from "./pages/Account";
import "./index.css";
function App() {
  const { user, ready, load } = useStore();
  if (user === undefined)
    return (
      <p role="status" className="p-10 text-center">
        Loading…
      </p>
    );
  const gate = !user ? (
    <Navigate to="/login" />
  ) : ready ? (
    <Layout />
  ) : (
    <div className="p-10 text-center">
      <p role="status">Loading your data…</p>
      <button className="ghost mt-3" onClick={load}>
        Retry
      </button>
    </div>
  );
  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" /> : <Auth key="l" />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/" /> : <Auth key="r" register />}
      />
      <Route element={gate}>
        <Route index element={<Dashboard />} />
        <Route path="transactions" element={<Transactions key="all" />} />
        <Route
          path="income"
          element={<Transactions key="inc" type="income" />}
        />
        <Route
          path="expenses"
          element={<Transactions key="exp" type="expense" />}
        />
        <Route path="categories" element={<Categories />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider>
      <App />
    </Provider>
  </BrowserRouter>,
);

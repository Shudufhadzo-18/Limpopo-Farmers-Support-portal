import { Outlet } from "react-router-dom";
import NavBar from "./NavBar";
import "../common/common.css";

// Outlet is where the matched child route renders. Every logged-in page
// shares this one wrapper, so the nav bar isn't repeated in each page.
export default function Layout() {
  return (
    <>
      <NavBar />
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
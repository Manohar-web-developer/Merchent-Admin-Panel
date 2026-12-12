import { Outlet, useLocation } from "react-router-dom";
import SalesReport from "./SalesReport";

// /analytics shows the sales report by default
export default function Analytics() {
  const { pathname } = useLocation();
  if (pathname !== "/analytics") return <Outlet />;
  return <SalesReport />;
}

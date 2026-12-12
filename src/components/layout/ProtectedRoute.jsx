import React, { useEffect, useState, CSSProperties } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
// import Layout from './Layout';
import Cookies from 'js-cookie'
import { SidebarProvider } from '../ui/sidebar';
import AppSidebar from './AppSidebar';
import Header from './Header';
import axios from 'axios';
import store from '@/redux/store';
import { login } from '@/redux/loginSlice';



// Set VITE_DISABLE_AUTH=true in .env to open the panel without login (local dev only)
const AUTH_DISABLED = import.meta.env.VITE_DISABLE_AUTH === "true";

export default function ProtectedRoute() {
  const token = Cookies.get('user_token');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
 let [color, setColor] = useState("#7F22FE");
  useEffect(() => {
    if (AUTH_DISABLED) {
      setIsAuthenticated(true);
      setCheckingAuth(false);
      return;
    }
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    axios.post(
      `${import.meta.env.VITE_API_BASE_URL}user/details`,
      null,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )
      .then((result) => {
        if (result.data.success) {
          setIsAuthenticated(true);
        } else {
          Cookies.remove("user_token");
          setIsAuthenticated(false);
        }
      })
      .catch((error) => {
        // 401 = expired token, 403 = website customer account → log out (prevents a login ↔ dashboard loop)
        if (error.response?.status === 401 || error.response?.status === 403) {
          Cookies.remove("user_token");
          store.dispatch(login(""));
        }

        setIsAuthenticated(false);
      })
      .finally(() => {
        setCheckingAuth(false);
      });

  }, [token]);

  if (checkingAuth) {
    return <div></div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }


  return (
    <SidebarProvider>
      <AppSidebar />

      <main className="flex-1 min-w-0 h-screen flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 min-h-0 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </SidebarProvider>
  );
}
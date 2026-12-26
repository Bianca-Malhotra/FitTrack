import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import AICoachDrawer from "../components/layout/AICoachDrawer";
import useTheme from "../hooks/useTheme";

export default function MainLayout() {
  const [isCoachOpen, setIsCoachOpen] = useState(false);

  const { isDark, toggleTheme } = useTheme();

  const token = localStorage.getItem("fittrack_token");
  const profileName =
    localStorage.getItem("fittrack_user_name") || "Bianca";

  useEffect(() => {
    const handleOpenCoach = () => setIsCoachOpen(true);

    window.addEventListener("fittrack:open-coach", handleOpenCoach);

    return () => {
      window.removeEventListener("fittrack:open-coach", handleOpenCoach);
    };
  }, []);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className={`ft-app ${isDark ? "dark-mode dark" : ""}`}>
      <Sidebar />

      <div className="fittrack-main-area">
        <Topbar
          profileName={profileName}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenCoach={() => setIsCoachOpen(true)}
        />

        <main className="ft-page">
          <div
            key={window.location.pathname}
            className="fittrack-page-transition"
          >
            <Outlet />
          </div>
        </main>
      </div>

      <AICoachDrawer
        isOpen={isCoachOpen}
        onClose={() => setIsCoachOpen(false)}
      />

      <style>{`
        .ft-app {
          min-height: 100vh;
          width: 100%;
          background: #f8fafc;
          color: #0f172a;
          transition:
            background-color 0.25s ease,
            color 0.25s ease;
        }

        .ft-app.dark {
          background: #0f172a;
          color: #f8fafc;
        }

        .fittrack-main-area {
          min-height: 100vh;
          margin-left: 248px;
          display: flex;
          flex-direction: column;
          min-width: 0;
          transition: margin-left 0.25s ease;
        }

        .ft-page {
          flex: 1;
          width: 100%;
          min-width: 0;
          padding: 0;
          overflow-x: hidden;
        }

        .fittrack-page-transition {
          width: 100%;
          min-height: 100%;
          animation: fittrackPageEnter 0.25s ease-out;
        }

        @keyframes fittrackPageEnter {
          from {
            opacity: 0;
            transform: translateY(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 700px) {
          .fittrack-main-area {
            margin-left: 0;
          }
        }

        @media (min-width: 701px) and (max-width: 900px) {
          .fittrack-main-area {
            margin-left: 220px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .fittrack-page-transition {
            animation: none;
          }

          .fittrack-main-area {
            transition: none;
          }

          .ft-app {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
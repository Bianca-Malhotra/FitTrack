import { NavLink, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
const navItems = [
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: "⌂",
  },
  {
    path: "/metrics",
    label: "Daily Metrics",
    icon: "◫",
  },
  {
    path: "/goals",
    label: "Goals",
    icon: "◎",
  },
  {
    path: "/progress",
    label: "Progress & Insights",
    icon: "↗",
  },
  {
    path: "/nutrition",
    label: "Nutrition",
    icon: "🍽",
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleLogout = () => {
  localStorage.removeItem("fittrack_token");
  localStorage.removeItem("fittrack_refresh_token");
  localStorage.removeItem("fittrack_user_name");

  queryClient.clear();

  navigate("/login", { replace: true });
};

  return (
    <aside className="fittrack-sidebar">
      <style>
        {`
          .fittrack-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            z-index: 50;

            width: 248px;
            height: 100vh;

            display: flex;
            flex-direction: column;

            padding: 24px 16px 18px;

            background: rgba(255, 255, 255, 0.96);
            border-right: 1px solid #e9edf3;

            box-shadow:
              8px 0 30px rgba(15, 23, 42, 0.025);

            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);

            transition:
              background 0.25s ease,
              border-color 0.25s ease;
          }

          /* ================================
             BRAND
             ================================ */

          .fittrack-brand {
            display: flex;
            align-items: center;
            gap: 12px;

            padding: 4px 10px 26px;

            text-decoration: none;
          }

          .fittrack-brand-mark {
            display: flex;
            align-items: center;
            justify-content: center;

            width: 38px;
            height: 38px;

            flex-shrink: 0;

            border-radius: 13px;

            background:
              linear-gradient(
                135deg,
                #6366f1,
                #8b5cf6
              );

            color: white;

            font-size: 17px;
            font-weight: 800;

            box-shadow:
              0 8px 20px rgba(99, 102, 241, 0.22);
          }

          .fittrack-brand-text {
            min-width: 0;
          }

          .fittrack-brand-name {
            color: #111827;

            font-size: 17px;
            line-height: 1.1;
            font-weight: 850;

            letter-spacing: -0.025em;
          }

          .fittrack-brand-tagline {
            margin-top: 4px;

            color: #94a3b8;

            font-size: 10px;
            line-height: 1.2;
            font-weight: 600;

            letter-spacing: 0.01em;
          }

          /* ================================
             NAVIGATION
             ================================ */

          .fittrack-nav-label {
            padding: 0 11px 9px;

            color: #a0a9b8;

            font-size: 9px;
            font-weight: 800;

            letter-spacing: 0.13em;
            text-transform: uppercase;
          }

          .fittrack-nav {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }

          .fittrack-nav-link {
            position: relative;

            display: flex;
            align-items: center;
            gap: 12px;

            min-height: 44px;

            padding: 0 12px;

            border-radius: 13px;

            color: #64748b;

            text-decoration: none;

            font-size: 12px;
            font-weight: 700;

            transition:
              color 0.18s ease,
              background 0.18s ease,
              transform 0.18s ease;
          }

          .fittrack-nav-link:hover {
            color: #334155;
            background: #f7f8fc;
            transform: translateX(2px);
          }

          .fittrack-nav-link.active {
            color: #4f46e5;

            background:
              linear-gradient(
                135deg,
                #eef2ff,
                #f5f3ff
              );
          }

          .fittrack-nav-link.active::before {
            content: "";

            position: absolute;
            left: 0;
            top: 10px;
            bottom: 10px;

            width: 3px;

            border-radius: 999px;

            background: #6366f1;
          }

          .fittrack-nav-icon {
            display: flex;
            align-items: center;
            justify-content: center;

            width: 24px;
            height: 24px;

            flex-shrink: 0;

            color: currentColor;

            font-size: 17px;
            line-height: 1;
          }

          .fittrack-nav-label-text {
            white-space: nowrap;
          }

          /* ================================
             SPACER
             ================================ */

          .fittrack-sidebar-spacer {
            flex: 1;
          }

          /* ================================
             AI COACH
             ================================ */

          .fittrack-coach-card {
            position: relative;
            overflow: hidden;

            margin: 0 2px 16px;
            padding: 17px;

            border-radius: 19px;

            background:
              linear-gradient(
                145deg,
                #f5f3ff,
                #eef2ff
              );

            border: 1px solid #e3e7ff;
          }

          .fittrack-coach-card::after {
            content: "";

            position: absolute;

            width: 90px;
            height: 90px;

            right: -35px;
            top: -35px;

            border-radius: 50%;

            background: rgba(99, 102, 241, 0.08);
          }

          .fittrack-coach-top {
            position: relative;
            z-index: 1;

            display: flex;
            align-items: center;
            gap: 9px;

            margin-bottom: 9px;
          }

          .fittrack-coach-icon {
            display: flex;
            align-items: center;
            justify-content: center;

            width: 29px;
            height: 29px;

            border-radius: 10px;

            background: white;

            color: #6366f1;

            font-size: 14px;

            box-shadow:
              0 5px 14px rgba(99, 102, 241, 0.09);
          }

          .fittrack-coach-title {
            color: #3730a3;

            font-size: 11px;
            font-weight: 850;
          }

          .fittrack-coach-text {
            position: relative;
            z-index: 1;

            margin: 0;

            color: #6366f1;

            font-size: 10px;
            line-height: 1.55;
          }

          .fittrack-coach-button {
            position: relative;
            z-index: 1;

            display: flex;
            align-items: center;
            justify-content: space-between;

            width: 100%;

            margin-top: 12px;
            padding: 9px 10px;

            border: 0;
            border-radius: 10px;

            background: rgba(255, 255, 255, 0.72);

            color: #4f46e5;

            font-size: 10px;
            font-weight: 800;

            cursor: pointer;

            transition:
              background 0.18s ease,
              transform 0.18s ease;
          }

          .fittrack-coach-button:hover {
            background: white;
            transform: translateY(-1px);
          }

          /* ================================
             FOOTER
             ================================ */

          .fittrack-sidebar-footer {
            display: flex;
            flex-direction: column;
            gap: 3px;

            padding-top: 12px;

            border-top: 1px solid #eef1f5;
          }

          .fittrack-footer-button {
            display: flex;
            align-items: center;
            gap: 11px;

            width: 100%;
            min-height: 38px;

            padding: 0 11px;

            border: 0;
            border-radius: 11px;

            background: transparent;

            color: #64748b;

            font-size: 11px;
            font-weight: 700;

            text-align: left;
            text-decoration: none;

            cursor: pointer;

            transition:
              background 0.18s ease,
              color 0.18s ease;
          }

          .fittrack-footer-button:hover {
            background: #f8fafc;
            color: #334155;
          }

          .fittrack-footer-icon {
            width: 21px;

            text-align: center;

            font-size: 15px;
          }

          .fittrack-logout:hover {
            color: #dc2626;
            background: #fef2f2;
          }

          /* ================================
             DARK MODE
             ================================ */

          .dark .fittrack-sidebar {
            background: rgba(15, 23, 42, 0.97);
            border-color: #1e293b;

            box-shadow:
              8px 0 30px rgba(0, 0, 0, 0.12);
          }

          .dark .fittrack-brand-name {
            color: #f8fafc;
          }

          .dark .fittrack-brand-tagline,
          .dark .fittrack-nav-label {
            color: #64748b;
          }

          .dark .fittrack-nav-link {
            color: #94a3b8;
          }

          .dark .fittrack-nav-link:hover {
            color: #e2e8f0;
            background: #172033;
          }

          .dark .fittrack-nav-link.active {
            color: #a5b4fc;

            background:
              linear-gradient(
                135deg,
                rgba(99, 102, 241, 0.15),
                rgba(139, 92, 246, 0.1)
              );
          }

          .dark .fittrack-coach-card {
            background:
              linear-gradient(
                145deg,
                rgba(99, 102, 241, 0.14),
                rgba(139, 92, 246, 0.09)
              );

            border-color: rgba(99, 102, 241, 0.2);
          }

          .dark .fittrack-coach-icon {
            background: #1e293b;
          }

          .dark .fittrack-coach-title {
            color: #c7d2fe;
          }

          .dark .fittrack-coach-text {
            color: #a5b4fc;
          }

          .dark .fittrack-coach-button {
            background: rgba(30, 41, 59, 0.75);
            color: #a5b4fc;
          }

          .dark .fittrack-coach-button:hover {
            background: #1e293b;
          }

          .dark .fittrack-sidebar-footer {
            border-color: #1e293b;
          }

          .dark .fittrack-footer-button {
            color: #94a3b8;
          }

          .dark .fittrack-footer-button:hover {
            color: #e2e8f0;
            background: #172033;
          }

          .dark .fittrack-logout:hover {
            color: #fca5a5;
            background: rgba(127, 29, 29, 0.18);
          }

          /* ================================
             RESPONSIVE
             ================================ */

          @media (max-width: 900px) {
            .fittrack-sidebar {
              width: 220px;
            }
          }

          @media (max-width: 700px) {
            .fittrack-sidebar {
              position: relative;

              width: 100%;
              height: auto;

              min-height: auto;

              border-right: none;
              border-bottom: 1px solid #e9edf3;

              padding: 15px;

              overflow: visible;
            }

            .fittrack-brand {
              padding-bottom: 16px;
            }

            .fittrack-nav {
              display: grid;
              grid-template-columns:
                repeat(2, minmax(0, 1fr));
            }

            .fittrack-nav-label {
              padding-top: 2px;
            }

            .fittrack-sidebar-spacer {
              display: none;
            }

            .fittrack-coach-card {
              margin-top: 16px;
            }
          }
        `}
      </style>

      {/* =====================================================
          BRAND
          ===================================================== */}

      <NavLink
        to="/dashboard"
        className="fittrack-brand"
        aria-label="FitTrack Dashboard"
      >
        <div className="fittrack-brand-mark">
          F
        </div>

        <div className="fittrack-brand-text">
          <div className="fittrack-brand-name">
            FitTrack
          </div>

          <div className="fittrack-brand-tagline">
            Wellness, simply.
          </div>
        </div>
      </NavLink>

      {/* =====================================================
          NAVIGATION
          ===================================================== */}

      <div className="fittrack-nav-label">
        Workspace
      </div>

      <nav className="fittrack-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive
                ? "fittrack-nav-link active"
                : "fittrack-nav-link"
            }
          >
            <span className="fittrack-nav-icon">
              {item.icon}
            </span>

            <span className="fittrack-nav-label-text">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Push bottom content down */}
      <div className="fittrack-sidebar-spacer" />

      {/* =====================================================
          AI COACH
          ===================================================== */}

      <div className="fittrack-coach-card">
        <div className="fittrack-coach-top">
          <div className="fittrack-coach-icon">
            ✦
          </div>

          <div className="fittrack-coach-title">
            AI Coach
          </div>
        </div>

        <p className="fittrack-coach-text">
          Small guidance can make staying consistent
          easier.
        </p>

        <button
          type="button"
          className="fittrack-coach-button"
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent("fittrack:open-coach"),
            );
          }}
        >
          <span>Build habits. Keep going.</span>
          <span>→</span>
        </button>
      </div>

      {/* =====================================================
          FOOTER
          ===================================================== */}

      <div className="fittrack-sidebar-footer">
        <NavLink
          to="/profile"
          className="fittrack-footer-button"
        >
          <span className="fittrack-footer-icon">
            ◉
          </span>

          <span>Profile & Settings</span>
        </NavLink>

        <button
          type="button"
          className="fittrack-footer-button fittrack-logout"
          onClick={handleLogout}
        >
          <span className="fittrack-footer-icon">
            ↪
          </span>

          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
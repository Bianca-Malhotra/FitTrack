
import { Link } from "react-router-dom";

interface TopbarProps {
  profileName?: string;
  isDark?: boolean;
  onToggleTheme?: () => void;
  onOpenCoach?: () => void;
}

export default function Topbar({
  profileName = "there",
  isDark = false,
  onToggleTheme,
  onOpenCoach,
}: TopbarProps) {
  const firstName = profileName.trim().split(/\s+/)[0] || "there";

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
  };

  return (
    <header
      className="
        sticky top-0 z-40
        flex min-h-[76px] items-center justify-between
        border-b border-slate-200
        bg-white/90
        px-8 py-4
        backdrop-blur-xl
        transition-colors
        dark:border-slate-800
        dark:bg-slate-950/90
        max-[900px]:px-6
        max-[700px]:min-h-[68px]
        max-[700px]:px-4
      "
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {getGreeting()}
        </p>

        <h1 className="mt-1 truncate text-xl font-bold tracking-tight text-slate-900 dark:text-white max-[700px]:text-lg">
          Welcome,{" "}
          <span className="text-cyan-600 dark:text-cyan-400">
            {firstName}
          </span>
        </h1>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-[700px]:hidden">
          Let's make today count.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenCoach}
          aria-label="Open AI Coach"
          className="
            flex h-10 items-center gap-2
            rounded-xl
            border border-cyan-100
            bg-cyan-50
            px-3
            text-sm font-semibold
            text-cyan-700
            transition-colors
            hover:bg-cyan-100
            dark:border-cyan-900/40
            dark:bg-cyan-950/30
            dark:text-cyan-300
            dark:hover:bg-cyan-950/50
            max-[700px]:w-10
            max-[700px]:justify-center
            max-[700px]:px-0
          "
        >
          <span className="text-base">✦</span>
          <span className="max-[700px]:hidden">AI Coach</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            isDark ? "Switch to light mode" : "Switch to dark mode"
          }
          title={isDark ? "Light mode" : "Dark mode"}
          className="
            flex h-10 w-10
            items-center justify-center
            rounded-xl
            border border-slate-200
            bg-white
            text-base
            text-slate-600
            transition-colors
            hover:bg-slate-50
            hover:text-slate-900
            dark:border-slate-700
            dark:bg-slate-900
            dark:text-slate-300
            dark:hover:bg-slate-800
            dark:hover:text-white
          "
        >
          {isDark ? "☀" : "☾"}
        </button>

        <Link
          to="/profile"
          aria-label="Open profile"
          title="Profile"
          className="
            flex h-10 items-center gap-2
            rounded-xl
            border border-slate-200
            bg-white
            px-2
            text-sm font-medium
            text-slate-700
            transition-colors
            hover:bg-slate-50
            dark:border-slate-700
            dark:bg-slate-900
            dark:text-slate-200
            dark:hover:bg-slate-800
          "
        >
          <span
            className="
              flex h-8 w-8
              items-center justify-center
              rounded-lg
              bg-gradient-to-br
              from-cyan-400
              to-emerald-400
              text-sm font-bold
              text-slate-950
            "
          >
            {firstName.charAt(0).toUpperCase()}
          </span>

          <span className="max-[900px]:hidden">
            {firstName}
          </span>
        </Link>
      </div>
    </header>
  );
}

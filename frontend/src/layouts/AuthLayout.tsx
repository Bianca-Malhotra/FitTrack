import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="min-h-screen grid lg:grid-cols-2">
        {/* Brand Panel */}
        <section className="relative hidden lg:flex items-center justify-center overflow-hidden p-12">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-emerald-500/10" />

          <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative z-10 max-w-lg">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-xl font-black text-slate-950">
                F
              </div>

              <h1 className="text-xl font-bold">
                FitTrack
              </h1>
            </div>

            {/* Message */}
            <div className="mt-16">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Build consistency
              </p>

              <h2 className="mt-4 text-5xl font-bold leading-tight tracking-tight">
                Small actions.
                <br />
                Long-term change.
              </h2>

              <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
                Track your everyday habits, understand your progress,
                and make realistic changes that last.
              </p>
            </div>
          </div>
        </section>

        {/* Authentication Panel */}
        <section className="flex min-h-screen items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 font-black text-slate-950">
                F
              </div>

              <h1 className="font-bold">
                FitTrack
              </h1>
            </div>

            <Outlet />
          </div>
        </section>
      </div>
    </div>
  );
}
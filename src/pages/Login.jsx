import { useNavigate } from 'react-router-dom'
import { SSOButton } from '../components/auth/SSOButton.jsx'
import { Logo, LogoMark } from '../components/layout/Logo.jsx'
import { AUTH_BYPASS, supabase } from '../lib/supabase.js'
import { ThemeToggle } from '../components/layout/ThemeToggle.jsx'

export function Login() {
  const navigate = useNavigate()

  const handleSSO = async (provider) => {
    if (!supabase || AUTH_BYPASS) {
      navigate('/overview', { replace: true })
      return
    }
    await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/overview` },
    })
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-base-100">
      {/* Soft brand glow behind the hero */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <LogoMark size={26} />
        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 pb-16">
        <Logo
          height={72}
          className="mb-8 drop-shadow-[0_12px_40px_rgba(34,197,94,0.28)]"
        />

        <h1 className="text-center text-3xl font-semibold tracking-tight">
          Monitor your whole fleet in{' '}
          <span className="text-primary">one place.</span>
        </h1>
        <p className="mt-3 text-center text-base-content/65">
          Real-time telemetry, alerts, and insights — unified across every workload.
        </p>
        <div className="mt-8 flex w-full flex-col gap-2.5">
          <SSOButton
            provider="google"
            variant="primary"
            icon="G"
            label="Google"
            onClick={() => handleSSO('google')}
          />
          <SSOButton
            provider="azure"
            icon="M"
            label="Microsoft"
            onClick={() => handleSSO('azure')}
          />
          <SSOButton
            provider="github"
            icon="GH"
            label="GitHub"
            onClick={() => handleSSO('github')}
          />
        </div>

        <div className="mt-10 text-center font-mono text-[10px] tracking-[0.08em] text-base-content/45">
          © {new Date().getFullYear()} substrate.ai · All rights reserved
        </div>
      </main>

      <footer className="relative z-10 border-t border-base-300 px-6 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        serenity · observability
      </footer>
    </div>
  )
}

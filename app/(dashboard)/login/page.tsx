'use client';

import { useActionState, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Music2, Phone, User } from 'lucide-react';
import { loginAction, signupAction, type AuthActionState } from './actions';

const INITIAL_STATE: AuthActionState = {};

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);

  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, INITIAL_STATE);
  const [signupState, signupFormAction, signupPending] = useActionState(signupAction, INITIAL_STATE);

  const activeState = mode === 'login' ? loginState : signupState;
  const isPending = mode === 'login' ? loginPending : signupPending;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#f6f2ec] px-4 py-8 sm:px-6">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <a
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/80 px-4 py-2 text-sm font-semibold text-[#1a181f] transition hover:bg-white hover:shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al estudio
        </a>
      </div>

      {/* Main Card */}
      <main className="mx-auto my-8 grid w-full max-w-5xl overflow-hidden rounded-3xl border-2 border-[#1a181f] bg-white shadow-[8px_8px_0px_#1a181f] md:grid-cols-12">
        {/* Left Studio Panel */}
        <div className="relative flex flex-col justify-between bg-[#4b69f0] p-8 text-white md:col-span-5 md:p-10">
          <div>
            <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <Music2 className="h-6 w-6 text-[#f4d068]" />
            </div>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Estudio de Canto Flor Rodríguez
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/85">
              Gestioná tus horarios fijos, avisá inasistencias para liberar tu lugar, reservá
              recuperaciones con tu profe y seguí el estado de tus cuotas en un solo espacio.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/20 pt-6 text-xs text-white/85">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#e6fab9]" />
              <span><strong>Alumnos:</strong> avisá ausencias, recuperá con tu profe y subí comprobantes.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#f4d068]" />
              <span><strong>Docentes:</strong> tu agenda semanal, asistencia y cupos al instante.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#f0befa]" />
              <span><strong>Estudio & Pagos:</strong> administración integral de sala, alumnos y cuotas.</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 md:col-span-7 md:p-10">
          {/* Mode Tabs */}
          <div className="mb-6 inline-flex rounded-full border border-black/15 bg-[#f6f2ec] p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                mode === 'login'
                  ? 'bg-[#1a181f] text-white shadow-sm'
                  : 'text-[#1a181f]/70 hover:text-[#1a181f]'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                mode === 'signup'
                  ? 'bg-[#1a181f] text-white shadow-sm'
                  : 'text-[#1a181f]/70 hover:text-[#1a181f]'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#1a181f]">
            {mode === 'login' ? '¡Hola de nuevo!' : 'Sumate al portal del estudio'}
          </h2>
          <p className="mt-1 text-sm text-[#1a181f]/65">
            {mode === 'login'
              ? 'Ingresá con tu email y contraseña para acceder a tu panel.'
              : 'Si ya sos alumno/a, usá el mismo email que registraste en el estudio para vincular tus clases automáticamente.'}
          </p>

          {activeState.error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {activeState.error}
            </div>
          )}

          {activeState.success && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
              {activeState.success}
            </div>
          )}

          <form
            action={mode === 'login' ? loginFormAction : signupFormAction}
            className="mt-6 space-y-4"
          >
            {mode === 'signup' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="full_name" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#1a181f]/70">
                    Nombre y apellido
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1a181f]/40" />
                    <input
                      id="full_name"
                      name="full_name"
                      type="text"
                      required
                      placeholder="Ej. Lucía Gómez"
                      className="w-full rounded-xl border-2 border-black/15 bg-[#faf8f5] py-2.5 pl-10 pr-3 text-sm font-medium text-[#1a181f] outline-none transition focus:border-[#4b69f0] focus:bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#1a181f]/70">
                    WhatsApp / Teléfono
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1a181f]/40" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="Ej. 221 555-1234"
                      className="w-full rounded-xl border-2 border-black/15 bg-[#faf8f5] py-2.5 pl-10 pr-3 text-sm font-medium text-[#1a181f] outline-none transition focus:border-[#4b69f0] focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#1a181f]/70">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1a181f]/40" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="tuemail@ejemplo.com"
                  className="w-full rounded-xl border-2 border-black/15 bg-[#faf8f5] py-2.5 pl-10 pr-3 text-sm font-medium text-[#1a181f] outline-none transition focus:border-[#4b69f0] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#1a181f]/70">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1a181f]/40" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full rounded-xl border-2 border-black/15 bg-[#faf8f5] py-2.5 pl-10 pr-11 text-sm font-medium text-[#1a181f] outline-none transition focus:border-[#4b69f0] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1a181f]/50 hover:text-[#1a181f]"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#1a181f] bg-[#1a181f] px-5 py-3 text-sm font-extrabold text-white shadow-[3px_3px_0px_#4b69f0] transition hover:-translate-y-0.5 hover:bg-[#2a2733] disabled:opacity-60"
            >
              {isPending
                ? 'Procesando...'
                : mode === 'login'
                ? 'Ingresar al panel'
                : 'Crear mi cuenta'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#1a181f]/55">
            ¿Problemas para ingresar?{' '}
            <a
              href="https://wa.me/5492215714403?text=Hola!%20Necesito%20ayuda%20para%20ingresar%20al%20portal%20del%20estudio"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#4b69f0] underline underline-offset-2"
            >
              Escribinos por WhatsApp
            </a>
          </p>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-[#1a181f]/50">
        Estudio de Canto Flor Rodríguez · Calle 11 e/ 54 y 55, Plaza Moreno, La Plata
      </footer>
    </div>
  );
}

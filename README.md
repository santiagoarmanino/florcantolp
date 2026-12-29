# Flor Rodríguez — Estudio de Canto & Música (`@florcantolp`)

Landing page pública y **Portal / CRM del Estudio de Canto Flor Rodríguez** en La Plata (Zona Plaza Moreno · Calle 11 e/ 54 y 55), construidos con **Next.js 15 + React 19** y **Supabase** (PostgreSQL + Auth + RLS + Storage).

---

## 🛠️ Stack

| Capa | Tecnología | Uso |
|---|---|---|
| **Landing pública (`app/(public)/`)** | Next.js 15 + React 19 + Vanilla CSS modular + GSAP + Lenis | Landing editorial intacta, sin fugas de CSS de Tailwind. Grilla semanal conectada en vivo a Supabase (`get_public_schedule`). |
| **Portal / CRM (`app/(dashboard)/`)** | TypeScript + Tailwind CSS v4 + Lucide + `@supabase/ssr` | Login y panel multi-rol (Admin, Asistente, Docente y Alumno) con layout raíz independiente. |
| **Backend & Base de datos** | Supabase (PostgreSQL 17 + RLS + RPCs atómicas + Storage privado) | Esquema de salas, clases, asistencias, créditos de recuperación, cuotas y comprobantes con Signed URLs. |

---

## 🗺️ Arquitectura del proyecto

```text
florcantolp/
├── app/
│   ├── (public)/                # Root Layout 1: Landing page pública (CSS puro + GSAP + Lenis)
│   │   ├── layout.jsx
│   │   └── page.jsx
│   ├── (dashboard)/             # Root Layout 2: Auth + CRM (TypeScript + Tailwind v4)
│   │   ├── layout.tsx
│   │   ├── dashboard.css
│   │   ├── login/               # Inicio de sesión y registro
│   │   └── panel/               # Panel protegido por middleware + RBAC
│   │       ├── page.tsx         # Resumen adaptado por rol
│   │       ├── clases/          # Grilla semanal, sesiones 1:1/talleres y asistencias
│   │       ├── alumnos/         # Padrón de alumnos e inscripciones fijas
│   │       ├── pagos/           # Cuotas, recargos, comprobantes y recordatorios WhatsApp
│   │       ├── mis-clases/      # Portal alumno: avisar ausencia y reservar recuperación
│   │       ├── mis-pagos/       # Portal alumno: alias, cuotas y subida de comprobantes
│   │       └── config/          # Alias, vencimiento/recargo, mensaje de aviso y roles
│   ├── auth/                    # Route Handlers: /auth/confirm y /auth/signout
│   ├── globals.css              # Estilos de la landing (importados solo en (public))
│   └── styles/                  # Hojas modulares de la landing
│
├── components/
│   ├── CalendarSection.jsx      # Grilla pública en vivo (vacantes fijas + cupos puntuales)
│   ├── panel/                   # UI del portal CRM y portal de alumnos
│   └── ...                      # Componentes originales de la landing
│
├── lib/
│   ├── data.js                  # Datos estáticos de la landing
│   ├── utils.ts                 # Helpers de formato ARS/fechas/WhatsApp
│   └── supabase/                # Clientes browser/server/middleware, helpers auth y tipos DB
│
├── middleware.ts                # Refresco de sesión SSR y protección de /panel/*
└── public/                      # Assets, video, fotos de open mics y fuentes auto-hospedadas
```

---

## 🔐 Roles del Portal (`/panel`)

- **`admin` (Flor):** control total del estudio, sala, docentes, alumnos, pagos, excepciones de recargo y roles.
- **`assistant` (Ivana):** operación diaria casi-admin (alumnos, clases, generación de cuotas, validación de comprobantes y gestión de atrasos).
- **`teacher` (Docentes):** gestión de sus clases semanales, toma de asistencia y listado de sus alumnos.
- **`student` (Alumnos):** aviso de inasistencia (libera lugar al instante y otorga crédito de recuperación con el mismo docente y disciplina), reserva atómica de recuperaciones y subida de comprobantes de pago.

> **Bootstrap del primer administrador:** por seguridad, todo registro nuevo en `/login` se crea con rol `student`. Una vez registrada la cuenta de Flor, se promueve por única vez desde el SQL Editor de Supabase:
> ```sql
> update public.profiles set role = 'admin' where email = 'EMAIL_DE_FLOR';
> ```
> A partir de ahí, Flor puede asignar el rol `assistant` a Ivana y vincular cuentas de docentes directamente desde `/panel/config`.

---

## ⚙️ Desarrollo local y despliegue

El proyecto utiliza **`pnpm`** (`pnpm-lock.yaml`).

1. Copiá `.env.example` a `.env.local` y completá las variables públicas de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<tu-publishable-key>
   ```
   *(En Vercel, cargar estas mismas dos variables de entorno antes de desplegar).*

2. Comandos habituales:
   ```bash
   pnpm install
   pnpm dev
   pnpm build
   pnpm start
   ```

---

## 📍 Contacto del estudio

- **Dirección**: Calle 11 e/ 54 y 55, Zona Plaza Moreno, La Plata
- **Instagram**: [@florcantolp](https://www.instagram.com/florcantolp/)
- **WhatsApp**: +54 9 221 571-4403
- **Email**: florcantolp@gmail.com

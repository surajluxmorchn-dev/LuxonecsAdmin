# React + Vite

## Admin sign-in and password reset

The admin UI uses these `POST` endpoints under `VITE_ADMIN_API_URL` (defaults to
`http://localhost:8000/api/admin`):

- `login/` — `{ "email": "...", "password": "..." }`
- `forgot-password/` — `{ "email": "..." }`
- `verify-otp/` — `{ "email": "...", "otp": "123456" }`
- `resend-otp/` — `{ "email": "..." }`
- `logout/` — `{}`

Successful requests should return a 2xx response. Login and OTP verification
may include an `access_token`, `access`, or `token` string; cookie-based
sessions are also supported. API errors can return a `detail`, `message`, or
`error` string. Configure `VITE_ADMIN_API_URL` to point to the backend API base
before starting Vite or building for production.

Authentication requests are centralized in `src/API/axios.js` and
`src/API/adminApi.js`. Set `VITE_ADMIN_API_URL` to the backend API base. The
dashboard and management screens currently use local sample data because no
backend endpoints for those screens are defined here.

The dashboard currently uses sample user/vendor overview data; no dashboard
data endpoint is defined in this project yet. Sample counts are intentionally
small, and sample activity dates are generated relative to the current date;
they are not live production data.

## Dashboard navigation

The admin portal uses browser-history routes:

- `/dashboard?category=Total%20Users` opens the user overview. The dashboard
  category tabs are reflected in the URL and support browser back/forward.
- `/dashboard?category=Total%20Vendors` and
  `/dashboard?category=Total%20Bookings` open the vendor and booking overviews.
- `/admin/user-management`, `/admin/vendor-management`, and
  `/admin/booking-management` open their respective management lists, with
  search, status filtering, and CSV export for the visible sample records.
- `/admin/role-access` opens role and administrator access settings.
- The previous `/admin/authentication-security` URL remains supported.
- Other sidebar sections have dedicated URLs and an explicit notice that no
  management API is connected yet.

Role permissions, administrator invitations, vendor and booking figures, and
dashboard notifications are currently local/sample UI state; they are not
persisted or sent to the backend. The login form can optionally remember only
the email address on the current device; it never stores the password.

When running Vite in development without `VITE_ADMIN_API_URL`, the UI uses an
explicit demo flow: valid login fields open the sample dashboard, and password
reset generates a short-lived OTP in the browser console. This mode does not
authenticate users and must not be used in production. Dashboard figures and
activity are sample data.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

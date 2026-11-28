# BlogStation

[![CI](https://github.com/Mohit-Kashyap-Git/blogstation/actions/workflows/ci.yml/badge.svg)](https://github.com/Mohit-Kashyap-Git/blogstation/actions/workflows/ci.yml)

A full-stack blogging platform where anyone can read, search, and discover posts, registered writers can draft and publish their own, and admins moderate the whole site. Built with React and Appwrite, with a focus on **server-enforced permissions**, clean architecture, and accessibility.

**Live demo:** [blogstation.vercel.app](https://blogstation.vercel.app/)

## Table of contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Security model](#security-model)
- [Data model](#data-model)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Testing](#testing)
- [Deployment](#deployment)
- [Performance](#performance)
- [Known limitations](#known-limitations)
- [Author](#author)

## Screenshots

| Home (light) | Home (dark) |
| --- | --- |
| ![Home page in the light theme](docs/screenshots/home-light.png) | ![Home page in the dark theme](docs/screenshots/home-dark.png) |

| Reading a post | Edit a post |
| --- | --- |
| ![A blog post page](docs/screenshots/post.png) | ![The post editor with a cover image](docs/screenshots/editor.png) |

| My blogs | Admin overview |
| --- | --- |
| ![The My blogs page](docs/screenshots/my-blogs.png) | ![The admin overview](docs/screenshots/admin-overview.png) |

| Mobile |
| --- |
| ![The home page on a phone-sized screen](docs/screenshots/home-mobile.png) |

## Features

**For readers (no account needed)**
- Browse the latest posts and browse by category
- Search by title or excerpt, filter by category, and paginate. All of it lives in the URL, so results can be shared and bookmarked
- Read posts with author, publish date, and estimated reading time
- Light and dark themes (follows the system setting, remembered between visits, no flash on load)

**For writers (registered users)**
- Sign up, log in, log out, and stay signed in across visits
- Email verification, and password recovery by email
- Write posts with a title, category, excerpt, content, and a cover image
- Save private drafts, publish, unpublish, edit, and delete
- Cover images are resized and compressed in the browser before upload (large phone photos are fine)
- A "My blogs" page to manage everything they wrote
- A profile page to change the display name (updated on all their posts) and the password

**For admins**
- Overview with totals for posts, drafts, categories, and users
- Posts: view everything (including drafts), search, filter, edit, unpublish, and delete
- Categories: add, rename (the slug stays fixed so posts never break), and delete (blocked while posts use it)
- Users: list, search, block, and unblock accounts (admins cannot be blocked)

**Quality**
- Responsive from small phones to wide desktops
- Accessible: landmarks, a skip link, keyboard-friendly dialogs and menus, visible focus, and descriptive page titles
- Consistent loading, empty, error, and success states, with toast notifications
- Error boundaries, and lazy-loaded routes so visitors don't download admin code

## Tech stack

| Area | Technology |
| --- | --- |
| UI | React (JavaScript/JSX), Vite |
| Styling | Tailwind CSS v4 (class-based dark mode) |
| Routing | React Router |
| State | Redux Toolkit and React Redux (auth, theme, toasts) |
| Forms | React Hook Form |
| Backend (BaaS) | Appwrite Cloud: Auth, TablesDB, Storage, and a Function |
| Testing | Vitest |
| CI/CD | GitHub Actions and Vercel |

## Architecture

```
src/
├── app/          Redux store
├── components/   Reusable UI (ui/ primitives, plus admin/, home/ and profile/ pieces)
├── features/     Redux slices: auth, theme, toast
├── hooks/        Shared hooks (useAsync, useToast, useSessionExpiry, ...)
├── layouts/      Main, auth, and admin page layouts
├── lib/          The Appwrite client and configuration
├── pages/        Route-level pages (admin pages in pages/admin)
├── routes/       Route configuration and guards
├── services/     Every Appwrite call lives here
└── utils/        Validation rules, error mapping, helpers
functions/
└── admin-api/    Appwrite Function (Node.js) for privileged admin actions
```

Design decisions worth knowing:

- **One service layer.** Components never call Appwrite directly. They go through `services/`, so the backend can change in one place.
- **Redux only for truly shared state.** The signed-in user, the theme, and toasts live in Redux. Server data (posts, categories) and form status stay local to the pages and hooks that use them.
- **One data-loading hook.** `useAsync` handles loading, errors, retries, and stale responses, and the feature hooks are thin wrappers around it.
- **Consistent errors.** Appwrite errors are mapped to friendly messages in one place, with per-feature overrides.
- **The URL is the state for lists.** Search terms, filters, and page numbers are query parameters.

## Security model

The browser is untrusted, so **Appwrite enforces access, and the interface only reflects it.** Hiding a button or a route is a convenience, not protection. Admin screens, for example, stay locked even if someone forges the `isAdmin` flag in the browser's Redux state, because every real request is refused by Appwrite.

| Rule | Enforced by |
| --- | --- |
| Drafts are private to their author | Row permissions. Publishing adds `read("any")`, and unpublishing removes it |
| Only the author can edit or delete their post | Row permissions |
| Only users with a **verified email** can create posts or upload covers | `users/verified` create permission on the posts table and the cover bucket |
| Admins can read, edit, and delete every post | Table-level permissions for the `admin` label |
| Only admins can change categories | Table permissions on `categories` |
| Listing and blocking users, and taking posts offline | The `admin-api` Function, which checks the caller's `admin` label itself, using the identity Appwrite attaches to the request. The browser never holds an API key |
| Cover files can only be changed by their uploader | Per-file permissions, with file security on |
| Content is rendered as plain text | React escapes it, and there is no `dangerouslySetInnerHTML` |

The Function runs with the minimum scopes it needs and validates every input. It refuses to block admins or the caller themselves, and it returns only a few fields per user.

The Vercel deployment adds security headers (`nosniff`, frame denial, a strict referrer policy, and a restrictive permissions policy). The repository contains no secrets: every `VITE_` value is a public identifier, and the Function's API key is created by Appwrite for each run.

## Data model

**`categories`**: `name`, `slug` (unique)

**`posts`**: `title`, `slug` (unique), `excerpt`, `content`, `categorySlug`, `status` (`draft` or `published`), `authorId`, `authorName`, `coverImageId`, `publishedAt`

Indexes on `status`, `categorySlug`, `authorId`, and `publishedAt`, plus full-text indexes on `title` and `excerpt` for search.

**Storage bucket `post-covers`**: JPG, PNG, and WebP only, 2 MB maximum.

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+ (Vite's requirement)
- An [Appwrite Cloud](https://cloud.appwrite.io) project

### Install and run

```bash
git clone https://github.com/Mohit-Kashyap-Git/blogstation.git
cd blogstation
npm install
cp .env.example .env     # then fill in your own values (see below)
npm run dev
```

The app runs at `http://localhost:5173`.

<details>
<summary><strong>Appwrite backend setup (click to expand)</strong></summary>

1. **Project and platform.** Create a project. Under **Overview → Platforms**, add a **Web** platform for `localhost`, and later one for your production hostname. Don't use wildcards.
2. **Auth.** Use Email/Password only, and disable the other methods. Recommended settings: password dictionary check, personal-data check, session invalidation on password change, and a sensible session length.
3. **Database.** Create a database with the `categories` and `posts` tables from [Data model](#data-model).
   - `categories`: **Any → Read**, and label `admin` → Create, Update, Delete.
   - `posts`: row security **on**. Custom role `users/verified` → Create, and label `admin` → Read, Update, Delete.
   - Add a few categories by hand (for example Technology, Design, Travel).
4. **Storage.** Create the `post-covers` bucket with file security on, allowed extensions `jpg, jpeg, png, webp`, and a 2 MB limit. Permissions: custom role `users/verified` → Create, **Any → Read**, and label `admin` → Delete.
5. **Function.** Deploy `functions/admin-api` (Node.js, entrypoint `src/main.js`, build command `npm install`). Set its execute access to **Users** only. Give it the scopes `users.read`, `users.write`, `sessions.write`, `rows.read`, and `rows.write`. Add the variables `DATABASE_ID`, `POSTS_TABLE_ID`, and `ADMIN_LABEL` (`admin`).
6. **First admin.** In **Auth → Users**, open your account and add the label `admin`.

</details>

## Environment variables

Copy `.env.example` to `.env` and fill in the values from your Appwrite project.

| Variable | Description |
| --- | --- |
| `VITE_APPWRITE_ENDPOINT` | Appwrite API endpoint (ends in `/v1`) |
| `VITE_APPWRITE_PROJECT_ID` | Project ID |
| `VITE_APPWRITE_DATABASE_ID` | Database ID |
| `VITE_APPWRITE_POSTS_TABLE_ID` | `posts` table ID |
| `VITE_APPWRITE_CATEGORIES_TABLE_ID` | `categories` table ID |
| `VITE_APPWRITE_COVERS_BUCKET_ID` | `post-covers` bucket ID |
| `VITE_APPWRITE_ADMIN_FUNCTION_ID` | `admin-api` Function ID |

> Everything with a `VITE_` prefix is bundled into the public JavaScript, so these are public identifiers. **Never put an Appwrite API key in a `VITE_` variable.** Security comes from Appwrite's permissions. After changing a variable on a host, redeploy, because the values are read at build time.

The app refuses to start, with a message naming the missing value, if any variable is empty.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally (rebuild first) |
| `npm run lint` | Run ESLint |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Re-run tests as files change |

## Testing

Unit tests (Vitest) cover the logic that is easy to break silently: slug generation, validation rules, error-message mapping, publish rules, cover-image checks, reading time, and the Redux slices, with the Appwrite service mocked. GitHub Actions runs lint, tests, and a production build on every push and pull request.

Access rules live in Appwrite, so they were verified by hand with separate accounts: guest, regular user, unverified user, and admin. The checks included forging admin state in the browser to confirm the server still refuses the requests.

## Deployment

The site is deployed on **Vercel**, and every push to `main` triggers a production deployment.

- `vercel.json` rewrites unknown paths to `index.html` (needed for client-side routing) and sets the security headers.
- Add the seven environment variables in the Vercel project settings.
- Register the production hostname as a **Web platform** in Appwrite. Without it, the browser blocks every request (a CORS error). Preview deployments get their own addresses, which aren't registered, so they won't reach the backend.
- Password-reset and verification emails link back to the origin the app is served from, so they work on any registered hostname.

## Performance

Measured with Google PageSpeed Insights on the deployed site:

| Page | Mobile | Desktop |
| --- | --- | --- |
| Home | 98 | 100 |
| Blogs | 92 | 98 |
| Post | 94 | 98 |

Accessibility scores 100 and SEO scores 100 on all three pages. Lazy-loaded routes keep admin and editor code out of the initial download, and cover images are resized in the browser before upload.

## Known limitations

- **Admins can read all drafts,** which is a deliberate moderation choice.
- **Taking a post offline is not a lock.** The author can publish it again.
- **There is no audit log** of admin actions.
- **Cover image URLs are public,** including those of drafts, though they are unguessable.
- **Search matches whole words,** a property of Appwrite's full-text index.
- **Page titles and descriptions are set by JavaScript,** so link previews on some social platforms show generic text. Fixing it needs server-side or pre-rendering.
- **Emails use Appwrite's default sender** and may land in spam. A custom SMTP provider would improve delivery.
- Targets modern browsers (Tailwind CSS v4: Chrome 111+, Safari 16.4+, Firefox 128+).

## Author

Built by [Mohit-Kashyap](https://github.com/Mohit-Kashyap-Git).

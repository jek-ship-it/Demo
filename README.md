# Team_Rndm

Team_Rndm is a Laravel and React student portfolio for a small Random Quote Generator. The portfolio introduces the team and project, while the quote app provides random quotes, keyword and author search, favorites, copying, and an offline fallback.

## Features

- Student portfolio landing page
- Random quotes from the DummyJSON Quotes API
- Search by keyword or author
- Copy quotes to the clipboard
- Save and remove favorites in browser local storage
- Built-in quote fallback when the API is unavailable
- Laravel authentication, including email/password and Google login
- Profile, password, passkey, two-factor authentication, and appearance settings

## Tech Stack

- Laravel 13
- PHP 8.3+
- React 19
- Inertia.js
- TypeScript
- Tailwind CSS 4
- Vite / Vite Plus
- SQLite by default
- PHPUnit, Pint, and Larastan

## Requirements

- PHP 8.3 or newer
- Composer
- Node.js and npm
- SQLite support for PHP

## Installation

Clone the repository and enter the project directory:

```powershell
git clone <repository-url>
cd app
```

Run the automated setup:

```powershell
composer run setup
```

This installs PHP and npm dependencies, creates `.env` when needed, generates an application key, runs migrations, and builds the frontend assets.

For a manual setup:

```powershell
composer install
npm install
Copy-Item .env.example .env
php artisan key:generate
New-Item database/database.sqlite -ItemType File -Force
php artisan migrate
npm run build
```

## Development

Start the Laravel and frontend development servers:

```powershell
composer run dev
```

The application is normally available at `http://localhost:8000`.

To run the frontend development server separately:

```powershell
npm run dev
```

## Google Login

Google login is optional. Add the OAuth credentials to `.env`:

```dotenv
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI="${APP_URL}/auth/google/callback"
```

Configure the same callback URL in the Google OAuth application.

## Testing and Quality Checks

Run the complete PHP, lint, type, and test workflow:

```powershell
composer run test
```

Run frontend checks and type checks:

```powershell
npm run check
npm run types:check
```

Run the PHPUnit suite directly:

```powershell
php artisan test
```

## Main Routes

- `/` - Team portfolio
- `/quotes` - Random quote generator (authenticated)
- `/dashboard` - Authenticated dashboard
- `/settings/profile` - Profile settings
- `/settings/security` - Security settings
- `/settings/appearance` - Appearance settings

## License

This project is licensed under the MIT License.

# GlobeTrek

Full-stack travel and city-tracking application built with a Laravel REST API backend (`globetrek-api`) and a React frontend (`front`), using reverse geocoding via BigDataCloud and country flags via FlagCDN.

## Features

- Interactive map city selection with automatic reverse geocoding and country flag rendering.
- Token-based authentication (register, login, logout) with persistent session handling (`AuthContext` + `localStorage`).
- Personal visited cities management per authenticated user, backed by MySQL.

## Project Structure

```text
GlobTrek/
├── globetrek-api/   # Laravel REST API backend
├── front/           # React + Vite frontend
├── .gitignore
└── README.md
```

## Tech Stack

- **Backend:** PHP, Laravel, Eloquent ORM, MySQL
- **Frontend:** JavaScript, React, Vite, HTML5, CSS3
- **External APIs:** BigDataCloud Reverse Geocoding API, FlagCDN

## Prerequisites

Make sure you have the following installed:

- PHP 8.2+
- Composer
- MySQL (running)
- Node.js and npm
- Git

## Run Locally

### 1. Clone the Repository

```bash
git clone https://github.com/OuthmaneFlah/GlobTrek.git
cd GlobTrek
```

### 2. Backend Setup (`globetrek-api`)

Navigate to the backend directory, install dependencies, and generate the application key:

```bash
cd globetrek-api
composer install
cp .env.example .env
php artisan key:generate
```

**Windows PowerShell:** Use `copy .env.example .env` instead of `cp .env.example .env`.

Open `globetrek-api/.env` and configure your MySQL database and frontend URL:

```ini
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=globetrek
DB_USERNAME=root
DB_PASSWORD=

FRONTEND_URL=http://localhost:5173
```

- Replace `DB_PASSWORD` with your MySQL password, or leave it empty if no password is set.
- Make sure MySQL is running before executing the migrations.

### 3. Run Migrations and Start the Backend

Run the migrations to create the database and tables:

```bash
php artisan migrate
```

> **Note:** If Laravel asks whether you want to create the database (`Would you like to create it?`), type `yes` and press **Enter**. If this fails because of a permissions error, create the `globetrek` database manually using MySQL, phpMyAdmin, or Laragon, then run the migration command again.

Start the Laravel development server:

```bash
php artisan serve
```

The backend will be available at:

`http://127.0.0.1:8000`

### 4. Frontend Setup (`front`)

Open a **new terminal** in the project root, then navigate to the frontend directory:

```bash
cd front
```

Create a `.env` file inside `front` and add the API URL.

**Windows PowerShell:**

```powershell
Set-Content -Path .env -Value "VITE_API_URL=http://127.0.0.1:8000/api"
```

**Linux / macOS:**

```bash
echo "VITE_API_URL=http://127.0.0.1:8000/api" > .env
```

Install the frontend dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

The React frontend will be available at:

`http://localhost:5173`

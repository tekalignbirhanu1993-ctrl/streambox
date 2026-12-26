# StreamBox

StreamBox is a movie discovery and watch-list demo built with React. Browse a sample movie catalog, search and filter titles, track watch progress, and save movies to My List. The project also includes a sample video player and links to find official trailers and music videos.

## Features

- Browse trending, recommended, and continue-watching rows
- Search movie titles and filter by genre
- Track demo watch progress and reset it
- Add or remove movies from My List
- Save profile state to PostgreSQL, with browser storage as a fallback
- Play a captioned sample video
- Find official trailers and Amharic music videos through YouTube search links

> StreamBox is a learning/demo project. It does not provide full movie streaming or user sign-in. A browser-generated profile ID is used to associate saved state.

## Use-case diagram

```mermaid
flowchart LR
    viewer([Viewer])
    database[(PostgreSQL)]
    localStorage[(Browser local storage)]

    subgraph streambox["StreamBox"]
        browse([Browse movie catalog])
        discover([Search and filter titles])
        discoverContent([View recommendations and trending titles])
        progress([Track or reset watch progress])
        watchlist([Manage My List])
        sample([Play captioned sample video])
        links([Find official trailers and music videos])
        api([Load catalog and save profile state])
    end

    viewer --> browse
    viewer --> discover
    viewer --> discoverContent
    viewer --> progress
    viewer --> watchlist
    viewer --> sample
    viewer --> links
    browse --> api
    progress --> api
    watchlist --> api
    api --> database
    progress -. "browser fallback" .-> localStorage
    watchlist -. "browser fallback" .-> localStorage
```

## Technologies

- JavaScript, React, and Vite
- Node.js and Express for the API
- PostgreSQL for the movie catalog and saved profile state
- CSS for styling

## Run locally

### Prerequisites

- Node.js and npm
- PostgreSQL running locally

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a PostgreSQL database named `streambox`.

3. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string. Keep the real password in `.env`; do not commit that file.

   In PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Create the tables and seed the sample movie catalog:

   ```bash
   node server/setupDb.js
   ```

5. Start the API and web app:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite in your terminal.

If PostgreSQL is unavailable, the app displays the sample catalog and keeps watch state in the browser. The API requires `DATABASE_URL` to start.

## Useful commands

```bash
npm test       # Run tests
npm run lint   # Run Oxlint
npm run build  # Build the web app
```

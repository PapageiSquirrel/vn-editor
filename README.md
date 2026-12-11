# vn-editor

Visual novel editor (Vue 3 + Vuetify + Vite). It writes the story as JSON files in `api/data/`, which the game app reads.

## Setup
```
npm install
```

## Run (API + editor together)
```
npm run dev
```
- Editor: http://localhost:8080
- API: http://localhost:45050 (JSON data in `api/data/`, uploaded assets in `src/assets/`)

You can also start them separately with `npm run serve:api` and `npm run serve:ui`.

## Build
```
npm run build
```

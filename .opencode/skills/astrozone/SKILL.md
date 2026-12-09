---
name: AstroZone
description: Understand, analyze, and modify the AstroZone full-stack astrology application.
---

# AstroZone project guide

Use this skill when working in the AstroZone repository. AstroZone is a Spanish-language full-stack app that calculates the Sun, Moon, and Ascendant signs from birth details.

## Repository layout

- `frontend/`: React 19 + TypeScript + Vite user interface.
- `frontend/src/components/`: form, result view, and shared page components.
- `frontend/src/services/`: API URL construction, backend requests, geocoding, and astrology-related browser code.
- `frontend/src/types/`: TypeScript data models.
- `backend/app/main.py`: FastAPI app and CORS configuration.
- `backend/app/routes/interpretation.py`: API routes under `/api`.
- `backend/app/schemas/chart.py`: Pydantic request/response input models.
- `backend/app/services/astrology_service.py`: timezone conversion and Swiss Ephemeris calculations.
- `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`: container and deployment configuration.

## Main request flow

1. `frontend/src/components/BirthForm.tsx` collects name, birth date/time, country, city, and gender.
2. `frontend/src/services/geocodingService.ts` searches Nominatim; the user selects a result with coordinates.
3. The form POSTs the birth details to `/api/chart`, using `frontend/src/services/apiConfig.ts` to resolve the backend URL.
4. FastAPI validates the request with `BirthChartRequest` and calls `calculo_carta_basica`.
5. The backend determines the timezone from coordinates, converts local birth time to UTC, and calculates the Sun, Moon, and Placidus Ascendant using Swiss Ephemeris.
6. The API response is shown by `ResultadoCarta.tsx`.

## API endpoints

- `GET /api/health`: basic health status.
- `POST /api/chart`: computes the basic chart. The request uses `birthDate`, `birthTime`, `birthPlace`, `lat`, and `lon`, with `name` and optional `gender`.
- `POST /api/interpretation`: currently echoes validated chart data with a test message; do not describe this as a working AI interpretation feature.

## Development commands

Frontend, from `frontend/`:

- `npm ci`
- `npm run dev`
- `npm run build` (includes TypeScript project build)
- `npm run lint`

Backend, from `backend/`, after installing `requirements.txt` in a Python virtual environment:

- `uvicorn app.main:app --reload`
- Interactive API docs are at `/docs` while the server is running.

## Project-specific guidance

- Keep user-facing copy in Spanish and follow the existing React/TypeScript and FastAPI/Pydantic patterns.
- Keep frontend request and response shapes aligned with `backend/app/schemas/chart.py` and the response assembled in `backend/app/routes/interpretation.py`.
- The backend currently does not persist birth data. Do not imply that data is never transmitted: birth details are sent to the backend, and city/country are queried against Nominatim.
- The browser contains `frontend/src/services/astrologyService.ts`, but the current form's main calculation path uses the backend. Check call sites before changing or removing either calculation path.
- Be careful with local-time conversion around daylight-saving transitions in `astrology_service.py`; `replace(tzinfo=...)` may not adequately handle ambiguous or nonexistent local times.
- The Compose deployment expects an externally managed Docker network named `proxy`; deployment domains and image names are currently specified in `docker-compose.yml`.
- No test suite was identified during the initial project review. Add focused tests when changing calculation, validation, or timezone behavior, and report clearly if tests cannot be run.
- Treat astrology output as recreational, not scientific or professional advice.

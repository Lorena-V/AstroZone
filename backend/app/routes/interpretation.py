# Se definen las rutas del backend para interpretar los datos de la carta natal.

import json
import os
import httpx
from fastapi import APIRouter, HTTPException, Request
from pymongo import ReturnDocument
from pymongo.errors import PyMongoError

from app.schemas.chart import BirthChartRequest, ChartInput
from app.services.astrology_service import calculo_carta_basica

router = APIRouter()

# Ruta de prueba para verificar que el backend está funcionando correctamente.
@router.get("/health")
async def health_check(request: Request):
    try:
        await request.app.state.mongo_client.admin.command("ping")
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail="La base de datos no está disponible.",
        ) from error
    return {"status": "ok", "database": "connected"}


@router.get("/visits")
async def visitor_count(request: Request):
    try:
        count = await request.app.state.charts.count_documents(
            {"userId": {"$type": "string"}}
        )
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail="No fue posible consultar el contador de visitas.",
        ) from error
    return {"count": count}


@router.post("/interpretation")
async def interpretation(data: ChartInput, request: Request):
    api_key = os.getenv("DEEPSEEK_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="El servicio de interpretación no está configurado.",
        )

    prompt = (
        "Eres AstroZone, un asistente astrológico cálido, respetuoso y cercano. "
        "Usando únicamente los signos y elementos recibidos, redacta en español "
        "tres párrafos personalizados, breves, accesibles y no deterministas. "
        "Devuelve exclusivamente un objeto JSON válido con estas claves string: "
        "'sobreMi' (explica en un párrafo cómo se combinan Sol, Luna y Ascendente), "
        "'mision' (un párrafo sobre la misión simbólica asociada al Ascendente) y "
        "'mana' (un párrafo sobre los elementos presentes y cómo se equilibran). "
        "No inventes posiciones ni predicciones. La astrología es una herramienta "
        "recreativa de reflexión, no ciencia, diagnóstico ni asesoría profesional."
    )
    chart_data = (
        f"Nombre: {data.name}\nLugar de nacimiento: {data.birthPlace}\n"
        f"Sol: {data.solSign} ({data.elements.sol})\n"
        f"Luna: {data.lunaSign} ({data.elements.luna})\n"
        f"Ascendente: {data.ascSign} ({data.elements.asc})"
    )

    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            response = await client.post(
                "https://api.deepseek.com/chat/completions",
                headers={"Authorization": f"Bearer {api_key}"},
                json={
                    "model": os.getenv("DEEPSEEK_MODEL", "deepseek-chat"),
                    "messages": [
                        {"role": "system", "content": prompt},
                        {"role": "user", "content": chart_data},
                    ],
                    "response_format": {"type": "json_object"},
                    "temperature": 0.7,
                    "max_tokens": 700,
                },
            )
            response.raise_for_status()
            result = response.json()
            content = result["choices"][0]["message"]["content"]
            interpretation = json.loads(content)
            sections = {
                "sobreMi": interpretation["sobreMi"],
                "mision": interpretation["mision"],
                "mana": interpretation["mana"],
            }
            if not all(isinstance(value, str) and value.strip() for value in sections.values()):
                raise ValueError("La respuesta de DeepSeek no contiene las secciones esperadas.")
            return sections
    except httpx.HTTPStatusError as error:
        # No propagar el cuerpo remoto: podría incluir información sensible.
        if error.response.status_code == 429:
            raise HTTPException(
                status_code=503,
                detail="El servicio está ocupado. Intenta nuevamente en unos minutos.",
            ) from error
        raise HTTPException(
            status_code=502,
            detail="No fue posible generar la interpretación en este momento.",
        ) from error
    except (httpx.RequestError, KeyError, IndexError, TypeError, ValueError) as error:
        raise HTTPException(
            status_code=502,
            detail="No fue posible generar la interpretación en este momento.",
        ) from error

@router.post("/chart")
async def calculate_chart(data: BirthChartRequest, request: Request):
    chart = calculo_carta_basica(
        fecha_nacimiento=data.birthDate,
        birth_time=data.birthTime,
        lat=data.lat,
        lon=data.lon
    )

    try:
        saved_user = await request.app.state.charts.find_one_and_update(
            {"userId": str(data.userId)},
            {
                "$set": {
                    "name": data.name.strip(),
                    "country": data.country.strip(),
                    "gender": data.gender,
                }
            },
            upsert=True,
            return_document=ReturnDocument.AFTER,
        )
        visits = await request.app.state.charts.count_documents(
            {"userId": {"$type": "string"}}
        )
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail="No fue posible guardar los datos del usuario.",
        ) from error

    return {
        "chartId": str(saved_user["_id"]),
        "name": data.name,
        "gender": data.gender,
        "country": data.country,
        "visits": visits,
        "birthPlace": data.birthPlace,
        "coordinates": {
            "lat": data.lat,
            "lon": data.lon
        },
        "chart": chart
    }

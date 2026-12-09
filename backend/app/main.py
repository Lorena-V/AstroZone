import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import PyMongoError

from app.core.database import get_mongo_client
from app.routes.interpretation import router as interpretation_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    mongo_client = get_mongo_client()
    try:
        await mongo_client.admin.command("ping")
        database = mongo_client[os.getenv("MONGO_DATABASE", "astrozone")]
        await database["charts"].create_index(
            "userId",
            unique=True,
            partialFilterExpression={"userId": {"$type": "string"}},
        )
    except PyMongoError as error:
        await mongo_client.close()
        raise RuntimeError("No se pudo conectar con MongoDB.") from error

    app.state.mongo_client = mongo_client
    app.state.charts = database["charts"]
    try:
        yield
    finally:
        await mongo_client.close()


app = FastAPI(title="AstroZone App API", lifespan=lifespan)


@app.get("/health")
async def root_health_check(request: Request):
    try:
        await request.app.state.mongo_client.admin.command("ping")
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail="La base de datos no está disponible.",
        ) from error
    return {"status": "ok", "database": "connected"}


allowed_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "*",
).split(",")

# Config de CORS para permitir solicitudes desde los orígenes especificados, 
# incluyendo subdominios de loca.lt y localtunnel.me
app.add_middleware(
    CORSMiddleware, 
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rutas de interpretación bajo el prefijo /api
app.include_router(interpretation_router, prefix="/api")

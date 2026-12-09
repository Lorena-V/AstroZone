# Este archivo define los modelos de datos para la carta natal
# utilizando Pydantic, que se usará para validar y estructurar los datos de entrada 
# en el backend.

# BaseModel de Pydantic para crear modelos de datos con validación automática
from pydantic import BaseModel, Field
# Optional de typing para campos que no son obligatorios
from typing import Literal, Optional
from uuid import UUID

# Modelo para representar los elementos de los signos zodiacales
class Elements(BaseModel):
    sol: str
    luna: str
    asc: str

# Modelo para representar la carta natal básica
class ChartInput(BaseModel):
    chartId: Optional[str] = Field(
        default=None,
        pattern=r"^[a-fA-F0-9]{24}$",
    )
    name: str = Field(min_length=1, max_length=100)
    birthPlace: str = Field(min_length=1, max_length=300)
    solSign: str = Field(min_length=1, max_length=30)
    lunaSign: str = Field(min_length=1, max_length=30)
    ascSign: str = Field(min_length=1, max_length=30)
    elements: Elements

# Este modelo se usará para recibir los datos de entrada para calcular la carta natal
class BirthChartRequest(BaseModel):
    userId: UUID
    name: str = Field(min_length=1, max_length=100)
    country: str = Field(min_length=1, max_length=100)
    birthDate: str
    birthTime: str
    birthPlace: str
    gender: Optional[Literal["femenino", "masculino", "no_decirlo", "otro"]] = None
    lat: float
    lon: float

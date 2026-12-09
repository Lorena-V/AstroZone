// Servicio (API) que envía los datos de entrada al backend para calcular la carta natal y recibir la interpretación
import type { ChartInput } from "../types/chart"
import { buildApiUrl } from "./apiConfig"

export async function sendInterpretation(data: ChartInput) {
  const response = await fetch(buildApiUrl("/api/interpretation"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.detail || "No se pudo generar la interpretación.")
  }

  return (await response.json()) as {
    sobreMi: string
    mision: string
    mana: string
  }
}

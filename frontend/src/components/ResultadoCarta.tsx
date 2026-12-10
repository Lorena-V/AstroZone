import { useEffect, useState } from "react"
import { sendInterpretation } from "../services/apiService"
import type { ChartInput } from "../types/chart"
import sunIcon from "../assets/icons/sun.svg"
import moonIcon from "../assets/icons/moon.svg"
import ascIcon from "../assets/icons/asc.svg"
import fireIcon from "../assets/icons/fire.svg"
import earthIcon from "../assets/icons/earth.svg"
import airIcon from "../assets/icons/air.svg"
import waterIcon from "../assets/icons/water.svg"

interface ResultadoCartaProps {
  chartId: string
  name: string
  birthPlace: string
  solSign: string
  lunaSign: string
  ascSign: string
  elements: {
    sol: string
    luna: string
    asc: string
  }
}

const elementIcons: Record<string, string> = {
  fuego: fireIcon,
  tierra: earthIcon,
  aire: airIcon,
  agua: waterIcon,
}

function getElementIcon(element: string) {
  return elementIcons[element.toLocaleLowerCase("es")] ?? airIcon
}

export default function ResultadoCarta({
  chartId,
  name,
  birthPlace,
  solSign,
  lunaSign,
  ascSign,
  elements,
}: ResultadoCartaProps) {
  const [interpretation, setInterpretation] = useState<{
    sobreMi: string
    mision: string
    mana: string
  } | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let isCurrent = true

    sendInterpretation({
      chartId,
      name,
      birthPlace,
      solSign,
      lunaSign,
      ascSign,
      elements,
    } satisfies ChartInput)
      .then((result) => {
        if (isCurrent) setInterpretation(result)
      })
      .catch((requestError: unknown) => {
        if (isCurrent) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "No se pudo generar la interpretación."
          )
        }
      })

    return () => {
      isCurrent = false
    }
  }, [chartId, name, birthPlace, solSign, lunaSign, ascSign, elements])

  const signs = [
    { label: "Sol", sign: solSign, element: elements.sol, icon: sunIcon },
    { label: "Luna", sign: lunaSign, element: elements.luna, icon: moonIcon },
    { label: "Ascendente", sign: ascSign, element: elements.asc, icon: ascIcon },
  ]

  const manaElements = [...new Set(Object.values(elements))]

  return (
    <article className="natal-result">
      <header className="natal-result__header">
        <p className="natal-result__eyebrow">TU MAPA CELESTE</p>
        <h2>Una guía para conocerte</h2>
        <p className="natal-result__intro">
          {name}, esta es la combinación que da forma a tu energía.
        </p>
      </header>

      <div className="natal-signs" aria-label="Tus tres signos">
        {signs.map(({ label, sign, element, icon }) => (
          <section className="natal-sign" key={label}>
            <img className="natal-sign__icon" src={icon} alt="" aria-hidden="true" />
            <span className="natal-sign__label">{label}</span>
            <strong className="natal-sign__name">{sign}</strong>
            <span className="natal-sign__element">{element}</span>
          </section>
        ))}
      </div>

      <section className="natal-reading" aria-labelledby="about-heading">
        <span className="natal-reading__number">01</span>
        <div>
          <h3 id="about-heading">Sobre mí</h3>
          <p>
            {interpretation?.sobreMi ??
              (error
                ? "No pudimos preparar la lectura en este momento."
                : "Estamos preparando una lectura especial para ti…")}
          </p>
        </div>
      </section>

      <section className="natal-reading" aria-labelledby="mission-heading">
        <span className="natal-reading__number">02</span>
        <div>
          <h3 id="mission-heading">Misión</h3>
          <p>
            {interpretation?.mision ??
              (error
                ? "Tu ascendente representa la forma en que comienzas nuevos caminos."
                : "Descubriendo el mensaje de tu Ascendente…")}
          </p>
        </div>
      </section>

      <section className="natal-reading natal-reading--mana" aria-labelledby="mana-heading">
        <span className="natal-reading__number">03</span>
        <div className="natal-reading__content">
          <h3 id="mana-heading">Maná</h3>
          <p>
            {interpretation?.mana ??
              (error
                ? "Los elementos de tu carta reúnen distintas formas de energía."
                : "Reuniendo los elementos de tu carta…")}
          </p>
          <ul className="mana-elements" aria-label="Elementos de tu configuración">
            {manaElements.map((element) => (
              <li className="mana-element" key={element}>
                <img src={getElementIcon(element)} alt="" aria-hidden="true" />
                <span>{element}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {error && (
        <p className="natal-result__error" role="status">
          La lectura no pudo generarse ahora; puedes seguir disfrutando de tus
          signos. {error}
        </p>
      )}

      <footer className="natal-result__footer">
        Naciste en {birthPlace}. Este sitio es una invitación recreativa al
        autoconocimiento atravez de la astrología, no es una predicción ni asesoría profesional.
      </footer>
    </article>
  )
}

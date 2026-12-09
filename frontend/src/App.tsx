// Archivo principal, renderiza el layout general, el formulario y el resultado
import { useState } from "react"
import "./App.css"
import BirthForm, { type ResultadoCartaData } from "./components/BirthForm"
import SiteHeader from "./components/SiteHeader"
import SiteFooter from "./components/SiteFooter"
import ResultadoCarta from "./components/ResultadoCarta"
import SiteBanner from "./components/SiteBanner"

function App() {
  const [resultadoCarta, setResultadoCarta] = useState<ResultadoCartaData | null>(null)

  return (
    <div className="app-shell">
      <SiteHeader />
      <SiteBanner />
      <main className="app-main">
        <section className="intro-card">
          <p>
            Para calcular tu carta astrológica completa el formulario.
            Recuerda completar todos los datos, estos deben ser exactos para un resultado
            más exacto.
          </p>
          <p className="intro-card__note">
            *AstroZone guarda tu nombre, país y género en este navegador para
            asociarlos a tu perfil. La fecha, hora, ciudad y coordenadas se usan
            para calcular la carta, pero no se guardan en MongoDB.*
          </p>
        </section>

        <section className="content-panel">
          {!resultadoCarta ? (
            <BirthForm onResult={setResultadoCarta} />
          ) : (
            <ResultadoCarta
              chartId={resultadoCarta.chartId}
              name={resultadoCarta.name}
              birthPlace={resultadoCarta.birthPlace}
              solSign={resultadoCarta.chart.solSign}
              lunaSign={resultadoCarta.chart.lunaSign}
              ascSign={resultadoCarta.chart.ascSign}
              elements={resultadoCarta.chart.elements}
            />
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

export default App

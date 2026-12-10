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
  const [visitCount, setVisitCount] = useState<number | null>(null)

  return (
    <div className="app-shell">
      <SiteHeader />
      <SiteBanner visitCount={visitCount} onVisitCountChange={setVisitCount} />
      <main className="app-main">
        <section className="intro-card">
          <p>
            Para calcular tu carta astrológica completa el formulario.
            Recuerda completar todos los datos, estos deben ser exactos para un resultado
            más exacto.
          </p>
          <p className="intro-card__note">
            *AstroZone guarda tu nombre, país y género en este navegador sólo para fines estadísiticos.
            Tu información es completamente confidencial.*
          </p>
        </section>

        <section className="content-panel">
          {!resultadoCarta ? (
            <BirthForm
              onResult={(result) => {
                setResultadoCarta(result)
                if (typeof result?.visits === "number") setVisitCount(result.visits)
              }}
            />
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

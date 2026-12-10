import { useEffect } from "react"
import { buildApiUrl } from "../services/apiConfig"

interface SiteBannerProps {
  visitCount: number | null
  onVisitCountChange: (count: number) => void
}

function SiteBanner({ visitCount, onVisitCountChange }: SiteBannerProps) {
  useEffect(() => {
    let isMounted = true

    fetch(buildApiUrl("/api/visits"))
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo consultar el contador.")
        return response.json() as Promise<{ count: number }>
      })
      .then(({ count }) => {
        if (isMounted) onVisitCountChange(count)
      })
      .catch((error) => console.error(error))

    return () => {
      isMounted = false
    }
  }, [onVisitCountChange])

  return (
    <section className="hero-banner" aria-label="Comunidad AstroZone">
      <div className="hero-banner__content">
        <div className="visit-counter" aria-live="polite">
          <span className="visit-counter__icon" aria-hidden="true">✦</span>
          <div className="visit-counter__copy">
            <strong className="visit-counter__number">
              {visitCount === null ? "—" : visitCount.toLocaleString("es-CL")}
            </strong>
            <span className="visit-counter__label">
              {visitCount === 1 ? "persona ya creó su carta" : "personas ya crearon su carta"}
            </span>
          </div>
          <span className="visit-counter__icon" aria-hidden="true">✦</span>
        </div>
      </div>
    </section>
  )
}

export default SiteBanner

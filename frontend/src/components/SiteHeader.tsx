export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__title">
          {<p className="site-header__eyebrow">Astrología y autoconocimiento</p>}
          <h1>AstroZone</h1>
          {<p className="site-header__subtitle">
            Sabiendo quien eres, puedes descubrir donde puedes llegar
          </p>}
        </div>

        <div className="hero-banner" role="img" aria-label="Banner astral">
          <div className="hero-banner__content">
            {/* Aquí irá un contador de visitas */}
          </div>
        </div>
      </div>
    </header>
  )
}

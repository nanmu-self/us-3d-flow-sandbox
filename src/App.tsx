import { SITE } from './data/site'
import { useDeviceProfile } from './hooks/useDeviceProfile'
import { SandboxScene } from './scene/SandboxScene'
import { SandboxProvider, useSandbox } from './state/sandbox'
import { ContactSection } from './ui/ContactSection'
import { FallbackFlow, FlowPlan } from './ui/FlowPlan'
import { Footer } from './ui/Footer'
import { Header } from './ui/Header'
import { Hud } from './ui/Hud'
import { InfoCard } from './ui/InfoCard'
import { NodeLabelsOverlay } from './ui/NodeLabelsOverlay'
import { Timeline } from './ui/Timeline'
import { TourDriver } from './ui/TourDriver'

function HeroCopy() {
  const { setMode } = useSandbox()

  return (
    <div className="hero-copy">
      <span className="hero-copy__tag">{SITE.tagline}</span>
      <h1>{SITE.headline}</h1>
      <p className="hero-copy__sub">{SITE.subline}</p>
      <div className="hero-copy__actions">
        <button type="button" className="btn btn--primary" onClick={() => setMode('guide')}>
          开始引导
        </button>
        <a className="btn btn--ghost" href="#flow">
          看完整流程
        </a>
      </div>
    </div>
  )
}

function SandboxSection() {
  const { force3D, enable3D, cardOpen } = useSandbox()
  const profile = useDeviceProfile()
  const can3D = profile.webgl && (force3D || (!profile.narrow && !profile.lowEnd))
  const cardVisible = can3D && cardOpen

  return (
    <section
      id="sandbox"
      className={`sandbox ${can3D ? 'sandbox--3d' : 'sandbox--2d'}${cardVisible ? ' is-card-open' : ''}`}
    >
      {can3D && (
        <div className="sandbox__canvas">
          <SandboxScene />
        </div>
      )}

      {can3D && <NodeLabelsOverlay />}

      <HeroCopy />

      {can3D ? (
        <>
          <Hud />
          <Timeline />
          <InfoCard />
        </>
      ) : (
        <FallbackFlow canEnable3D={profile.webgl} onEnable3D={enable3D} />
      )}
    </section>
  )
}

export default function App() {
  return (
    <SandboxProvider>
      <TourDriver />
      <Header />
      <main>
        <SandboxSection />
        <FlowPlan />
        <ContactSection />
      </main>
      <Footer />
    </SandboxProvider>
  )
}

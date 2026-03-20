import Services from './Services'
import Experience from './Experience'
import About from './About'
import FAQ from './FAQ'
import Perspective from './Perspective'
import Philosophy from './Philosophy'
import Frameworks from './Frameworks'
import CTA from './CTA'

// Section order is deliberate (UX + GEO):
// 1. Services    — "Can you help me?" — immediate capability signal for enterprise buyers
// 2. Experience  — "Have you done this before?" — credibility before the personal story
// 3. About       — "Who are you?" — story lands better after credibility is established
// 4. FAQ         — "Let me get specifics" — GEO-critical: answers AI-cited questions visibly
// 5. Perspective — "Do you know what you're talking about?" — thought leadership
// 6. Philosophy  — "Do we share values?" — alignment, late in the journey
// 7. Frameworks  — "What have you built?" — proof of work
// 8. CTA         — "Ready to talk?" — closing conversion block

const HomeMasterLayout = () => {
  return (
    <>
      <Services />
      <Experience />
      <About />
      <FAQ />
      <Perspective />
      <Philosophy />
      <Frameworks />
      <CTA />
    </>
  )
}

export default HomeMasterLayout

import About from './About'
import Services from './Services'
import Contact from './Contact'
import Certifications from './Certifications'
import Values from "./Values"
import Timeline from './Timeline'
import News from "./News"
import ArchitectureHighlights from './ArchitectureHighlights'
import FrameworkHighlights from './FrameworkHighlights'
import TechnologyHighlights from './TechnologyHighlights';

const HeroMasterLayout = ({ userFullName, userInterest }) => {
  return (
    <>
      < About />
      < Services />
      < Certifications />
      < Contact />
        {/* {(!userInterest) || userInterest != 'recruitment' ?
        <>
            < ArchitectureHighlights />
            < FrameworkHighlights />
            < TechnologyHighlights />
            < News />
        </>
        : <>
            < Values />
            < Timeline />
        </>} */}
    </>
  )
}
export default HeroMasterLayout
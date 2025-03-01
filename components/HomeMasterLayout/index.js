import About from './About'
import Values from "./Values"
import Timeline from './Timeline'
import News from "./News"
import ArchitectureHighlights from './ArchitectureHighlights'
import FrameworkHighlights from './FrameworkHighlights'
import TechnologyHighlights from './TechnologyHighlights';

const HeroMasterLayout = ({ userFullName, userInterest }) => {
  return (
    <>
        {(!userInterest) || userInterest != 'recruitment' ?
        <>
            < ArchitectureHighlights />
            < FrameworkHighlights />
            < TechnologyHighlights />
            < News />
        </>
        : <>
            < About />
            < Values />
            < Timeline />
        </>}
    </>
  )
}
export default HeroMasterLayout
import Hero from '../components/sections/home/Hero'
import SpontaneousEventSection from '../components/sections/home/SpontaneousEventSection'
import Vision from '../components/sections/home/Vision'
import Worship from '../components/sections/home/Worship'
import CommunityGroups from '../components/sections/home/CommunityGroups'
import NewHere from '../components/sections/home/NewHere'
import useScrollReveal from '../hooks/useScrollReveal'
import usePageMeta from '../hooks/usePageMeta'

const Home = () => {
  usePageMeta(
    'Inicio',
    'Bienvenido a Iglesia Casa del Alfarero en Villa Mercedes, San Luis. Conoce nuestros horarios, eventos especiales y ministerios.'
  )
  useScrollReveal()

  return (
    <div className="w-full">
      <Hero />
      <SpontaneousEventSection />
      <Vision />
      <Worship />
      <CommunityGroups />
      <NewHere />
    </div>
  )
}

export default Home

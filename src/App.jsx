import NavBar from "./components/NavBar"
import Hero from "./sections/Hero"
import Projects from "./sections/Projects/Projects"
import Skills from "./sections/Skills"
import Experience from "./sections/Experience"
import Contacto from "./components/Contacto"
import Footer from "./components/Footer"
import DotField from "./components/DotField"
import Cursor from "./components/Cursor"
import useReveal from "./hooks/useReveal"
import useInteractions from "./hooks/useInteractions"

import './styles/App.css'
import './styles/Buttons.css'
import './styles/NavBar.css'
import './styles/Hero.css'
import './styles/Projects.css'
import './styles/Skills.css'
import './styles/Experience.css'
import './styles/Footer.css'
import './styles/Contacto.css'

function App() {
  useReveal();
  useInteractions();

  return (
    <>
      <DotField/>
      <Cursor/>
      <NavBar/>
      <div className="page-top" id="top">
        <Hero/>
      </div>
      <main>
        <Projects/>
        <Skills/>
        <Experience/>
        <Contacto/>
      </main>
      <Footer/>
    </>
  )
}

export default App

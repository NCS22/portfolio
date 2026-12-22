import projects from '../../data/projects.json'
import ProjectRow from './ProjectRow'

function Projects() {
    return(
        <section className="projects" id="projects">
            <h2 className='projects-title'>Proyectos</h2>
            <ol className='project-index'>
                {projects.map((p, i) => (
                    <ProjectRow key={p.id} project={p} index={i} />
                ))}
            </ol>
        </section>
    )
}

export default Projects

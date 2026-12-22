import { useState } from "react";
import ArrowUpRight from "../../components/icons/ArrowUpRight";

// Patrón disclosure: el botón del título controla el panel; su ::before cubre toda la cabecera
function ProjectRow({ project, index }) {
    const { id, title, summary, period, status, stack, highlights, challenges, approach, note, links } = project;
    const [open, setOpen] = useState(false);
    const number = String(index + 1).padStart(2, "0");
    const hasLinks = links.repo || links.web;

    // El estado va en data-open y no en className: useReveal añade is-revealed fuera de React
    // y un className que cambia lo borraría al re-renderizar
    return (
        <li id={id} className="project-row" data-open={open} data-reveal>
            <div className="project-row-header">
                <span className="project-row-num" aria-hidden="true">{number}</span>
                <h3 className="project-row-title">
                    <button
                        id={`${id}-toggle`}
                        type="button"
                        className="project-row-toggle"
                        aria-expanded={open}
                        aria-controls={`${id}-details`}
                        aria-describedby={`${id}-summary`}
                        onClick={() => setOpen(o => !o)}
                    >
                        {title}
                    </button>
                </h3>
                <p id={`${id}-summary`} className="project-row-summary">{summary}</p>
                <ul className="project-row-stack" aria-label="Tecnologías">
                    {stack.map(tech => <li key={tech} className="project-tag">{tech}</li>)}
                </ul>
                <div className="project-row-meta">
                    {status && <span className="project-status">{status}</span>}
                    <span className="project-period">{period}</span>
                </div>
                <span className="project-row-icon" aria-hidden="true" />
            </div>

            <div
                id={`${id}-details`}
                className="project-row-details"
                role="region"
                aria-labelledby={`${id}-toggle`}
                inert={!open}
            >
                <div className="project-row-details-inner">
                    <div className="project-row-body">
                        <section className="project-block">
                            <h4 className="project-block-title">Lo interesante</h4>
                            <ul className="project-list">
                                {highlights.map(h => <li key={h}>{h}</li>)}
                            </ul>
                        </section>
                        <section className="project-block">
                            <h4 className="project-block-title">Retos resueltos</h4>
                            <ul className="project-list">
                                {challenges.map(c => (
                                    <li key={c.problem}>
                                        <span className="project-challenge">{c.problem}</span> {c.solution}
                                    </li>
                                ))}
                            </ul>
                        </section>
                        <section className="project-block">
                            <h4 className="project-block-title">Enfoque</h4>
                            <p>{approach}</p>
                        </section>

                        <div className="project-row-links">
                            {links.repo && (
                                <a href={links.repo} className="project-link" target="_blank" rel="noopener noreferrer">
                                    Repositorio
                                    <ArrowUpRight size={16} />
                                </a>
                            )}
                            {links.web && (
                                <a href={links.web} className="project-link" target="_blank" rel="noopener noreferrer">
                                    Ver la web
                                    <ArrowUpRight size={16} />
                                </a>
                            )}
                            {!hasLinks && note && <p className="project-note">{note}</p>}
                        </div>
                    </div>
                </div>
            </div>
        </li>
    )
}

export default ProjectRow

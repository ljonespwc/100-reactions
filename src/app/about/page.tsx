import Link from "next/link";

const projects = [
  { name: "Trolley Game", kind: "PLAY", icon: "🚋", href: "https://trolleygame.com/", description: "A game about difficult choices and how we see them." },
  { name: "The Trolley Game AI Study", kind: "EXPLORE", icon: "🔎", href: "https://trolleygame.com/study", description: "A closer look at the choices AI models make." },
  { name: "Mondo Clock", kind: "CONNECT", icon: "🌎", href: "https://mondoclock.com/", description: "A world clock for the places and people in your life." },
  { name: "The Abundance Trap", kind: "READ", icon: "✍️", href: "https://the-abundance-trap.com/", description: "Writing about AI, abundance, and human judgment." },
];

export default function AboutPage() {
  return <article className="about-page">
    <h1>About <em>100 Reactions</em></h1>
    <div className="about-emojis" aria-hidden="true">🤔 🥳 👀 💔 🔥</div>
    <div className="about-copy"><p>Enter an event and see how 100 fictional people react. Each has a different profile; Jev, from TypeSafe, picks their emoji. The reactions are imagined, not a poll or prediction.</p><h2>Made by Lance Jones</h2><Link className="collection-cta" href="/">Play <span aria-hidden="true">↗</span></Link></div>
    <section className="about-projects" aria-labelledby="projects-title"><h2 id="projects-title">My other projects</h2><div className="project-cards">{projects.map((project) => <a key={project.href} href={project.href} target="_blank" rel="noopener noreferrer"><div><span className="project-icon" aria-hidden="true">{project.icon}</span><span className="eyebrow">{project.kind}</span><span aria-hidden="true">↗</span></div><h3>{project.name}</h3><p>{project.description}</p></a>)}</div></section>
  </article>;
}

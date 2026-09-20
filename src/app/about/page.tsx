import Link from "next/link";

const projects = [
  { name: "Trolley Game", kind: "PLAY", icon: "🚋", href: "https://trolleygame.com/", description: "A game about impossible moral dilemmas." },
  { name: "The Trolley Game AI Study", kind: "EXPLORE", icon: "🔎", href: "https://trolleygame.com/study", description: "A closer look at the moral choices top AI models make." },
  { name: "Mondo Clock", kind: "CONNECT", icon: "🌎", href: "https://mondoclock.com/", description: "A world clock for the places and people in your life." },
  { name: "The Abundance Trap", kind: "READ", icon: "✍️", href: "https://the-abundance-trap.com/", description: "Writing about AI, abundance, and human judgment." },
];

export default function AboutPage() {
  return <article className="about-page">
    <h1>About <em>100 Reactions</em></h1>
    <div className="about-emojis" aria-hidden="true">🤔 🥳 👀 💔 🔥</div>
    <div className="about-copy">
      <p>Hey, I’m Lance. Here’s a little game about how differently we see the world.</p>
      <p>Dream up an event and tell 100 fictional people. Who’s celebrating? Who’s horrified? Who couldn’t care less? Watch their reactions roll in, then see who surprises you.</p>
      <Link className="collection-cta" href="/">Play 100 Reactions</Link>
    </div>
    <section className="about-projects" aria-labelledby="projects-title"><h2 id="projects-title">My other projects</h2><div className="project-cards">{projects.map((project) => <a key={project.href} href={project.href} target="_blank" rel="noopener noreferrer"><div><span className="project-icon" aria-hidden="true">{project.icon}</span><span className="eyebrow">{project.kind}</span></div><h3>{project.name}</h3><p>{project.description}</p></a>)}</div></section>
  </article>;
}

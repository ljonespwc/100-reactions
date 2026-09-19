import Link from "next/link";

const projects = [
  { name: "Trolley Game", kind: "PLAY", icon: "🚋", href: "https://trolleygame.com/", description: "A game about difficult choices and how we see them." },
  { name: "The Trolley Game AI Study", kind: "EXPLORE", icon: "🔎", href: "https://trolleygame.com/study", description: "A closer look at the choices AI models make." },
  { name: "Mondo Clock", kind: "CONNECT", icon: "🌎", href: "https://mondoclock.com/", description: "A world clock for the places and people in your life." },
  { name: "The Abundance Trap", kind: "READ", icon: "✍️", href: "https://the-abundance-trap.com/", description: "Writing about AI, abundance, and human judgment." },
];

export default function AboutPage() {
  return <article className="about-page">
    <p className="eyebrow">A LITTLE EXPERIMENT IN PERSPECTIVE</p>
    <h1>Same world.<br /><em>Different points of view.</em></h1>
    <div className="about-emojis" aria-hidden="true">🤔 🥳 👀 💔 🔥</div>
    <div className="about-copy"><h2>One event rarely means the same thing to everyone.</h2><p>A shorter workweek. A park worth saving. A world where animals can talk. Tell this crowd what happened, and see how a hundred different lives might colour the response.</p><p>Each person has an authored profile. Jev, the decision model from TypeSafe, chooses one of 100 defined emoji reactions for each of them. The people are fictional, and their reactions are imagined. This is a way to explore perspectives, not a poll or a prediction.</p><h2>Made by Lance Jones.</h2><p>A playful experiment in a simple question: what might this mean to someone else?</p><p>The Gallery holds a few selected moments. The Leaderboard is where you can give your favourites a round of applause.</p><Link className="collection-cta" href="/gallery">Find a new perspective <span aria-hidden="true">↗</span></Link></div>
    <section className="about-projects" aria-labelledby="projects-title"><p className="eyebrow">ELSEWHERE ON THE INTERNET</p><h2 id="projects-title">A few other things I make.</h2><div className="project-cards">{projects.map((project) => <a key={project.href} href={project.href} target="_blank" rel="noopener noreferrer"><div><span className="project-icon" aria-hidden="true">{project.icon}</span><span className="eyebrow">{project.kind}</span><span aria-hidden="true">↗</span></div><h3>{project.name}</h3><p>{project.description}</p></a>)}</div></section>
  </article>;
}

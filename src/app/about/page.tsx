import Link from "next/link";
import Image from "next/image";

const reactionExamples = [
  { src: "/characters/donald-trump/shocked.png", alt: "Donald Trump looking shocked" },
  { src: "/characters/joe-biden/laughing.png", alt: "Joe Biden laughing" },
  { src: "/characters/sam-altman/thinking.png", alt: "Sam Altman thinking" },
  { src: "/characters/elmer-fudd/celebrating.png", alt: "Elmer Fudd celebrating" },
  { src: "/characters/dwayne-johnson/skeptical.png", alt: "Dwayne Johnson raising an eyebrow" },
  { src: "/characters/albert-einstein/dazzled_impressed.png", alt: "Albert Einstein looking dazzled" },
  { src: "/characters/dracula/disgusted.png", alt: "Dracula looking disgusted" },
  { src: "/characters/serena-williams/applauding.png", alt: "Serena Williams applauding" },
  { src: "/characters/santa-claus/worried.png", alt: "Santa Claus looking worried" },
  { src: "/characters/elon-musk/crying.png", alt: "Elon Musk crying" },
];

const projects = [
  { name: "Trolley Game", kind: "PLAY", icon: "🚋", href: "https://trolleygame.com/", description: "A game about impossible moral dilemmas." },
  { name: "The Trolley Game AI Study", kind: "EXPLORE", icon: "🔎", href: "https://trolleygame.com/study", description: "A closer look at the moral choices top AI models make." },
  { name: "Mondo Clock", kind: "CONNECT", icon: "🌎", href: "https://mondoclock.com/", description: "A world clock for the places and people in your life." },
  { name: "The Abundance Trap", kind: "READ", icon: "✍️", href: "https://the-abundance-trap.com/", description: "Writing about AI, abundance, and human judgment." },
];

export default function AboutPage() {
  return <article className="about-page">
    <h1>Finally, a practical use for <em>AI.</em></h1>
    <div className="about-reactions">{reactionExamples.map(example => <span className="portrait-frame" key={example.src}><Image src={example.src} alt={example.alt} width={88} height={88} sizes="(max-width: 540px) 60px, 88px" /></span>)}</div>
    <div className="about-copy">
      <p>Dream up an event for a crowd of everyday people, famous people, or fictional characters. Who’s celebrating? Who’s horrified? Who couldn’t care less? Watch their reactions instantly roll in, then see who surprises you.</p>
      <Link className="collection-cta" href="/">Play 100 Reactions</Link>
    </div>
    <section className="about-projects" aria-labelledby="projects-title"><h2 id="projects-title">My other projects</h2><div className="project-cards">{projects.map((project) => <a key={project.href} href={project.href} target="_blank" rel="noopener noreferrer"><div><span className="project-icon" aria-hidden="true">{project.icon}</span><span className="eyebrow">{project.kind}</span></div><h3>{project.name}</h3><p>{project.description}</p></a>)}</div></section>
  </article>;
}

import { useEffect, useMemo, useState } from "react";
import { portfolioData } from "./data";

const navItems = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Connect" }
];

function App() {
  const { profile } = portfolioData;
  const [status, setStatus] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [activeNav, setActiveNav] = useState("about");

  const onNavClick = (event, id) => {
    event.preventDefault();
    setActiveNav(id);

    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const trackedIds = navItems.map((item) => item.id).filter((id) => id !== "top");
    let ticking = false;

    const updateActiveSection = () => {
      if (window.scrollY < 120) {
        setActiveNav("top");
        ticking = false;
        return;
      }

      const viewportPivot = window.innerHeight * 0.35;
      let current = "top";

      trackedIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        if (top <= viewportPivot) {
          current = id;
        }
      });

      setActiveNav(current);
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  const year = useMemo(() => new Date().getFullYear(), []);

  const onChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus("Sending...");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit");
      }

      setStatus("Message sent successfully.");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus(error.message || "Something went wrong.");
    }
  };

  return (
    <div className="page">
      <header className="site-header">
        <nav>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeNav === item.id ? "active" : ""}
              onClick={(event) => onNavClick(event, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="top">
        <section className="hero reveal">
          <div className="hero-layout">
            <div className="hero-content">
              <p className="kicker">{profile.role}</p>
              <h1>
                Electronics and VLSI focused <span>Engineer in Progress</span>
              </h1>
              <p>{profile.tagline}</p>
              <div className="hero-actions">
                <a href="#projects" className="btn btn-primary">
                  View Projects
                </a>
                <a href="#contact" className="btn btn-secondary">
                  Contact Me
                </a>
              </div>
              <div className="hero-card">
                <p>Location: {profile.location}</p>
                <p>Email: {profile.email}</p>
                <p>Phone: {profile.phone}</p>
                <p>
                  LinkedIn:{" "}
                  <a href={profile.linkedin} target="_blank" rel="noreferrer">
                    mukeshadimula
                  </a>
                </p>
              </div>
            </div>
            <div className="hero-photo-wrap">
              <img
                className="hero-photo"
                src="/mukesh-photo.jpg"
                alt="Adimula Mukesh portrait"
              />
            </div>
          </div>
        </section>

        <section id="about" className="section reveal">
          <h2>Professional Summary</h2>
          <p>{portfolioData.about}</p>
        </section>

        <section id="education" className="section reveal">
          <h2>Education</h2>
          <div className="timeline">
            {portfolioData.education.map((item, index) => (
              <article
                key={item.institution}
                className="timeline-item stagger-item"
                style={{ "--i": index }}
              >
                <h3>{item.institution}</h3>
                <p className="muted">{item.detail}</p>
                <p className="muted">{item.period}</p>
                <p>{item.score}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="section reveal">
          <h2>Technical Skills</h2>
          <div className="chip-grid">
            {portfolioData.skills.map((skill, index) => (
              <span key={skill} className="chip stagger-item" style={{ "--i": index }}>
                {skill}
              </span>
            ))}
          </div>
          <p>
            <strong>Area of Interest:</strong> {portfolioData.areasOfInterest.join(", ")}
          </p>
        </section>

        <section id="soft-skills" className="section reveal">
          <h2>Soft Skills</h2>
          <div className="timeline">
            <ul>
              {portfolioData.softSkills.map((skill, index) => (
                <li key={skill} className="stagger-item" style={{ "--i": index }}>
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="projects" className="section reveal">
          <h2>Projects</h2>
          <div className="card-grid">
            {portfolioData.projects.map((project, index) => (
              <article
                key={project.title}
                className="card stagger-item"
                style={{ "--i": index }}
              >
                <p className="card-type">{project.type}</p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <p className="muted">{project.period}</p>
                <div className="tech-list">
                  {project.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="experience" className="section reveal">
          <h2>Work Experience</h2>
          <div className="timeline">
            {portfolioData.experience.map((item, index) => (
              <article
                key={item.company}
                className="timeline-item stagger-item"
                style={{ "--i": index }}
              >
                <h3>{item.role}</h3>
                <p className="muted">
                  {item.company} | {item.period}
                </p>
                <ul>
                  {item.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="certifications" className="section reveal">
          <h2>Certifications</h2>
          <div className="card-grid">
            {portfolioData.certifications.map((certification, index) => (
              <article
                key={certification.title}
                className="card stagger-item"
                style={{ "--i": index }}
              >
                <h3>{certification.title}</h3>
                <p className="muted">{certification.issuer}</p>
                <p>{certification.period}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="publications" className="section reveal">
          <h2>Publications</h2>
          <div className="timeline">
            {portfolioData.publications.map((publication, index) => (
              <article
                key={publication.doi}
                className="timeline-item stagger-item"
                style={{ "--i": index }}
              >
                <h3>{publication.journal}</h3>
                <p>{publication.authors}</p>
                <p className="muted">
                  {publication.volumeIssue} | {publication.period} | {publication.pages}
                </p>
                <a href={publication.doi} target="_blank" rel="noreferrer">
                  DOI Link
                </a>
              </article>
            ))}
          </div>
        </section>

        <section id="languages" className="section reveal">
          <h2>Languages</h2>
          <div className="card-grid">
            {portfolioData.languages.map((language, index) => (
              <article
                key={language.name}
                className="card stagger-item"
                style={{ "--i": index }}
              >
                <h3>{language.name}</h3>
                <p className="muted">{language.level}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="section reveal">
          <h2>Contact</h2>
          <form className="contact-form" onSubmit={onSubmit}>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={onChange}
              placeholder="Your Name"
              required
            />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={onChange}
              placeholder="Your Email"
              required
            />
            <textarea
              name="message"
              value={formData.message}
              onChange={onChange}
              placeholder="Your Message"
              rows="5"
              required
            />
            <button type="submit" className="btn btn-primary">
              Send Message
            </button>
            {status && <p className="form-status">{status}</p>}
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          (c) {year} {profile.name}. All rights reserved.
        </p>
        <div className="social-links">
          {portfolioData.socialLinks.map((link) => (
            <a key={link.label} href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}

export default App;

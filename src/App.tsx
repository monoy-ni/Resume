import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Github,
  Mail,
  Menu,
  MoveUpRight,
  X,
} from "lucide-react";
import "./App.css";
import { articles, profile, projects, siteContent, stackGroups, timeline } from "./content";

type InternalLinkHandler = (event: MouseEvent<HTMLAnchorElement>, href: string) => void;

const basePath = normalizeBasePath(import.meta.env.BASE_URL);

const navItems = [
  { label: "首页", href: "/#home" },
  { label: "关于", href: "/#about" },
  { label: "作品", href: "/works" },
  { label: "技术栈", href: "/#stack" },
  { label: "文章", href: "/notes" },
  { label: "联系", href: "/#contact" },
];

function handleResumeDownload() {
  window.print();
}

function normalizePath(pathname: string) {
  if (pathname === "" || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/$/, "");
}

function normalizeBasePath(baseUrl: string) {
  if (baseUrl === "" || baseUrl === "/") {
    return "";
  }

  return baseUrl.replace(/\/$/, "");
}

function withBasePath(path: string) {
  if (basePath === "") {
    return path;
  }

  if (path === "/") {
    return `${basePath}/`;
  }

  return `${basePath}${path}`;
}

function stripBasePath(pathname: string) {
  if (basePath === "") {
    return normalizePath(pathname);
  }

  if (pathname === basePath || pathname === `${basePath}/`) {
    return "/";
  }

  if (pathname.startsWith(`${basePath}/`)) {
    return normalizePath(pathname.slice(basePath.length));
  }

  return normalizePath(pathname);
}

function restoreGitHubPagesRedirect() {
  const redirectedPath = new URLSearchParams(window.location.search).get("p");

  if (!redirectedPath) {
    return;
  }

  const nextPath = redirectedPath.startsWith("/") ? redirectedPath : `/${redirectedPath}`;
  window.history.replaceState({}, "", `${withBasePath(nextPath)}${window.location.hash}`);
}

function getCurrentAppPath() {
  return stripBasePath(window.location.pathname);
}

function splitArticleParagraphs(content: string) {
  return content
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [path, setPath] = useState(() => {
    restoreGitHubPagesRedirect();
    return getCurrentAppPath();
  });

  useEffect(() => {
    const handlePopState = () => setPath(getCurrentAppPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (path !== "/") {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (window.location.hash) {
      window.setTimeout(() => {
        document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "smooth" });
      }, 0);
    }
  }, [path]);

  const closeMenu = () => setMenuOpen(false);

  const navigate = (href: string) => {
    window.history.pushState({}, "", withBasePath(href));
    setPath(normalizePath(href.split("#")[0] || "/"));
    closeMenu();
  };

  const handleInternalLink: InternalLinkHandler = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();
    navigate(href);
  };

  const copyContact = async () => {
    const text = `${profile.name} | ${profile.email} | ${profile.github}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <div className="app-shell">
      <Header
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((value) => !value)}
        onNavigate={handleInternalLink}
        onResumeDownload={handleResumeDownload}
      />

      <main>
        <RouteView
          path={path}
          copied={copied}
          onCopyContact={copyContact}
          onNavigate={handleInternalLink}
        />
      </main>

      <footer className="site-footer">
        <p>Designed and built by {profile.name}.</p>
        <span>{siteContent.footerTagline}</span>
      </footer>
    </div>
  );
}

function Header({
  menuOpen,
  onMenuToggle,
  onNavigate,
  onResumeDownload,
}: {
  menuOpen: boolean;
  onMenuToggle: () => void;
  onNavigate: InternalLinkHandler;
  onResumeDownload: () => void;
}) {
  return (
    <header className="site-header" aria-label="主导航">
      <a className="brand-mark" href={withBasePath("/#home")} onClick={(event) => onNavigate(event, "/#home")}>
        {profile.brand}
      </a>

      <nav className="desktop-nav" aria-label="页面导航">
        {navItems.map((item) => (
          <a key={item.href} href={withBasePath(item.href)} onClick={(event) => onNavigate(event, item.href)}>
            {item.label}
          </a>
        ))}
      </nav>

      <a className="header-cta" href={withBasePath("/#resume")} onClick={(event) => onNavigate(event, "/#resume")}>
        <FileText size={18} aria-hidden="true" />
        查看简历
      </a>

      <button
        className="menu-button"
        type="button"
        aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
        aria-expanded={menuOpen}
        onClick={onMenuToggle}
      >
        {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>

      <div className={menuOpen ? "mobile-panel is-open" : "mobile-panel"}>
        {navItems.map((item) => (
          <a key={item.href} href={withBasePath(item.href)} onClick={(event) => onNavigate(event, item.href)}>
            {item.label}
          </a>
        ))}
        <button className="mobile-download" type="button" onClick={onResumeDownload}>
          <Download size={18} aria-hidden="true" />
          下载 PDF 简历
        </button>
      </div>
    </header>
  );
}

function RouteView({
  path,
  copied,
  onCopyContact,
  onNavigate,
}: {
  path: string;
  copied: boolean;
  onCopyContact: () => void;
  onNavigate: InternalLinkHandler;
}) {
  if (path === "/works") {
    return <WorksPage onNavigate={onNavigate} />;
  }

  if (path.startsWith("/works/")) {
    const project = projects.find((item) => `/works/${item.slug}` === path);
    return project ? <WorkDetailPage project={project} onNavigate={onNavigate} /> : <NotFoundPage onNavigate={onNavigate} />;
  }

  if (path === "/notes") {
    return <NotesPage onNavigate={onNavigate} />;
  }

  if (path.startsWith("/notes/")) {
    const article = articles.find((item) => `/notes/${item.slug}` === path);
    return article ? <NoteDetailPage article={article} onNavigate={onNavigate} /> : <NotFoundPage onNavigate={onNavigate} />;
  }

  if (path === "/") {
    return <HomePage copied={copied} onCopyContact={onCopyContact} onNavigate={onNavigate} />;
  }

  return <NotFoundPage onNavigate={onNavigate} />;
}

function HomePage({
  copied,
  onCopyContact,
  onNavigate,
}: {
  copied: boolean;
  onCopyContact: () => void;
  onNavigate: InternalLinkHandler;
}) {
  return (
    <>
      <section className="hero-section" id="home">
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">{siteContent.heroEyebrow}</p>
            <h1>
              {siteContent.heroTitle}
              <span>{siteContent.heroTitleAccent}</span>
            </h1>
            <p className="hero-lead">{siteContent.heroLead}</p>
            <div className="keyword-row" aria-label="核心能力关键词">
              {siteContent.keywords.map((keyword) => (
                <span key={keyword}>{keyword}</span>
              ))}
            </div>
            <div className="hero-actions">
              <a className="primary-button" href={withBasePath("/works")} onClick={(event) => onNavigate(event, "/works")}>
                查看作品
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a className="ghost-button" href={withBasePath("/#contact")} onClick={(event) => onNavigate(event, "/#contact")}>
                联系我
                <Mail size={18} aria-hidden="true" />
              </a>
            </div>
          </div>

          <aside className="hero-board" aria-label="个人状态概览">
            <div className="board-label">Design.</div>
            <div className="status-grid">
              <div>
                <span>{siteContent.heroStatusLabel}</span>
                <strong>{siteContent.heroStatusValue}</strong>
              </div>
              <div>
                <span>{siteContent.heroFocusLabel}</span>
                <strong>{siteContent.heroFocusValue}</strong>
              </div>
              <div>
                <span>{siteContent.heroLocationLabel}</span>
                <strong>{siteContent.heroLocationValue}</strong>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="light-section about-section" id="about">
        <div className="section-grid">
          <div className="section-heading">
            <p className="section-kicker">About Me</p>
            <h2>{siteContent.aboutTitle}</h2>
          </div>
          <div className="section-body">
            {siteContent.aboutParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <div className="strength-list">
              {siteContent.strengths.map((item) => (
                <span key={item}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="dark-section" id="work">
        <div className="section-heading wide-heading">
          <p className="section-kicker">Selected Work</p>
          <h2>{siteContent.workTitle}</h2>
          <p>{siteContent.workDescription}</p>
        </div>

        <ProjectCards projects={projects.slice(0, 3)} onNavigate={onNavigate} />
        <div className="section-action">
          <a className="inline-link" href={withBasePath("/works")} onClick={(event) => onNavigate(event, "/works")}>
            查看全部作品
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="blue-band" id="stack">
        <div className="stack-intro">
          <p className="section-kicker">Tech Stack</p>
          <h2>{siteContent.stackTitle}</h2>
          <p>{siteContent.stackDescription}</p>
        </div>

        <div className="stack-groups">
          {stackGroups.map((group) => (
            <section className="stack-group" key={group.title} aria-label={group.title}>
              <h3>{group.title}</h3>
              <div>
                {group.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="light-section resume-section" id="resume">
        <div className="section-grid">
          <div className="section-heading">
            <p className="section-kicker">Resume</p>
            <h2>{siteContent.resumeTitle}</h2>
            <button className="outline-button" type="button" onClick={handleResumeDownload}>
              <Download size={18} aria-hidden="true" />
              下载完整简历
            </button>
          </div>

          <div className="timeline">
            {timeline.map((item) => (
              <article className="timeline-item" key={item.date}>
                <time>{item.date}</time>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dark-section notes-section" id="notes">
        <div className="section-grid">
          <div className="section-heading">
            <p className="section-kicker">Notes</p>
            <h2>{siteContent.notesTitle}</h2>
            <p>{siteContent.notesDescription}</p>
          </div>

          <ArticleList articles={articles.slice(0, 4)} onNavigate={onNavigate} />
        </div>
        <div className="section-action">
          <a className="inline-link" href={withBasePath("/notes")} onClick={(event) => onNavigate(event, "/notes")}>
            查看全部文章
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>

      <ContactSection copied={copied} onCopyContact={onCopyContact} />
    </>
  );
}

function WorksPage({ onNavigate }: { onNavigate: InternalLinkHandler }) {
  return (
    <section className="secondary-page">
      <PageHero
        kicker="Work Archive"
        title="作品不是陈列品，而是解决问题的证据。"
        description="这里把首页精选作品展开成完整档案。每个项目都保留目标、职责、设计判断和结果，方便快速判断我的能力边界。"
      />
      <ProjectCards projects={projects} onNavigate={onNavigate} />
    </section>
  );
}

function WorkDetailPage({
  project,
  onNavigate,
}: {
  project: (typeof projects)[number];
  onNavigate: InternalLinkHandler;
}) {
  return (
    <article className="detail-page">
      <div className="detail-shell">
        <a className="back-link" href={withBasePath("/works")} onClick={(event) => onNavigate(event, "/works")}>
          <ArrowLeft size={18} aria-hidden="true" />
          返回作品
        </a>

        <header className="detail-header">
          <p className="section-kicker">{project.meta}</p>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
        </header>

        <div className="detail-meta-grid">
          <div>
            <span>年份</span>
            <strong>{project.year}</strong>
          </div>
          <div>
            <span>类型</span>
            <strong>{project.type}</strong>
          </div>
          <div>
            <span>职责</span>
            <strong>{project.role}</strong>
          </div>
        </div>

        <section className="scope-panel">
          <p className="section-kicker">Scope</p>
          <h2>这个项目覆盖的工作范围。</h2>
          <div>
            {project.scope.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </section>

        <div className="case-grid">
          <section>
            <span>Challenge</span>
            <h2>项目问题</h2>
            <p>{project.challenge}</p>
          </section>
          <section>
            <span>Approach</span>
            <h2>解决方式</h2>
            <p>{project.approach}</p>
          </section>
          <section>
            <span>Outcome</span>
            <h2>结果沉淀</h2>
            <p>{project.outcome}</p>
          </section>
        </div>

        <section className="decision-panel">
          <p className="section-kicker">Key Decisions</p>
          <h2>我在这个项目里做出的关键判断。</h2>
          <div>
            {project.decisions.map((decision) => (
              <span key={decision}>{decision}</span>
            ))}
          </div>
        </section>

        <div className="detail-actions">
          <a className="primary-button" href={withBasePath("/#contact")} onClick={(event) => onNavigate(event, "/#contact")}>
            讨论类似项目
            <Mail size={18} aria-hidden="true" />
          </a>
          <a className="outline-button" href={withBasePath("/works")} onClick={(event) => onNavigate(event, "/works")}>
            查看更多作品
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}

function NotesPage({ onNavigate }: { onNavigate: InternalLinkHandler }) {
  return (
    <section className="secondary-page notes-index-page">
      <PageHero
        kicker="Notes Archive"
        title="文章用于记录方法，而不是制造噪音。"
        description="这里整理关于前端、界面设计、组件系统和作品集表达的思考。每篇文章都围绕一个具体问题展开。"
      />
      <div className="article-index">
        <ArticleList articles={articles} onNavigate={onNavigate} />
      </div>
    </section>
  );
}

function NoteDetailPage({
  article,
  onNavigate,
}: {
  article: (typeof articles)[number];
  onNavigate: InternalLinkHandler;
}) {
  return (
    <article className="detail-page article-detail">
      <div className="detail-shell">
        <a className="back-link" href={withBasePath("/notes")} onClick={(event) => onNavigate(event, "/notes")}>
          <ArrowLeft size={18} aria-hidden="true" />
          返回文章
        </a>

        <header className="detail-header article-header">
          <p className="section-kicker">
            {article.category} / {article.date} / {article.readTime}
          </p>
          <h1>{article.title}</h1>
          <p>{article.excerpt}</p>
        </header>

        <div className="article-body">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {splitArticleParagraphs(section.body).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>

        <div className="detail-actions">
          <a className="primary-button" href={withBasePath("/notes")} onClick={(event) => onNavigate(event, "/notes")}>
            查看更多文章
            <ArrowRight size={18} aria-hidden="true" />
          </a>
          <a className="outline-button" href={withBasePath("/#contact")} onClick={(event) => onNavigate(event, "/#contact")}>
            联系我
            <Mail size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}

function PageHero({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-hero">
      <p className="section-kicker">{kicker}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function ProjectCards({
  projects: projectItems,
  onNavigate,
}: {
  projects: typeof projects;
  onNavigate: InternalLinkHandler;
}) {
  return (
    <div className="project-list">
      {projectItems.map((project) => (
        <article className="project-card" key={project.slug}>
          <p>{project.meta}</p>
          <h3>{project.title}</h3>
          <span>{project.role}</span>
          <p>{project.description}</p>
          <a href={withBasePath(`/works/${project.slug}`)} onClick={(event) => onNavigate(event, `/works/${project.slug}`)}>
            查看详情
            <MoveUpRight size={17} aria-hidden="true" />
          </a>
        </article>
      ))}
    </div>
  );
}

function ArticleList({
  articles: articleItems,
  onNavigate,
}: {
  articles: typeof articles;
  onNavigate: InternalLinkHandler;
}) {
  return (
    <div className="notes-list">
      {articleItems.map((article, index) => (
        <a href={withBasePath(`/notes/${article.slug}`)} key={article.slug} onClick={(event) => onNavigate(event, `/notes/${article.slug}`)}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <div>
            <strong>{article.title}</strong>
            <small>
              {article.category} · {article.date} · {article.readTime}
            </small>
          </div>
          <MoveUpRight size={17} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

function ContactSection({
  copied,
  onCopyContact,
}: {
  copied: boolean;
  onCopyContact: () => void;
}) {
  return (
    <section className="light-section contact-section" id="contact">
      <div className="contact-layout">
        <div>
          <p className="section-kicker">Contact</p>
          <h2>{siteContent.contactTitle}</h2>
          <p>{siteContent.contactDescription}</p>
        </div>

        <address className="contact-panel">
          <div>
            <span>Email</span>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
          <div>
            <span>GitHub</span>
            <a href={`https://${profile.github}`} target="_blank" rel="noreferrer">
              <Github size={18} aria-hidden="true" />
              {profile.github}
            </a>
          </div>
          <div>
            <span>作品集</span>
            <a href={`https://${profile.portfolio}`} target="_blank" rel="noreferrer">
              {profile.portfolio}
            </a>
          </div>
          <div className="contact-actions">
            <a className="primary-button" href={`mailto:${profile.email}`}>
              发送邮件
              <Mail size={18} aria-hidden="true" />
            </a>
            <button className="outline-button" type="button" onClick={onCopyContact}>
              <Copy size={18} aria-hidden="true" />
              {copied ? "已复制" : "复制联系方式"}
            </button>
          </div>
        </address>
      </div>
    </section>
  );
}

function NotFoundPage({ onNavigate }: { onNavigate: InternalLinkHandler }) {
  return (
    <section className="detail-page not-found-page">
      <div className="detail-shell">
        <p className="section-kicker">404</p>
        <h1>这个页面还没有整理好。</h1>
        <p>返回首页，或者继续查看作品和文章。</p>
        <div className="detail-actions">
          <a className="primary-button" href={withBasePath("/#home")} onClick={(event) => onNavigate(event, "/#home")}>
            返回首页
            <ArrowRight size={18} aria-hidden="true" />
          </a>
          <a className="outline-button" href={withBasePath("/works")} onClick={(event) => onNavigate(event, "/works")}>
            查看作品
            <MoveUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default App;

import Image from "next/image";
import type { ReactNode } from "react";
import { Braces, PanelsTopLeft, SpellCheck2, UsersRound } from "lucide-react";
import type { DesignPortfolioChapter } from "@/data/design-portfolio";
import { WatchlistApp, WatchlistLeadIn, WatchlistPlannerVisual } from "@/components/watchlist-planner-portfolio";

export function DesignPortfolioChapterVisual({
  chapter,
  onOverviewNavigate,
}: {
  chapter: DesignPortfolioChapter;
  onOverviewNavigate: (slug: string) => void;
}) {
  switch (chapter.slug) {
    case "portfolio-direction":
      return <PortfolioOverviewVisual onNavigate={onOverviewNavigate} />;
    case "spaces-problem":
      return <SpacesProblemVisual />;
    case "spaces-two-sided-service":
      return <SpacesServiceVisual />;
    case "spaces-product-scope":
      return <SpacesScopeVisual />;
    case "spaces-experience-model":
      return <SpacesExperienceVisual />;
    case "spaces-live-product":
      return <SpacesLiveProductVisual />;
    case "watchlist-introduction":
      return <WatchlistLeadIn />;
    case "watchlist-benchmark":
      return <WatchlistBenchmarkVisual />;
    case "watchlist-structure":
      return <WatchlistStructureVisual />;
    case "watchlist-saving":
      return <WatchlistSavingVisual />;
    case "watchlist-planner":
      return <WatchlistPlannerVisual />;
    case "watchlist-app":
      return <WatchlistApp />;
    case "watchlist-review":
      return <WatchlistDevelopedApplicationVisual />;
    case "finder-problem":
      return <ProductFinderIntroductionVisual />;
    case "previous-work":
      return <PreviousWorkVisual />;
    case "ai-supported-design-practice":
      return <DesignPracticeVisual />;
    default:
      return null;
  }
}

function PortfolioOverviewVisual({ onNavigate }: { onNavigate: (slug: string) => void }) {
  const introduction = "Product and UX work spanning research, product definition, information architecture, interaction design, prototyping and implementation.";

  const followChapter = (event: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(slug);
  };

  return (
    <section className="design-portfolio-overview" aria-label="Contents of this portfolio">
      <div className="design-portfolio-overview__introduction design-portfolio-overview__introduction--desktop">
        <h3>Portfolio content</h3>
        <p>{introduction}</p>
      </div>
      <div className="design-portfolio-overview__introduction design-portfolio-overview__introduction--mobile">
        <p>{introduction}</p>
        <h3>Content</h3>
      </div>

      <div className="design-portfolio-overview__contents">
        <div className="design-portfolio-overview__item is-spaces">
          <span className="design-portfolio-overview__marker" aria-hidden="true" />
          <a className="design-portfolio-overview__link" href="#spaces-problem" aria-label="Go to Spaces Project" onClick={(event) => followChapter(event, "spaces-problem")} />
          <p className="design-portfolio-overview__mobile-project">Spaces Project</p>
          <h4><span className="design-portfolio-overview__headline--desktop">Turning competing needs into a working service</span><span className="design-portfolio-overview__headline--mobile">Mapping a two-sided service through to implementation</span></h4>
          <div className="design-portfolio-overview__meta">
            <p>Spaces Project</p>
            <div className="design-portfolio-overview__tags design-portfolio-overview__tags--desktop" aria-label="Skills demonstrated">
              <span>[Problem Framing]</span>
              <span>[Service Design]</span>
              <span>[Product Strategy]</span>
              <span>[Information Architecture]</span>
              <span>[Interaction Design]</span>
              <span>[Service Modelling]</span>
              <span>[Implementation]</span>
            </div>
            <div className="design-portfolio-overview__skills">Journey mapping · Product strategy · Service modelling</div>
          </div>
          <PortfolioOverviewJumpLink href="#spaces-problem" project="Spaces Project" onClick={(event) => followChapter(event, "spaces-problem")} />
        </div>

        <div className="design-portfolio-overview__item is-watchlist">
          <span className="design-portfolio-overview__marker" aria-hidden="true" />
          <a className="design-portfolio-overview__link" href="#watchlist-introduction" aria-label="Go to Watchlist Investigation" onClick={(event) => followChapter(event, "watchlist-introduction")} />
          <p className="design-portfolio-overview__mobile-project">Watchlist Investigation</p>
          <h4><span className="design-portfolio-overview__headline--desktop">Investigating and prototyping a connected product model</span><span className="design-portfolio-overview__headline--mobile">Developing a product from research to working prototype</span></h4>
          <div className="design-portfolio-overview__meta">
            <p>Watchlist Investigation</p>
            <div className="design-portfolio-overview__tags design-portfolio-overview__tags--desktop" aria-label="Skills demonstrated">
              <span>[Product Investigation]</span>
              <span>[Benchmarking]</span>
              <span>[Interaction Design]</span>
              <span>[Prototyping]</span>
              <span>[Product Design]</span>
              <span>[Responsive Design]</span>
              <span>[Implementation]</span>
            </div>
            <div className="design-portfolio-overview__skills">Benchmarking · Interaction design · Prototyping</div>
          </div>
          <PortfolioOverviewJumpLink href="#watchlist-introduction" project="Watchlist Investigation" onClick={(event) => followChapter(event, "watchlist-introduction")} />
        </div>

        <div className="design-portfolio-overview__item is-finder">
          <span className="design-portfolio-overview__marker" aria-hidden="true" />
          <a className="design-portfolio-overview__link" href="#finder-problem" aria-label="Go to Product Finder" onClick={(event) => followChapter(event, "finder-problem")} />
          <p className="design-portfolio-overview__mobile-project">Product Finder</p>
          <h4><span className="design-portfolio-overview__headline--desktop">Designing adaptive search logic for finding products nearby</span><span className="design-portfolio-overview__headline--mobile">Modelling and refining adaptive search decisions</span></h4>
          <div className="design-portfolio-overview__meta">
            <p>Product Finder</p>
            <div className="design-portfolio-overview__tags design-portfolio-overview__tags--desktop" aria-label="Skills demonstrated">
              <span>[Systems Design]</span>
              <span>[Process Mapping]</span>
              <span>[Decision Logic]</span>
              <span>[Adaptive Search]</span>
            </div>
            <div className="design-portfolio-overview__skills">Process mapping · Decision logic · Systems design</div>
          </div>
          <PortfolioOverviewJumpLink href="#finder-problem" project="Product Finder" onClick={(event) => followChapter(event, "finder-problem")} />
        </div>

        <div className="design-portfolio-overview__item is-practice">
          <span className="design-portfolio-overview__marker" aria-hidden="true" />
          <a className="design-portfolio-overview__link" href="#ai-supported-design-practice" aria-label="Go to Design Practices" onClick={(event) => followChapter(event, "ai-supported-design-practice")} />
          <p className="design-portfolio-overview__mobile-project">Design Practices</p>
          <h4><span className="design-portfolio-overview__headline--desktop">Using AI responsibly in design thinking</span><span className="design-portfolio-overview__headline--mobile">How I use AI in design thinking</span></h4>
          <div className="design-portfolio-overview__meta">
            <p>Design Practices</p>
            <div className="design-portfolio-overview__tags design-portfolio-overview__tags--desktop" aria-label="Skills demonstrated">
              <span>[Synthesis]</span>
              <span>[Rapid Prototyping]</span>
              <span>[Process Governance]</span>
            </div>
            <div className="design-portfolio-overview__skills">Synthesis · Prototyping · AI practice</div>
          </div>
          <PortfolioOverviewJumpLink href="#ai-supported-design-practice" project="Design Practices" onClick={(event) => followChapter(event, "ai-supported-design-practice")} />
        </div>
      </div>
    </section>
  );
}

function PortfolioOverviewJumpLink({ href, project, onClick }: { href: string; project: string; onClick: React.MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <a className="design-portfolio-overview__jump" href={href} aria-label={`Jump to ${project}`} onClick={onClick}>
      <span>View section</span>
      <svg width="18" height="18" viewBox="0 0 13 12" fill="none" aria-hidden="true">
        <path d="M1 6h11m0 0-4.5-4.5M12 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

function WatchlistIntroductionVisual() {
  return <figure className="design-portfolio-visual design-portfolio-visual--watchlist">
    <div className="design-portfolio-watchlist-screens">
      <StaticWatchlistPreview staticOnly src="/watchlist/app?view=home" printSrc="/watchlist/app/home-desktop.jpg" title="Watchlist home on desktop" label="Home" viewport="desktop" />
      <StaticWatchlistPreview staticOnly src="/watchlist/app?view=home" printSrc="/watchlist/app/home-mobile.jpg" title="Watchlist home on mobile" label="Home" viewport="mobile" />
      <StaticWatchlistPreview staticOnly src="/watchlist/app?view=shows" printSrc="/watchlist/app/shows-mobile.jpg" title="Watchlist My shows on mobile" label="My shows" viewport="mobile" />
    </div>
    <VisualCaption label="A self-initiated interaction and UI exploration">
      Watchlist explores how people save series and see what is coming next across many
      services. It is for planning, not for recording what has been watched. It was taken past
      static screens into a working product so that behaviour, states and timing could be judged
      in use, not just in layout.
    </VisualCaption>
  </figure>;
}

function StaticWatchlistPreview({
  src,
  printSrc,
  title,
  label,
  viewport,
  staticOnly = false,
  framed = false,
}: {
  src: string;
  printSrc: string;
  title: string;
  label: string;
  viewport: "desktop" | "mobile";
  staticOnly?: boolean;
  /** Phone mockup; only used where mobile screens are shown on their own, never beside desktop. */
  framed?: boolean;
}) {
  if (viewport === "mobile" && staticOnly && framed) {
    return <div className="design-portfolio-watchlist-screen is-mobile is-static is-phone">
      <span>{label}</span>
      <div className="design-portfolio-watchlist-preview">
        <PhoneFrame src={printSrc} alt={title} />
      </div>
    </div>;
  }
  return <div className={`design-portfolio-watchlist-screen is-${viewport}${staticOnly ? " is-static" : ""}${viewport === "mobile" ? " is-plain" : ""}`}>
    <span>{label}</span>
    <div className="design-portfolio-watchlist-preview">
      {!staticOnly ? <iframe
        src={src}
        title={title}
        loading="lazy"
        scrolling="no"
        tabIndex={-1}
      /> : null}
      <Image
        className="design-portfolio-watchlist-print-capture"
        src={printSrc}
        width={viewport === "desktop" ? 1440 : 390}
        height={viewport === "desktop" ? 900 : 797}
        alt={staticOnly ? title : ""}
        aria-hidden={staticOnly ? undefined : true}
        unoptimized
      />
    </div>
  </div>;
}

/** A modern iPhone: bezel, rounded screen, status bar around the Dynamic Island and a home indicator.
 *  Captures are the app area only (390 x 797); the 47 pt status bar is drawn here. */
function PhoneFrame({ src, alt }: { src: string; alt: string }) {
  return <div className="design-portfolio-phone" role="img" aria-label={alt}>
    <div className="design-portfolio-phone__screen">
      <div className="design-portfolio-phone__status" aria-hidden="true">
        <time>9:41</time>
        <i className="design-portfolio-phone__island" />
        <span className="design-portfolio-phone__icons">
          <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
          <svg viewBox="0 0 16 12"><path d="M8 2.6c2.3 0 4.4.9 6 2.4l1.1-1.2A10.2 10.2 0 0 0 8 1C5.3 1 2.8 2 .9 3.8L2 5c1.6-1.5 3.7-2.4 6-2.4Zm0 3.3c1.4 0 2.7.5 3.7 1.4l1.1-1.2A7 7 0 0 0 8 4.3a7 7 0 0 0-4.8 1.8l1.1 1.2A5.4 5.4 0 0 1 8 5.9Zm0 3.2c.6 0 1.1.2 1.5.6L8 11.4 6.5 9.7c.4-.4.9-.6 1.5-.6Z" /></svg>
          <svg viewBox="0 0 27 13"><rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="2" y="2" width="19" height="9" rx="2" /><path d="M24.5 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fillOpacity=".4" /></svg>
        </span>
      </div>
      <Image className="design-portfolio-phone__capture" src={src} width={780} height={1594} sizes="(max-width: 800px) 70vw, 18vw" alt="" />
      <i className="design-portfolio-phone__home" aria-hidden="true" />
    </div>
  </div>;
}

function WatchlistBenchmarkVisual() {
  return <figure className="design-portfolio-visual design-portfolio-visual--watchlist">
    <div className="design-portfolio-watchlist-benchmark-board">
      <a href="/watchlist/benchmark-landscape.jpg" target="_blank" rel="noopener" aria-label="Open the full-size benchmark board">
        <SourceArtefact
          src="/watchlist/benchmark-landscape.jpg"
          width={4800}
          height={2700}
          alt="Benchmark board of desktop and mobile screenshots from TVmaze, Trakt, Pogdesign TV Calendar, Next Episode, JustWatch, Reelgood and Simkl, with numbered notes by theme"
        />
      </a>
      <h4>Watchlist landscape</h4>
    </div>
    <figcaption className="design-portfolio-visual__caption">
      <h3>Built to list and to track, not to plan</h3>
      <div className="design-portfolio-watchlist-caption-body">
        <p>
          TVmaze, Trakt, Pogdesign, Next Episode, JustWatch, Reelgood and Simkl were compared on
          desktop and mobile. Two findings set the direction.
        </p>
        <ol>
          <li><p>Release views work like broadcast guides, listing every network’s episodes by day or channel. None shows how the seasons you follow run and overlap. That gap became the season planner.</p></li>
          <li><p>The products are built around tracking. Trakt opens by asking you to track what you’ve watched, Simkl presents itself as a tracking service, and Reelgood’s onboarding starts by adding your streaming services. Watchlist asks for neither: there is nothing to connect and nothing to mark as watched. It is for looking forward to what is coming out.</p></li>
        </ol>
      </div>
    </figcaption>
  </figure>;
}

function WatchlistStructureVisual() {
  return <figure className="design-portfolio-visual design-portfolio-visual--watchlist">
    <div className="design-portfolio-watchlist-structure-sequence">
      <SourceArtefact
        label="Structure ideation"
        src="/watchlist/structure-ideation.png"
        width={2012}
        height={2408}
        alt="Structure ideation organising identified requirements and design opportunities"
        unoptimized
      />
      <SourceArtefact
        className="design-portfolio-watchlist-ia-source"
        label="Information architecture"
        src="/watchlist/watchlist-app-ia.png"
        width={1024}
        height={954}
        alt="Information architecture developed from the structure ideation"
      />
    </div>
    <VisualCaption label="Organising requirements into a navigable model">
      A structure-ideation exercise grouped the identified requirements and design opportunities.
      The resulting relationships then informed the information architecture, moving the project
      from a set of needs into a coherent product structure.
    </VisualCaption>
  </figure>;
}

function WatchlistSavingVisual() {
  return <figure className="design-portfolio-visual design-portfolio-visual--watchlist">
    <div className="design-portfolio-evidence-board">
      <div className="design-portfolio-evidence-board__row is-three-up">
        <SourceArtefact label="Choose a list while saving" src="/watchlist/choose-list-while-saving-sketch-tight.png" width={2172} height={394} alt="Interaction sketch: choosing a list as part of saving" />
        <SourceArtefact label="Save and move on" src="/watchlist/save-and-move-on-sketch-tight.png" width={2172} height={442} alt="Interaction sketch: saving with no follow-up" />
        <SourceArtefact label="Confirm, then organise" src="/watchlist/confirm-then-list-sketch-tight.png" width={2172} height={472} alt="Interaction sketch: confirming the save, then optionally adding to a list" />
      </div>
    </div>
    <VisualCaption label="Three ways to save a show">
      Choosing a list while saving made the save wait on an organising decision. Saving and moving
      on was fast but left no route to lists. Confirming the save first, then offering
      organisation, kept saving instant with lists one step away.
    </VisualCaption>
  </figure>;
}

function WatchlistDevelopedApplicationVisual() {
  const pairs = [
    {
      desktop: { src: "/watchlist/app/home-desktop.jpg", label: "Overview", title: "Watchlist home overview on desktop" },
      mobile: { src: "/watchlist/app/nav-mobile.jpg", label: "Navigation", title: "Watchlist navigation on mobile" },
    },
    {
      desktop: { src: "/watchlist/app/upcoming-desktop.jpg", label: "Upcoming releases", title: "Upcoming releases grouped by date certainty on desktop" },
      mobile: { src: "/watchlist/app/upcoming-mobile.jpg", label: "Release certainty", title: "Upcoming releases grouped by certainty on mobile" },
    },
  ];
  const states = [
    { src: "/watchlist/app/state-empty-mobile.jpg", label: "Empty library", title: "Empty home with a single next step" },
    { src: "/watchlist/app/state-no-results-mobile.jpg", label: "No results", title: "Search with no matching shows, echoing the query" },
    { src: "/watchlist/app/state-undo-mobile.jpg", label: "Removal with undo", title: "Show removed, with an undo action" },
  ];
  return <figure className="design-portfolio-visual design-portfolio-visual--watchlist design-portfolio-visual--watchlist-application">
    <div className="design-portfolio-evidence-board">
      {pairs.map((pair) => <div className="design-portfolio-watchlist-evidence-pair" key={pair.desktop.src}>
        <StaticWatchlistPreview staticOnly src="/watchlist/app" printSrc={pair.desktop.src} title={pair.desktop.title} label={pair.desktop.label} viewport="desktop" />
        <StaticWatchlistPreview staticOnly src="/watchlist/app" printSrc={pair.mobile.src} title={pair.mobile.title} label={pair.mobile.label} viewport="mobile" />
      </div>)}
    </div>
    <VisualCaption label="One system across desktop and mobile">
      Each pairing shows a different part of the interface working on real schedules: a home
      that leads with what changed, and release views that separate confirmed dates from
      uncertain ones by label and shape as well as tone.
    </VisualCaption>
    <div className="design-portfolio-watchlist-states">
      {states.map((state) => <StaticWatchlistPreview key={state.src} staticOnly framed src="/watchlist/app" printSrc={state.src} title={state.title} label={state.label} viewport="mobile" />)}
    </div>
    <VisualCaption label="Empty and failed screens each lead somewhere">
      An empty library points to one action. A failed search repeats the query and suggests a
      route. Removing a show is immediate but reversible, and undo puts it back in its lists.
    </VisualCaption>
  </figure>;
}

function ProductFinderIntroductionVisual() {
  return <figure className="design-portfolio-visual design-portfolio-visual--finder">
    <div className="design-portfolio-finder-overview-models">
      <SourceArtefact
        label="1. Existing search process"
        src="/product-finder-existing-process.png"
        width={2395}
        height={1669}
        alt="Mapped manual process for locating a physical product"
      />
      <SourceArtefact
        label="2. Initial adaptive-search model"
        src="/product-finder-intermediate-process-flow.png"
        width={2390}
        height={1673}
        alt="Initial Product Finder process model showing interpretation, search strategy, result checks and revision loops"
      />
      <SourceArtefact
        label="3. Refined matching and fallback logic"
        src="/search-engine-logic-flow.png"
        width={4780}
        height={3724}
        alt="Operational logic model for interpreting and widening a product search"
        unoptimized
      />
    </div>
    <VisualCaption label="Modelling and refining decision logic">
      Mapping the existing process led to explicit interpretation, matching, fallback and revision
      rules. The refined model makes complex search behaviour easier to understand and test.
    </VisualCaption>
  </figure>;
}

// A section with one visual is already titled by its heading, so its caption is the
// description alone. Give a label only where a section has several visuals to tell apart.
function VisualCaption({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <figcaption className="design-portfolio-visual__caption">
      {label ? <h3>{label}</h3> : null}
      <p>{children}</p>
    </figcaption>
  );
}

function SourceArtefact({
  label,
  className,
  src,
  width,
  height,
  alt,
  status,
  unoptimized = false,
}: {
  label?: string;
  className?: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  status?: string;
  unoptimized?: boolean;
}) {
  return (
    <div className={`design-portfolio-source${className ? ` ${className}` : ""}`}>
      {label ? <header className="design-portfolio-source__header"><h4>{label}</h4></header> : null}
      <div className="design-portfolio-source__image">
        <Image
          src={src}
          width={width}
          height={height}
          sizes="(max-width: 800px) 100vw, 58vw"
          alt={alt}
          unoptimized={unoptimized}
        />
      </div>
      {status ? <p className="design-portfolio-source__status">{status}</p> : null}
    </div>
  );
}

function LiveCapturePair({
  label,
  desktop,
  mobile,
}: {
  label: string;
  desktop: string;
  mobile: string;
}) {
  return (
    <div className="spaces-live-pair">
      <h4>{label}</h4>
      <div className="spaces-live-pair__screens">
        <Image
          className="spaces-live-pair__desktop"
          src={desktop}
          width={1440}
          height={900}
          sizes="(max-width: 800px) 68vw, 28vw"
          alt={`${label} on a desktop viewport`}
          unoptimized
        />
        <Image
          className="spaces-live-pair__mobile"
          src={mobile}
          width={390}
          height={844}
          sizes="(max-width: 800px) 24vw, 10vw"
          alt={`${label} on a mobile viewport`}
          unoptimized
        />
      </div>
    </div>
  );
}

function SpacesProblemVisual() {
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--paper">
      <div className="spaces-live-board">
        <LiveCapturePair
          label="Home"
          desktop="/design-portfolio/spaces/home-desktop.png"
          mobile="/design-portfolio/spaces/home-mobile.png"
        />
        <LiveCapturePair
          label="Directory"
          desktop="/design-portfolio/spaces/directory-desktop.png"
          mobile="/design-portfolio/spaces/directory-mobile.png"
        />
      </div>
      <VisualCaption label="From service model to working product">
        The early work was carried into a functioning website. These captures show how the
        information architecture, interaction model and visual system were applied across the
        discovery experience.
      </VisualCaption>
    </figure>
  );
}

function SpacesServiceVisual() {
  return (
    <figure className="design-portfolio-visual">
      <div className="design-portfolio-evidence-board">
        <div className="design-portfolio-evidence-board__row is-three-up">
          <SourceArtefact
            label="Using Garrett’s project stages"
            src="/portfolio-lab/v2/2.png"
            width={6480}
            height={2780}
            alt="The strategy, scope, structure and skeleton stages used for the project"
          />
          <SourceArtefact
            label="Interview setup"
            src="/portfolio-lab/v2/3.png"
            width={6480}
            height={3020}
            alt="Interview guide and note-taking setup prepared for the Spaces project"
          />
          <SourceArtefact
            label="Synthesis setup · illustrative"
            src="/portfolio-lab/v2/4.png"
            width={6480}
            height={3608}
            alt="An illustrative research synthesis board"
          />
        </div>
        <div className="design-portfolio-evidence-board__row is-two-up">
          <SourceArtefact
            label="Space-user journey"
            src="/portfolio-lab/v2/5.png"
            width={6496}
            height={2856}
            alt="Journey map following a space user from discovery through using and leaving a café"
          />
          <SourceArtefact
            label="Space-owner journey"
            src="/portfolio-lab/v2/6.png"
            width={6496}
            height={2852}
            alt="Journey map following a café owner from attracting customers through operating and reviewing the space"
          />
        </div>
      </div>
      <VisualCaption label="Planning the investigation and mapping both sides">
        The work included a staged project model, an interview setup, an illustrative synthesis
        board, and separate journey maps for people using and operating the spaces. The interview
        materials document preparation; no interviews were conducted for this project.
      </VisualCaption>
    </figure>
  );
}

function SpacesScopeVisual() {
  return (
    <figure className="design-portfolio-visual">
      <div className="design-portfolio-evidence-board design-portfolio-evidence-board--scope">
        <div className="design-portfolio-evidence-board__row is-scope-top">
          <SourceArtefact
            label="Available information and user stories"
            src="/portfolio-lab/v2/7.png"
            width={6480}
            height={2516}
            alt="Available observations organised into user stories"
            status="Illustrative framing"
          />
          <SourceArtefact
            label="How Might We qualification"
            src="/portfolio-lab/qualifying-hmw.png"
            width={6480}
            height={4320}
            alt="How Might We questions organised and qualified against the project problem"
          />
        </div>
        <div className="design-portfolio-evidence-board__row is-scope-bottom">
          <SourceArtefact
            label="Information and functional requirements"
            src="/portfolio-lab/v2/11.png"
            width={6480}
            height={4136}
            alt="Information and functional requirements for space users and space owners"
          />
          <SourceArtefact
            label="Primary and signup flows"
            src="/portfolio-lab/v2/12.png"
            width={6480}
            height={2532}
            alt="Primary user and signup process flows with challenges, implications and opportunities"
          />
        </div>
      </div>

      <VisualCaption label="Moving from assumptions into a workable scope">
        This compressed view shows the breadth of the scope work rather than asking the reader to
        inspect every note: user stories, opportunity qualification, requirements and process flows.
      </VisualCaption>
    </figure>
  );
}

function SpacesExperienceVisual() {
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--experience">
      <div className="design-portfolio-evidence-board design-portfolio-evidence-board--experience">
        <div className="design-portfolio-evidence-board__row is-two-up">
          <SourceArtefact
            label="User-view information architecture"
            src="/portfolio-lab/v2/13.png"
            width={6480}
            height={4324}
            alt="Information architecture for the user-facing Spaces experience"
          />
          <SourceArtefact
            label="Owner-view information architecture"
            src="/portfolio-lab/v2/14.png"
            width={6480}
            height={4320}
            alt="Information architecture for the owner-facing Spaces experience"
          />
        </div>
        <div className="design-portfolio-evidence-board__row is-four-up">
          <SourceArtefact
            label="Map discovery"
            src="/portfolio-lab/v2/15.png"
            width={6480}
            height={4320}
            alt="Spaces map-view wireframe"
          />
          <SourceArtefact
            label="Streamlined Evaluation"
            src="/portfolio-lab/v2/16.png"
            width={6480}
            height={4320}
            alt="Spaces list-view wireframe"
          />
          <SourceArtefact
            label="Detailed evaluation"
            src="/portfolio-lab/v2/17.png"
            width={6480}
            height={4320}
            alt="Spaces detail-page wireframe"
          />
          <SourceArtefact
            label="Owner overview"
            src="/portfolio-lab/v2/18.png"
            width={6480}
            height={4320}
            alt="Spaces owner-overview wireframe"
          />
        </div>
      </div>

      <VisualCaption label="Designing two connected parts of the service">
        Separate information architectures led to wireframes for map and list discovery, detailed
        evaluation and an owner overview. The contact-sheet treatment shows the extent of the
        interaction work without turning each wireframe into a presentation slide.
      </VisualCaption>
    </figure>
  );
}

function SpacesLiveProductVisual() {
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--experience">
      <div className="design-portfolio-spaces-product-details">
        <SourceArtefact
          src="/design-portfolio/spaces/live-directory-desktop.png"
          width={1920}
          height={990}
          alt="The completed Spaces directory and routes into focused place-finding needs"
          unoptimized
        />
        <SourceArtefact
          src="/design-portfolio/spaces/live-location-summary-mobile.jpeg"
          width={658}
          height={1102}
          alt="A concise place summary and practical profile information on mobile"
          unoptimized
        />
        <SourceArtefact
          src="/design-portfolio/spaces/live-opening-hours-mobile.jpeg"
          width={1179}
          height={1430}
          alt="Published opening hours visualised in the completed mobile location profile"
          unoptimized
        />
        <SourceArtefact
          src="/design-portfolio/spaces/live-save-note-mobile.jpeg"
          width={1179}
          height={2045}
          alt="The completed mobile interaction for saving a personal note against a place"
          unoptimized
        />
      </div>

      <VisualCaption label="Developing the wireframes into a working experience">
        The earlier wireframes informed a working implementation, bringing content structure and
        interaction logic into the directory, location detail and feedback flows.
      </VisualCaption>
    </figure>
  );
}

function PreviousWorkVisual() {
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--professional">
      <div className="design-portfolio-professional-foundations">
        <SourceArtefact
          label="Information architecture"
          src="/carmignac-site-map.png"
          width={1800}
          height={2182}
          alt="Information architecture for a professional investment website"
          unoptimized
        />
        <SourceArtefact
          label="Product benchmarking and definition"
          src="/carmignac-simulator-benchmark-composite.png"
          width={3840}
          height={1640}
          alt="Benchmark and definition work for an investment simulator"
          unoptimized
        />
      </div>

      <div className="design-portfolio-evidence-board__row is-four-up">
        <SourceArtefact
          label="Simulator input"
          src="/carmignac-simulator-input.png"
          width={2560}
          height={1352}
          alt="Investment simulator input interface"
        />
        <SourceArtefact
          label="Simulator results"
          src="/carmignac-simulator-results.png"
          width={2560}
          height={1351}
          alt="Investment simulator results interface"
        />
        <SourceArtefact
          label="Fund discovery"
          src="/carmignac-fund-list.png"
          width={2560}
          height={1352}
          alt="Searchable and filterable fund listing interface"
        />
        <SourceArtefact
          label="Fund evaluation"
          src="/carmignac-fund-detail.png"
          width={2560}
          height={1351}
          alt="Fund detail interface for evaluating an investment product"
        />
      </div>

      <SourceArtefact
        label="Accessibility and colour-system testing"
        src="/carmignac-accessibility-testing.png"
        width={26622}
        height={9483}
        alt="Accessibility testing across a professional brand colour system"
        unoptimized
      />

      <VisualCaption label="Working across structure, product behaviour and delivery constraints">
        Selected professional work spans information architecture, comparative product definition,
        connected input-and-result journeys, fund discovery and systematic accessibility review.
        The compressed view shows the range of responsibilities without turning each engagement
        into a separate case study.
      </VisualCaption>
    </figure>
  );
}

function SynthesisIcon() {
  return (
    <svg
      className="design-portfolio-practice-principle-icon"
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 4.5h5M2.5 8h3.5M2.5 16h5M2.5 19.5h3.5" />
      <path d="M9 6c2.5 0 2.5 6 5 6M9 18c2.5 0 2.5-6 5-6" />
      <path d="M14 12h7" />
    </svg>
  );
}

function EvidenceToVisualIcon() {
  return (
    <svg
      className="design-portfolio-practice-principle-icon"
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="3.5" width="7" height="17" rx="1" />
      <path d="M4.5 7h3M4.5 10h3M4.5 13h2.5" />
      <path d="M10.5 12h3m-1.5-1.5 1.5 1.5-1.5 1.5" />
      <circle cx="17" cy="6" r="1.5" />
      <circle cx="20.5" cy="12" r="1.5" />
      <circle cx="17" cy="18" r="1.5" />
      <path d="m18 7.2 1.6 3.1m0 3.4L18 16.8" />
    </svg>
  );
}

function DesignPracticeVisual() {
  return (
    <figure className="design-portfolio-visual design-portfolio-visual--practice">
      <section className="design-portfolio-practice-section" id="design-practice-ai">
        <div className="design-portfolio-practice-section__header">
          <h3>Appropriate use of AI in design thinking</h3>
          <p>
            I use AI to synthesise supplied information, check work, create visual assets from
            evidence and build testable prototypes more quickly. Reusable skill instructions keep
            the tools aligned with a design process I have chosen. AI does not fabricate evidence,
            replace research with real users or make design decisions on my behalf.
          </p>
        </div>

        <div className="design-portfolio-practice-ai-content">
          <div className="design-portfolio-practice-principles">
            <article>
              <SynthesisIcon />
              <h4>Synthesise supplied information</h4>
              <p>AI can organise and condense project material, but the underlying information must come from traceable sources.</p>
            </article>
            <article>
              <SpellCheck2 className="design-portfolio-practice-principle-icon" size={26} strokeWidth={1.5} aria-hidden="true" />
              <h4>Check and improve work</h4>
              <p>AI helps identify spelling, grammar and consistency problems; I review and approve the corrections.</p>
            </article>
            <article>
              <EvidenceToVisualIcon />
              <h4>Create from evidence</h4>
              <p>AI can turn approved information into maps, flows and visual assets. It must not invent the evidence those artefacts present.</p>
            </article>
            <article>
              <PanelsTopLeft className="design-portfolio-practice-principle-icon" size={26} strokeWidth={1.5} aria-hidden="true" />
              <h4>Prototype more quickly</h4>
              <p>AI shortens the path from a design decision to a testable prototype, making ideas easier to evaluate and refine.</p>
            </article>
            <article>
              <UsersRound className="design-portfolio-practice-principle-icon" size={26} strokeWidth={1.5} aria-hidden="true" />
              <h4>Keep real users in research</h4>
              <p>AI can support research planning and synthesis, but it cannot stand in for participants or create user findings.</p>
            </article>
            <article>
              <Braces className="design-portfolio-practice-principle-icon" size={26} strokeWidth={1.5} aria-hidden="true" />
              <h4>Encode the process in skills</h4>
              <p>Reusable skill instructions define the methods, boundaries and checks I want the tool to follow.</p>
            </article>
          </div>
        </div>
      </section>

    </figure>
  );
}

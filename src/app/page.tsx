import { Footer } from "@/components/layout/footer";
import { SideTimeline } from "@/components/layout/side-timeline";
import { SiteHeader } from "@/components/layout/site-header";
import { AboutSection } from "@/components/sections/about-section";
import { ApproachSection } from "@/components/sections/approach-section";
import { ColophonSection } from "@/components/sections/colophon/colophon-section";
import { ContactSection } from "@/components/sections/contact/contact-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { FilmSection } from "@/components/sections/film/film-section";
import { MoreWorkSection } from "@/components/sections/more-work-section";
import { RecognitionSection } from "@/components/sections/recognition-section";
import { plateId } from "@/components/sections/work/plate";
import { WorkSection } from "@/components/sections/work/work-section";
import { numberSections, SECTION_IDS, type SectionId } from "@/config/navigation";
import { resume } from "@/content/resume";
import { pad2 } from "@/lib/date";
import { getFeaturedProjects, withoutDrafts } from "@/lib/projects";
import { getInitials } from "@/lib/utils";
import type { Resume, Stat } from "@/types/resume";

// Widened from the `as const` literal types, so optional fields read naturally.
const data: Resume = resume;

const buildDate = new Date();
const builtOn = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(buildDate);

export default function HomePage() {
  const { profile, socials, stats, highlights, film, stack, experience, education } = data;

  // Drafts (placeholder data) show in `npm run dev` and are left out of builds.
  const projects = withoutDrafts(data.projects);
  const moreWork = withoutDrafts(data.moreWork);
  const recognition = withoutDrafts(data.recognition);
  const certifications = withoutDrafts(data.certifications);

  const current = experience.find((job) => !job.end);
  const facts: Stat[] = [...stats, ...(current ? [{ label: "Now at", value: current.company }] : [])];

  // Only sections with content get a number, so the numbering never skips.
  const sections = numberSections([
    { id: SECTION_IDS.about, label: "About" },
    (highlights.length > 0 || stack.length > 0) && { id: SECTION_IDS.approach, label: "Approach" },
    projects.length > 0 && { id: SECTION_IDS.work, label: "Selected work" },
    moreWork.length > 0 && { id: SECTION_IDS.moreWork, label: "More work" },
    (recognition.length > 0 || certifications.length > 0) && { id: SECTION_IDS.recognition, label: "Recognition" },
    experience.length > 0 && { id: SECTION_IDS.experience, label: "Experience" },
    { id: SECTION_IDS.colophon, label: "Colophon" },
    { id: SECTION_IDS.contact, label: "Contact" },
  ]);
  const numberOf = (id: SectionId) => sections.find((section) => section.id === id)?.number ?? "";

  // A few headline skills per platform for the title slide's marquee.
  const skills = [...new Set(stack.flatMap((category) => category.skills.slice(0, 5)))];

  const plates = projects.map((project, index) => ({
    id: plateId(project.slug),
    number: `Pl. ${pad2(index + 1)}`,
    name: project.name,
  }));

  return (
    <>
      <SiteHeader
        name={profile.name}
        role={profile.title}
        initials={getInitials(profile.name)}
        sections={sections}
        plates={plates}
        email={profile.email}
        socials={socials}
      />
      <SideTimeline sections={sections} beats={film.map((scene) => scene.label)} />
      <main id="main">
        <FilmSection
          heading={`${profile.name} — ${profile.title}`}
          title={{
            name: profile.name,
            initials: getInitials(profile.name),
            tagline: profile.tagline,
            location: profile.location,
            availability: profile.availability,
            stats: stats.slice(0, 2),
            skills,
            workHref: `#${projects.length > 0 ? SECTION_IDS.work : SECTION_IDS.about}`,
            contactHref: `#${SECTION_IDS.contact}`,
          }}
          scenes={film}
          featured={getFeaturedProjects(projects)[0]}
          shipped={[...projects]
            .sort((a, b) => b.year - a.year)
            .slice(0, 4)
            .map(({ name, year, tagline }) => ({ name, year, tagline }))}
          nextId={SECTION_IDS.about}
        />
        <AboutSection number={numberOf(SECTION_IDS.about)} profile={profile} facts={facts} />
        {(highlights.length > 0 || stack.length > 0) && (
          <ApproachSection number={numberOf(SECTION_IDS.approach)} principles={highlights} stack={stack} />
        )}
        {projects.length > 0 && (
          <WorkSection number={numberOf(SECTION_IDS.work)} projects={projects} moreCount={moreWork.length} />
        )}
        {moreWork.length > 0 && <MoreWorkSection number={numberOf(SECTION_IDS.moreWork)} entries={moreWork} />}
        {(recognition.length > 0 || certifications.length > 0) && (
          <RecognitionSection
            number={numberOf(SECTION_IDS.recognition)}
            items={recognition}
            certifications={certifications}
          />
        )}
        {experience.length > 0 && (
          <ExperienceSection number={numberOf(SECTION_IDS.experience)} items={experience} education={education} />
        )}
        <ColophonSection number={numberOf(SECTION_IDS.colophon)} builtOn={builtOn} />
        <ContactSection
          number={numberOf(SECTION_IDS.contact)}
          email={profile.email}
          socials={socials}
          availability={profile.availability?.label}
        />
      </main>
      <Footer name={profile.name} location={profile.location} year={buildDate.getFullYear()} />
    </>
  );
}

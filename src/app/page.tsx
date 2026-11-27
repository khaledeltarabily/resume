import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { AboutSection } from "@/components/sections/about-section";
import { ContactSection } from "@/components/sections/contact/contact-section";
import { EducationSection } from "@/components/sections/education-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { HeroSection } from "@/components/sections/hero/hero-section";
import { ProjectsSection } from "@/components/sections/projects/projects-section";
import { StackSection } from "@/components/sections/stack-section";
import { resume } from "@/content/resume";
import { getFeaturedProjects, getVisibleProjects } from "@/lib/projects";
import { getInitials } from "@/lib/utils";

export default function HomePage() {
  const { profile, socials, stats, highlights, stack, experience, education, certifications } = resume;
  const projects = getVisibleProjects(resume.projects);

  return (
    <>
      <Navbar initials={getInitials(profile.name)} />
      <main id="main">
        <HeroSection
          profile={profile}
          socials={socials}
          stats={stats}
          featured={getFeaturedProjects(projects)}
          stack={stack}
        />
        <AboutSection bio={profile.bio} highlights={highlights} />
        {stack.length > 0 && <StackSection categories={stack} />}
        {projects.length > 0 && <ProjectsSection items={projects} />}
        {experience.length > 0 && <ExperienceSection items={experience} />}
        {(education.length > 0 || certifications.length > 0) && (
          <EducationSection education={education} certifications={certifications} />
        )}
        <ContactSection email={profile.email} socials={socials} />
      </main>
      <Footer name={profile.name} />
    </>
  );
}

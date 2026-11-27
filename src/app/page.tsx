import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { AboutSection } from "@/components/sections/about-section";
import { ContactSection } from "@/components/sections/contact/contact-section";
import { EducationSection } from "@/components/sections/education-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { HeroSection } from "@/components/sections/hero/hero-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { resume } from "@/content/resume";
import { getInitials } from "@/lib/utils";

export default function HomePage() {
  const { profile, socials, stats, highlights, experience, projects, skills, education, certifications } =
    resume;

  return (
    <>
      <Navbar initials={getInitials(profile.name)} />
      <main id="main">
        <HeroSection profile={profile} socials={socials} stats={stats} />
        <AboutSection bio={profile.bio} highlights={highlights} />
        {experience.length > 0 && <ExperienceSection items={experience} />}
        {projects.length > 0 && <ProjectsSection items={projects} />}
        {skills.length > 0 && <SkillsSection groups={skills} />}
        {(education.length > 0 || certifications.length > 0) && (
          <EducationSection education={education} certifications={certifications} />
        )}
        <ContactSection email={profile.email} socials={socials} />
      </main>
      <Footer name={profile.name} />
    </>
  );
}

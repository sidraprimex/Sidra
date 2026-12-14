import { AcademyHomeCTA } from "@/components/academy/AcademyHomeCTA";
import { FounderSpotlight } from "@/components/layout/FounderSpotlight";
import { HomepageRenderer } from "@/components/homepage/HomepageRenderer";
import { getHomepageExperienceData } from "@/services/homepageExperienceService";

export const revalidate = 60;

export default async function HomePage(): Promise<React.JSX.Element> {
  const experience = await getHomepageExperienceData();

  return (
    <main>
      <HomepageRenderer experience={experience} />
      <AcademyHomeCTA />
      <FounderSpotlight />
    </main>
  );
}

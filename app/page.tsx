import Story from "@/components/story/Story";
import Marquee from "@/components/sections/Marquee";
import About from "@/components/sections/About";
import Work from "@/components/sections/Work";
import MoreProjects from "@/components/sections/MoreProjects";
import Path from "@/components/sections/Path";
import Toolbox from "@/components/sections/Toolbox";
import Testimonials from "@/components/sections/Testimonials";
import Writing from "@/components/sections/Writing";
import Contact from "@/components/sections/Contact";
import { marquee } from "@/content/profile";

export default function Home() {
  return (
    <>
      <Story />
      <Marquee items={marquee} />
      <About />
      <Work />
      <MoreProjects />
      <Path />
      <Toolbox />
      <Testimonials />
      <Writing />
      <Contact />
    </>
  );
}

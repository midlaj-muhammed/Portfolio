import AppShowcase from "@/components/ui/AppShowcase";
import BrowserFrame from "@/components/ui/BrowserFrame";
import type { Project } from "@/content/projects";

export default function ProjectVisual({
  project: p,
  sizes,
  className = "",
  shift = false,
}: {
  project: Project;
  sizes: string;
  className?: string;
  shift?: boolean;
}) {
  const url = p.live ?? p.repo;
  if (p.screens) {
    return (
      <BrowserFrame url={url} label={p.frameLabel} className={className}>
        <AppShowcase screens={p.screens} shift={shift} />
      </BrowserFrame>
    );
  }
  return (
    <BrowserFrame
      url={url}
      src={p.image}
      alt={`${p.title} homepage screenshot`}
      sizes={sizes}
      className={className}
      imgClassName={shift ? "scale-[1.12]" : ""}
      shift={shift}
    />
  );
}

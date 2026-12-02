import ProjectsCarousel from './ProjectsCarousel';

interface HomeFeaturedProjectsProps {
  s?: any;
  setActiveView: (view: string) => void;
  setSelectedProject?: (proj: any) => void;
}

export default function HomeFeaturedProjects({ setActiveView }: HomeFeaturedProjectsProps) {
  return <ProjectsCarousel setActiveView={setActiveView} />;
}

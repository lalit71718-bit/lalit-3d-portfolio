import SceneCanvas from './SceneCanvas';
import ProjectScene from './ProjectScene';

export default function ProjectStage({ project, active }) {
  return (
    <SceneCanvas className="h-full w-full" camera={{ position: [0, 1.3, 8.5], fov: 40 }} label={project.exhibit} margin="150px">
      <ProjectScene id={project.id} accent={project.accent} active={active} />
    </SceneCanvas>
  );
}

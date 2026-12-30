import { useSite } from '../i18n/index.jsx';
import { ScenePanel } from './ScenePanel.jsx';
import { createProjectScene } from './projectScenes.js';
import './ProjectScene.css';

// The scene of one project, under the heading of the section it belongs to
export function ProjectScene({ kind }) {
  const { t } = useSite();
  return (
    <figure className="cs-scene">
      <ScenePanel className="cs-scene__panel" kind={kind} create={createProjectScene} />
      <figcaption>{t.scenes[kind].caption}</figcaption>
    </figure>
  );
}

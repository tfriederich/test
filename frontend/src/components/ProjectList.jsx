import React from 'react';

function ProjectList({ projects, onArchive, onRestore, type }) {
  if (projects.length === 0) {
    return (
      <div className="empty-state">
        {type === 'active'
          ? 'No active projects. Create one above!'
          : 'No archived projects.'}
      </div>
    );
  }

  return (
    <div className="project-list">
      {projects.map((project) => (
        <div
          key={project.id}
          className={`project-card ${type === 'archived' ? 'archived' : ''}`}
        >
          <div className="project-info">
            <h3>
              {project.name}
              <span className={`badge badge-${type === 'archived' ? 'archived' : project.status}`}>
                {type === 'archived' ? 'Archived' : project.status}
              </span>
            </h3>
            <p>{project.description}</p>
            <p className="meta">
              Created: {new Date(project.created_at).toLocaleDateString()}
              {project.deleted_at && (
                <> &middot; Archived: {new Date(project.deleted_at).toLocaleDateString()}</>
              )}
            </p>
          </div>
          <div className="project-actions">
            {type === 'active' ? (
              <button className="btn btn-danger" onClick={() => onArchive(project.id)}>
                Archive
              </button>
            ) : (
              <button className="btn btn-success" onClick={() => onRestore(project.id)}>
                Restore
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProjectList;

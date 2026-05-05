import React, { useState, useEffect } from 'react';
import ProjectList from './components/ProjectList';
import CreateProject from './components/CreateProject';

const API_BASE = '/api/projects';

function App() {
  const [activeTab, setActiveTab] = useState('active');
  const [projects, setProjects] = useState([]);
  const [archivedProjects, setArchivedProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const [activeRes, archivedRes] = await Promise.all([
        fetch(API_BASE),
        fetch(`${API_BASE}/archived`),
      ]);
      setProjects(await activeRes.json());
      setArchivedProjects(await archivedRes.json());
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleArchive = async (id) => {
    await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    fetchProjects();
  };

  const handleRestore = async (id) => {
    await fetch(`${API_BASE}/${id}/restore`, { method: 'POST' });
    fetchProjects();
  };

  const handleCreate = async (project) => {
    await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    fetchProjects();
  };

  return (
    <div className="container">
      <h1>Projects Admin Dashboard</h1>

      <CreateProject onCreate={handleCreate} />

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'active' ? 'active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Active Projects ({projects.length})
        </button>
        <button
          className={`tab ${activeTab === 'archived' ? 'active' : ''}`}
          onClick={() => setActiveTab('archived')}
        >
          Archived ({archivedProjects.length})
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Loading...</div>
      ) : activeTab === 'active' ? (
        <ProjectList
          projects={projects}
          onArchive={handleArchive}
          type="active"
        />
      ) : (
        <ProjectList
          projects={archivedProjects}
          onRestore={handleRestore}
          type="archived"
        />
      )}
    </div>
  );
}

export default App;

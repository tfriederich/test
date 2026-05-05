import React, { useState } from 'react';

function CreateProject({ onCreate }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ name: name.trim(), description: description.trim() });
    setName('');
    setDescription('');
  };

  return (
    <form className="create-form" onSubmit={handleSubmit}>
      <h2>Create New Project</h2>
      <div className="form-row">
        <input
          type="text"
          placeholder="Project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Create
        </button>
      </div>
    </form>
  );
}

export default CreateProject;

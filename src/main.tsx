import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { CreateTaskForm } from './components/CreateTaskForm';
import { TasksList } from './components/TasksList';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTaskCreated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="container">
      <h1>Менеджер завдань</h1>
      <div className="content-wrapper">
        <CreateTaskForm onCreateSuccess={handleTaskCreated} />
        <TasksList key={refreshKey} />
      </div>
    </div>
  );
}

const container = document.getElementById('app');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

import { useState, useEffect } from 'react';
import ConfigForm from './components/ConfigForm';
import CommitList from './components/CommitList';
import ThemeToggle from './components/ThemeToggle';
import { fetchAllProjectsCommits, groupCommitsByDay } from './api/gitlab';

const STORAGE_KEY = 'gitlab-commit-report-config';

function App() {
  const [config, setConfig] = useState(null);
  const [groupedCommits, setGroupedCommits] = useState(null);
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(null);

  // Load saved config from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setConfig(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved config:', e);
      }
    }
  }, []);

  const handleSubmit = async (newConfig) => {
    setIsLoading(true);
    setError(null);
    setGroupedCommits(null);
    setProgress(null);

    try {
      // Save config to localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
      setConfig(newConfig);

      // Fetch commits from all projects (filtered to current user)
      const { commits, user } = await fetchAllProjectsCommits({
        gitlabUrl: newConfig.gitlabUrl,
        token: newConfig.token,
        days: 5,
        onProgress: setProgress,
      });

      setUserName(user.name || user.username);
      setGroupedCommits(groupCommitsByDay(commits));
    } catch (err) {
      console.error('Error fetching commits:', err);
      setError(err.message || 'Failed to fetch commits');
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  };

  const handleReset = () => {
    setGroupedCommits(null);
    setError(null);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12 relative">
          <div className="absolute right-0 top-0">
            <ThemeToggle />
          </div>
          <h1 className="text-2xl font-medium tracking-tight">Commit Report</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Your commits from the last 5 days
          </p>
        </header>

        {/* Main Content */}
        <main>
          {/* Show config form if no commits */}
          {!groupedCommits && (
            <ConfigForm
              onSubmit={handleSubmit}
              isLoading={isLoading}
              savedConfig={config}
              progress={progress}
            />
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-6 glass-card p-4 max-w-md mx-auto text-center animate-fade-in-up">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Commits Display */}
          {groupedCommits && !isLoading && (
            <div className="animate-fade-in-up">
              {/* Reset Button */}
              <div className="flex justify-center mb-8">
                <button
                  onClick={handleReset}
                  className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  ← Change configuration
                </button>
              </div>

              <CommitList groupedCommits={groupedCommits} userName={userName} />
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-16 text-center text-xs text-[var(--text-secondary)]">
          <p>Your token stays in your browser</p>
        </footer>
      </div>
    </div>
  );
}

export default App;

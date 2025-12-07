import { useState, useEffect } from 'react';

export default function ConfigForm({ onSubmit, isLoading, savedConfig, progress }) {
    const [gitlabUrl, setGitlabUrl] = useState(savedConfig?.gitlabUrl || 'https://gitlab.com');
    const [token, setToken] = useState(savedConfig?.token || '');
    const [showToken, setShowToken] = useState(false);

    useEffect(() => {
        if (savedConfig) {
            setGitlabUrl(savedConfig.gitlabUrl || 'https://gitlab.com');
            setToken(savedConfig.token || '');
        }
    }, [savedConfig]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ gitlabUrl, token });
    };

    return (
        <form onSubmit={handleSubmit} className="glass-card p-8 w-full max-w-md mx-auto animate-fade-in-up">
            <h2 className="text-xl font-medium text-center mb-6">Configuration</h2>

            <div className="space-y-4">
                {/* GitLab URL */}
                <div>
                    <label htmlFor="gitlabUrl" className="block text-sm text-[var(--text-secondary)] mb-1.5">
                        GitLab URL
                    </label>
                    <input
                        type="url"
                        id="gitlabUrl"
                        value={gitlabUrl}
                        onChange={(e) => setGitlabUrl(e.target.value)}
                        placeholder="https://gitlab.com"
                        className="w-full px-4 py-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--text-secondary)] transition-colors"
                        required
                    />
                </div>

                {/* Personal Access Token */}
                <div>
                    <label htmlFor="token" className="block text-sm text-[var(--text-secondary)] mb-1.5">
                        Personal Access Token
                    </label>
                    <div className="relative">
                        <input
                            type={showToken ? 'text' : 'password'}
                            id="token"
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                            placeholder="glpat-xxxxxxxxxxxx"
                            className="w-full px-4 py-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--text-secondary)] transition-colors pr-12 font-mono text-sm"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowToken(!showToken)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                        >
                            {showToken ? '●' : '○'}
                        </button>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5">Requires read_api scope</p>
                </div>
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                disabled={isLoading}
                className="mt-6 w-full py-3 px-4 rounded-lg font-medium text-black bg-white hover:bg-gray-100 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                        <div className="spinner"></div>
                        {progress ? `Fetching... ${progress.current}/${progress.total}` : 'Loading...'}
                    </span>
                ) : (
                    'Fetch All Commits'
                )}
            </button>

            <p className="mt-4 text-xs text-center text-[var(--text-secondary)]">
                Fetches commits from all your projects
            </p>
        </form>
    );
}

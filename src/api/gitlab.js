/**
 * GitLab API Integration
 */

const DEFAULT_GITLAB_URL = 'https://gitlab.com';

/**
 * Fetch current user info
 * @param {Object} config - Configuration object
 * @param {string} config.gitlabUrl - GitLab instance URL
 * @param {string} config.token - Personal Access Token
 * @returns {Promise<Object>} User object
 */
export async function fetchCurrentUser({ gitlabUrl = DEFAULT_GITLAB_URL, token }) {
    const url = `${gitlabUrl}/api/v4/user`;

    const response = await fetch(url, {
        headers: {
            'PRIVATE-TOKEN': token,
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch user: ${response.status}`);
    }

    return response.json();
}

/**
 * Fetch user's projects
 * @param {Object} config - Configuration object
 * @param {string} config.gitlabUrl - GitLab instance URL
 * @param {string} config.token - Personal Access Token
 * @returns {Promise<Array>} Array of projects
 */
export async function fetchProjects({ gitlabUrl = DEFAULT_GITLAB_URL, token }) {
    const url = `${gitlabUrl}/api/v4/projects?membership=true&per_page=100&order_by=last_activity_at`;

    const response = await fetch(url, {
        headers: {
            'PRIVATE-TOKEN': token,
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch projects: ${response.status}`);
    }

    return response.json();
}

/**
 * Fetch commits from a single project
 * @param {Object} config - Configuration object
 * @param {string} config.gitlabUrl - GitLab instance URL
 * @param {string} config.token - Personal Access Token
 * @param {string} config.projectId - Project ID
 * @param {string} config.since - ISO date string
 * @returns {Promise<Array>} Array of commits
 */
export async function fetchProjectCommits({ gitlabUrl = DEFAULT_GITLAB_URL, token, projectId, since }) {
    const encodedProjectId = encodeURIComponent(projectId);
    const url = `${gitlabUrl}/api/v4/projects/${encodedProjectId}/repository/commits?since=${since}&per_page=100`;

    const response = await fetch(url, {
        headers: {
            'PRIVATE-TOKEN': token,
        },
    });

    if (!response.ok) {
        return [];
    }

    const commits = await response.json();
    return commits.map(commit => ({
        ...commit,
        projectId,
    }));
}

/**
 * Fetch commits from all user's projects (only user's commits)
 * @param {Object} config - Configuration object
 * @param {string} config.gitlabUrl - GitLab instance URL
 * @param {string} config.token - Personal Access Token
 * @param {number} config.days - Number of days to fetch (default: 5)
 * @param {Function} config.onProgress - Progress callback
 * @returns {Promise<Object>} Object with commits array and user info
 */
export async function fetchAllProjectsCommits({ gitlabUrl = DEFAULT_GITLAB_URL, token, days = 5, onProgress }) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    const sinceStr = since.toISOString();

    // First, get current user info
    const currentUser = await fetchCurrentUser({ gitlabUrl, token });

    // Then get all projects
    const projects = await fetchProjects({ gitlabUrl, token });

    if (onProgress) onProgress({ phase: 'projects', total: projects.length, current: 0 });

    // Fetch commits from all projects in parallel
    const allCommits = [];
    const batchSize = 5;

    for (let i = 0; i < projects.length; i += batchSize) {
        const batch = projects.slice(i, i + batchSize);
        const batchResults = await Promise.all(
            batch.map(project =>
                fetchProjectCommits({
                    gitlabUrl,
                    token,
                    projectId: project.id,
                    since: sinceStr,
                }).then(commits =>
                    commits.map(c => ({ ...c, projectName: project.name, projectPath: project.path_with_namespace }))
                )
            )
        );

        batchResults.forEach(commits => allCommits.push(...commits));

        if (onProgress) {
            onProgress({ phase: 'commits', total: projects.length, current: Math.min(i + batchSize, projects.length) });
        }
    }

    // Filter to only current user's commits (by email or username)
    const userCommits = allCommits.filter(commit =>
        commit.author_email === currentUser.email ||
        commit.author_name === currentUser.name ||
        commit.author_name === currentUser.username
    );

    // Sort all commits by date (most recent first)
    userCommits.sort((a, b) => new Date(b.committed_date) - new Date(a.committed_date));

    return { commits: userCommits, user: currentUser };
}

/**
 * Group commits by day
 * @param {Array} commits - Array of commit objects
 * @returns {Object} Object with date keys and commit arrays as values
 */
export function groupCommitsByDay(commits) {
    const grouped = {};

    commits.forEach(commit => {
        const date = new Date(commit.committed_date);
        const dateKey = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        if (!grouped[dateKey]) {
            grouped[dateKey] = [];
        }
        grouped[dateKey].push(commit);
    });

    // Sort days in descending order
    const sortedKeys = Object.keys(grouped).sort((a, b) => {
        return new Date(b) - new Date(a);
    });

    const sortedGrouped = {};
    sortedKeys.forEach(key => {
        sortedGrouped[key] = grouped[key];
    });

    return sortedGrouped;
}

/**
 * Format relative time
 * @param {string} dateString - ISO date string
 * @returns {string} Relative time string
 */
export function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
        return `${diffMins}m ago`;
    } else if (diffHours < 24) {
        return `${diffHours}h ago`;
    } else {
        return `${diffDays}d ago`;
    }
}

/**
 * Get commit messages for a day (for copying)
 * @param {Array} commits - Array of commit objects
 * @returns {string} Newline-separated commit messages (first line only)
 */
export function getCommitMessagesForCopy(commits) {
    return commits.map(c => c.message.split('\n')[0]).join('\n');
}

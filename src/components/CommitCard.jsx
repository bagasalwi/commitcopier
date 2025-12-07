import { formatRelativeTime } from '../api/gitlab';

export default function CommitCard({ commit, index }) {
    const shortSha = commit.short_id || commit.id.substring(0, 7);

    // Split commit message into title and body
    const messageParts = commit.message.split('\n');
    const title = messageParts[0];
    const body = messageParts.slice(1).join('\n').trim();

    return (
        <div
            className="glass-card p-4 hover:border-[var(--text-secondary)] transition-colors animate-fade-in-up"
            style={{ animationDelay: `${index * 30}ms` }}
        >
            {/* Project Name */}
            {commit.projectName && (
                <div className="text-xs text-[var(--text-secondary)] mb-2 font-mono">
                    {commit.projectPath || commit.projectName}
                </div>
            )}

            {/* Commit Title */}
            <h4 className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                {title}
            </h4>

            {/* Commit Body (full message) */}
            {body && (
                <pre className="mt-2 text-xs text-[var(--text-secondary)] whitespace-pre-wrap font-sans leading-relaxed">
                    {body}
                </pre>
            )}

            {/* Metadata */}
            <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>{commit.author_name}</span>
                <span>·</span>
                <span>{formatRelativeTime(commit.committed_date)}</span>
                <span>·</span>
                <a
                    href={commit.web_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono hover:text-[var(--text-primary)] transition-colors"
                >
                    {shortSha}
                </a>
            </div>
        </div>
    );
}

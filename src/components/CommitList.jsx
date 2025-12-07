import { useState } from 'react';
import CommitCard from './CommitCard';
import { getCommitMessagesForCopy } from '../api/gitlab';

export default function CommitList({ groupedCommits, userName }) {
    const [copiedDay, setCopiedDay] = useState(null);
    const days = Object.keys(groupedCommits);
    const totalCommits = Object.values(groupedCommits).reduce((sum, commits) => sum + commits.length, 0);

    const handleCopy = async (day, commits) => {
        const text = getCommitMessagesForCopy(commits);
        try {
            await navigator.clipboard.writeText(text);
            setCopiedDay(day);
            setTimeout(() => setCopiedDay(null), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    if (days.length === 0) {
        return (
            <div className="glass-card p-8 text-center animate-fade-in-up max-w-lg mx-auto">
                <p className="text-[var(--text-secondary)]">No commits in the last 5 days</p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto animate-fade-in-up">
            {/* Header */}
            <div className="text-center mb-8">
                <p className="text-sm text-[var(--text-secondary)]">
                    {totalCommits} commit{totalCommits !== 1 ? 's' : ''} by {userName || 'you'} in the last 5 days
                </p>
            </div>

            {/* Day Groups */}
            <div className="space-y-8">
                {days.map((day, dayIndex) => (
                    <div key={day} className="animate-fade-in-up" style={{ animationDelay: `${dayIndex * 50}ms` }}>
                        {/* Day Header */}
                        <div className="flex items-center gap-4 mb-4">
                            <h3 className="text-sm font-medium text-[var(--text-primary)]">{day}</h3>
                            <div className="flex-1 h-px bg-[var(--border-color)]"></div>
                            <span className="text-xs text-[var(--text-secondary)]">
                                {groupedCommits[day].length}
                            </span>
                            <button
                                onClick={() => handleCopy(day, groupedCommits[day])}
                                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors px-2 py-1 rounded border border-[var(--border-color)] hover:border-[var(--text-secondary)]"
                            >
                                {copiedDay === day ? '✓ Copied' : 'Copy'}
                            </button>
                        </div>

                        {/* Commits */}
                        <div className="space-y-3">
                            {groupedCommits[day].map((commit, index) => (
                                <CommitCard key={commit.id} commit={commit} index={index} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

import { useState } from 'react';
import { getApiErrorMessage } from '../../services/api';
import type { CourseGroup } from '../../types';

interface CourseGroupPanelProps {
  myGroup: CourseGroup | null;
  availableGroups: CourseGroup[];
  isBusy: boolean;
  onCreateGroup: (name: string) => Promise<void>;
  onJoinGroup: (groupId: string) => Promise<void>;
}

export function CourseGroupPanel({
  myGroup,
  availableGroups,
  isBusy,
  onCreateGroup,
  onJoinGroup,
}: CourseGroupPanelProps) {
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = groupName.trim();
    if (trimmed.length < 2) {
      setError('Group name must be at least 2 characters.');
      return;
    }
    setError(null);
    try {
      await onCreateGroup(trimmed);
      setGroupName('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to create group.'));
    }
  };

  if (myGroup) {
    return (
      <section
        id="course-group-section"
        aria-label="Your group"
        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Group
            </p>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {myGroup.name}
            </h2>
          </div>
          {myGroup.isLeader && (
            <span className="rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300">
              You are Group Leader
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Leader
            </p>
            <p className="font-medium text-slate-900 dark:text-slate-100">
              {myGroup.leader.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {myGroup.leader.email}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Members ({myGroup.members.length})
            </p>
            <ul className="space-y-1">
              {myGroup.members.map((member) => (
                <li
                  key={member.id}
                  className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2"
                >
                  <span>{member.name}</span>
                  {member.id === myGroup.leader.id && (
                    <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      (Leader)
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="course-group-section"
      aria-label="Course groups"
      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
    >
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Course Groups
        </h2>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          You can belong to one group per course. Create a new group to become its leader, or join an existing group.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleCreate(e)}
        className="space-y-1.5"
      >
        <label
          htmlFor="new-group-name"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          Group Name <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="new-group-name"
            type="text"
            value={groupName}
            onChange={(e) => {
              setGroupName(e.target.value);
              setError(null);
            }}
            placeholder="Enter new group name (e.g., Group Gamma)"
            className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={isBusy}
            className="rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-60 px-4 py-2 text-sm font-medium text-white cursor-pointer shrink-0"
          >
            Create group
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Available Groups ({availableGroups.length})
        </h3>

        {availableGroups.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No groups have been created in this course yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {availableGroups.map((group) => (
              <div
                key={group.id}
                className="flex items-center justify-between gap-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {group.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {group.memberCount} member{group.memberCount === 1 ? '' : 's'} · Leader: {group.leader.name}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void onJoinGroup(group.id)}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  Join Group
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

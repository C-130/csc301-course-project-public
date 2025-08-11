import { useState } from 'react';

export default function CollaboratorPopup({ docId, isOpen, onClose, setRefreshCollaborators }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInvite = async () => {
    if (!email) {
      alert('Please enter an email');
      return;
    }
    if (role === '') {
      alert('Please select a role');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/manage_reports/add_collaborator', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: docId, email: email, permission: role }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(`Error: ${err.message}`);
      } else {
        setEmail('');
        setRole('viewer');
        setRefreshCollaborators(x => x + 1);
        onClose(); // close modal
      }
    } catch (e) {
      alert('Failed to invite user.');
    }

    setIsSubmitting(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">Invite Collaborator</h2>

        <label className="block mb-2 text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          className="w-full border p-2 rounded mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="someone@example.com"
        />

        <label className="block mb-2 text-sm font-medium text-gray-700">Role</label>
        <select
          className="w-full border p-2 rounded mb-4"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value={""}>Select one option</option>
          <option value="viewer">Viewer</option>
          <option value="editor">Editor</option>
        </select>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-800"
          >
            Cancel
          </button>
          <button
            onClick={handleInvite}
            disabled={isSubmitting}
            className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSubmitting ? 'Inviting...' : 'Invite'}
          </button>
        </div>
      </div>
    </div>
  );
}

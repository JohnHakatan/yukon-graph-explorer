import { useState, useEffect } from 'react';
import type { ConnectionSettings } from '../types/graph';
import {
  loadProfiles,
  saveProfiles,
  getLastProfileName,
  setLastProfileName,
  type ConnectionProfile,
} from '../lib/storage';

interface ProfileSelectorProps {
  connection: ConnectionSettings;
  onSelect: (settings: ConnectionSettings) => void;
}

export function ProfileSelector({ connection, onSelect }: ProfileSelectorProps) {
  const [profiles, setProfiles] = useState<ConnectionProfile[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    const loaded = loadProfiles();
    setProfiles(loaded);
    const last = getLastProfileName();
    if (last && loaded.find((p) => p.name === last)) {
      setSelected(last);
      const profile = loaded.find((p) => p.name === last);
      if (profile) onSelect(profile.settings);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelect = (name: string) => {
    setSelected(name);
    const profile = profiles.find((p) => p.name === name);
    if (profile) {
      onSelect(profile.settings);
      setLastProfileName(name);
    }
  };

  const handleSave = () => {
    if (!newName.trim()) return;
    const updated = profiles.filter((p) => p.name !== newName.trim());
    updated.push({ name: newName.trim(), settings: { ...connection } });
    setProfiles(updated);
    saveProfiles(updated);
    setSelected(newName.trim());
    setLastProfileName(newName.trim());
    setNewName('');
    setSaving(false);
  };

  const handleOverwrite = () => {
    if (!selected) return;
    const updated = profiles.map((p) =>
      p.name === selected ? { ...p, settings: { ...connection } } : p
    );
    setProfiles(updated);
    saveProfiles(updated);
  };

  const handleDelete = () => {
    if (!selected) return;
    const updated = profiles.filter((p) => p.name !== selected);
    setProfiles(updated);
    saveProfiles(updated);
    setSelected('');
  };

  return (
    <div className="mb-3">
      <div className="flex items-center gap-2">
        <select
          value={selected}
          onChange={(e) => handleSelect(e.target.value)}
          className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-gray-100 focus:outline-none focus:border-brand-500"
        >
          <option value="">— Select Profile —</option>
          {profiles.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
        {selected && (
          <>
            <button
              onClick={handleOverwrite}
              title="Update selected profile with current settings"
              className="px-2 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 text-xs rounded border border-gray-700 transition-colors"
            >
              Update
            </button>
            <button
              onClick={handleDelete}
              title="Delete selected profile"
              className="px-2 py-1.5 bg-gray-800 hover:bg-red-900/50 text-gray-400 hover:text-red-400 text-xs rounded border border-gray-700 transition-colors"
            >
              Del
            </button>
          </>
        )}
        <button
          onClick={() => setSaving(!saving)}
          title="Save current settings as a new profile"
          className="px-2 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs rounded transition-colors"
        >
          {saving ? 'Cancel' : 'Save As'}
        </button>
      </div>
      {saving && (
        <div className="flex items-center gap-2 mt-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="Profile name (e.g. Dev, Prod)"
            className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-gray-100 focus:outline-none focus:border-brand-500"
            autoFocus
          />
          <button
            onClick={handleSave}
            disabled={!newName.trim()}
            className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs rounded transition-colors"
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
}

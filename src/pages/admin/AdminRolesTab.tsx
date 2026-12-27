import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Check, Loader2, Plus, Search, Trash2, Users } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';

type RoleLevel = 'admin' | 'editor' | 'viewer';

interface RoleDoc {
  id: string;
  email: string;
  displayName: string;
  role: RoleLevel;
}

interface InviteDoc {
  id: string;
  email: string;
  displayName: string;
  role: RoleLevel;
}

interface RoleSlot {
  id: string;
  email: string;
  displayName: string;
  role: RoleLevel;
  uid: string;
}

const INITIAL_SLOT_COUNT = 10;
const MAX_BATCH_SLOTS = 50;
const MAX_DIRECTORY_RECORDS = 500;
const EMAIL_REGEX = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;

function createEmptySlot(idx: number): RoleSlot {
  return {
    id: `slot-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    email: '',
    displayName: '',
    role: 'editor',
    uid: '',
  };
}

export default function AdminRolesTab() {
  const { user, isAdmin } = useAuth();
  const [activeRoles, setActiveRoles] = useState<RoleDoc[]>([]);
  const [invites, setInvites] = useState<InviteDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');

  const [slots, setSlots] = useState<RoleSlot[]>(() =>
    Array.from({ length: INITIAL_SLOT_COUNT }, (_, i) => createEmptySlot(i))
  );

  const loadRoles = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [roleSnap, inviteSnap] = await Promise.all([
        getDocs(query(collection(db, 'staff_roles'), limit(MAX_DIRECTORY_RECORDS))),
        getDocs(query(collection(db, 'staff_role_invites'), limit(MAX_DIRECTORY_RECORDS))),
      ]);
      setActiveRoles(roleSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RoleDoc, 'id'>) })));
      setInvites(inviteSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InviteDoc, 'id'>) })));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'staff_roles');
      } catch {
        // logged
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  const addSlots = (count: number) => {
    setSlots((prev) => {
      const remaining = Math.max(0, MAX_BATCH_SLOTS - prev.length);
      const toAdd = Math.min(count, remaining);
      if (toAdd <= 0) return prev;
      return [...prev, ...Array.from({ length: toAdd }, (_, i) => createEmptySlot(prev.length + i))];
    });
  };

  const updateSlot = (id: string, patch: Partial<RoleSlot>) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSlot = (id: string) => {
    setSlots((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
  };

  const handleSaveBatch = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setMsg(null);
    setErrMsg(null);

    const filled = slots.filter((s) => s.email.trim().length > 0 || s.uid.trim().length > 0);
    if (filled.length === 0) {
      setErrMsg('Please enter at least one email address in the slots below.');
      return;
    }

    const invalidEmails: string[] = [];
    for (const slot of filled) {
      const emailLower = slot.email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(emailLower)) {
        invalidEmails.push(slot.email || '(missing email)');
      }
    }
    if (invalidEmails.length > 0) {
      setErrMsg(`Please fix invalid email address(es): ${invalidEmails.join(', ')}`);
      return;
    }

    setSaving(true);
    let savedCount = 0;
    const failures: string[] = [];

    for (const slot of filled) {
      const emailLower = slot.email.trim().toLowerCase();
      const displayName = (slot.displayName.trim() || emailLower).slice(0, 120);
      const uidClean = slot.uid.trim();
      try {
        if (uidClean) {
          await setDoc(doc(db, 'staff_roles', uidClean), {
            email: emailLower,
            displayName,
            role: slot.role,
            assignedBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'staff_role_invites', emailLower), {
            email: emailLower,
            displayName,
            role: slot.role,
            assignedBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        savedCount += 1;
      } catch (err) {
        failures.push(emailLower);
        try {
          handleFirestoreError(err, OperationType.WRITE, uidClean ? 'staff_roles' : 'staff_role_invites');
        } catch {
          // logged
        }
      }
    }

    setSaving(false);
    if (savedCount > 0) {
      setMsg(`Saved ${savedCount} role assignment${savedCount === 1 ? '' : 's'} successfully.`);
      setSlots(Array.from({ length: INITIAL_SLOT_COUNT }, (_, i) => createEmptySlot(i)));
      await loadRoles();
    }
    if (failures.length > 0) {
      setErrMsg(`Could not save: ${failures.join(', ')}. Make sure you are signed in as an Administrator.`);
    }
  };

  const handleUpdateRole = async (col: 'staff_roles' | 'staff_role_invites', id: string, role: RoleLevel) => {
    if (!user || !isAdmin) return;
    try {
      await updateDoc(doc(db, col, id), {
        role,
        assignedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      if (col === 'staff_roles') {
        setActiveRoles((prev) => prev.map((r) => (r.id === id ? { ...r, role } : r)));
      } else {
        setInvites((prev) => prev.map((r) => (r.id === id ? { ...r, role } : r)));
      }
      setMsg('Role updated.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${col}/${id}`);
      } catch {
        // logged
      }
    }
  };

  const handleRevoke = async (col: 'staff_roles' | 'staff_role_invites', id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, col, id));
      if (col === 'staff_roles') {
        setActiveRoles((prev) => prev.filter((r) => r.id !== id));
      } else {
        setInvites((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`);
      } catch {
        // logged
      }
    }
  };

  const filteredActive = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return activeRoles;
    return activeRoles.filter(
      (r) =>
        r.email.toLowerCase().includes(q) ||
        r.displayName.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q)
    );
  }, [activeRoles, searchText]);

  const filteredInvites = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return invites;
    return invites.filter(
      (r) =>
        r.email.toLowerCase().includes(q) ||
        r.displayName.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q)
    );
  }, [invites, searchText]);

  if (!isAdmin) {
    return (
      <div className="bg-white border border-[#DDD5C7] rounded-lg p-6 text-sm text-[#554E48]">
        Only administrators can assign or manage website roles.
      </div>
    );
  }

  const totalAssigned = activeRoles.length + invites.length;

  return (
    <div className="space-y-8">
      {/* Capacity Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DDD5C7] rounded-lg p-5">
          <p className="text-xs text-[#554E48]">Total Assigned Slots</p>
          <p className="font-serif text-3xl font-semibold text-[#5E0E1D] tabular-nums mt-1">
            {totalAssigned} <span className="text-base font-normal text-[#554E48]">/ {MAX_DIRECTORY_RECORDS * 2}</span>
          </p>
        </div>
        <div className="bg-white border border-[#DDD5C7] rounded-lg p-5">
          <p className="text-xs text-[#554E48]">Active UID Assignments</p>
          <p className="font-serif text-3xl font-semibold text-[#181412] tabular-nums mt-1">
            {activeRoles.length}
          </p>
        </div>
        <div className="bg-white border border-[#DDD5C7] rounded-lg p-5">
          <p className="text-xs text-[#554E48]">Pre-Approved Email Invites</p>
          <p className="font-serif text-3xl font-semibold text-[#1B4332] tabular-nums mt-1">
            {invites.length}
          </p>
        </div>
      </div>

      {/* Multi-Slot Batch Assignment Form */}
      <form onSubmit={handleSaveBatch} className="bg-white border border-[#DDD5C7] rounded-lg p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#EAE3D7] pb-4">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <Users className="w-5 h-5 text-[#5E0E1D]" aria-hidden="true" />
              Assign Multiple Staff Roles ({slots.length} Open Slots)
            </h2>
            <p className="text-xs text-[#554E48] leading-relaxed">
              Fill as many slots as you need. Just enter a staff member&apos;s Google email—their role activates automatically as soon as they sign in. (UID is optional.)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => addSlots(1)}
              disabled={slots.length >= MAX_BATCH_SLOTS}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#5E0E1D] bg-[#F4F0E8] hover:bg-[#EAE3D7] disabled:opacity-50 rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              +1 Slot
            </button>
            <button
              type="button"
              onClick={() => addSlots(5)}
              disabled={slots.length >= MAX_BATCH_SLOTS}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#5E0E1D] bg-[#F4F0E8] hover:bg-[#EAE3D7] disabled:opacity-50 rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              +5 Slots
            </button>
            <button
              type="button"
              onClick={() => addSlots(10)}
              disabled={slots.length >= MAX_BATCH_SLOTS}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#5E0E1D] bg-[#F4F0E8] hover:bg-[#EAE3D7] disabled:opacity-50 rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              +10 Slots
            </button>
          </div>
        </div>

        {msg && (
          <p role="status" className="text-xs font-semibold text-[#1B4332] bg-[#F0FDF4] border border-[#BBF7D0] rounded-md px-3 py-2 flex items-center gap-1.5">
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            {msg}
          </p>
        )}
        {errMsg && (
          <p role="alert" className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md px-3 py-2">
            {errMsg}
          </p>
        )}

        <div className="space-y-2.5">
          {slots.map((slot, idx) => (
            <div
              key={slot.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center p-2.5 rounded-md bg-[#FCFBF8] border border-[#EAE3D7]"
            >
              <span className="md:col-span-1 text-[11px] font-mono text-[#554E48] font-semibold">
                #{idx + 1}
              </span>
              <input
                type="email"
                placeholder="Google email address"
                value={slot.email}
                onChange={(e) => updateSlot(slot.id, { email: e.target.value })}
                className="md:col-span-4 px-2.5 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
              />
              <input
                type="text"
                placeholder="Name / Title (e.g. DOS)"
                value={slot.displayName}
                onChange={(e) => updateSlot(slot.id, { displayName: e.target.value })}
                className="md:col-span-3 px-2.5 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
              />
              <select
                aria-label={`Role for slot ${idx + 1}`}
                value={slot.role}
                onChange={(e) => updateSlot(slot.id, { role: e.target.value as RoleLevel })}
                className="md:col-span-2 px-2 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
              <div className="md:col-span-2 flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="UID (opt.)"
                  value={slot.uid}
                  onChange={(e) => updateSlot(slot.id, { uid: e.target.value })}
                  className="w-full min-w-0 px-2 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md font-mono"
                />
                {slots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(slot.id)}
                    aria-label={`Remove slot ${idx + 1}`}
                    className="p-1.5 text-[#554E48] hover:text-[#991B1B] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-[#554E48]">
            You can add up to {MAX_BATCH_SLOTS} slots per batch and store up to {MAX_DIRECTORY_RECORDS * 2} assigned individuals across active roles and email invites.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5E0E1D] hover:bg-[#430914] disabled:opacity-60 rounded-md cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            Save All Filled Slots
          </button>
        </div>
      </form>

      {/* Search & Existing Assignments */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-serif text-xl font-semibold text-[#181412]">
            Assigned Individuals ({totalAssigned})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#554E48] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search name, email, or role…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#CFC6B8] rounded-md"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-xs text-[#554E48] p-4 bg-white border border-[#DDD5C7] rounded-lg">
            Loading assigned staff roles…
          </p>
        ) : (
          <div className="space-y-5">
            {/* Pre-Approved Email Invites */}
            <div className="bg-white border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
              <div className="px-4 py-3 bg-[#F7F3EC] text-xs font-semibold text-[#5E0E1D]">
                Pre-Approved Email Invites ({filteredInvites.length}) — active automatically upon Google sign-in
              </div>
              {filteredInvites.length === 0 ? (
                <p className="p-5 text-xs text-[#554E48]">No email invites yet. Add staff emails in the slots above.</p>
              ) : (
                filteredInvites.map((inv) => (
                  <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#181412] truncate">{inv.displayName}</p>
                      <p className="text-xs text-[#554E48] font-mono truncate">{inv.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Change role for ${inv.email}`}
                        value={inv.role}
                        onChange={(e) => void handleUpdateRole('staff_role_invites', inv.id, e.target.value as RoleLevel)}
                        className="px-2.5 py-1.5 text-xs bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
                      >
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleRevoke('staff_role_invites', inv.id)}
                        className="p-1.5 text-[#554E48] hover:text-[#991B1B] cursor-pointer"
                        aria-label={`Revoke invite for ${inv.email}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Active UID Assignments */}
            <div className="bg-white border border-[#DDD5C7] rounded-lg divide-y divide-[#EAE3D7]">
              <div className="px-4 py-3 bg-[#F7F3EC] text-xs font-semibold text-[#181412]">
                Direct UID Role Assignments ({filteredActive.length})
              </div>
              {filteredActive.length === 0 ? (
                <p className="p-5 text-xs text-[#554E48]">No direct UID assignments yet.</p>
              ) : (
                filteredActive.map((r) => (
                  <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#181412] truncate">
                        {r.displayName} ({r.email})
                      </p>
                      <p className="text-xs font-mono text-[#554E48] truncate">UID: {r.id}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Change role for ${r.email}`}
                        value={r.role}
                        onChange={(e) => void handleUpdateRole('staff_roles', r.id, e.target.value as RoleLevel)}
                        className="px-2.5 py-1.5 text-xs bg-[#FCFBF8] border border-[#CFC6B8] rounded-md"
                      >
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                        <option value="viewer">Viewer</option>
                      </select>
                      {r.id !== user?.uid && (
                        <button
                          type="button"
                          onClick={() => void handleRevoke('staff_roles', r.id)}
                          className="p-1.5 text-[#554E48] hover:text-[#991B1B] cursor-pointer"
                          aria-label={`Revoke ${r.email}`}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

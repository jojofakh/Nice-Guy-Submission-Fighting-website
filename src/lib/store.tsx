import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, readToken, writeToken } from "@/lib/api";
import type { Profile } from "@/lib/auth";
import { safeNextPath } from "@/lib/auth";
import { gymToday, isIsoDate } from "@/lib/gym-time";
import type { ActionState, Announcement, AttendanceRecord, GymClass, RosterMember } from "@/lib/portal";
import { useRouter } from "@/lib/router";

/**
 * The app's data layer. Data lives in PostgreSQL behind the Express API in
 * server/. After sign-in DataProvider loads what the signed-in person may see
 * into useState and shares it through context, so the pages can read it
 * without waiting. Every change is sent to the API first, and the screen is
 * updated from what the database saved.
 *
 * The write functions keep the (previousState, formData) shape, so the forms
 * use them with React's useActionState. The server checks every field and
 * sends back the same error messages the prototype showed.
 */

export type AuthFormState = {
  error?: string;
  fieldErrors?: Partial<Record<"fullName" | "email" | "password" | "confirm" | "agree", string>>;
  /** Shown instead of the form once a (pretend) email has been sent. */
  notice?: string;
  /** Echoed back so a failed submit does not wipe what the user typed. */
  email?: string;
  fullName?: string;
};

/** One attendance row as the API returns it. */
type AttendanceRow = {
  memberId: string;
  classId: string;
  /** YYYY-MM-DD */
  classDate: string;
  recordedAt: string;
  recordedBy: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};

/** Reads a File into a data URL, which is how photos are stored in the database. */
const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

function useStoreValue() {
  const router = useRouter();

  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  /** False until we know whether this tab is signed in (and its data has loaded). */
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  /** Loads everything the signed-in person may see. */
  const loadAll = useCallback(async () => {
    // Signed out: nothing to load (the await keeps every state update asynchronous).
    const me = readToken() ? await api<Profile>("/me") : await Promise.resolve(null);
    if (!me?.ok || !me.data) {
      if (me?.status === 401) writeToken(null);
      else if (me) setLoadError(me.error ?? "Could not load your account.");
      setCurrentProfile(null);
      setReady(true);
      return;
    }
    const isAdmin = me.data.role === "admin";
    const [cls, posts, att, people] = await Promise.all([
      api<GymClass[]>("/classes"),
      api<Announcement[]>("/announcements"),
      api<AttendanceRow[]>("/attendance"),
      isAdmin ? api<Profile[]>("/profiles") : Promise.resolve(null),
    ]);
    setClasses(cls.data ?? []);
    setAnnouncements(posts.data ?? []);
    setAttendance(att.data ?? []);
    setProfiles(people?.data ?? [me.data]);
    setCurrentProfile(me.data);
    setLoadError(cls.ok && posts.ok && att.ok ? null : "Some data could not be loaded. Refresh to try again.");
    setReady(true);
  }, []);

  // Load once on start-up (from a callback, so the updates land after this render).
  useEffect(() => {
    void Promise.resolve().then(loadAll);
  }, [loadAll]);

  const sessionId = currentProfile?.id ?? null;

  // ---------------------------------------------------------------------------
  // Reads
  // ---------------------------------------------------------------------------

  /** Weekly timetable, ordered by day then start time. */
  const sortedClasses = [...classes].sort(
    (a, b) => a.day - b.day || a.startsAt.localeCompare(b.startsAt) || a.name.localeCompare(b.name),
  );

  /** Newest first. */
  const sortedAnnouncements = [...announcements].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  /** Every profile, newest account first. */
  const listProfiles = () => [...profiles].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  /** The signed-in member's own attendance between two dates (inclusive). */
  function getMyAttendance(from: string, to: string): AttendanceRecord[] {
    return attendance
      .filter((r) => r.memberId === sessionId && r.classDate >= from && r.classDate <= to)
      .map((r) => {
        const gymClass = classes.find((c) => c.id === r.classId);
        return {
          classId: r.classId,
          classDate: r.classDate,
          className: gymClass?.name ?? "Class",
          startsAt: gymClass?.startsAt ?? "00:00",
        };
      })
      .sort((a, b) =>
        a.classDate === b.classDate ? b.startsAt.localeCompare(a.startsAt) : b.classDate.localeCompare(a.classDate),
      );
  }

  const countMyAttendance = (from: string, to: string) => getMyAttendance(from, to).length;

  /** How many check-ins on a date, and across how many classes. */
  function getAttendanceSummary(date: string) {
    const rows = attendance.filter((r) => r.classDate === date);
    return { present: rows.length, classes: new Set(rows.map((r) => r.classId)).size };
  }

  /** Everyone who could attend, plus who is already marked present. */
  function getRoster(classId: string, date: string) {
    const rows = attendance.filter((r) => r.classId === classId && r.classDate === date);
    const members: RosterMember[] = profiles
      .map((p) => ({ id: p.id, fullName: p.fullName, email: p.email, role: p.role }))
      .sort((a, b) => (a.fullName || a.email).localeCompare(b.fullName || b.email));

    const latest = rows.reduce<AttendanceRow | null>(
      (best, row) => (!best || row.recordedAt > best.recordedAt ? row : best),
      null,
    );
    const savedBy = latest ? profiles.find((p) => p.id === latest.recordedBy) : null;

    return {
      members,
      presentIds: rows.map((r) => r.memberId),
      lastSaved: latest ? { at: latest.recordedAt, by: savedBy?.fullName || "an admin" } : null,
    };
  }

  // ---------------------------------------------------------------------------
  // Accounts
  // ---------------------------------------------------------------------------

  async function finishSignIn(token: string, role: Profile["role"], next: string) {
    writeToken(token);
    setReady(false);
    await loadAll();
    router.push(safeNextPath(next, role === "admin" ? "/admin" : "/dashboard"));
  }

  async function signUp(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
    const fullName = text(form, "fullName").slice(0, 120);
    const email = text(form, "email").toLowerCase();
    const result = await api<{ token: string; profile: Profile }>("/auth/signup", "POST", {
      fullName,
      email,
      password: String(form.get("password") ?? ""),
      agree: form.get("agree") === "on",
    });
    if (!result.ok || !result.data) return { error: result.error, fieldErrors: result.fieldErrors, email, fullName };
    await finishSignIn(result.data.token, result.data.profile.role, "/dashboard");
    return {};
  }

  async function signIn(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
    const email = text(form, "email").toLowerCase();
    const password = String(form.get("password") ?? "");
    if (!EMAIL.test(email) || !password) return { error: "Enter your email and password.", email };

    const result = await api<{ token: string; profile: Profile }>("/auth/login", "POST", { email, password });
    if (!result.ok || !result.data) return { error: result.error, email };
    const next = form.get("next");
    await finishSignIn(result.data.token, result.data.profile.role, typeof next === "string" ? next : "");
    return {};
  }

  async function requestPasswordReset(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
    const email = text(form, "email").toLowerCase();
    if (!EMAIL.test(email)) return { fieldErrors: { email: "Enter a valid email address." }, email };
    return {
      notice: `If ${email} has an account, a reset link would be emailed to it. (Email is not connected in this prototype.)`,
    };
  }

  async function updatePassword(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    if (password !== confirm) return { fieldErrors: { confirm: "Passwords do not match." } };

    const result = await api("/auth/password", "PUT", { password });
    if (!result.ok) return { error: result.error, fieldErrors: result.fieldErrors };
    router.push("/dashboard?password=updated");
    return {};
  }

  async function signOut() {
    await api("/auth/logout", "POST");
    writeToken(null);
    setCurrentProfile(null);
    setProfiles([]);
    setClasses([]);
    setAnnouncements([]);
    setAttendance([]);
    router.push("/login");
  }

  // ---------------------------------------------------------------------------
  // Classes
  // ---------------------------------------------------------------------------

  async function saveClass(_prev: ActionState, form: FormData): Promise<ActionState> {
    const id = text(form, "id");
    const body = {
      day: Number(text(form, "day")),
      time: text(form, "time"),
      name: text(form, "name"),
      label: text(form, "label"),
      status: text(form, "status"),
      tags: form.getAll("tags").filter((t): t is string => typeof t === "string"),
    };
    const result = id
      ? await api<GymClass>(`/classes/${encodeURIComponent(id)}`, "PUT", body)
      : await api<GymClass>("/classes", "POST", body);
    if (!result.ok || !result.data) return { error: result.error, fieldErrors: result.fieldErrors };

    const saved = result.data;
    setClasses((prev) => (id ? prev.map((c) => (c.id === id ? saved : c)) : [...prev, saved]));
    router.push(`/admin/classes?saved=${id ? "updated" : "added"}`);
    return {};
  }

  async function setClassStatus(form: FormData) {
    const id = text(form, "id");
    const result = await api<GymClass>(`/classes/${encodeURIComponent(id)}`, "PATCH", { status: text(form, "status") });
    if (result.ok && result.data) {
      const saved = result.data;
      setClasses((prev) => prev.map((c) => (c.id === id ? saved : c)));
    } else {
      window.alert(result.error ?? "Could not update the class.");
    }
  }

  // ---------------------------------------------------------------------------
  // Announcements
  // ---------------------------------------------------------------------------

  async function saveAnnouncement(_prev: ActionState, form: FormData): Promise<ActionState> {
    const id = text(form, "id");
    const body = { title: text(form, "title"), body: text(form, "body"), category: text(form, "category") };
    const result = id
      ? await api<Announcement>(`/announcements/${encodeURIComponent(id)}`, "PUT", body)
      : await api<Announcement>("/announcements", "POST", body);
    if (!result.ok || !result.data) return { error: result.error, fieldErrors: result.fieldErrors };

    const saved = result.data;
    setAnnouncements((prev) => (id ? prev.map((a) => (a.id === id ? saved : a)) : [saved, ...prev]));
    router.push(`/admin/announcements?saved=${id ? "updated" : "published"}`);
    return {};
  }

  async function deleteAnnouncement(form: FormData) {
    const id = text(form, "id");
    const result = await api(`/announcements/${encodeURIComponent(id)}`, "DELETE");
    if (!result.ok && result.status !== 404) {
      window.alert(result.error ?? "Could not delete the announcement.");
      return;
    }
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    router.push("/admin/announcements?saved=deleted");
  }

  // ---------------------------------------------------------------------------
  // Attendance
  // ---------------------------------------------------------------------------

  /** Replaces the roster for one class on one date. */
  async function saveAttendance(_prev: ActionState, form: FormData): Promise<ActionState> {
    const classId = text(form, "classId");
    const date = text(form, "date");
    const memberIds = form.getAll("present").filter((v): v is string => typeof v === "string");

    if (!classes.some((c) => c.id === classId) || !isIsoDate(date)) return { error: "Pick a class and date first." };
    if (date > gymToday()) return { error: "Attendance cannot be recorded for a future date." };

    const result = await api<AttendanceRow[]>("/attendance", "PUT", { classId, date, memberIds });
    if (!result.ok || !result.data) return { error: result.error };

    const saved = result.data;
    setAttendance((prev) => [...prev.filter((r) => !(r.classId === classId && r.classDate === date)), ...saved]);
    const n = saved.length;
    return { ok: true, message: `Saved. ${n} ${n === 1 ? "member" : "members"} marked present.` };
  }

  // ---------------------------------------------------------------------------
  // Own profile
  // ---------------------------------------------------------------------------

  /** Puts the saved profile into both the signed-in slot and the roster. */
  function storeMe(profile: Profile) {
    setCurrentProfile(profile);
    setProfiles((prev) => prev.map((p) => (p.id === profile.id ? profile : p)));
  }

  async function saveProfile(_prev: ActionState, form: FormData): Promise<ActionState> {
    const result = await api<Profile>("/me", "PUT", {
      fullName: text(form, "fullName"),
      birthDate: text(form, "birthDate"),
      phone: text(form, "phone"),
      emergencyName: text(form, "emergencyName"),
      emergencyPhone: text(form, "emergencyPhone"),
    });
    if (!result.ok || !result.data) return { error: result.error, fieldErrors: result.fieldErrors };
    storeMe(result.data);
    return { ok: true, message: "Profile saved." };
  }

  async function savePhoto(_prev: ActionState, form: FormData): Promise<ActionState> {
    const photo = form.get("photo");
    if (!(photo instanceof File) || photo.size === 0) return { error: "Choose a photo first." };
    if (photo.type !== "image/jpeg") return { error: "That file is not a supported image." };

    const result = await api<Profile>("/me/photo", "PUT", { photo: await toDataUrl(photo) });
    if (!result.ok || !result.data) return { error: result.error };
    storeMe(result.data);
    return { ok: true, message: "Photo updated." };
  }

  async function removePhoto() {
    const result = await api<Profile>("/me/photo", "PUT", { photo: null });
    if (result.ok && result.data) storeMe(result.data);
    else window.alert(result.error ?? "Could not remove the photo.");
  }

  return {
    ready,
    loadError,
    currentProfile,
    classes: sortedClasses,
    announcements: sortedAnnouncements,
    listProfiles,
    getMyAttendance,
    countMyAttendance,
    getAttendanceSummary,
    getRoster,
    actions: {
      signUp,
      signIn,
      requestPasswordReset,
      updatePassword,
      signOut,
      saveClass,
      setClassStatus,
      saveAnnouncement,
      deleteAnnouncement,
      saveAttendance,
      saveProfile,
      savePhoto,
      removePhoto,
    },
  };
}

type Store = ReturnType<typeof useStoreValue>;

const StoreContext = createContext<Store | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const store = useStoreValue();
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

/** Read the shared data (classes, announcements, attendance, profiles). */
export function useData() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useData must be used inside <DataProvider>.");
  return store;
}

/** The functions that change the data, for forms and buttons. */
export function useActions() {
  return useData().actions;
}

/** The signed-in person, or null. */
export function useCurrentProfile() {
  return useData().currentProfile;
}

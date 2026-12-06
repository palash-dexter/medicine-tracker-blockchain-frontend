import type { OrgType } from "../api/organization";

/**
 * Tiny store for the "Acting as" company.
 * - getActingOrgId() is read by api/http.ts (the ONLY place the header is added).
 * - The last choice per role is remembered in localStorage.
 */
type Listener = () => void;

const listeners = new Set<Listener>();
let currentId: string | null = null;

const storageKey = (type: OrgType) => `acting-org:${type}`;

export function getActingOrgId(): string | null {
    return currentId;
}

export function subscribeActingOrg(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function setActingOrgId(id: string | null): void {
    if (id === currentId) return;
    currentId = id;
    listeners.forEach((listener) => listener());
}

export function readSavedOrgId(type: OrgType): string | null {
    try {
        return localStorage.getItem(storageKey(type));
    } catch {
        return null;
    }
}

export function saveOrgId(type: OrgType, id: string): void {
    try {
        localStorage.setItem(storageKey(type), id);
    } catch {
        /* storage unavailable: the choice just won't survive a refresh */
    }
}
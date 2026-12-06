import { useEffect, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useOrganizations, type OrgType } from "../api/organization";
import {
    getActingOrgId,
    readSavedOrgId,
    saveOrgId,
    setActingOrgId,
    subscribeActingOrg,
} from "@/lib/acting-org";

/**
 * Drives the "Acting as" picker for one role.
 * `ready` is true once the chosen company is active for API calls,
 * so pages never fire requests without the X-Org-Id header.
 */
export function useActingOrg(type?: OrgType) {
    const queryClient = useQueryClient();
    const query = useOrganizations(type);
    const orgs = query.data ?? [];

    const [preferredId, setPreferredId] = useState<string | null>(() =>
        type ? readSavedOrgId(type) : null,
    );

    const selected = type
        ? (orgs.find((org) => org.id === preferredId) ?? orgs[0] ?? null)
        : null;
    const selectedId = selected?.id ?? null;

    const activeId = useSyncExternalStore(subscribeActingOrg, getActingOrgId);

    useEffect(() => {
        if (!type) {
            setActingOrgId(null);
            return;
        }
        if (selectedId) {
            saveOrgId(type, selectedId);
            setActingOrgId(selectedId);
        }
    }, [type, selectedId]);

    const select = (id: string) => {
        // Drop data cached for the previous company
        queryClient.removeQueries({
            predicate: (q) => q.queryKey[0] !== "organizations",
        });
        setPreferredId(id);
    };

    const ready = (type ? selectedId !== null : true) && activeId === selectedId;

    return {
        orgs,
        selectedId,
        activeId,
        ready,
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
        select,
    };
}
import { useQuery } from "@tanstack/react-query";
import { http } from "./http";

export type OrgType = "MANUFACTURER" | "DISTRIBUTOR" | "PHARMACY";

export interface Organization {
    id: string;
    name: string;
    type: OrgType;
}

export async function fetchOrganizations(type: OrgType): Promise<Organization[]> {
    const { data } = await http.get<Organization[]>("/organizations", {
        params: { type },
    });
    return data;
}

export function useOrganizations(type?: OrgType) {
    return useQuery({
        queryKey: ["organizations", type],
        queryFn: () => fetchOrganizations(type as OrgType),
        enabled: Boolean(type),
        staleTime: 5 * 60_000,
    });
}
import { useEffect, useState } from "react";

import { apiClient } from "../../shared/http/http-client";
import type { Organization } from "../organizations/types";

export function useCurrentOrganization(): Organization | null {
  const [organization, setOrganization] = useState<Organization | null>(null);

  useEffect(() => {
    void apiClient
      .get<Organization[]>("/core/organizations")
      .then((organizations) => setOrganization(organizations.at(0) ?? null))
      .catch(() => setOrganization(null));
  }, []);

  return organization;
}

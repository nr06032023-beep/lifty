import { useEffect, useState } from "react";

import { Badge } from "../../shared/components/Badge";
import { Table } from "../../shared/components/Table";
import { apiClient } from "../../shared/http/http-client";
import type { NotificationItem, PagedResult } from "./operations-types";
import { unwrapPaged } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

export function NotificationsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<NotificationItem[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<PagedResult<NotificationItem> | NotificationItem[]>(
          `/operations/notifications?organizationId=${organization.id}&limit=200`
        )
        .then((response) => setItems(unwrapPaged(response)));
  }, [organization]);
  return (
    <section className="page-surface">
      <h1>Notificaciones internas</h1>
      <Table columns={["Titulo", "Mensaje", "Estado"]}>
        {items.map((item) => (
          <tr key={item.id}>
            <td>{item.title}</td>
            <td>{item.message}</td>
            <td>
              <Badge>{item.status}</Badge>
            </td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

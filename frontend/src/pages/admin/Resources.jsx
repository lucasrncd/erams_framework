import AdminRequestsView from '../../components/admin/AdminRequestsView';

export default function Resources() {
  return (
    <AdminRequestsView
      key="resource"
      requestType="resource"
      title="Resources"
      subtitle="Review, update status, and archive student and faculty learning resource requests."
      searchPlaceholder="Search by ID, requestor, resource title, or code..."
      offlineMessage="Cannot retrieve resource requests. Server connection offline."
      emptyTitle="No resource requests found"
      idPrefix="resources"
    />
  );
}

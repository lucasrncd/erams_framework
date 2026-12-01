import AdminRequestsView from '../../components/admin/AdminRequestsView';

export default function Resources() {
  return (
    <AdminRequestsView
      requestType="resource"
      title="Resources"
      subtitle="Review, update status, and archive student and faculty learning resource requests."
      searchPlaceholder="Search by requestor, email, ID no., or resource title..."
      offlineMessage="Cannot retrieve resource requests. Server connection offline."
      emptyTitle="No resource requests found"
      idPrefix="resources"
    />
  );
}

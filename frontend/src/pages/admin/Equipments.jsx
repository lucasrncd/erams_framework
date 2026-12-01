import AdminRequestsView from '../../components/admin/AdminRequestsView';

export default function Equipments() {
  return (
    <AdminRequestsView
      key="equipment"
      requestType="equipment"
      title="Equipments"
      subtitle="Review, update status, and archive classroom and laboratory equipment requests."
      searchPlaceholder="Search by ID, requestor, equipment name, or model..."
      offlineMessage="Cannot retrieve equipment requests. Server connection offline."
      emptyTitle="No equipment requests found"
      idPrefix="equipments"
    />
  );
}

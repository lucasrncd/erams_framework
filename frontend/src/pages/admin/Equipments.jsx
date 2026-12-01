import AdminRequestsView from '../../components/admin/AdminRequestsView';

export default function Equipments() {
  return (
    <AdminRequestsView
      requestType="equipment"
      title="Equipments"
      subtitle="Review, update status, and archive classroom and laboratory equipment requests."
      searchPlaceholder="Search by requestor, email, ID no., or equipment..."
      offlineMessage="Cannot retrieve equipment requests. Server connection offline."
      emptyTitle="No equipment requests found"
      idPrefix="equipments"
    />
  );
}

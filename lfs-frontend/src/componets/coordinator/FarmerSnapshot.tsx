import { farmerApi } from "../../api/farmerApi";
import { visitApi } from "../../api/visitApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import StatusBadge from "../common/StatusBadge";
import { formatDate, humanize } from "../../utils/format";
import FarmerDocuments from "../documents/FarmerDocuments";


export default function FarmerSnapshot({ farmerId }: { farmerId: number }) {
  const { data, loading, error } = useAsyncData(async () => {
    // Both calls are independent, so run them side by side.
    const [farmer, visits] = await Promise.all([
      farmerApi.getById(farmerId),
      visitApi.getByFarmer(farmerId),
    ]);
    return { farmer, visits };
  });

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { farmer, visits } = data;

  return (
    <div className="snapshot">
            <h4>Documents</h4>
      <FarmerDocuments mode="view" farmerId={farmerId} />
      
      <div className="snapshot-row">
        <StatusBadge status={farmer.status} />
        <span className="muted">
          {farmer.districtName}, {farmer.ward} · {humanize(farmer.landTenure)} · {farmer.farmSizeHectares} ha
        </span>
      </div>

      <h4>Produce</h4>
      {farmer.produce.length === 0 ? (
        <p className="muted">Nothing recorded.</p>
      ) : (
        <p>{farmer.produce.map((p) => `${p.name} (${p.quantityOrArea})`).join(", ")}</p>
      )}

      <h4>Site visits ({visits.length})</h4>
      
      {visits.length === 0 ? (
        <p className="snapshot-warning">No site visits have been recorded for this farmer.</p>
      ) : (
        
        visits.slice(0, 3).map((v) => (
          <div className="snapshot-visit" key={v.id}>
            <strong>{formatDate(v.visitDate)}</strong> · {v.officerName}
            <p className="pre-wrap">{v.notes}</p>
          </div>
        ))
      )}
    </div>
  );
}
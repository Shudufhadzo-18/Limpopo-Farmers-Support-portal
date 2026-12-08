import { useState } from "react";
import { Link } from "react-router-dom";
import { farmerApi } from "../../api/farmerApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { useAsyncData } from "../../hooks/useAsyncData";
import DistrictSelect from "../../componets/forms/DistrictSelect";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import StatusBadge from "../../componets/common/StatusBadge";
import { humanize } from "../../utils/format";
import type { FarmerResponseDto } from "../../types/farmer.types";
import DocumentsToggle from "../../componets/documents/DocumentsToggle";

type Filter = "pending" | "all";

export default function VerifyFarmersPage() {
  const [districtId, setDistrictId] = useState("");
  const [filter, setFilter] = useState<Filter>("pending");

  return (
    <>
      <h1 className="page-title">Verify Farmers</h1>

      <div className="toolbar">
        <div className="field">
          <label htmlFor="district">District</label>
          <DistrictSelect id="district" value={districtId} onChange={setDistrictId} />
        </div>

        <div className="segmented" role="group" aria-label="Filter farmers">
          <button type="button" className={filter === "pending" ? "active" : ""}
            onClick={() => setFilter("pending")}>Awaiting verification</button>
          <button type="button" className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}>All farmers</button>
        </div>
      </div>

      {districtId ? (
        // key remounts FarmerList when the district changes, which refetches.
        <FarmerList key={districtId} districtId={Number(districtId)} filter={filter} />
      ) : (
        <div className="card"><p className="muted">Select a district to see its farmers.</p></div>
      )}
    </>
  );
}

function FarmerList({ districtId, filter }: { districtId: number; filter: Filter }) {
  const { data: farmers, setData, loading, error } =
    useAsyncData(() => farmerApi.getByDistrict(districtId));
  const [verifyingId, setVerifyingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const all = farmers ?? [];
  const pendingCount = all.filter((f) => f.status === "PendingVerification").length;
  const visible = filter === "all" ? all : all.filter((f) => f.status === "PendingVerification");

  const handleVerify = async (farmer: FarmerResponseDto) => {
    // Verifying makes the farmer eligible for grants, so confirm first.
    if (!window.confirm(`Verify ${farmer.fullName} (${farmer.registrationNumber})?`)) return;

    setActionError("");
    setVerifyingId(farmer.id);
    try {
      const updated = await farmerApi.verifyFarmer(farmer.id);
      // Swap the updated farmer into the list instead of refetching everything.
      setData((prev) => prev && prev.map((f) => (f.id === updated.id ? updated : f)));
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <>
      <p className="muted">{pendingCount} awaiting verification · {all.length} registered</p>
      {actionError && <div className="alert alert-error">{actionError}</div>}

      {visible.length === 0 && (
        <div className="card">
          <p className="muted">
            {filter === "pending"
              ? "No farmers are waiting for verification in this district."
              : "No farmers have registered in this district yet."}
          </p>
        </div>
      )}

      {visible.map((f) => (
        <section className="card" key={f.id}>
          <div className="page-header">
            <h2>{f.fullName}</h2>
            <StatusBadge status={f.status} />
          </div>

          <dl className="detail-list">
            <div><dt>Registration number</dt><dd>{f.registrationNumber}</dd></div>
            <div><dt>ID number</dt><dd>{f.idNumber}</dd></div>
            <div><dt>Ward</dt><dd>{f.ward}</dd></div>
            <div><dt>Address</dt><dd>{f.address}</dd></div>
            <div><dt>Land tenure</dt><dd>{humanize(f.landTenure)}</dd></div>
            <div><dt>Farm size</dt><dd>{f.farmSizeHectares} ha</dd></div>
            <div>
              <dt>Produce</dt>
              <dd>{f.produce.length === 0 ? "None recorded" : f.produce.map((p) => p.name).join(", ")}</dd>
            </div>
          </dl>

          <DocumentsToggle farmerId={f.id} />

          <div className="card-actions">
            {f.status === "PendingVerification" && (
              <button className="btn" onClick={() => handleVerify(f)}
                disabled={verifyingId !== null}>
                {verifyingId === f.id ? "Verifying..." : "Verify farmer"}
              </button>
            )}
            <Link className="btn btn-secondary" to={`/officer/visits/new?farmerId=${f.id}`}>
              Log a visit
            </Link>
          </div>
        </section>
      ))}
    </>
  );
}
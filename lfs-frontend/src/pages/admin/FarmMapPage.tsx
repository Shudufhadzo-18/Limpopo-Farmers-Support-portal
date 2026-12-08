import { useMemo, useState } from "react";
import { farmerApi } from "../../api/farmerApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import FarmMap from "../../componets/admin/FarmMap";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import { FARMER_STATUS_COLOR, hasLocation, isInLimpopo } from "../../utils/geo";
import { humanize } from "../../utils/format";
import type { FarmerStatus } from "../../types/enums";

const STATUSES: FarmerStatus[] = ["Verified", "PendingVerification", "Inactive"];

export default function FarmMapPage() {
  const { data: farmers, loading, error } = useAsyncData(() => farmerApi.getAll());
  const [district, setDistrict] = useState("");
  const [status, setStatus] = useState<FarmerStatus | "">("");


  const view = useMemo(() => {
    const filtered = (farmers ?? []).filter(
      (f) => (!district || f.districtName === district) && (!status || f.status === status)
    );
    const located = filtered.filter(hasLocation);
    const mappable = located.filter((f) => isInLimpopo(f.latitude, f.longitude));
    return {
      mappable,
      noLocation: filtered.length - located.length,
      outside: located.length - mappable.length,
    };
  }, [farmers, district, status]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const districtNames = [...new Set((farmers ?? []).map((f) => f.districtName))].sort();

  return (
    <>
      <h1 className="page-title">Farm Map</h1>

      <div className="toolbar">
        <div className="field">
          <label htmlFor="mapDistrict">District</label>
          <select id="mapDistrict" value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">All districts</option>
            {districtNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="mapStatus">Status</label>
          <select id="mapStatus" value={status}
            onChange={(e) => setStatus(e.target.value as FarmerStatus | "")}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
          </select>
        </div>
      </div>

      <div className="legend">
        {STATUSES.map((s) => (
          <span key={s} className="legend-item">
            <span className="legend-dot" style={{ background: FARMER_STATUS_COLOR[s] }} />
            {humanize(s)}
          </span>
        ))}
        <span className="muted">· {view.mappable.length} farm{view.mappable.length === 1 ? "" : "s"} shown</span>
      </div>

      {view.noLocation > 0 && (
        <p className="muted">{view.noLocation} farmer{view.noLocation === 1 ? " has" : "s have"} no location recorded, so they can't be shown.</p>
      )}
      {view.outside > 0 && (
        <div className="alert alert-warning">
          {view.outside} farmer{view.outside === 1 ? " has" : "s have"} coordinates outside Limpopo, which is
          probably a typing mistake (a missing minus sign on the latitude is the usual cause).
          They're left off the map.
        </div>
      )}

      <FarmMap farmers={view.mappable} />
    </>
  );
}
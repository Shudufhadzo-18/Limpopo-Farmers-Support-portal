import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { farmerApi } from "../../api/farmerApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import DistrictSelect from "../../componets/forms/DistrictSelect";
import FarmerSelect from "../../componets/forms/FarmerSelect";
import VisitForm from "../../componets/forms/VisitForm";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import StatusBadge from "../../componets/common/StatusBadge";


export default function LogVisitPage() {
  const [params] = useSearchParams();
  
  const presetId = Number(params.get("farmerId"));

  return (
    <>
      <h1 className="page-title">Log a Visit</h1>
      {presetId ? <PresetFarmer farmerId={presetId} /> : <PickFarmer />}
    </>
  );
}

function PresetFarmer({ farmerId }: { farmerId: number }) {
  const { data: farmer, loading, error } = useAsyncData(() => farmerApi.getById(farmerId));

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!farmer) return null;

  return (
    <section className="card">
      <div className="page-header">
        <h2>{farmer.fullName}</h2>
        <StatusBadge status={farmer.status} />
      </div>
      <p className="muted">
        {farmer.registrationNumber} · {farmer.districtName}, {farmer.ward}
      </p>
      <p><Link to="/officer/visits/new">Choose a different farmer</Link></p>

      <VisitForm farmerId={farmer.id} />
    </section>
  );
}

function PickFarmer() {
  const [districtId, setDistrictId] = useState("");
  const [farmerId, setFarmerId] = useState("");

  const handleDistrictChange = (value: string) => {
    setDistrictId(value);
    // The old farmer belongs to the old district, so clear the selection.
    setFarmerId("");
  };

  return (
    <section className="card">
      <div className="field-grid">
        <div className="field">
          <label htmlFor="visitDistrict">District</label>
          <DistrictSelect id="visitDistrict" value={districtId} onChange={handleDistrictChange} />
        </div>

        <div className="field">
          <label htmlFor="visitFarmer">Farmer</label>
          {districtId ? (
            <FarmerSelect key={districtId} id="visitFarmer"
              districtId={Number(districtId)} value={farmerId} onChange={setFarmerId} />
          ) : (
            <select id="visitFarmer" disabled>
              <option>Select a district first</option>
            </select>
          )}
        </div>
      </div>


      {farmerId && <VisitForm key={farmerId} farmerId={Number(farmerId)} />}
    </section>
  );
}
import { useState, type ChangeEvent, type FormEvent } from "react";
import { farmerApi } from "../../api/farmerApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../../componets/common/LoadingSpinner";
import ErrorMessage from "../../componets/common/ErrorMessage";
import StatusBadge from "../../componets/common/StatusBadge";
import FarmProduceForm from "../../componets/forms/FarmProduceForm";
import { humanize } from "../../utils/format";
import type { FarmerResponseDto, NewFarmProduceDto } from "../../types/farmer.types";
import FarmerDocuments from "../../componets/documents/FarmerDocuments";

export default function MyProfilePage() {
  const { data: profile, setData: setProfile, loading, error } =
    useAsyncData(() => farmerApi.getMyProfile());

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!profile) return null;

  
  return <ProfileDetails profile={profile} onChange={setProfile} />;
}

function ProfileDetails({
  profile,
  onChange,
}: {
  profile: FarmerResponseDto;
  onChange: (updated: FarmerResponseDto) => void;
}) {
  
  const [form, setForm] = useState({
    address: profile.address,
    farmSizeHectares: String(profile.farmSizeHectares),
    latitude: profile.latitude?.toString() ?? "",
    longitude: profile.longitude?.toString() ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSaved(false); // editing again means the "Saved" message is out of date
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError("");
    setSaving(true);
    try {
      const updated = await farmerApi.updateMyProfile({
        address: form.address,
        farmSizeHectares: Number(form.farmSizeHectares),
        // Empty becomes null, never 0. Number("") is 0, which is a real place off Africa's coast.
        latitude: form.latitude === "" ? null : Number(form.latitude),
        longitude: form.longitude === "" ? null : Number(form.longitude),
      });
      onChange(updated);
      setSaved(true);
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddProduce = async (dto: NewFarmProduceDto) => {
    const added = await farmerApi.addProduce(profile.id, dto);
    // The API returns the new row, so we append it locally instead of
    // refetching the whole profile. Errors are thrown up to FarmProduceForm to display.
    onChange({ ...profile, produce: [...profile.produce, added] });
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <StatusBadge status={profile.status} />
      </div>

      {/* {profile.status === "PendingVerification" && (
        <div className="alert alert-warning">
          Your registration is awaiting verification by an extension officer.
          You can update your details, but you can't apply for a grant until
          you are verified.
        </div>
      )} */}
      {profile.status === "PendingVerification" && (
  <div className="alert alert-warning">
    Your registration is awaiting verification. Upload your ID copy and proof
    of land rights below so an extension officer can verify you. You can't
    apply for a grant until you are verified.
  </div>
)}

      {/* Read-only: these can't be changed by the farmer, matching the backend's FarmerUpdateDto */}
      <section className="card">
        <h2>Registration details</h2>
        <dl className="detail-list">
          <div><dt>Registration number</dt><dd>{profile.registrationNumber}</dd></div>
          <div><dt>Full name</dt><dd>{profile.fullName}</dd></div>
          <div><dt>ID number</dt><dd>{profile.idNumber}</dd></div>
          <div><dt>District</dt><dd>{profile.districtName}</dd></div>
          <div><dt>Ward</dt><dd>{profile.ward}</dd></div>
          <div><dt>Land tenure</dt><dd>{humanize(profile.landTenure)}</dd></div>
        </dl>
      </section>

      <section className="card">
        <h2>Farm details</h2>
        {saveError && <div className="alert alert-error">{saveError}</div>}
        {saved && <div className="alert alert-success">Your details were saved.</div>}

        <form onSubmit={handleSave}>
          <div className="field-grid">
            <div className="field full">
              <label htmlFor="address">Farm address</label>
              <input id="address" name="address" required
                value={form.address} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="farmSizeHectares">Farm size (hectares)</label>
              <input id="farmSizeHectares" name="farmSizeHectares" type="number"
                required min="0.01" step="0.01"
                value={form.farmSizeHectares} onChange={handleChange} />
            </div>
            <div className="field" />
            <div className="field">
              <label htmlFor="latitude">Latitude</label>
              <input id="latitude" name="latitude" type="number" step="any"
                min="-90" max="90" value={form.latitude} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="longitude">Longitude</label>
              <input id="longitude" name="longitude" type="number" step="any"
                min="-180" max="180" value={form.longitude} onChange={handleChange} />
            </div>
          </div>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Crops and livestock</h2>
        {profile.produce.length === 0 ? (
          <p className="muted">Nothing recorded yet. Add what you farm below.</p>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Type</th><th>Name</th><th>Quantity / area</th></tr>
            </thead>
            <tbody>
              {profile.produce.map((p) => (
                <tr key={p.id}>
                  <td>{p.type}</td>
                  <td>{p.name}</td>
                  <td>{p.quantityOrArea}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <h3>Add produce</h3>
        <FarmProduceForm onAdd={handleAddProduce} />
      </section>

      <section className="card">
        <h2>Documents</h2>

        <FarmerDocuments mode="manage" canDelete={profile.status === "PendingVerification"} />
      </section>

    </>
  );
}
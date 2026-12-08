import { farmerApi } from "../../api/farmerApi";
import { useAsyncData } from "../../hooks/useAsyncData";

interface Props {
  id: string;
  districtId: number;
  value: string;
  onChange: (farmerId: string) => void;
}

export default function FarmerSelect({ id, districtId, value, onChange }: Props) {
  const { data: farmers, loading, error } = useAsyncData(() => farmerApi.getByDistrict(districtId));

  if (error) return <div className="alert alert-error">{error}</div>;
  if (loading) return <select id={id} disabled><option>Loading farmers...</option></select>;
  if (!farmers || farmers.length === 0) {
    return <select id={id} disabled><option>No farmers registered in this district</option></select>;
  }

  return (
    <select id={id} value={value} required onChange={(e) => onChange(e.target.value)}>
      <option value="">Select a farmer</option>
      {farmers.map((f) => (
        <option key={f.id} value={f.id}>{f.fullName} ({f.registrationNumber})</option>
      ))}
    </select>
  );
}
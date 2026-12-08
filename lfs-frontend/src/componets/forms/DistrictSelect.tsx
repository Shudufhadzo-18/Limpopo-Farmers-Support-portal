import { districtApi } from "../../api/districtApi";
import { useAsyncData } from "../../hooks/useAsyncData";

interface Props {
  id: string;
  value: string;
  onChange: (districtId: string) => void;
}

export default function DistrictSelect({ id, value, onChange }: Props) {
  const { data: districts, loading, error } = useAsyncData(() => districtApi.getAll());

  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
      disabled={loading || !!error}>
      <option value="">
        {loading ? "Loading..." : error ? "Could not load districts" : "Select a district"}
      </option>
      {districts?.map((d) => (
        <option key={d.id} value={d.id}>{d.name}</option>
      ))}
    </select>
  );
}
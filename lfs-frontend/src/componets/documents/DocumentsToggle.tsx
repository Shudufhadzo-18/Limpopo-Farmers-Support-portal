import { useState } from "react";
import FarmerDocuments from "./FarmerDocuments";


export default function DocumentsToggle({ farmerId }: { farmerId: number }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="link-button" onClick={() => setOpen((o) => !o)}>
        {open ? "Hide documents" : "View documents"}
      </button>
      {open && <FarmerDocuments mode="view" farmerId={farmerId} />}
    </>
  );
}
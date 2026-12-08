import { useState, type FormEvent } from "react";
import { documentApi } from "../../api/documentApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { useAsyncData } from "../../hooks/useAsyncData";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import { openDocument } from "../../utils/openDocument";
import { formatDate, formatFileSize, humanize } from "../../utils/format";
import type { FarmerDocumentDto } from "../../types/document.types";
import type { FarmerDocumentType } from "../../types/enums";

type Props =
  | { mode: "manage"; canDelete: boolean }
  | { mode: "view"; farmerId: number };

const REQUIRED: FarmerDocumentType[] = ["IdCopy", "ProofOfLandRights"];
const TYPE_OPTIONS: FarmerDocumentType[] = ["IdCopy", "ProofOfLandRights", "Other"];
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];

export default function FarmerDocuments(props: Props) {
  const { data: documents, setData, loading, error } = useAsyncData(() =>
    props.mode === "manage" ? documentApi.getMine() : documentApi.getByFarmer(props.farmerId)
  );

  const [docType, setDocType] = useState<FarmerDocumentType>("IdCopy");
  const [file, setFile] = useState<File | null>(null);
  // Changing the key remounts the file input, which is the reliable way to clear it.
  const [inputKey, setInputKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const list = documents ?? [];

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setActionError("");

    
    const extension = /\.[^.]+$/.exec(file.name)?.[0].toLowerCase() ?? "";
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setActionError("Only PDF, JPG and PNG files are accepted.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setActionError("That file is too large. The maximum size is 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const created = await documentApi.upload(docType, file);
      setData((prev) => [created, ...(prev ?? [])]);
      setFile(null);
      setInputKey((k) => k + 1);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleOpen = async (doc: FarmerDocumentDto) => {
    setActionError("");
    setBusyId(doc.id);
    try {
      await openDocument(doc);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (doc: FarmerDocumentDto) => {
    if (!window.confirm(`Delete "${doc.originalFileName}"?`)) return;
    setActionError("");
    setBusyId(doc.id);
    try {
      await documentApi.remove(doc.id);
      setData((prev) => (prev ?? []).filter((d) => d.id !== doc.id));
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
     
      <ul className="requirements">
        {REQUIRED.map((type) => {
          const have = list.some((d) => d.docType === type);
          return (
            <li key={type} className={have ? "req-ok" : "req-missing"}>
              {have ? "✓" : "✗"} {humanize(type)}
            </li>
          );
        })}
      </ul>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {list.length === 0 ? (
        <p className="muted">No documents uploaded yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Type</th><th>File</th><th>Size</th><th>Uploaded</th><th /></tr>
          </thead>
          <tbody>
            {list.map((doc) => (
              <tr key={doc.id}>
                <td>{humanize(doc.docType)}</td>
                <td className="file-name">{doc.originalFileName}</td>
                <td>{formatFileSize(doc.sizeBytes)}</td>
                <td>{formatDate(doc.uploadedAt)}</td>
                <td className="row-actions">
                  <button type="button" className="link-button"
                    disabled={busyId === doc.id} onClick={() => handleOpen(doc)}>View</button>
                  {props.mode === "manage" && props.canDelete && (
                    <button type="button" className="link-button danger"
                      disabled={busyId === doc.id} onClick={() => handleDelete(doc)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {props.mode === "manage" && (
        <form className="upload-row" onSubmit={handleUpload}>
          <div className="field">
            <label htmlFor="docType">Document type</label>
            <select id="docType" value={docType}
              onChange={(e) => setDocType(e.target.value as FarmerDocumentType)}>
              {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="docFile">File (PDF, JPG or PNG, up to 5 MB)</label>
            <input key={inputKey} id="docFile" type="file" required
              accept={ALLOWED_EXTENSIONS.join(",")}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <button className="btn" type="submit" disabled={uploading || !file}>
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </form>
      )}
    </div>
  );
}
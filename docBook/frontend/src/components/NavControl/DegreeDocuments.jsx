import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { Divider } from "@astryxdesign/core/Divider";
import { FileInput } from "@astryxdesign/core/FileInput";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { FileImage, FileText, GraduationCap } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { ACCEPT, KINDS, MAX_BYTES, fileProblem, uploadDegree } from "../../lib/degreeFiles";

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem("jwtToken")}` });
const formatSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
const formatDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function DocumentRow({ kind, title, hint, doc, onChanged }) {
  const { url } = useContext(UserContext);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);

  const upload = async (picked) => {
    setFile(picked);
    setError("");
    if (!picked) return;
    const problem = fileProblem(picked);
    if (problem) return setError(problem);
    setBusy("upload");
    try {
      onChanged(kind, await uploadDegree(url, kind, picked));
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.msg || "Couldn't upload the file. Please try again.");
    } finally {
      setBusy("");
    }
  };

  // Files need the sign-in token, so fetch the file and open it from memory.
  const view = async () => {
    const tab = window.open("", "_blank"); // opened now, while the click still counts, so it isn't blocked
    setBusy("view");
    setError("");
    try {
      const { data } = await axios.get(`${url}/api/doctor/documents/${kind}`, { headers: authHeaders(), responseType: "blob" });
      const objectUrl = URL.createObjectURL(data);
      if (tab) tab.location.href = objectUrl;
      else window.location.href = objectUrl;
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch {
      tab?.close();
      setError("Couldn't open the file. Please try again.");
    } finally {
      setBusy("");
    }
  };

  return (
    <VStack gap={3}>
      <VStack gap={0.5}>
        <Text weight="semibold">{title}</Text>
        <Text type="supporting" color="secondary">
          {hint}
        </Text>
      </VStack>
      {doc && (
        <HStack gap={3} align="center" padding={3} wrap="wrap" className="rounded-md border border-border bg-body">
          <Icon icon={doc.mimeType === "application/pdf" ? FileText : FileImage} color="accent" />
          <VStack gap={0} className="min-w-0 flex-1">
            <Text weight="medium" maxLines={1}>
              {doc.filename}
            </Text>
            <Text type="supporting" color="secondary">
              {formatSize(doc.size)} · uploaded {formatDate(doc.uploadedAt)}
            </Text>
          </VStack>
          <Button label="View" size="sm" onClick={view} isLoading={busy === "view"} />
        </HStack>
      )}
      <FileInput
        label={doc ? `Replace ${kind.toUpperCase()} certificate` : `Upload ${kind.toUpperCase()} certificate`}
        isLabelHidden={!doc}
        isRequired={!doc}
        mode="input"
        accept={ACCEPT}
        maxSize={MAX_BYTES}
        placeholder="Choose a PDF or JPG/JPEG, up to 5 MB"
        value={file}
        onChange={upload}
        isLoading={busy === "upload"}
        isDisabled={!!busy}
        status={error ? { type: "error", message: error } : undefined}
      />
    </VStack>
  );
}

// The doctor's UG and PG degree certificates. Private: only the doctor can see them.
// Both are required; onChange reports which are on file.
export default function DegreeDocuments({ onChange }) {
  const { url } = useContext(UserContext);
  const [docs, setDocs] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${url}/api/doctor/documents`, { headers: authHeaders() })
      .then(({ data }) => setDocs(Object.fromEntries(data.documents.map((d) => [d.kind, d]))))
      .catch(() => {
        setDocs({});
        setError("Couldn't load your certificates. Refresh to try again.");
      });
  }, [url]);

  const changed = useCallback(
    (kind, doc) => {
      setDocs((d) => ({ ...d, [kind]: doc }));
      onChange?.(kind, !!doc);
    },
    [onChange]
  );

  return (
    <Card padding={6}>
      <VStack gap={5}>
        <HStack gap={3} align="center">
          <HStack justify="center" align="center" className="size-11 shrink-0 rounded-md bg-accent-muted">
            <Icon icon={GraduationCap} color="accent" />
          </HStack>
          <VStack gap={0.5}>
            <Heading level={2}>Degree certificates</Heading>
            <Text type="supporting" color="secondary">
              Both are required: you&apos;re listed for patients only once they&apos;re uploaded. PDF or JPG/JPEG, up to 5
              MB each. Only you can see them.
            </Text>
          </VStack>
        </HStack>
        {error && <Banner status="error" title={error} />}
        {docs === null ? (
          <Skeleton width="100%" height={120} radius={4} />
        ) : (
          KINDS.map((k, i) => (
            <VStack key={k.kind} gap={5}>
              {i > 0 && <Divider />}
              <DocumentRow {...k} doc={docs[k.kind]} onChanged={changed} />
            </VStack>
          ))
        )}
      </VStack>
    </Card>
  );
}

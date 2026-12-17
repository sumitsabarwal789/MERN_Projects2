import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Banner } from "@astryxdesign/core/Banner";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { List, ListItem } from "@astryxdesign/core/List";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Check, ChevronRight, FileText, Inbox, ShieldAlert, X } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";

const auth = () => ({ Authorization: `Bearer ${localStorage.getItem("jwtToken")}` });
const rupees = (n) => (n != null ? `₹${Number(n).toLocaleString("en-IN")}` : "–");
const when = (d) =>
  d ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(d)) : "–";

const TABS = [
  { value: "pending", label: "Waiting for review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];
const STATUS = {
  pending: { variant: "warning", label: "Waiting for review" },
  approved: { variant: "success", label: "Approved" },
  rejected: { variant: "error", label: "Rejected" },
};
const DEGREES = [
  { kind: "ug", label: "UG degree" },
  { kind: "pg", label: "PG degree" },
];

// One certificate: its file name and a button that opens it in a new tab.
function Certificate({ doctorId, kind, label, file }) {
  const { url } = useContext(UserContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // The file needs the sign-in token, so fetch it and open it from memory.
  const view = async () => {
    const tab = window.open("", "_blank"); // opened during the click, so it isn't blocked
    setBusy(true);
    setError("");
    try {
      const { data } = await axios.get(`${url}/api/admin/doctors/${doctorId}/documents/${kind}`, {
        headers: auth(),
        responseType: "blob",
      });
      const objectUrl = URL.createObjectURL(data);
      if (tab) tab.location.href = objectUrl;
      else window.location.href = objectUrl;
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch {
      tab?.close();
      setError("Couldn't open the file. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <HStack gap={3} align="center" padding={3} className="rounded-md border border-border bg-body">
      <Icon icon={FileText} color={file ? "accent" : "secondary"} />
      <VStack gap={0} className="min-w-0 flex-1">
        <Text weight="medium">{label}</Text>
        <Text type="supporting" color={error ? "primary" : "secondary"} maxLines={1}>
          {error || (file ? `${file.filename} · ${Math.max(1, Math.round(file.size / 1024))} KB` : "Not uploaded")}
        </Text>
      </VStack>
      {file && <Button label="View" size="sm" onClick={view} isLoading={busy} />}
    </HStack>
  );
}

function RequestDetail({ doctor, onReviewed }) {
  const { url } = useContext(UserContext);
  const [isRejecting, setIsRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const review = async (decision) => {
    setError("");
    if (decision === "reject" && note.trim().length < 5) return setError("Tell the doctor why, so they can fix it.");
    setSaving(decision);
    try {
      const { data } = await axios.post(
        `${url}/api/admin/doctors/${doctor.id}/review`,
        decision === "reject" ? { decision, note: note.trim() } : { decision },
        { headers: auth() }
      );
      setIsRejecting(false);
      setNote("");
      onReviewed(data.doctor);
    } catch (err) {
      setError(err.response?.data?.msg || "Couldn't save the decision. Try again.");
    } finally {
      setSaving("");
    }
  };

  const status = STATUS[doctor.approval];

  return (
    <Card padding={6}>
      <VStack gap={6}>
        <HStack gap={4} align="center" wrap="wrap">
          <Avatar name={doctor.name} size="lg" />
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Heading level={2} maxLines={1}>
              {doctor.name}
            </Heading>
            <Text type="supporting" weight="semibold" color="accent">
              {doctor.specialization || "No specialty yet"}
            </Text>
            <HStack gap={2} align="center">
              <StatusDot variant={status.variant} label={status.label} />
              <Text type="supporting" color="secondary">
                {status.label}
                {doctor.reviewedAt ? ` · ${when(doctor.reviewedAt)}` : ` · updated ${when(doctor.updatedAt)}`}
              </Text>
            </HStack>
          </VStack>
          <HStack gap={2} wrap="wrap">
            {doctor.doctorId && <Token label={doctor.doctorId} size="sm" />}
            {doctor.sampleId && <Token label={`From ${doctor.sampleId}`} size="sm" />}
          </HStack>
        </HStack>

        {doctor.approval === "rejected" && doctor.reviewNote && (
          <Banner status="error" title="Reason given to the doctor" description={doctor.reviewNote} />
        )}
        {doctor.missing.length > 0 && (
          <Banner
            status="warning"
            title="Profile not complete"
            description={`Still missing: ${doctor.missing.join(", ")}. It can't be approved until the doctor adds these.`}
          />
        )}

        <VStack gap={3}>
          <Heading level={3}>Details</Heading>
          <MetadataList columns={2}>
            <MetadataListItem label="Account">
              {doctor.account.name || "–"}
              {doctor.account.email ? ` (${doctor.account.email})` : ""}
            </MetadataListItem>
            <MetadataListItem label="Mobile">{doctor.phone || "–"}</MetadataListItem>
            <MetadataListItem label="Qualifications">{doctor.qualification || "–"}</MetadataListItem>
            <MetadataListItem label="Registration no.">{doctor.registrationNo || "–"}</MetadataListItem>
            <MetadataListItem label="Experience">
              {doctor.experienceYears != null ? `${doctor.experienceYears} years` : "–"}
            </MetadataListItem>
            <MetadataListItem label="Languages">{doctor.languages.length ? doctor.languages.join(", ") : "–"}</MetadataListItem>
            <MetadataListItem label="Video consultation fee">{rupees(doctor.onlineFee)}</MetadataListItem>
            <MetadataListItem label="Slots (IST)">{doctor.timings.length ? doctor.timings.join(", ") : "–"}</MetadataListItem>
          </MetadataList>
          {doctor.about && (
            <Text color="secondary" textWrap="pretty">
              {doctor.about}
            </Text>
          )}
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Degree certificates</Heading>
          {DEGREES.map((d) => (
            <Certificate key={d.kind} doctorId={doctor.id} kind={d.kind} label={d.label} file={doctor.degrees[d.kind]} />
          ))}
        </VStack>

        <VStack gap={3} padding={4} className="rounded-lg border border-border bg-body">
          <Heading level={3}>Decision</Heading>
          {isRejecting ? (
            <VStack gap={3}>
              <TextArea
                label="Why are you rejecting this request?"
                description="The doctor sees this on their profile, so say what to fix."
                value={note}
                onChange={setNote}
                isRequired
              />
              <HStack gap={2} wrap="wrap">
                <Button
                  label="Reject request"
                  variant="destructive"
                  icon={<Icon icon={X} />}
                  onClick={() => review("reject")}
                  isLoading={saving === "reject"}
                />
                <Button label="Cancel" variant="ghost" onClick={() => setIsRejecting(false)} />
              </HStack>
            </VStack>
          ) : (
            <HStack gap={2} wrap="wrap">
              {doctor.approval !== "approved" && (
                <Button
                  label="Approve"
                  variant="primary"
                  icon={<Icon icon={Check} />}
                  onClick={() => review("approve")}
                  isLoading={saving === "approve"}
                  isDisabled={!doctor.isReady}
                  disabledMessage="Needs every required detail and both certificates"
                />
              )}
              {doctor.approval !== "rejected" && (
                <Button
                  label={doctor.approval === "approved" ? "Withdraw approval" : "Reject"}
                  variant="secondary"
                  onClick={() => setIsRejecting(true)}
                />
              )}
            </HStack>
          )}
          {error && <Banner status="error" title={error} />}
          {!isRejecting && (
            <Text type="supporting" color="secondary">
              {doctor.approval === "approved"
                ? "Patients can find and book this doctor."
                : "Approving lists the doctor for patients straight away."}
            </Text>
          )}
        </VStack>
      </VStack>
    </Card>
  );
}

export default function AdminPanel() {
  const { url, email } = useContext(UserContext);
  const [status, setStatus] = useState("pending");
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState("");
  const [isForbidden, setIsForbidden] = useState(false);

  const [reloads, setReloads] = useState(0); // bumped after a decision, to fetch the lists again

  useEffect(() => {
    if (!email) return;
    let live = true;
    axios
      .get(`${url}/api/admin/doctors`, { params: { status }, headers: auth() })
      .then(({ data }) => {
        if (!live) return;
        setData(data);
        setError("");
        setSelectedId((id) => (data.doctors.some((d) => d.id === id) ? id : (data.doctors[0]?.id ?? null)));
      })
      .catch((err) => {
        if (!live) return;
        if ([401, 403].includes(err.response?.status)) setIsForbidden(true);
        else setError("Couldn't load doctor requests. Try again.");
        setData({ counts: {}, doctors: [] });
      });
    return () => {
      live = false;
    };
  }, [email, status, url, reloads]);

  if (!email || isForbidden) {
    return (
      <PageContainer>
        <Card padding={10}>
          <EmptyState
            icon={<Icon icon={ShieldAlert} />}
            title="Admins only"
            description={
              email
                ? "This account can't open the admin panel. If it should, sign out and sign in again."
                : "Sign in with an admin account to review doctor requests."
            }
            actions={!email && <Button label="Sign in" variant="primary" href="/SignIn" />}
          />
        </Card>
      </PageContainer>
    );
  }

  const doctors = data?.doctors ?? [];
  const selected = doctors.find((d) => d.id === selectedId);

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer>
        <PageHeader
          eyebrow="Admin"
          title="Doctor approvals"
          description="Check each doctor's details and degree certificates. Patients can book a doctor only after you approve them."
        />

        <TabList value={status} onChange={setStatus} hasDivider>
          {TABS.map((t) => (
            <Tab
              key={t.value}
              value={t.value}
              label={t.label}
              endContent={data?.counts?.[t.value] ? <Badge label={String(data.counts[t.value])} /> : null}
            />
          ))}
        </TabList>

        {error && <Banner status="error" title={error} />}

        {!data ? (
          <Skeleton width="100%" height={320} radius={4} />
        ) : doctors.length === 0 ? (
          <Card padding={10}>
            <EmptyState
              icon={<Icon icon={Inbox} />}
              title={status === "pending" ? "Nothing to review" : `No ${STATUS[status].label.toLowerCase()} doctors`}
              description={
                status === "pending"
                  ? "New doctor registrations appear here when they're submitted."
                  : "Doctors you review appear here."
              }
            />
          </Card>
        ) : (
          <VStack gap={5} className="lg:flex-row lg:items-start">
            <Card padding={2} className="lg:w-80 lg:shrink-0">
              <List density="balanced">
                {doctors.map((d) => (
                  <ListItem
                    key={d.id}
                    label={d.name}
                    description={d.specialization || (d.isReady ? "" : "Incomplete profile")}
                    startContent={<Avatar name={d.name} size="sm" />}
                    endContent={<Icon icon={ChevronRight} size="sm" color="secondary" />}
                    isSelected={d.id === selectedId}
                    onClick={() => setSelectedId(d.id)}
                  />
                ))}
              </List>
            </Card>
            <VStack className="min-w-0 flex-1">
              {selected && (
                <RequestDetail
                  key={selected.id}
                  doctor={selected}
                  onReviewed={() => setReloads((n) => n + 1)}
                />
              )}
            </VStack>
          </VStack>
        )}
      </PageContainer>
    </VStack>
  );
}

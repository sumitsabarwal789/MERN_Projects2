import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { Token } from "@astryxdesign/core/Token";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { TextInput } from "@astryxdesign/core/TextInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { CheckboxList, CheckboxListItem } from "@astryxdesign/core/CheckboxList";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { CalendarClock, Check, Copy, KeyRound, LogIn, Stethoscope, UserRound, Video } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";
import { parseISODate } from "../../lib/dates";
import { FileInput } from "@astryxdesign/core/FileInput";
import DegreeDocuments from "./DegreeDocuments";
import { ACCEPT, KINDS, MAX_BYTES, fileProblem, uploadDegree } from "../../lib/degreeFiles";
import { consultWindow, formatIST } from "../../lib/consultWindow";

const POLL_MS = 15_000;
const EMPTY_FORM = {
  fullName: "",
  phone: "",
  experienceYears: null,
  languagesText: "",
  about: "",
  specialization: "",
  qualification: "",
  registrationNo: "",
  onlineFee: null,
  timings: [],
};
// "Hindi, English" <-> ["Hindi", "English"]
const toLanguages = (text) => text.split(",").map((l) => l.trim()).filter(Boolean);
const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const authHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("jwtToken")}` } });

const formatDay = (date) =>
  date ? parseISODate(date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "No date";

// Registration form, also used to edit an existing profile.
function ProfileForm({ initial, slots, accountName, onSaved, onCancel }) {
  const { url } = useContext(UserContext);
  // Certificates are picked here only when registering; afterwards they're managed in their own card.
  const isNew = !initial;
  const [files, setFiles] = useState({ ug: null, pg: null });
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    ...initial,
    fullName: initial?.fullName || accountName || "",
    languagesText: (initial?.languages ?? []).join(", "),
  }));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const setField = (name) => (value) => setForm((f) => ({ ...f, [name]: value }));
  const statusFor = (field) => (errors[field] ? { type: "error", message: errors[field] } : undefined);

  // Every field but "About you" is required; check them here so the doctor sees all problems at once.
  const validate = () => {
    const found = {};
    if (form.fullName.trim().length < 3) found.fullName = "Enter your full name";
    if (!/^[6-9]\d{9}$/.test(form.phone)) found.phone = "Enter a 10-digit mobile number";
    if (form.experienceYears == null || form.experienceYears === "") found.experienceYears = "Enter your years of experience";
    if (toLanguages(form.languagesText).length === 0) found.languagesText = "Add at least one language you consult in";
    if (form.specialization.trim().length < 2) found.specialization = "Enter your specialty";
    if (form.qualification.trim().length < 2) found.qualification = "Enter your qualifications";
    if (form.registrationNo.trim().length < 3) found.registrationNo = "Enter your medical registration number";
    if (form.onlineFee == null || form.onlineFee === "") found.onlineFee = "Enter your video consultation fee";
    if (form.timings.length === 0) found.timings = "Pick at least one time slot";
    if (isNew) {
      for (const { kind } of KINDS) {
        const problem = fileProblem(files[kind]);
        if (problem) found[kind] = problem;
      }
    }
    return found;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setError("Fill in the highlighted fields. Only “About you” is optional.");
      return;
    }
    setSaving(true);
    try {
      const { languagesText, ...rest } = form;
      const { data } = await axios.put(
        `${url}/api/doctor/profile`,
        { ...rest, languages: toLanguages(languagesText) },
        authHeaders()
      );
      let profile = data.profile;
      if (isNew) {
        // The profile exists now; upload both certificates. A failed upload can be retried
        // from the certificates card, and the doctor isn't listed until both are in.
        const degrees = { ...profile.degrees };
        const failed = [];
        for (const { kind } of KINDS) {
          try {
            await uploadDegree(url, kind, files[kind]);
            degrees[kind] = true;
          } catch {
            failed.push(kind.toUpperCase());
          }
        }
        profile = { ...profile, degrees };
        if (failed.length) {
          onSaved(profile, `Your profile is saved, but the ${failed.join(" and ")} certificate didn't upload. Upload it below to be listed.`);
          return;
        }
      }
      onSaved(profile);
    } catch (err) {
      const fieldErrors = err.response?.data?.errors;
      if (Array.isArray(fieldErrors)) {
        // The languages field is typed as one line of text.
        setErrors(Object.fromEntries(fieldErrors.map((f) => [f.field === "languages" ? "languagesText" : f.field, f.message])));
      }
      setError(err.response?.data?.msg || "Couldn't save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding={8} elevation="med">
      <form onSubmit={submit} noValidate>
        <VStack gap={5}>
          <VStack gap={1}>
            <Heading level={2}>{initial ? "Edit your doctor profile" : "Register for online consultations"}</Heading>
            <Text type="supporting" color="secondary">
              Patients see this on the online doctors list and book video consultations with you. You&apos;ll be listed
              as soon as you save.
            </Text>
          </VStack>
          <Heading level={3}>About you</Heading>
          <Grid columns={{ minWidth: 220, repeat: "fit" }} gap={4}>
            <TextInput
              label="Full name"
              description='Shown to patients as "Dr." followed by this name.'
              autoComplete="name"
              value={form.fullName}
              onChange={setField("fullName")}
              isRequired
              status={statusFor("fullName")}
            />
            <TextInput
              label="Mobile number"
              description="For DocBook to reach you. Never shown to patients."
              type="tel"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={form.phone}
              onChange={(v) => setField("phone")(v.replace(/\D/g, "").slice(-10))}
              isRequired
              status={statusFor("phone")}
            />
            <NumberInput
              label="Years of experience"
              placeholder="8"
              min={0}
              max={70}
              value={form.experienceYears}
              onChange={setField("experienceYears")}
              isRequired
              status={statusFor("experienceYears")}
            />
            <TextInput
              label="Languages you consult in"
              description="Separate them with commas."
              placeholder="English, Hindi"
              value={form.languagesText}
              onChange={setField("languagesText")}
              isRequired
              status={statusFor("languagesText")}
            />
          </Grid>
          <TextArea
            label="About you"
            description="A few lines patients read before booking: your focus, what you treat, how you work."
            rows={3}
            maxLength={500}
            value={form.about}
            onChange={setField("about")}
            isOptional
            status={statusFor("about")}
          />
          <Divider />
          <Heading level={3}>Practice</Heading>
          <Grid columns={{ minWidth: 220, repeat: "fit" }} gap={4}>
            <TextInput
              label="Specialty"
              placeholder="Dermatologist"
              value={form.specialization}
              onChange={setField("specialization")}
              isRequired
              status={statusFor("specialization")}
            />
            <TextInput
              label="Qualifications"
              placeholder="MBBS, MD (Dermatology)"
              value={form.qualification}
              onChange={setField("qualification")}
              isRequired
              status={statusFor("qualification")}
            />
            <TextInput
              label="Medical registration number"
              placeholder="MCI-123456"
              value={form.registrationNo}
              onChange={setField("registrationNo")}
              isRequired
              status={statusFor("registrationNo")}
            />
            <NumberInput
              label="Video consultation fee (₹)"
              placeholder="500"
              min={100}
              max={10000}
              value={form.onlineFee}
              onChange={setField("onlineFee")}
              isRequired
              status={statusFor("onlineFee")}
            />
          </Grid>
          {isNew && (
            <>
              <Divider />
              <VStack gap={1}>
                <Heading level={3}>Degree certificates</Heading>
                <Text type="supporting" color="secondary">
                  PDF or JPG/JPEG, up to 5 MB each. Only you can see them; they aren&apos;t shown to patients.
                </Text>
              </VStack>
              <Grid columns={{ minWidth: 220, repeat: "fit" }} gap={4}>
                {KINDS.map(({ kind, title, hint }) => (
                  <FileInput
                    key={kind}
                    label={title}
                    description={hint}
                    mode="input"
                    accept={ACCEPT}
                    maxSize={MAX_BYTES}
                    placeholder="Choose a PDF or JPG/JPEG"
                    value={files[kind]}
                    onChange={(f) => setFiles((x) => ({ ...x, [kind]: Array.isArray(f) ? f[0] ?? null : f }))}
                    isRequired
                    status={statusFor(kind)}
                  />
                ))}
              </Grid>
              <Divider />
            </>
          )}
          <CheckboxList
            label="When you're available (IST)"
            description="Patients pick one of these slots, and the call can only take place during it."
            value={form.timings}
            onChange={setField("timings")}
            isRequired
            status={statusFor("timings")}
          >
            {slots.map((s) => (
              <CheckboxListItem key={s} value={s} label={s} />
            ))}
          </CheckboxList>
          {error && <Banner status="error" title={error} />}
          <HStack gap={3} justify="end" wrap="wrap">
            {onCancel && <Button label="Cancel" variant="ghost" onClick={onCancel} />}
            <Button label={initial ? "Save changes" : "Register as a doctor"} type="submit" variant="primary" isLoading={saving} />
          </HStack>
        </VStack>
      </form>
    </Card>
  );
}

// Register by claiming an existing sample doctor id (SD-…). Nothing else is needed now.
function ClaimSampleDoctor({ onSaved }) {
  const { url } = useContext(UserContext);
  const [sampleId, setSampleId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const claim = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^SD-\d{4}$/i.test(sampleId.trim())) return setError("Enter your doctor ID, like SD-0001.");
    setSaving(true);
    try {
      const { data } = await axios.post(`${url}/api/doctor/profile/claim`, { sampleId: sampleId.trim() }, authHeaders());
      onSaved(data.profile);
    } catch (err) {
      setError(err.response?.data?.msg || "Couldn't register you. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding={6} className="surface-glass">
      <form onSubmit={claim} noValidate>
        <VStack gap={4}>
          <VStack gap={1}>
            <Heading level={2}>Already listed on DocBook?</Heading>
            <Text type="supporting" color="secondary">
              If DocBook has given you a doctor ID (it starts with SD-), register with it. Your details are copied from
              your existing listing, and you can add anything missing afterwards.
            </Text>
          </VStack>
          <HStack gap={3} align="end" wrap="wrap">
            <VStack className="min-w-56 flex-1">
              <TextInput
                label="Your doctor ID"
                placeholder="SD-0001"
                value={sampleId}
                onChange={(v) => setSampleId(v.toUpperCase())}
                status={error ? { type: "error", message: error } : undefined}
              />
            </VStack>
            <Button label="Register with this ID" type="submit" variant="primary" isLoading={saving} />
          </HStack>
        </VStack>
      </form>
    </Card>
  );
}

function ProfileSummary({ profile, onEdit, onToggleActive, isToggling }) {
  const hasDegrees = !!(profile.degrees?.ug && profile.degrees?.pg);
  const missing = profile.missing ?? [];
  const isComplete = missing.length === 0;
  const approval = profile.approval || "pending";
  const isApproved = approval === "approved";
  const isSubmitted = hasDegrees && isComplete; // ready for an admin to review
  const isListed = profile.isActive && isSubmitted && isApproved;
  // The first thing standing between the doctor and being listed.
  const status = isListed
    ? { variant: "success", label: "Listed", text: "Approved and listed for patients to book" }
    : !isComplete
      ? { variant: "warning", label: "Not listed yet", text: "Not listed yet: complete your profile" }
      : !hasDegrees
        ? { variant: "warning", label: "Not listed yet", text: "Not listed yet: upload both degree certificates below" }
        : approval === "rejected"
          ? { variant: "error", label: "Not approved", text: "Not approved: see the reason below" }
          : approval === "pending"
            ? { variant: "warning", label: "Waiting for approval", text: "Waiting for an admin to check your details and certificates" }
            : { variant: "neutral", label: "Paused", text: "Hidden from patients; new bookings are paused" };
  return (
    <Card padding={6}>
      <VStack gap={5}>
        <HStack gap={3} align="center" justify="between" wrap="wrap">
          <HStack gap={3} align="center">
            <HStack justify="center" align="center" className="size-11 shrink-0 rounded-md bg-accent-muted">
              <Icon icon={Stethoscope} color="accent" />
            </HStack>
            <VStack gap={0.5}>
              <Heading level={2}>Your doctor profile</Heading>
              <HStack gap={2} align="center">
                <StatusDot variant={status.variant} label={status.label} />
                <Text type="supporting" color="secondary">
                  {status.text}
                </Text>
              </HStack>
            </VStack>
          </HStack>
          <HStack gap={2}>
            <Button
              label={profile.isActive ? "Pause bookings" : "Resume bookings"}
              variant="ghost"
              size="sm"
              onClick={onToggleActive}
              isLoading={isToggling}
            />
            <Button label="Edit profile" size="sm" onClick={onEdit} />
          </HStack>
        </HStack>
        {profile.doctorId && (
          <HStack gap={3} align="center" padding={3} className="rounded-md border border-border bg-body">
            <VStack gap={0} className="flex-1">
              <Text type="label" color="secondary">
                Your doctor ID
              </Text>
              <Text size="xl" weight="semibold" color="accent" className="font-mono tracking-wider">
                {profile.doctorId}
              </Text>
            </VStack>
            <Text type="supporting" color="secondary" className="max-w-56">
              Unique to you. Quote it when you contact DocBook support.
            </Text>
          </HStack>
        )}
        <MetadataList columns={2}>
          <MetadataListItem label="Name shown to patients">Dr. {profile.fullName || "–"}</MetadataListItem>
          <MetadataListItem label="Mobile (private)">{profile.phone || "–"}</MetadataListItem>
          <MetadataListItem label="Experience">
            {profile.experienceYears != null ? `${profile.experienceYears} years` : "–"}
          </MetadataListItem>
          <MetadataListItem label="Languages">{profile.languages?.length ? profile.languages.join(", ") : "–"}</MetadataListItem>
          <MetadataListItem label="Specialty">{profile.specialization || "–"}</MetadataListItem>
          <MetadataListItem label="Qualifications">{profile.qualification || "–"}</MetadataListItem>
          <MetadataListItem label="Registration no.">{profile.registrationNo || "–"}</MetadataListItem>
          <MetadataListItem label="Video consultation fee">
            {profile.onlineFee != null ? rupees(profile.onlineFee) : "–"}
          </MetadataListItem>
          {profile.sampleId && <MetadataListItem label="Registered with">{profile.sampleId}</MetadataListItem>}
        </MetadataList>
        {profile.about && (
          <Text color="secondary" textWrap="pretty">
            {profile.about}
          </Text>
        )}
        {isSubmitted && approval === "pending" && (
          <Banner
            status="info"
            title="Waiting for approval"
            description="An admin is checking your details and degree certificates. Patients can book you once you're approved. Changing your name, specialty, qualifications or registration number, or replacing a certificate, sends your profile for review again."
          />
        )}
        {approval === "rejected" && (
          <Banner
            status="error"
            title="Your request wasn't approved"
            description={`${profile.reviewNote ? `Reason: ${profile.reviewNote} ` : ""}Edit your profile or replace a certificate to send it for review again.`}
          />
        )}
        {!isComplete && (
          <Banner
            status="warning"
            title="Complete your profile to be listed for patients"
            description={`Still needed: ${missing.join(", ")}. Choose Edit profile to add them.`}
          />
        )}
        <HStack gap={2} wrap="wrap" align="center">
          <Text type="label" color="secondary">
            Slots (IST)
          </Text>
          {profile.timings?.length ? (
            profile.timings.map((t) => <Token key={t} label={t} size="sm" />)
          ) : (
            <Text type="supporting" color="secondary">
              None chosen yet
            </Text>
          )}
        </HStack>
      </VStack>
    </Card>
  );
}

// One booked consultation. During the slot, once the patient opens their room,
// the room key appears here with a button to join.
function ConsultationRow({ c }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const live = c.status === "open";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the key is on screen to copy by hand */
    }
  };

  return (
    <Card padding={5} className={live ? "ring-accent-soft" : ""}>
      <VStack gap={4}>
        <HStack gap={3} align="center" justify="between" wrap="wrap">
          <VStack gap={1}>
            <HStack gap={2} align="center">
              <Icon icon={UserRound} size="sm" color="secondary" />
              <Text weight="semibold">{c.patientName || "Patient"}</Text>
              {c.patientAge != null && (
                <Text type="supporting" color="secondary">
                  {c.patientAge} yrs
                </Text>
              )}
            </HStack>
            <HStack gap={2} align="center">
              <Icon icon={CalendarClock} size="sm" color="secondary" />
              <Text type="supporting" color="secondary">
                {formatDay(c.date)}, {c.time || "no slot"} (IST)
              </Text>
            </HStack>
          </VStack>
          {live && (
            <HStack gap={2} align="center">
              <StatusDot variant="success" label="In progress" isPulsing />
              <Text type="supporting" weight="medium">
                Slot in progress
              </Text>
            </HStack>
          )}
        </HStack>

        {live && c.roomCode && (
          <HStack gap={3} align="center" padding={3} wrap="wrap" className="rounded-md border border-border bg-body">
            <Icon icon={KeyRound} size="sm" color="accent" />
            <VStack gap={0} className="min-w-0 flex-1">
              <Text type="label" color="secondary">
                Room key
              </Text>
              <Text size="xl" weight="semibold" color="accent" className="truncate font-mono tracking-wider">
                {c.roomCode}
              </Text>
            </VStack>
            <Button label={copied ? "Copied" : "Copy"} size="sm" variant="ghost" icon={<Icon icon={copied ? Check : Copy} />} onClick={copy} />
            <Button
              label="Join room"
              variant="primary"
              icon={<Icon icon={Video} />}
              onClick={() => navigate(`/room/${c.roomCode}`, { state: { role: "doctor" } })}
            />
          </HStack>
        )}
        {live && !c.roomCode && (
          <Text type="supporting" color="secondary">
            Waiting for the patient to open their room. The key will appear here automatically.
          </Text>
        )}
        {c.status === "early" && (
          <Text type="supporting" color="secondary">
            The room key appears here once the slot starts at {formatIST(consultWindow(c.date, c.time).startsAt)} (IST) and
            the patient opens their room.
          </Text>
        )}
      </VStack>
    </Card>
  );
}

function Consultations() {
  const { url } = useContext(UserContext);
  const [state, setState] = useState({ loading: true, list: [], error: "" });

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get(`${url}/api/doctor/consultations`, authHeaders());
      setState({ loading: false, list: data.consultations ?? [], error: "" });
    } catch {
      setState((s) => ({ ...s, loading: false, error: "Couldn't load your consultations. Retrying shortly." }));
    }
  }, [url]);

  // Poll so a room key shows up soon after the patient opens their room.
  useEffect(() => {
    let alive = true;
    const run = () => alive && load();
    const first = setTimeout(run, 0);
    const id = setInterval(run, POLL_MS);
    return () => {
      alive = false;
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load]);

  const upcoming = state.list.filter((c) => c.status === "open" || c.status === "early");
  const past = state.list.filter((c) => c.status === "ended" || c.status === "unknown").reverse();

  return (
    <VStack gap={4}>
      <VStack gap={1}>
        <Heading level={2}>Your consultations</Heading>
        <Text type="supporting" color="secondary">
          Video consultations patients have booked with you. This list refreshes every 15 seconds.
        </Text>
      </VStack>
      {state.error && <Banner status="error" title={state.error} />}
      {state.loading ? (
        <VStack gap={3}>
          {[0, 1].map((i) => (
            <Skeleton key={i} width="100%" height={88} radius={4} index={i} />
          ))}
        </VStack>
      ) : upcoming.length === 0 ? (
        <Card padding={8}>
          <EmptyState
            icon={<Icon icon={CalendarClock} />}
            title="No upcoming consultations"
            description="When a patient books a video consultation with you, it shows up here."
          />
        </Card>
      ) : (
        <VStack gap={3}>
          {upcoming.map((c) => (
            <ConsultationRow key={c.id} c={c} />
          ))}
        </VStack>
      )}
      {past.length > 0 && (
        <VStack gap={3}>
          <Divider />
          <Text type="label" color="secondary">
            Past consultations
          </Text>
          {past.map((c) => (
            <ConsultationRow key={c.id} c={c} />
          ))}
        </VStack>
      )}
    </VStack>
  );
}

export default function DoctorAccount() {
  const { url } = useContext(UserContext);
  const isSignedIn = !!localStorage.getItem("jwtToken");
  const [state, setState] = useState({ loading: isSignedIn, profile: null, slots: [], accountName: "", error: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    if (!isSignedIn) return;
    axios
      .get(`${url}/api/doctor/profile`, authHeaders())
      .then(({ data }) =>
        setState({ loading: false, profile: data.profile, slots: data.slots ?? [], accountName: data.accountName || "", error: "" })
      )
      .catch(() => setState((s) => ({ ...s, loading: false, error: "Couldn't load your doctor profile. Refresh to try again." })));
  }, [url, isSignedIn]);

  const saved = (profile, warning = "") => {
    // An edit doesn't send certificates; keep what we already know about them.
    setState((s) => ({ ...s, profile: { ...profile, degrees: profile.degrees ?? s.profile?.degrees }, error: warning }));
    setIsEditing(false);
  };

  const degreeChanged = useCallback(
    (kind, isOnFile) =>
      setState((s) => ({ ...s, profile: s.profile && { ...s.profile, degrees: { ...s.profile.degrees, [kind]: isOnFile } } })),
    []
  );

  const toggleActive = async () => {
    const { profile } = state;
    setIsToggling(true);
    try {
      const { data } = await axios.patch(`${url}/api/doctor/profile/active`, { isActive: !profile.isActive }, authHeaders());
      saved(data.profile);
    } catch {
      setState((s) => ({ ...s, error: "Couldn't update your listing. Please try again." }));
    } finally {
      setIsToggling(false);
    }
  };

  const { loading, profile, slots, error } = state;

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer width="max-w-3xl">
        <PageHeader
          eyebrow="Account"
          title="Doctor profile"
          description="Give video consultations on DocBook. Patients book a slot with you, and you join their room from here."
          actions={<Button label="Back to dashboard" variant="ghost" href="/settings" />}
        />
        {!isSignedIn ? (
          <Card padding={10}>
            <EmptyState
              icon={<Icon icon={LogIn} />}
              title="Sign in to register as a doctor"
              description="Your doctor profile is linked to your DocBook account."
              actions={<Button label="Sign in" variant="primary" href="/SignIn" />}
            />
          </Card>
        ) : loading ? (
          <Skeleton width="100%" height={240} radius={4} />
        ) : (
          <Reveal>
            <VStack gap={8}>
              {error && <Banner status="error" title={error} />}
              {!profile && !isEditing && <ClaimSampleDoctor onSaved={saved} />}
              {!profile || isEditing ? (
                <ProfileForm
                  initial={profile}
                  slots={slots}
                  accountName={state.accountName}
                  onSaved={saved}
                  onCancel={profile ? () => setIsEditing(false) : null}
                />
              ) : (
                <>
                  <ProfileSummary
                    profile={profile}
                    onEdit={() => setIsEditing(true)}
                    onToggleActive={toggleActive}
                    isToggling={isToggling}
                  />
                  <DegreeDocuments onChange={degreeChanged} />
                  <Consultations />
                </>
              )}
            </VStack>
          </Reveal>
        )}
      </PageContainer>
    </VStack>
  );
}

import { useContext, useState } from "react";
import axios from "axios";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Banner } from "@astryxdesign/core/Banner";
import { Divider } from "@astryxdesign/core/Divider";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import {
  CalendarCheck,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Clock,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
} from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { UserContext } from "../context/contexts";
import { PageBackdrop, PageContainer, PageHeader } from "../components/layout/Page";
import Reveal from "../components/motion/Reveal";
import PopIn from "../components/motion/PopIn";

const SUPPORT_EMAIL = "support@docbook.com";

const CHANNELS = [
  {
    icon: Mail,
    label: "Email",
    value: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
    note: "We reply within one working day",
  },
  { icon: Phone, label: "Phone", value: "+91 1234567890", href: "tel:+911234567890", note: "During support hours" },
  { icon: MapPin, label: "Office", value: "ICFAI University, Malki, Shillong, Meghalaya 793001" },
];

// Support hours in India Standard Time. Days use getDay() numbering: 0 is Sunday.
const HOURS = [
  { days: "Monday – Friday", open: 9, close: 18, dayNums: [1, 2, 3, 4, 5] },
  { days: "Saturday – Sunday", open: 10, close: 16, dayNums: [0, 6] },
];

const TOPICS = [
  { value: "booking", label: "A booking or appointment" },
  { value: "payment", label: "Payments and refunds" },
  { value: "video", label: "Video consultations" },
  { value: "account", label: "My account" },
  { value: "hospital", label: "Hospital or doctor details" },
  { value: "other", label: "Something else" },
];

const SOCIAL = [
  { label: "GitHub", href: "https://github.com/sumitsabarwal789", icon: FaGithub },
  {
    label: "Instagram",
    href: "https://www.instagram.com/_sumit_sabarwal_?igsh=eTF5YzN3ZGx5MnY%3D&utm_source=qr",
    icon: FaInstagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sumit-singh-202b52270?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app",
    icon: FaLinkedin,
  },
];

const SHORTCUTS = [
  { icon: Search, title: "Find a hospital", body: "Search by name, pincode or specialty.", href: "/search" },
  { icon: CalendarCheck, title: "My bookings", body: "See, or join, the appointments you've booked.", href: "/bookings" },
  { icon: CircleHelp, title: "Common questions", body: "Fees, video calls, payments and our data.", href: "/about" },
];

const MESSAGE_MAX = 2000;
const EMPTY_FORM = { name: "", email: "", topic: "booking", message: "", website: "" };

// Whether support is open right now, worked out in India Standard Time whatever the visitor's own zone.
function supportOpenNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value;
  const hour = Number(parts.find((p) => p.type === "hour")?.value);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  return HOURS.some((h) => h.dayNums.includes(day) && hour >= h.open && hour < h.close);
}

const formatHour = (h) => `${h % 12 || 12}:00 ${h < 12 ? "AM" : "PM"}`;

// Same rules as the server, so most mistakes are caught before sending.
function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Please enter a valid email address.";
  if (form.message.trim().length < 10) errors.message = "Please tell us a little more (at least 10 characters).";
  return errors;
}

function IconChip({ icon }) {
  return (
    <HStack justify="center" align="center" className="size-11 shrink-0 rounded-md bg-accent-muted">
      <Icon icon={icon} color="accent" />
    </HStack>
  );
}

function ContactForm() {
  const { url, firstName, lastName, email } = useContext(UserContext);
  const signedInName = [firstName, lastName].filter(Boolean).join(" ");
  const [form, setForm] = useState({ ...EMPTY_FORM, name: signedInName, email });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [sent, setSent] = useState(false);

  // Copy a signed-in user's details in once they load, unless the visitor has already typed something.
  const [prevUser, setPrevUser] = useState({ signedInName, email });
  if (prevUser.signedInName !== signedInName || prevUser.email !== email) {
    setPrevUser({ signedInName, email });
    setForm((f) => ({ ...f, name: f.name || signedInName, email: f.email || email }));
  }

  const setField = (name) => (value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    // After the first attempt, re-check as the visitor fixes things.
    if (submitted) setErrors(validate(next));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      await axios.post(`${url}/api/contact`, form);
      setSent(true);
    } catch (err) {
      const fieldErrors = err.response?.data?.errors;
      if (Array.isArray(fieldErrors) && fieldErrors.some((f) => f.field)) {
        setErrors(Object.fromEntries(fieldErrors.map((f) => [f.field, f.message])));
      }
      setServerError(err.response?.data?.msg || `We couldn't send your message. Please try again, or email ${SUPPORT_EMAIL}.`);
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setForm({ ...EMPTY_FORM, name: signedInName, email });
    setErrors({});
    setSubmitted(false);
    setSent(false);
  };

  const statusFor = (field) => (errors[field] ? { type: "error", message: errors[field] } : undefined);

  if (sent) {
    return (
      <VStack gap={4} hAlign="center" padding={6} className="min-h-96 justify-center" role="status">
        <PopIn>
          <HStack justify="center" align="center" className="size-16 rounded-full bg-accent-muted">
            <Icon icon={CircleCheck} color="accent" size="lg" />
          </HStack>
        </PopIn>
        <Heading level={2} justify="center">
          Message sent
        </Heading>
        <Text color="secondary" justify="center" textWrap="pretty" className="max-w-sm">
          Thanks, {form.name.trim().split(" ")[0]}. We&apos;ll reply to <Text as="span" weight="medium">{form.email.trim()}</Text>{" "}
          within one working day.
        </Text>
        <Button label="Send another message" variant="ghost" onClick={reset} />
      </VStack>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <VStack gap={5}>
        <VStack gap={1}>
          <Heading level={2}>Send us a message</Heading>
          <Text color="secondary" type="supporting">
            Tell us what you need and we&apos;ll get back to you by email.
          </Text>
        </VStack>
        <Grid columns={{ minWidth: 200, repeat: "fit" }} gap={4}>
          <TextInput
            label="Your name"
            autoComplete="name"
            value={form.name}
            onChange={setField("name")}
            isRequired
            status={statusFor("name")}
          />
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={setField("email")}
            isRequired
            status={statusFor("email")}
          />
        </Grid>
        <Selector label="What's it about?" options={TOPICS} value={form.topic} onChange={(v) => setField("topic")(v || "other")} />
        <TextArea
          label="Message"
          placeholder="Include a booking date or doctor's name if it's about an appointment."
          rows={6}
          maxLength={MESSAGE_MAX}
          value={form.message}
          onChange={setField("message")}
          isRequired
          status={statusFor("message")}
        />
        {/* Hidden from people; bots that fill every field give themselves away. */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] size-px opacity-0"
          value={form.website}
          onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
        />
        {serverError && <Banner status="error" title={serverError} />}
        <Button
          label="Send message"
          type="submit"
          variant="primary"
          size="lg"
          width="100%"
          isLoading={sending}
          endContent={<Icon icon={Send} />}
        />
      </VStack>
    </form>
  );
}

function SupportHours() {
  const open = supportOpenNow();
  return (
    <VStack gap={3}>
      <HStack justify="between" align="center" gap={3}>
        <HStack gap={2} align="center">
          <Icon icon={Clock} color="accent" />
          <Text weight="semibold">Support hours</Text>
        </HStack>
        <HStack gap={2} align="center">
          <StatusDot variant={open ? "success" : "neutral"} label={open ? "Open now" : "Closed now"} isPulsing={open} />
          <Text type="supporting" weight="medium" color={open ? "primary" : "secondary"}>
            {open ? "Open now" : "Closed now"}
          </Text>
        </HStack>
      </HStack>
      <VStack gap={1.5}>
        {HOURS.map((h) => (
          <HStack key={h.days} justify="between" gap={3}>
            <Text type="supporting" color="secondary">
              {h.days}
            </Text>
            <Text type="supporting" hasTabularNumbers>
              {formatHour(h.open)} – {formatHour(h.close)}
            </Text>
          </HStack>
        ))}
      </VStack>
      <Text type="supporting" color="secondary">
        India Standard Time (IST). Messages sent outside these hours are answered the next working day.
      </Text>
    </VStack>
  );
}

const ContactUs = () => (
  <VStack className="relative isolate">
    <PageBackdrop />
    <PageContainer>
      <PageHeader
        eyebrow="Contact"
        title="We're here to help"
        description="Questions about a booking, a payment or your account? Send us a message, or reach us whichever way suits you."
      />

      <HStack gap={6} align="stretch" className="flex-col lg:flex-row">
        {/* Ways to reach us */}
        <Reveal className="lg:w-2/5">
          <Card padding={8} height="100%" className="surface-glass relative overflow-hidden">
            <VStack aria-hidden className="glow-accent animate-glow-drift pointer-events-none absolute -left-24 -top-24 size-64 opacity-50" />
            <VStack gap={6} className="relative">
              <VStack gap={5}>
                {CHANNELS.map((c) => (
                  <HStack key={c.label} gap={4} align="start">
                    <IconChip icon={c.icon} />
                    <VStack gap={0.5} className="min-w-0">
                      <Text type="label" color="secondary">
                        {c.label}
                      </Text>
                      {c.href ? (
                        <Link href={c.href} className="break-words font-medium">
                          {c.value}
                        </Link>
                      ) : (
                        <Text weight="medium" textWrap="pretty">
                          {c.value}
                        </Text>
                      )}
                      {c.note && (
                        <Text type="supporting" color="secondary">
                          {c.note}
                        </Text>
                      )}
                    </VStack>
                  </HStack>
                ))}
              </VStack>
              <Divider />
              <SupportHours />
              <Divider />
              <HStack justify="between" align="center" gap={3} wrap="wrap">
                <Text type="supporting" color="secondary">
                  Follow along
                </Text>
                <HStack gap={1}>
                  {SOCIAL.map((s) => (
                    <IconButton
                      key={s.label}
                      label={s.label}
                      variant="ghost"
                      icon={<Icon icon={s.icon} />}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                    />
                  ))}
                </HStack>
              </HStack>
            </VStack>
          </Card>
        </Reveal>

        {/* Message form */}
        <Reveal delay={0.08} className="lg:w-3/5">
          <Card padding={8} height="100%" elevation="med">
            <ContactForm />
          </Card>
        </Reveal>
      </HStack>

      {/* Self-serve shortcuts, for questions the site can answer straight away */}
      <VStack gap={5}>
        <Reveal>
          <Text type="label" color="accent" weight="semibold" justify="center" className="uppercase tracking-widest">
            Or find it yourself
          </Text>
        </Reveal>
        <Grid columns={{ minWidth: 240 }} gap={5}>
          {SHORTCUTS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06} className="h-full">
              <ClickableCard label={s.title} href={s.href} padding={6} height="100%" className="transition-shadow hover:ring-accent-soft">
                <HStack gap={4} align="center">
                  <IconChip icon={s.icon} />
                  <VStack gap={0.5} className="flex-1">
                    <Text weight="semibold">{s.title}</Text>
                    <Text type="supporting" color="secondary" textWrap="pretty">
                      {s.body}
                    </Text>
                  </VStack>
                  <Icon icon={ChevronRight} color="secondary" />
                </HStack>
              </ClickableCard>
            </Reveal>
          ))}
        </Grid>
      </VStack>
    </PageContainer>
  </VStack>
);

export default ContactUs;

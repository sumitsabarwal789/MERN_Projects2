import { useContext } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import {
  ArrowRight,
  BadgeIndianRupee,
  Building2,
  CalendarCheck,
  Database,
  Eye,
  HeartHandshake,
  LayoutDashboard,
  Lock,
  Mail,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import { UserContext } from "../context/contexts";
import { PageBackdrop, PageContainer } from "../components/layout/Page";
import Reveal from "../components/motion/Reveal";
import { useDirectoryStats } from "../lib/useDirectoryStats";
import CountUp from "../components/motion/CountUp";
import Float from "../components/motion/Float";
import PopIn from "../components/motion/PopIn";
import DrawLine from "../components/motion/DrawLine";
import ScrollProgress from "../components/motion/ScrollProgress";

const OFFERINGS = [
  {
    icon: Search,
    title: "Find the right hospital",
    body: "Search by name, pincode or specialty, filter by state and city, or let DocBook find hospitals near you.",
  },
  {
    icon: Stethoscope,
    title: "Compare doctors",
    body: "See each doctor's specialty, qualifications and timings, side by side, before you choose.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Two clear fees",
    body: "Hospital doctors list their visit fee and online doctors their video-consult fee. The price you see is the price you pay.",
  },
  {
    icon: Lock,
    title: "Secure checkout",
    body: "Payments run through Razorpay, and the fee is worked out on our server, so it can't be changed in your browser.",
  },
  {
    icon: Video,
    title: "Video consultations",
    body: "A private call with a device check first, chat, screen sharing for reports, and notes your doctor can share.",
  },
  {
    icon: LayoutDashboard,
    title: "Your bookings, together",
    body: "Upcoming and past appointments in one dashboard, with a button to start any video consult you've booked.",
  },
];

const STEPS = [
  { icon: Search, title: "Search", body: "Pick a hospital near you or anywhere in India." },
  { icon: Stethoscope, title: "Choose", body: "Select a doctor, a hospital visit or video, a day and a time." },
  { icon: Lock, title: "Pay", body: "Confirm and pay the fee shown, securely." },
  { icon: CalendarCheck, title: "Get care", body: "Visit the hospital, or go straight into your video room." },
];

const VALUES = [
  {
    icon: Eye,
    title: "Transparency",
    body: "Fees are shown before you book, and we say plainly where our information comes from.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy",
    body: "Video and audio travel directly between you and your doctor. Calls are not recorded.",
  },
  {
    icon: MapPin,
    title: "Reach",
    body: "Care shouldn't depend on your pincode. Small towns matter as much as big cities.",
  },
  {
    icon: HeartHandshake,
    title: "Calm by design",
    body: "Fewer steps, plain language and a clean interface, because booking care is stressful enough.",
  },
];

const FAQS = [
  {
    q: "What's the difference between a hospital visit and a video consult?",
    a: "A hospital visit books you in to see the doctor in person. A video consult is a private call from home. Each has its own fee, shown on the doctor's card before you book.",
  },
  {
    q: "How do I join my video consultation?",
    a: "Right after you pay, DocBook takes you into your room. You can also start it any time from My bookings. Share the room code with your doctor and they join you there.",
  },
  {
    q: "Are video calls recorded?",
    a: "No. The video and audio go peer to peer between you and your doctor. Chat messages are kept only while the room is open, and you can download a summary at the end.",
  },
  {
    q: "How do I pay?",
    a: "Through Razorpay's secure checkout, using whichever methods it offers you, such as UPI or cards. You'll see the exact amount before paying.",
  },
  {
    q: "Where does the hospital information come from?",
    a: "From the National Hospital Directory published by the Government of India on data.gov.in. Some details, such as phone numbers, may be out of date, so check with the hospital if something matters.",
  },
];

function SectionTitle({ eyebrow, title, description }) {
  return (
    <Reveal>
      <VStack gap={3} hAlign="center">
        <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
          {eyebrow}
        </Text>
        <Heading level={2} type="display-3" justify="center" textWrap="balance">
          {title}
        </Heading>
        {description && (
          <Text color="secondary" justify="center" textWrap="pretty" className="max-w-xl">
            {description}
          </Text>
        )}
      </VStack>
    </Reveal>
  );
}

function IconChip({ icon, size = "size-11", className = "" }) {
  return (
    <HStack justify="center" align="center" className={`${size} shrink-0 rounded-md bg-accent-muted ${className}`}>
      <Icon icon={icon} color="accent" />
    </HStack>
  );
}

const HOVER_ICON = "transition duration-300 group-hover:-rotate-6 group-hover:scale-110";

function Stat({ value, label }) {
  return (
    <VStack gap={1} hAlign="center" padding={5}>
      {value}
      <Text type="supporting" color="secondary" justify="center">
        {label}
      </Text>
    </VStack>
  );
}

export default function About() {
  const { url } = useContext(UserContext);
  const stats = useDirectoryStats(url);

  return (
    <VStack className="relative isolate">
      <ScrollProgress />
      <PageBackdrop />
      <PageContainer className="gap-20 lg:gap-28">
        {/* Hero: each line rises in after the one before */}
        <VStack gap={5} hAlign="center">
          <Reveal y={12}>
            <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
              About DocBook
            </Text>
          </Reveal>
          <Reveal delay={0.08}>
            <Heading level={1} type="display-2" justify="center" textWrap="balance" className="max-w-3xl">
              Healthcare that&apos;s <Text as="span" className="text-shimmer-accent">easy to reach</Text>
            </Heading>
          </Reveal>
          <Reveal delay={0.16}>
            <Text type="large" color="secondary" justify="center" textWrap="pretty" className="max-w-2xl">
              DocBook helps you find a hospital, choose a doctor and get seen, in person or over video, without the
              phone calls, queues and guesswork.
            </Text>
          </Reveal>
          <Reveal delay={0.24}>
            <HStack gap={3} justify="center" wrap="wrap" className="pt-2">
              <Button label="Find a hospital" variant="primary" size="lg" href="/search" endContent={<Icon icon={ArrowRight} />} />
              <Button label="Contact us" size="lg" href="/contacts" />
            </HStack>
          </Reveal>
        </VStack>

        {/* Numbers */}
        <Reveal delay={0.1}>
          <Card padding={2} className="surface-glass">
            <Grid columns={{ minWidth: 140, max: 4 }} gap={0}>
              {[
                { label: "Hospitals listed", value: stats?.hospitals },
                { label: "States and UTs covered", value: stats?.regions },
                { label: "Ways to consult: visit or video", value: 2 },
                { label: "Online booking", value: 24, suffix: "/7" },
              ].map((s) => (
                <Stat
                  key={s.label}
                  label={s.label}
                  value={
                    s.value != null ? (
                      <CountUp value={s.value} suffix={s.suffix} size="3xl" weight="bold" color="accent" justify="center" />
                    ) : (
                      <Text size="3xl" weight="bold" color="secondary" justify="center">
                        …
                      </Text>
                    )
                  }
                />
              ))}
            </Grid>
          </Card>
        </Reveal>

        {/* Story and mission */}
        <HStack gap={6} align="stretch" className="flex-col lg:flex-row">
          <Reveal className="lg:w-3/5">
            <VStack gap={4} className="h-full justify-center">
              <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
                Who we are
              </Text>
              <Heading level={2} type="display-3" textWrap="balance">
                Built to close the gap between patients and doctors
              </Heading>
              <Text color="secondary" textWrap="pretty">
                Finding care in India often starts with a guess: which hospital, which doctor, what it will cost, and
                whether the trip is even needed. DocBook brings that into one place. Search a directory of hospitals
                from every state, see who practises there and what they charge, and book a slot in a few clicks.
              </Text>
              <Text color="secondary" textWrap="pretty">
                When a visit isn&apos;t necessary, a video consult lets you speak to a doctor from home. You&apos;re
                taken into a private room as soon as you&apos;ve paid, and your doctor joins you there.
              </Text>
            </VStack>
          </Reveal>
          <Reveal delay={0.1} className="lg:w-2/5">
            <Card padding={8} height="100%" className="surface-glass relative overflow-hidden">
              <VStack aria-hidden className="glow-accent animate-glow-drift pointer-events-none absolute -right-20 -top-20 size-64 opacity-70" />
              <VStack gap={4} className="relative h-full justify-center">
                <Float distance={6} className="self-start">
                  <IconChip icon={HeartHandshake} size="size-12" />
                </Float>
                <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
                  Our mission
                </Text>
                <Heading level={3} type="display-3" textWrap="balance">
                  Quality care for everyone, wherever they live.
                </Heading>
                <Text color="secondary" textWrap="pretty">
                  A simple, honest tool that connects people with medical professionals quickly, so getting seen is
                  never the hard part.
                </Text>
              </VStack>
            </Card>
          </Reveal>
        </HStack>

        {/* What you can do */}
        <VStack gap={10}>
          <SectionTitle
            eyebrow="What we offer"
            title="Everything from search to consultation"
            description="The whole journey, from finding a hospital to speaking with your doctor, in one place."
          />
          <Grid columns={{ minWidth: 300 }} gap={5}>
            {OFFERINGS.map((o, i) => (
              <Reveal key={o.title} delay={i * 0.05} className="h-full">
                <Card padding={6} height="100%" className="group transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-accent-soft">
                  <VStack gap={4}>
                    <IconChip icon={o.icon} className={HOVER_ICON} />
                    <VStack gap={1.5}>
                      <Heading level={3}>{o.title}</Heading>
                      <Text type="supporting" color="secondary" textWrap="pretty">
                        {o.body}
                      </Text>
                    </VStack>
                  </VStack>
                </Card>
              </Reveal>
            ))}
          </Grid>
        </VStack>

        {/* How it works */}
        <VStack gap={10}>
          <SectionTitle eyebrow="How it works" title="From search to care in four steps" />
          <VStack gap={4}>
            {/* A line that draws across, lighting up each step in turn (wide screens) */}
            <VStack className="relative hidden lg:flex">
              <DrawLine duration={1.2} delay={0.25} className="absolute inset-x-0 top-1/2" />
              <Grid columns={4} gap={4}>
                {STEPS.map((s, i) => (
                  <HStack key={s.title} className="pl-9">
                    <PopIn delay={0.25 + i * 0.3}>
                      <HStack className="size-4 rounded-full bg-accent-bg ring-4 ring-accent-muted" />
                    </PopIn>
                  </HStack>
                ))}
              </Grid>
            </VStack>
          <Grid columns={{ minWidth: 220 }} gap={4}>
            {STEPS.map((s, i) => (
              <PopIn key={s.title} delay={0.25 + i * 0.3} className="h-full">
                <Card padding={6} height="100%" className="group surface-glass transition duration-300 hover:-translate-y-1 hover:ring-accent-soft">
                  <VStack gap={4}>
                    <HStack justify="between" align="center">
                      <IconChip icon={s.icon} className={HOVER_ICON} />
                      <Text size="3xl" weight="bold" color="accent" hasTabularNumbers className="opacity-40">
                        {String(i + 1).padStart(2, "0")}
                      </Text>
                    </HStack>
                    <VStack gap={1}>
                      <Text weight="semibold" size="lg">
                        {s.title}
                      </Text>
                      <Text type="supporting" color="secondary" textWrap="pretty">
                        {s.body}
                      </Text>
                    </VStack>
                  </VStack>
                </Card>
              </PopIn>
            ))}
          </Grid>
          </VStack>
        </VStack>

        {/* Values */}
        <VStack gap={10}>
          <SectionTitle eyebrow="What we stand for" title="The principles behind DocBook" />
          <Grid columns={{ minWidth: 240 }} gap={6}>
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.05}>
                <HStack gap={4} align="start">
                  <PopIn delay={0.1 + i * 0.1}>
                    <IconChip icon={v.icon} />
                  </PopIn>
                  <VStack gap={1}>
                    <Text weight="semibold">{v.title}</Text>
                    <Text type="supporting" color="secondary" textWrap="pretty">
                      {v.body}
                    </Text>
                  </VStack>
                </HStack>
              </Reveal>
            ))}
          </Grid>
        </VStack>

        {/* Data sources */}
        <Reveal>
          <Card padding={8} className="surface-glass">
            <HStack gap={6} align="start" className="flex-col sm:flex-row">
              <VStack className="relative shrink-0">
                <HStack aria-hidden className="absolute inset-0 rounded-md bg-accent-muted motion-safe:animate-ping" />
                <IconChip icon={Database} size="size-12" className="relative" />
              </VStack>
              <VStack gap={3}>
                <Heading level={3}>Where our information comes from</Heading>
                <Text color="secondary" textWrap="pretty">
                  Hospital listings come from the{" "}
                  <Link href="https://data.gov.in" target="_blank" rel="noreferrer">
                    National Hospital Directory on data.gov.in
                  </Link>
                  , published by the Government of India. Locations are mapped from each hospital&apos;s address and
                  pincode, so a few are approximate.
                </Text>
                <Text color="secondary" textWrap="pretty">
                  Doctor profiles are currently sample placeholders that show how booking works. They&apos;re clearly
                  labelled on each doctors page, and will be replaced as hospitals join.
                </Text>
              </VStack>
            </HStack>
          </Card>
        </Reveal>

        {/* FAQ */}
        <VStack gap={10}>
          <SectionTitle eyebrow="Questions" title="Frequently asked" />
          <Card padding={2} className="mx-auto w-full max-w-3xl">
            <VStack>
              {FAQS.map((f, i) => (
                <Reveal key={f.q} delay={i * 0.07} y={12}>
                  <VStack padding={4} className={i > 0 ? "border-t border-border" : ""}>
                    <Collapsible trigger={<Text weight="semibold">{f.q}</Text>} chevronPosition="end" defaultIsOpen={i === 0}>
                      <Text color="secondary" textWrap="pretty" className="pt-2">
                        {f.a}
                      </Text>
                    </Collapsible>
                  </VStack>
                </Reveal>
              ))}
            </VStack>
          </Card>
        </VStack>

        {/* Call to action */}
        <Reveal>
          <Card padding={10} className="surface-glass relative overflow-hidden">
            <VStack aria-hidden className="glow-accent animate-glow-breathe pointer-events-none absolute -bottom-24 left-1/2 h-64 w-160 -translate-x-1/2" />
            <VStack gap={5} hAlign="center" className="relative">
              <HStack gap={2} justify="center">
                {[Building2, Video, MessageSquareText].map((icon, i) => (
                  <Float key={i} delay={i * 0.5} distance={7} duration={3.5}>
                    <IconChip icon={icon} />
                  </Float>
                ))}
              </HStack>
              <Heading level={2} type="display-3" justify="center" textWrap="balance">
                Ready when you are
              </Heading>
              <Text color="secondary" justify="center" textWrap="pretty" className="max-w-lg">
                Find a hospital near you, or book a video consult and speak to a doctor today.
              </Text>
              <HStack gap={3} justify="center" wrap="wrap">
                <Button label="Find a hospital" variant="primary" size="lg" href="/search" endContent={<Icon icon={ArrowRight} />} />
                <Button label="support@docbook.com" variant="ghost" size="lg" icon={<Icon icon={Mail} />} href="mailto:support@docbook.com" />
              </HStack>
            </VStack>
          </Card>
        </Reveal>
      </PageContainer>
    </VStack>
  );
}

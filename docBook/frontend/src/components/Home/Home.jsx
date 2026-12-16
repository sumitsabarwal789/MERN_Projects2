import { lazy, Suspense, useContext } from "react";
import { motion } from "motion/react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { Token } from "@astryxdesign/core/Token";
import { ArrowRight, Building2, CalendarCheck, CreditCard, Search, ShieldCheck, Sparkles, Stethoscope, Video } from "lucide-react";
import { UserContext } from "../../context/contexts";
import Reveal from "../motion/Reveal";
import { useDirectoryStats } from "../../lib/useDirectoryStats";

const HeroScene = lazy(() => import("../three/HeroScene"));

// Small reassurance points under the feature tiles.
const PROMISES = [
  { icon: Video, title: "Private video calls", body: "Peer to peer, straight between you and your doctor." },
  { icon: ShieldCheck, title: "Secure payments", body: "Processed by Razorpay. Fees are shown before you pay." },
  { icon: CalendarCheck, title: "Everything in one place", body: "Bookings, receipts and video consults in My bookings." },
];

const STEPS = [
  { label: "Search", description: "Find a hospital by name, pincode, specialty or near you.", icon: Search },
  { label: "Choose", description: "Pick a doctor, a day and a time that suits you.", icon: Stethoscope },
  { label: "Pay securely", description: "Confirm with a quick, secure online payment.", icon: CreditCard },
  { label: "Get care", description: "Visit the hospital or meet your doctor over video.", icon: CalendarCheck },
];

// Real directory numbers from the API; the strip hides itself if they can't be loaded.

function HeroVisual() {
  return (
    <VStack className="relative aspect-square w-full max-w-xl">
      <VStack aria-hidden className="glow-accent absolute inset-1/8 opacity-90" />
      <Suspense fallback={null}>
        <HeroScene />
      </Suspense>
      {/* Floating glass chips give the scene a sense of depth and purpose. */}
      <motion.div
        className="absolute left-0 top-1/8 hidden sm:block"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.9, duration: 0.8 }}
      >
        <HStack gap={2} align="center" padding={3} className="surface-glass rounded-md shadow-lg">
          <Icon icon={ShieldCheck} color="accent" />
          <Text type="supporting" weight="medium">
            Verified hospitals
          </Text>
        </HStack>
      </motion.div>
      <motion.div
        className="absolute bottom-1/8 right-0 hidden sm:block"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.1, duration: 0.8 }}
      >
        <HStack gap={2} align="center" padding={3} className="surface-glass rounded-md shadow-lg">
          <Icon icon={Video} color="accent" />
          <Text type="supporting" weight="medium">
            Video consults
          </Text>
        </HStack>
      </motion.div>
    </VStack>
  );
}

function Hero() {
  return (
    <Grid columns={{ minWidth: 320, max: 2 }} gap={10} align="center">
      <VStack gap={6}>
        <Reveal>
          <Token label="Healthcare, simplified" icon={<Icon icon={Sparkles} />} size="md" />
        </Reveal>
        <Reveal delay={0.05}>
          <Heading level={1} type="display-1" textWrap="balance">
            Care that <span className="text-gradient-accent">comes to you.</span>
          </Heading>
        </Reveal>
        <Reveal delay={0.1}>
          <Text type="large" color="secondary" textWrap="pretty" className="max-w-xl">
            Find the right hospital, book a doctor in minutes, or consult over video from home. No queues, no
            phone tag.
          </Text>
        </Reveal>
        <Reveal delay={0.15}>
          <HStack gap={3} wrap="wrap">
            <Button label="Find a hospital" variant="primary" size="lg" href="/search" endContent={<Icon icon={ArrowRight} />} />
            <Button label="Video consult" size="lg" href="/confirm" icon={<Icon icon={Video} />} />
          </HStack>
        </Reveal>
      </VStack>
      <HStack justify="center">
        <HeroVisual />
      </HStack>
    </Grid>
  );
}

function Stats({ stats }) {
  const items = [
    { value: stats.hospitals.toLocaleString("en-IN"), label: "Hospitals listed" },
    { value: stats.regions, label: "States and UTs" },
    { value: "4 steps", label: "From search to booking" },
    { value: "1:1", label: "Private video consults" },
  ];
  return (
    <Reveal>
      <Grid columns={{ minWidth: 160, repeat: "fit" }} gap={4}>
        {items.map((s) => (
          <VStack key={s.label} gap={1} padding={5} className="surface-glass rounded-lg">
            <Text size="3xl" weight="bold" hasTabularNumbers>
              {s.value}
            </Text>
            <Text type="supporting" color="secondary">
              {s.label}
            </Text>
          </VStack>
        ))}
      </Grid>
    </Reveal>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <Reveal>
      <VStack gap={2} hAlign="center">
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

// A framed illustration that sits on its own soft panel, so the light artwork looks
// at home in both colour modes.
function Art({ src, className = "" }) {
  return (
    <VStack className={`overflow-hidden rounded-lg border border-border bg-accent-muted ${className}`}>
      <img
        src={src}
        alt=""
        loading="lazy"
        className="size-full object-cover transition duration-500 group-hover:scale-105"
      />
    </VStack>
  );
}

function TileLabel({ icon, children }) {
  return (
    <HStack gap={2} align="center">
      <HStack justify="center" align="center" className="size-8 rounded-full bg-accent-muted">
        <Icon icon={icon} size="sm" color="accent" />
      </HStack>
      <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
        {children}
      </Text>
    </HStack>
  );
}

function Features({ stats }) {
  const hospitals = stats ? stats.hospitals.toLocaleString("en-IN") : null;
  return (
    <VStack gap={10}>
      <SectionTitle
        eyebrow="Why DocBook"
        title="Everything you need to get seen"
        description="One place to find care, book it and show up prepared."
      />

      <HStack gap={5} align="stretch" className="flex-col lg:flex-row">
        {/* Large tile: the directory */}
        <Reveal className="lg:w-1/2">
          <Card padding={8} height="100%" className="group surface-glass relative overflow-hidden transition duration-300 hover:ring-accent-soft">
            <VStack aria-hidden className="glow-accent pointer-events-none absolute -right-24 -top-24 size-72 opacity-60" />
            <VStack gap={6} height="100%" className="relative">
              <TileLabel icon={Building2}>Hospitals of every kind</TileLabel>
              <VStack gap={3}>
                <Heading level={3} type="display-3" textWrap="balance">
                  {hospitals ? (
                    <>
                      <span className="text-accent">{hospitals}</span> hospitals, one search
                    </>
                  ) : (
                    "Every kind of hospital, one search"
                  )}
                </Heading>
                <Text color="secondary" textWrap="pretty">
                  Multi-specialty, private and specialist centres
                  {stats ? ` across ${stats.regions} states and UTs` : " across India"}. Search by name, pincode,
                  specialty, or what&apos;s near you.
                </Text>
              </VStack>
              <Art src="/image2.jpg" className="aspect-16/9 w-full" />
              <HStack className="mt-auto">
                <Button label="Browse hospitals" variant="primary" href="/search" endContent={<Icon icon={ArrowRight} />} />
              </HStack>
            </VStack>
          </Card>
        </Reveal>

        {/* Two stacked tiles */}
        <VStack gap={5} className="lg:w-1/2">
          {[
            {
              icon: Stethoscope,
              label: "Doctors near you",
              title: "Know the fee before you book",
              body: "Every doctor shows a hospital-visit fee and a video-consult fee, with timings, so you can pick what suits you.",
              image: "/image1.png",
              cta: "Find a doctor",
              href: "/search",
            },
            {
              icon: Video,
              label: "Consult from home",
              title: "See a doctor without the waiting room",
              body: "Book a video consult and you're taken straight into a private room once you've paid.",
              image: "/image3.jpg",
              cta: "Book a video consult",
              href: "/search",
            },
          ].map((t, i) => (
            <Reveal key={t.title} delay={0.08 * (i + 1)} className="flex-1">
              <Card padding={6} height="100%" className="group transition duration-300 hover:ring-accent-soft">
                <HStack gap={6} align="center" height="100%" className="flex-col-reverse sm:flex-row">
                  <VStack gap={3} className="flex-1">
                    <TileLabel icon={t.icon}>{t.label}</TileLabel>
                    <Heading level={3} textWrap="balance">
                      {t.title}
                    </Heading>
                    <Text type="supporting" color="secondary" textWrap="pretty">
                      {t.body}
                    </Text>
                    <HStack className="pt-1">
                      <Button label={t.cta} variant="ghost" size="sm" href={t.href} endContent={<Icon icon={ArrowRight} />} />
                    </HStack>
                  </VStack>
                  <Art src={t.image} className="aspect-video w-full shrink-0 sm:aspect-4/3 sm:w-2/5" />
                </HStack>
              </Card>
            </Reveal>
          ))}
        </VStack>
      </HStack>

      {/* Promises strip */}
      <Reveal delay={0.2}>
        <Card padding={6} className="surface-glass">
          <Grid columns={{ minWidth: 280 }} gap={6}>
            {PROMISES.map((p) => (
              <HStack key={p.title} gap={3} align="start">
                <HStack justify="center" align="center" className="size-10 shrink-0 rounded-md bg-accent-muted">
                  <Icon icon={p.icon} color="accent" />
                </HStack>
                <VStack gap={0.5}>
                  <Text weight="semibold">{p.title}</Text>
                  <Text type="supporting" color="secondary" textWrap="pretty">
                    {p.body}
                  </Text>
                </VStack>
              </HStack>
            ))}
          </Grid>
        </Card>
      </Reveal>
    </VStack>
  );
}

function HowItWorks() {
  return (
    <VStack gap={10}>
      <SectionTitle eyebrow="How it works" title="Booked in four calm steps" />
      <Grid columns={{ minWidth: 220 }} gap={4}>
        {STEPS.map((step, i) => (
          <Reveal key={step.label} delay={i * 0.06} className="h-full">
            <Card padding={6} height="100%" className="surface-glass">
              <VStack gap={4}>
                <HStack justify="between" align="center">
                  <HStack justify="center" align="center" className="size-11 rounded-md bg-accent-muted">
                    <Icon icon={step.icon} color="accent" />
                  </HStack>
                  <Text size="3xl" weight="bold" color="secondary" hasTabularNumbers className="opacity-40">
                    {String(i + 1).padStart(2, "0")}
                  </Text>
                </HStack>
                <VStack gap={1}>
                  <Text weight="semibold" size="lg">
                    {step.label}
                  </Text>
                  <Text type="supporting" color="secondary" textWrap="pretty">
                    {step.description}
                  </Text>
                </VStack>
              </VStack>
            </Card>
          </Reveal>
        ))}
      </Grid>
    </VStack>
  );
}

function ConsultBand() {
  return (
    <Reveal>
      <Card padding={0} className="relative overflow-hidden">
        <VStack aria-hidden className="glow-accent absolute -right-24 -top-24 size-96" />
        <Grid columns={{ minWidth: 300, max: 2 }} gap={8} align="center" className="relative p-8 sm:p-12">
          <VStack gap={4}>
            <Heading level={2} type="display-3" textWrap="balance">
              See a doctor without leaving home.
            </Heading>
            <Text color="secondary" textWrap="pretty">
              Open a private room, share the code with your doctor and talk face to face. Camera, mic and a secure
              connection are all you need.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button label="Start a video consult" variant="primary" href="/confirm" icon={<Icon icon={Video} />} />
              <Button label="Learn more" variant="ghost" href="/about" />
            </HStack>
          </VStack>
          <VStack gap={3}>
            {["End-to-end private, one doctor and one patient", "Works in the browser, nothing to install", "Join with a short, shareable code"].map((line) => (
              <HStack key={line} gap={3} align="center" padding={4} className="surface-glass rounded-md">
                <Icon icon={ShieldCheck} color="accent" />
                <Text>{line}</Text>
              </HStack>
            ))}
          </VStack>
        </Grid>
      </Card>
    </Reveal>
  );
}

export default function Home() {
  const { url } = useContext(UserContext);
  const stats = useDirectoryStats(url);

  return (
    <VStack gap={0} className="relative isolate">
      <VStack aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-screen overflow-hidden">
        <VStack className="bg-grid absolute inset-0" />
      </VStack>
      <VStack className="mx-auto w-full max-w-6xl gap-24 px-5 pb-10 pt-10 sm:px-8 lg:pt-16">
        <Hero />
        {stats && <Stats stats={stats} />}
        <Features stats={stats} />
        <HowItWorks />
        <ConsultBand />
      </VStack>
    </VStack>
  );
}

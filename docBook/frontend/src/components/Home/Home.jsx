import { lazy, Suspense, useContext, useEffect, useState } from "react";
import axios from "axios";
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
import { ArrowRight, CalendarCheck, CreditCard, Search, ShieldCheck, Sparkles, Stethoscope, Video } from "lucide-react";
import { UserContext } from "../../context/contexts";
import Reveal from "../motion/Reveal";
import TiltCard from "../motion/TiltCard";

const HeroScene = lazy(() => import("../three/HeroScene"));

const FEATURES = [
  {
    title: "Hospitals of every kind",
    body: "Multi-specialty, private and specialist centres for cardiology, oncology and more. Compare and pick the care that fits you.",
    image: "/image2.jpg",
    href: "/search",
    cta: "Browse hospitals",
  },
  {
    title: "Doctors all over India",
    body: "Qualified doctors in big cities and smaller towns alike. See timings and fees, then book a slot in a few clicks.",
    image: "/image1.png",
    href: "/search",
    cta: "Find a doctor",
  },
  {
    title: "Consult from home",
    body: "A private one-on-one video call with a doctor. No travel, no waiting room, just a code to share.",
    image: "/image3.jpg",
    href: "/confirm",
    cta: "Start a consult",
  },
];

const STEPS = [
  { label: "Search", description: "Find a hospital by name, pincode, specialty or near you.", icon: Search },
  { label: "Choose", description: "Pick a doctor, a day and a time that suits you.", icon: Stethoscope },
  { label: "Pay securely", description: "Confirm with a quick, secure online payment.", icon: CreditCard },
  { label: "Get care", description: "Visit the hospital or meet your doctor over video.", icon: CalendarCheck },
];

// Real directory numbers from the API; the strip hides itself if they can't be loaded.
function useDirectoryStats(url) {
  const [states, setStates] = useState(null);
  useEffect(() => {
    let alive = true;
    axios
      .get(`${url}/api/hospitals/states`)
      .then((r) => alive && setStates(Array.isArray(r.data) ? r.data : null))
      .catch(() => alive && setStates(null));
    return () => {
      alive = false;
    };
  }, [url]);
  if (!states?.length) return null;
  return {
    hospitals: states.reduce((n, s) => n + (s.count || 0), 0),
    regions: states.length,
  };
}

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

function Features() {
  return (
    <VStack gap={10}>
      <SectionTitle
        eyebrow="Why DocBook"
        title="Everything you need to get seen"
        description="One place to find care, book it and show up prepared."
      />
      <Grid columns={{ minWidth: 280 }} gap={6}>
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.08} className="h-full">
            <TiltCard>
              <Card padding={0} height="100%" className="overflow-hidden transition-shadow hover:ring-accent-soft">
                <VStack height="100%">
                  <img src={f.image} alt="" loading="lazy" className="aspect-16/10 w-full object-cover" />
                  <VStack gap={2} padding={5} height="100%">
                    <Heading level={3}>{f.title}</Heading>
                    <Text color="secondary" textWrap="pretty">
                      {f.body}
                    </Text>
                    <HStack className="mt-auto pt-3">
                      <Button label={f.cta} variant="ghost" href={f.href} endContent={<Icon icon={ArrowRight} />} />
                    </HStack>
                  </VStack>
                </VStack>
              </Card>
            </TiltCard>
          </Reveal>
        ))}
      </Grid>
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
        <Features />
        <HowItWorks />
        <ConsultBand />
      </VStack>
    </VStack>
  );
}

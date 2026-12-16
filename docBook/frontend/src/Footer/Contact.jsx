import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { PageBackdrop, PageContainer, PageHeader } from "../components/layout/Page";
import Reveal from "../components/motion/Reveal";
import TiltCard from "../components/motion/TiltCard";

const CHANNELS = [
  { icon: MapPin, label: "Visit", value: "ICFAI University, Malki Shillong, Meghalaya, 793001" },
  { icon: Phone, label: "Call", value: <Link href="tel:+911234567890">+91 1234567890</Link> },
  { icon: Mail, label: "Email", value: <Link href="mailto:support@docbook.com">support@docbook.com</Link> },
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

const ContactUs = () => (
  <VStack className="relative isolate">
    <PageBackdrop />
    <PageContainer>
      <PageHeader eyebrow="Contact" title="We're here to help" description="Questions about a booking or your account? Reach out any way you like." />

      <Grid columns={{ minWidth: 240, repeat: "fit" }} gap={5}>
        {CHANNELS.map((c, i) => (
          <Reveal key={c.label} delay={i * 0.06} className="h-full">
            <TiltCard max={8}>
              <Card height="100%" padding={6}>
                <VStack gap={3}>
                  <HStack justify="center" align="center" className="size-11 rounded-md bg-accent-muted">
                    <Icon icon={c.icon} color="accent" />
                  </HStack>
                  <Text type="label" color="secondary">
                    {c.label}
                  </Text>
                  <Text weight="medium">{c.value}</Text>
                </VStack>
              </Card>
            </TiltCard>
          </Reveal>
        ))}
      </Grid>

      <Reveal>
        <Card padding={8} className="surface-glass">
          <Grid columns={{ minWidth: 260, max: 2 }} gap={8} align="center">
            <VStack gap={3}>
              <HStack gap={2} align="center">
                <Icon icon={Clock} color="accent" />
                <Heading level={2}>Support hours</Heading>
              </HStack>
              <Text color="secondary">Monday – Friday: 9:00 AM – 6:00 PM (EST)</Text>
              <Text color="secondary">Saturday – Sunday: 10:00 AM – 4:00 PM (EST)</Text>
              <HStack gap={1} className="pt-2">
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
            </VStack>
            <VStack gap={3} hAlign="start">
              <Text color="secondary">Ready when you are.</Text>
              <Button label="Book an appointment" variant="primary" size="lg" href="/search" />
            </VStack>
          </Grid>
        </Card>
      </Reveal>
    </PageContainer>
  </VStack>
);

export default ContactUs;

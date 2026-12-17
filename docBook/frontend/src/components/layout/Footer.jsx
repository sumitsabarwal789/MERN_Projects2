import { useContext } from "react";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { ArrowRight, ArrowUp, Mail, Siren } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { UserContext } from "../../context/contexts";
import { useIsAdmin } from "../../lib/useIsAdmin";
import Reveal from "../motion/Reveal";

const SUPPORT_EMAIL = "support@docbook.com";

const CARE = [
  { label: "Find a hospital", href: "/search" },
  { label: "Online doctors", href: "/online-doctors" },
  { label: "Video consultation", href: "/confirm" },
  { label: "Guides", href: "/blog" },
];
const DOCTORS = [
  { label: "Register as a doctor", href: "/settings/doctor" },
  { label: "How it works", href: "/blog/consult-online-as-a-doctor" },
];
const COMPANY = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contacts" },
];
const LEGAL = [
  { label: "Privacy policy", href: "/policy" },
  { label: "Terms", href: "/terms" },
  { label: "License", href: "/license" },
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

function LinkColumn({ title, links }) {
  return (
    <VStack as="nav" aria-label={title} gap={3}>
      <Text type="label" weight="semibold">
        {title}
      </Text>
      {links.map((l) => (
        <Link key={l.href} href={l.href} display="block">
          <Text color="secondary" type="supporting">
            {l.label}
          </Text>
        </Link>
      ))}
    </VStack>
  );
}

// The band above the links: an invitation to sign up, or a way back in once signed in.
function NextStep({ firstName, isSignedIn }) {
  return (
    <Card padding={8} className="relative isolate overflow-hidden">
      <VStack aria-hidden className="absolute inset-0 -z-10 bg-linear-to-br from-accent-muted via-transparent to-transparent" />
      <HStack gap={6} align="center" justify="between" wrap="wrap">
        <VStack gap={2} className="max-w-xl">
          <Heading level={2}>{isSignedIn ? `Welcome back${firstName ? `, ${firstName}` : ""}` : "See a doctor this week"}</Heading>
          <Text color="secondary" textWrap="pretty">
            {isSignedIn
              ? "Your bookings, video consultations and patient details are in one place."
              : "Book a hospital visit or a video consultation in a few minutes. You'll see every doctor's fee before you book."}
          </Text>
        </VStack>
        <HStack gap={2} wrap="wrap">
          {isSignedIn ? (
            <Button label="My bookings" variant="primary" href="/bookings" endContent={<Icon icon={ArrowRight} />} />
          ) : (
            <Button label="Create an account" variant="primary" href="/SignUp" endContent={<Icon icon={ArrowRight} />} />
          )}
          <Button label="Find a hospital" href="/search" />
        </HStack>
      </HStack>
    </Card>
  );
}

export default function Footer() {
  const { email, firstName } = useContext(UserContext);
  const isSignedIn = !!email;
  const isAdmin = useIsAdmin();

  // Signed in: the account's own pages. Signed out: only ways to sign in or sign up.
  const account = isSignedIn
    ? [
        { label: "Dashboard", href: "/settings" },
        { label: "My bookings", href: "/bookings" },
        { label: "Doctor profile", href: "/settings/doctor" },
        ...(isAdmin ? [{ label: "Admin panel", href: "/admin" }] : []),
      ]
    : [
        { label: "Sign in", href: "/SignIn" },
        { label: "Create an account", href: "/SignUp" },
      ];

  return (
    <VStack as="footer" gap={10} className="mx-auto mt-auto w-full max-w-6xl px-5 pb-10 pt-16 sm:px-8">
      <Reveal>
        <NextStep firstName={firstName} isSignedIn={isSignedIn} />
      </Reveal>

      <VStack gap={10} className="lg:flex-row">
        <VStack gap={4} className="lg:w-64 lg:shrink-0">
          <HStack gap={2} align="center">
            <img src="/logo.png" alt="" className="size-7" />
            <Text weight="bold" size="lg">
              DocBook
            </Text>
          </HStack>
          <Text color="secondary" type="supporting" textWrap="pretty">
            Find a hospital, book a doctor and consult over video, all in one calm place.
          </Text>
          <Link href={`mailto:${SUPPORT_EMAIL}`}>
            <HStack gap={2} align="center">
              <Icon icon={Mail} size="sm" color="secondary" />
              <Text type="supporting" color="secondary">
                {SUPPORT_EMAIL}
              </Text>
            </HStack>
          </Link>
        </VStack>
        <Grid columns={{ minWidth: 128, repeat: "fit" }} gap={6} className="flex-1">
          <LinkColumn title="Care" links={CARE} />
          <LinkColumn title="Your account" links={account} />
          <LinkColumn title="For doctors" links={DOCTORS} />
          <LinkColumn title="Company" links={COMPANY} />
          <LinkColumn title="Legal" links={LEGAL} />
        </Grid>
      </VStack>

      {/* DocBook isn't for emergencies; say so where everyone can see it. */}
      <HStack gap={3} align="center" padding={4} className="rounded-lg border border-border">
        <Icon icon={Siren} color="error" className="shrink-0" />
        <Text type="supporting" color="secondary" textWrap="pretty">
          In a medical emergency, don&apos;t wait for a booking. Call 112, or 108 for an ambulance.
        </Text>
      </HStack>

      <VStack gap={6}>
        <Divider />
        <HStack justify="between" align="center" wrap="wrap" gap={4}>
          <Text type="supporting" color="secondary">
            © {new Date().getFullYear()} DocBook. All rights reserved.
          </Text>
          <HStack gap={1} align="center">
            {SOCIAL.map((s) => (
              <IconButton
                key={s.label}
                label={s.label}
                variant="ghost"
                size="sm"
                icon={<Icon icon={s.icon} />}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
              />
            ))}
            <Button
              label="Back to top"
              variant="ghost"
              size="sm"
              icon={<Icon icon={ArrowUp} />}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            />
          </HStack>
        </HStack>
      </VStack>
    </VStack>
  );
}

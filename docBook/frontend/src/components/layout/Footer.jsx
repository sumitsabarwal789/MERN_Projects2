import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";

const COLUMNS = [
  {
    title: "Care",
    links: [
      { label: "Find a hospital", href: "/search" },
      { label: "Online doctors", href: "/online-doctors" },
      { label: "Video consultation", href: "/confirm" },
      { label: "Create an account", href: "/SignUp" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contacts" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/policy" },
      { label: "Terms", href: "/terms" },
      { label: "License", href: "/license" },
    ],
  },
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

export default function Footer() {
  return (
    <VStack as="footer" gap={8} className="mx-auto mt-auto w-full max-w-6xl px-5 pb-10 pt-16 sm:px-8">
      <Divider />
      <Grid columns={{ minWidth: 180, repeat: "fit" }} gap={8}>
        <VStack gap={3}>
          <HStack gap={2} align="center">
            <img src="/logo.png" alt="" className="size-7" />
            <Text weight="bold" size="lg">
              DocBook
            </Text>
          </HStack>
          <Text color="secondary" type="supporting" textWrap="pretty">
            Find a hospital, book a doctor and consult over video, all in one calm place.
          </Text>
        </VStack>
        {COLUMNS.map((col) => (
          <VStack key={col.title} gap={3}>
            <Text type="label" weight="semibold">
              {col.title}
            </Text>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} display="block">
                <Text color="secondary" type="supporting">
                  {l.label}
                </Text>
              </Link>
            ))}
          </VStack>
        ))}
      </Grid>
      <HStack justify="between" align="center" wrap="wrap" gap={4}>
        <Text type="supporting" color="secondary">
          © {new Date().getFullYear()} DocBook. All rights reserved.
        </Text>
        <HStack gap={1}>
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
        </HStack>
      </HStack>
    </VStack>
  );
}

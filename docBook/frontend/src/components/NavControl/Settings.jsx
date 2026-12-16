import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { CalendarCheck, ChevronRight, FileText, Info, UserRound } from "lucide-react";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";

const ITEMS = [
  { href: "/settings/update", icon: UserRound, title: "Account", description: "Update your name or change your password." },
  { href: "/Bookings", icon: CalendarCheck, title: "My bookings", description: "See your upcoming and past appointments." },
  { href: "/about", icon: Info, title: "About", description: "Learn more about DocBook." },
  { href: "/license", icon: FileText, title: "License agreement", description: "The terms DocBook is offered under." },
];

const Settings = () => (
  <VStack className="relative isolate">
    <PageBackdrop />
    <PageContainer>
      <PageHeader eyebrow="Settings" title="Your account" description="Manage your profile and find your way around." />
      <VStack gap={3} className="mx-auto w-full max-w-2xl">
        {ITEMS.map((item, i) => (
          <Reveal key={item.href} delay={i * 0.05}>
            <ClickableCard label={item.title} href={item.href} padding={5} className="transition-shadow hover:ring-accent-soft">
              <HStack gap={4} align="center">
                <HStack justify="center" align="center" className="size-11 shrink-0 rounded-md bg-accent-muted">
                  <Icon icon={item.icon} color="accent" />
                </HStack>
                <VStack gap={0.5} className="flex-1">
                  <Text weight="semibold">{item.title}</Text>
                  <Text type="supporting" color="secondary">
                    {item.description}
                  </Text>
                </VStack>
                <Icon icon={ChevronRight} color="secondary" />
              </HStack>
            </ClickableCard>
          </Reveal>
        ))}
      </VStack>
    </PageContainer>
  </VStack>
);

export default Settings;

import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import Reveal from "../motion/Reveal";

// Centered page column with the site's standard side and vertical padding.
export function PageContainer({ children, width = "max-w-6xl", className = "" }) {
  return (
    <VStack gap={10} className={`mx-auto w-full ${width} px-5 py-14 sm:px-8 lg:py-20 ${className}`}>
      {children}
    </VStack>
  );
}

// Eyebrow, title and a short description at the top of a page.
export function PageHeader({ eyebrow, title, description, align = "center", actions }) {
  const centered = align === "center";
  return (
    <Reveal>
      <VStack gap={3} hAlign={centered ? "center" : "start"}>
        {eyebrow && (
          <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
            {eyebrow}
          </Text>
        )}
        <Heading level={1} type="display-3" justify={centered ? "center" : "start"} textWrap="balance">
          {title}
        </Heading>
        {description && (
          <Text type="large" color="secondary" justify={centered ? "center" : "start"} textWrap="pretty" className="max-w-2xl">
            {description}
          </Text>
        )}
        {actions}
      </VStack>
    </Reveal>
  );
}

// Glowing backdrop behind a page's first section: a faint grid and a soft accent light.
export function PageBackdrop() {
  return (
    <VStack aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-136 overflow-hidden">
      <VStack className="bg-grid absolute inset-0" />
      <VStack className="glow-accent absolute left-1/2 top-0 h-80 w-176 -translate-x-1/2 opacity-60" />
    </VStack>
  );
}

// Long-form text page (about, terms, privacy, license): header plus a readable card.
export function DocPage({ eyebrow, title, description, children }) {
  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer width="max-w-3xl">
        <PageHeader eyebrow={eyebrow} title={title} description={description} />
        <Reveal>
          <Card padding={8} elevation="low">
            <VStack className="prose-doc">{children}</VStack>
          </Card>
        </Reveal>
        <HStack justify="center">
          <Button label="Back to home" variant="ghost" href="/" />
        </HStack>
      </PageContainer>
    </VStack>
  );
}

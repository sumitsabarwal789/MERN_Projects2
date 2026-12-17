import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { ArrowRight, CalendarDays, FileText, Mail } from "lucide-react";
import { PageBackdrop, PageContainer } from "../../components/layout/Page";
import ScrollProgress from "../../components/motion/ScrollProgress";
import Reveal from "../../components/motion/Reveal";
import { FocusIn } from "../../components/Home/HeroFx";
import { DOCUMENTS, SUPPORT_EMAIL, sectionId } from "./documents";

function Bullet() {
  return <VStack aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />;
}

function Block({ block }) {
  if (block.p) {
    return (
      <Text color="secondary" textWrap="pretty" className="leading-relaxed">
        {block.p}
      </Text>
    );
  }
  if (block.note) {
    return (
      <HStack gap={3} padding={4} className="rounded-lg border-l-4 border-accent bg-accent-muted">
        <Text weight="medium" textWrap="pretty">
          {block.note}
        </Text>
      </HStack>
    );
  }
  if (block.list) {
    return (
      <VStack gap={2.5}>
        {block.list.map((item) => (
          <HStack key={item} gap={3} align="start">
            <Bullet />
            <Text color="secondary" textWrap="pretty" className="leading-relaxed">
              {item}
            </Text>
          </HStack>
        ))}
      </VStack>
    );
  }
  if (block.terms) {
    return (
      <VStack gap={0} className="divide-y divide-border rounded-lg border border-border">
        {block.terms.map((t) => (
          <VStack key={t.term} gap={1} padding={4} className="sm:flex-row sm:gap-6">
            <Text weight="semibold" className="sm:w-44 sm:shrink-0">
              {t.term}
            </Text>
            <Text color="secondary" textWrap="pretty" className="leading-relaxed">
              {t.text}
            </Text>
          </VStack>
        ))}
      </VStack>
    );
  }
  return null;
}

// One legal document: summary up front, numbered sections, contents that follow you down the page.
export default function LegalPage({ slug }) {
  const doc = DOCUMENTS.find((d) => d.slug === slug);
  const others = DOCUMENTS.filter((d) => d.slug !== slug);

  return (
    <VStack className="relative isolate">
      <ScrollProgress />
      <PageBackdrop />
      <PageContainer>
        <VStack gap={6}>
          <TabList value={doc.slug} onChange={() => {}} hasDivider>
            {DOCUMENTS.map((d) => (
              <Tab key={d.slug} value={d.slug} label={d.label} href={`/${d.slug}`} />
            ))}
          </TabList>
          <FocusIn>
            <Text type="label" weight="semibold" color="accent">
              Legal
            </Text>
          </FocusIn>
          <FocusIn delay={0.1}>
            <Heading level={1} type="display-2" textWrap="balance">
              {doc.title}
            </Heading>
          </FocusIn>
          <FocusIn delay={0.2}>
            <VStack gap={3} className="max-w-2xl">
              <HStack gap={2} align="center">
                <Icon icon={CalendarDays} size="sm" color="secondary" />
                <Text type="supporting" color="secondary">
                  Last updated {doc.updated}
                </Text>
              </HStack>
              <Text size="lg" color="secondary" textWrap="pretty">
                {doc.intro}
              </Text>
            </VStack>
          </FocusIn>
        </VStack>

        {/* The short version, before the detail */}
        <Reveal>
          <VStack gap={4}>
            <Heading level={2}>At a glance</Heading>
            <Grid columns={{ minWidth: 220 }} gap={4}>
              {doc.glance.map((g) => (
                <Card key={g.title} padding={5} height="100%">
                  <VStack gap={3}>
                    <HStack justify="center" align="center" className="size-10 rounded-lg bg-accent-muted">
                      <Icon icon={g.icon} color="accent" />
                    </HStack>
                    <VStack gap={1}>
                      <Text weight="semibold">{g.title}</Text>
                      <Text type="supporting" color="secondary" textWrap="pretty">
                        {g.text}
                      </Text>
                    </VStack>
                  </VStack>
                </Card>
              ))}
            </Grid>
          </VStack>
        </Reveal>

        <VStack gap={10} className="lg:flex-row lg:items-start">
          <VStack as="nav" aria-label="Contents" gap={3} className="hidden lg:sticky lg:top-24 lg:flex lg:w-60 lg:shrink-0">
            <Text type="label" color="secondary">
              Contents
            </Text>
            <VStack gap={2} className="border-l border-border pl-4">
              {doc.sections.map((s, i) => (
                <Link key={s.title} href={`#${sectionId(s.title)}`}>
                  <Text type="supporting" color="secondary">
                    {i + 1}. {s.title}
                  </Text>
                </Link>
              ))}
            </VStack>
          </VStack>

          <VStack as="article" gap={4} className="min-w-0 max-w-3xl flex-1">
            {doc.sections.map((s, i) => (
              <Reveal key={s.title} y={12}>
                <Card padding={6}>
                  <VStack as="section" gap={4} aria-labelledby={sectionId(s.title)}>
                    <HStack gap={3} align="center">
                      <HStack justify="center" align="center" className="size-8 shrink-0 rounded-full bg-accent-muted">
                        <Text type="supporting" weight="bold" color="accent" hasTabularNumbers>
                          {i + 1}
                        </Text>
                      </HStack>
                      <Heading level={2} id={sectionId(s.title)} className="scroll-mt-24">
                        {s.title}
                      </Heading>
                    </HStack>
                    {s.blocks.map((b, j) => (
                      <Block key={j} block={b} />
                    ))}
                  </VStack>
                </Card>
              </Reveal>
            ))}

            <Card padding={6} className="hud-frame">
              <HStack gap={4} align="center" justify="between" wrap="wrap">
                <VStack gap={1}>
                  <Text weight="semibold">Questions about the {doc.title.toLowerCase()}?</Text>
                  <Text type="supporting" color="secondary">
                    Email us and we&apos;ll reply within one working day.
                  </Text>
                </VStack>
                <Button label={SUPPORT_EMAIL} variant="primary" href={`mailto:${SUPPORT_EMAIL}`} icon={<Icon icon={Mail} />} />
              </HStack>
            </Card>
          </VStack>
        </VStack>

        <VStack gap={4}>
          <Heading level={2}>Other legal documents</Heading>
          <Grid columns={{ minWidth: 260, repeat: "fit" }} gap={4}>
            {others.map((d) => (
              <ClickableCard key={d.slug} label={d.title} href={`/${d.slug}`} padding={5}>
                <HStack gap={4} align="center">
                  <HStack justify="center" align="center" className="size-10 shrink-0 rounded-lg bg-accent-muted">
                    <Icon icon={FileText} color="accent" />
                  </HStack>
                  <VStack gap={0.5} className="min-w-0 flex-1">
                    <Text weight="semibold">{d.title}</Text>
                    <Text type="supporting" color="secondary">
                      {d.summary}
                    </Text>
                  </VStack>
                  <Icon icon={ArrowRight} color="secondary" />
                </HStack>
              </ClickableCard>
            ))}
          </Grid>
        </VStack>
      </PageContainer>
    </VStack>
  );
}

import { useParams } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { Token } from "@astryxdesign/core/Token";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { ArrowLeft, ArrowRight, Check, Clock, FileQuestion, TriangleAlert } from "lucide-react";
import { PageBackdrop, PageContainer } from "../components/layout/Page";
import ScrollProgress from "../components/motion/ScrollProgress";
import Reveal from "../components/motion/Reveal";
import { FocusIn } from "../components/Home/HeroFx";
import PostCover from "./blog/PostCover";
import PostCard from "./blog/PostCard";
import { POSTS, readingMinutes, sectionId, topicLabel } from "./blog/posts";

function Section({ section }) {
  return (
    <VStack as="section" gap={4} aria-labelledby={sectionId(section.heading)} className="scroll-mt-24">
      <Heading level={2} id={sectionId(section.heading)}>
        {section.heading}
      </Heading>
      {section.paragraphs?.map((p) => (
        <Text key={p} size="lg" color="secondary" textWrap="pretty">
          {p}
        </Text>
      ))}
      {section.list && (
        <VStack gap={3}>
          {section.list.map((item) => (
            <HStack key={item} gap={3} align="start">
              {section.isWarning ? (
                <HStack justify="center" align="center" className="mt-0.5 size-6 shrink-0">
                  <Icon icon={TriangleAlert} size="sm" color="error" />
                </HStack>
              ) : (
                <HStack justify="center" align="center" className="mt-0.5 size-6 shrink-0 rounded-full bg-accent-muted">
                  <Icon icon={Check} size="xsm" color="accent" />
                </HStack>
              )}
              <Text size="lg" color="secondary" textWrap="pretty">
                {item}
              </Text>
            </HStack>
          ))}
        </VStack>
      )}
    </VStack>
  );
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <PageContainer>
        <Card padding={10}>
          <EmptyState
            icon={<Icon icon={FileQuestion} />}
            title="We couldn't find that guide"
            description="It may have moved. Browse all our guides instead."
            actions={<Button label="All guides" variant="primary" href="/blog" />}
          />
        </Card>
      </PageContainer>
    );
  }

  // Guides on the same topic first, then the rest.
  const related = [...POSTS.filter((p) => p.topic === post.topic), ...POSTS.filter((p) => p.topic !== post.topic)]
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <VStack className="relative isolate">
      <ScrollProgress />
      <PageBackdrop />
      <PageContainer>
        <VStack gap={6}>
          <HStack>
            <Button label="All guides" variant="ghost" size="sm" href="/blog" icon={<Icon icon={ArrowLeft} />} />
          </HStack>
          <FocusIn>
            <HStack gap={2} align="center" wrap="wrap">
              <Token label={topicLabel(post.topic)} size="sm" />
              <HStack gap={1} align="center">
                <Icon icon={Clock} size="xsm" color="secondary" />
                <Text type="supporting" color="secondary">
                  {readingMinutes(post)} min read
                </Text>
              </HStack>
            </HStack>
          </FocusIn>
          <FocusIn delay={0.1}>
            <Heading level={1} type="display-2" textWrap="balance" className="max-w-3xl">
              {post.title}
            </Heading>
          </FocusIn>
          <FocusIn delay={0.2}>
            <Text size="lg" color="secondary" textWrap="pretty" className="max-w-2xl">
              {post.summary}
            </Text>
          </FocusIn>
        </VStack>

        <Reveal>
          <PostCover post={post} className="aspect-8/5 max-w-3xl rounded-xl border border-border" />
        </Reveal>

        <VStack gap={10} className="lg:flex-row lg:items-start">
          {/* On wide screens, the contents stay in view beside the guide. */}
          <VStack as="nav" aria-label="In this guide" gap={3} className="lg:sticky lg:top-24 lg:w-56 lg:shrink-0">
            <Text type="label" color="secondary">
              In this guide
            </Text>
            <VStack gap={2} className="border-l border-border pl-4">
              {post.sections.map((s) => (
                <Link key={s.heading} href={`#${sectionId(s.heading)}`}>
                  {s.heading}
                </Link>
              ))}
            </VStack>
          </VStack>

          <VStack as="article" gap={10} className="min-w-0 max-w-2xl flex-1">
            {post.sections.map((s) => (
              <Reveal key={s.heading} y={16}>
                <Section section={s} />
              </Reveal>
            ))}

            <Card padding={6} className="hud-frame">
              <HStack gap={4} align="center" justify="between" wrap="wrap">
                <VStack gap={1}>
                  <Text weight="semibold">Ready for the next step?</Text>
                  <Text type="supporting" color="secondary">
                    This guide is general information, not medical advice for your situation.
                  </Text>
                </VStack>
                <Button label={post.cta.label} variant="primary" href={post.cta.href} endContent={<Icon icon={ArrowRight} />} />
              </HStack>
            </Card>
          </VStack>
        </VStack>

        <VStack gap={5} className="pt-6">
          <Heading level={2}>Related guides</Heading>
          <VStack gap={5} className="sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.06} className="h-full">
                <PostCard post={p} />
              </Reveal>
            ))}
          </VStack>
        </VStack>
      </PageContainer>
    </VStack>
  );
}

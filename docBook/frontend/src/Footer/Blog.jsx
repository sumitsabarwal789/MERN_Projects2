import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { PageBackdrop, PageContainer } from "../components/layout/Page";
import { FocusIn } from "../components/Home/HeroFx";
import Reveal from "../components/motion/Reveal";
import PostCard from "./blog/PostCard";
import { POSTS, TOPICS } from "./blog/posts";
import HeroArt from "./blog/HeroArt";

export default function Blog() {
  const [topic, setTopic] = useState("all");
  const [featured, ...rest] = POSTS;
  const shown = topic === "all" ? rest : POSTS.filter((p) => p.topic === topic);

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer>
        {/* Hero: the headline beside a fan of guide illustrations */}
        <VStack gap={8} align="center" className="lg:flex-row lg:gap-12">
          <VStack gap={4} className="flex-1 text-center lg:text-left">
            <FocusIn>
              <Text type="label" weight="semibold" color="accent">
                Blog
              </Text>
            </FocusIn>
            <FocusIn delay={0.1}>
              <Heading level={1} type="display-1" textWrap="balance">
                Guides for getting the care you need
              </Heading>
            </FocusIn>
            <FocusIn delay={0.2}>
              <Text size="lg" color="secondary" textWrap="pretty" className="max-w-xl lg:max-w-none">
                Practical help with booking a doctor, preparing for a video consultation, and knowing when to go in
                person. Written for patients and families in India.
              </Text>
            </FocusIn>
          </VStack>
          <VStack className="w-full max-w-md shrink-0 lg:max-w-lg">
            <HeroArt />
          </VStack>
        </VStack>

        <Reveal>
          <PostCard post={featured} isFeatured />
        </Reveal>

        <VStack gap={6}>
          <HStack gap={4} align="center" justify="between" wrap="wrap">
            <Heading level={2}>{topic === "all" ? "More guides" : TOPICS.find((t) => t.value === topic).label}</Heading>
            <ToggleButtonGroup label="Filter guides by topic" type="single" size="sm" value={topic} onChange={(t) => t && setTopic(t)}>
              {TOPICS.map((t) => (
                <ToggleButton key={t.value} value={t.value} label={t.label} />
              ))}
            </ToggleButtonGroup>
          </HStack>

          {/* Cards slide to their new places when the topic changes. */}
          <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {shown.map((post) => (
                <motion.div
                  key={post.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  className="h-full"
                >
                  <PostCard post={post} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </VStack>
      </PageContainer>
    </VStack>
  );
}

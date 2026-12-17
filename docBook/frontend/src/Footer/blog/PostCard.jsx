import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { Icon } from "@astryxdesign/core/Icon";
import { ArrowRight, Clock } from "lucide-react";
import PostCover from "./PostCover";
import { readingMinutes, topicLabel } from "./posts";

// A guide in a list. isFeatured lays it out wide, with the cover beside the text.
export default function PostCard({ post, isFeatured = false }) {
  return (
    <ClickableCard label={post.title} href={`/blog/${post.slug}`} padding={0} height="100%" className="overflow-hidden">
      <VStack height="100%" className={isFeatured ? "md:flex-row" : ""}>
        <PostCover post={post} className={isFeatured ? "aspect-8/5 md:aspect-auto md:w-1/2" : "aspect-8/5"} />
        <VStack gap={3} padding={isFeatured ? 8 : 6} className="flex-1 justify-center">
          <HStack gap={2} align="center" wrap="wrap">
            {isFeatured && <Token label="Featured" size="sm" />}
            <Token label={topicLabel(post.topic)} size="sm" />
            <HStack gap={1} align="center">
              <Icon icon={Clock} size="xsm" color="secondary" />
              <Text type="supporting" color="secondary">
                {readingMinutes(post)} min read
              </Text>
            </HStack>
          </HStack>
          <Heading level={isFeatured ? 2 : 3}>{post.title}</Heading>
          <Text color="secondary" textWrap="pretty">
            {post.summary}
          </Text>
          <HStack gap={1} align="center" className="mt-auto pt-2">
            <Text type="supporting" weight="semibold" color="accent">
              Read guide
            </Text>
            <Icon icon={ArrowRight} size="sm" color="accent" />
          </HStack>
        </VStack>
      </VStack>
    </ClickableCard>
  );
}

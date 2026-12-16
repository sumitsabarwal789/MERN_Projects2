import { VStack } from "@astryxdesign/core/VStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";

function BlogCard({ heading = "Default Title", image = "", description = "" }) {
  return (
    <Card padding={0} className="overflow-hidden">
      {image && <img src={image} alt="" loading="lazy" className="aspect-video w-full object-cover" />}
      <VStack gap={3} padding={6}>
        <Heading level={2}>{heading}</Heading>
        <Text color="secondary" textWrap="pretty">
          {description}
        </Text>
      </VStack>
    </Card>
  );
}

export default BlogCard;

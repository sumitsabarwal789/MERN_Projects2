import { VStack } from "@astryxdesign/core/VStack";
import { PageBackdrop, PageContainer, PageHeader } from "../components/layout/Page";
import Reveal from "../components/motion/Reveal";
import BlogCard from "./BlogCard";

const POSTS = [
  {
    heading: "Variety of Hospitals to Choose From",
    image: "/image2.jpg",
    description:
      "When selecting a hospital for business collaboration or investment, it's essential to consider the variety of hospital types available. General hospitals offer a broad range of services, making them a stable and high-demand choice. Specialized hospitals, such as cardiology or oncology centers, cater to niche markets with advanced treatments. Teaching hospitals provide cutting-edge research and training opportunities, ideal for innovation-driven partnerships. Private hospitals focus on premium healthcare experiences, attracting high-value patients, while public hospitals serve large populations with government support. Understanding these options helps businesses align their strategies with the right healthcare institutions for maximum growth and impact.",
  },
  {
    heading: "Availability of Doctors Across India",
    image: "/image1.png",
    description:
      "The availability of doctors across India presents both challenges and business opportunities in the healthcare sector. Urban centers have a surplus of medical professionals, leading to a competitive private healthcare market, while rural areas face a shortage, creating demand for innovative solutions like telemedicine, mobile clinics, and healthcare startups. Businesses investing in digital health platforms, AI-driven diagnostics, and hospital expansion in underserved regions can tap into a growing market. Government initiatives and public-private partnerships further open avenues for collaboration, making healthcare accessibility a lucrative and socially impactful business opportunity in India.",
  },
  {
    heading: "Consult a Doctor Online with Ease",
    image: "/image3.jpg",
    description:
      "Busy? No problem! Our business is transforming healthcare accessibility by offering seamless online doctor consultations. Through our platform, patients can connect with qualified doctors across specialties, anytime and anywhere. We provide a scalable and cost-effective model, including subscription plans, on-demand consultations, and corporate healthcare solutions. Leveraging AI-driven diagnostics and a user-friendly interface, we enhance patient experience while optimizing operational efficiency. With government support for digital healthcare and growing demand for telemedicine, our platform is set to redefine medical accessibility, making quality healthcare more convenient and affordable for everyone.",
  },
];

export default function Blog() {
  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer width="max-w-3xl">
        <PageHeader eyebrow="Blog" title="Notes on care in India" description="Thoughts on hospitals, doctors and consulting online." />
        <VStack gap={8}>
          {POSTS.map((p, i) => (
            <Reveal key={p.heading} delay={i * 0.05}>
              <BlogCard {...p} />
            </Reveal>
          ))}
        </VStack>
      </PageContainer>
    </VStack>
  );
}

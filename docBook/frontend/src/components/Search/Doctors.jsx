import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Token } from "@astryxdesign/core/Token";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Divider } from "@astryxdesign/core/Divider";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { ArrowRight, Building2, GraduationCap, Stethoscope, Video } from "lucide-react";
import Accordion from "./Accordian";
import NextThreeDaysPicker from "./Date";
import { useHospitalDoctorStore } from "../store";
import { UserContext } from "../../context/contexts";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";

const MODE_COPY = {
  offline: { label: "Hospital visit", icon: Building2, book: "Book hospital visit", hint: "See the doctor in person at the hospital." },
  online: { label: "Video consult", icon: Video, book: "Book video consult", hint: "Consult from home over video. Start the call from My bookings." },
};

const feesOf = (doctor) => doctor.fees || { offline: doctor.fee, online: doctor.fee };

function DoctorCard({ doctor, email, isSubmitted, onFormSubmit, selectedTime, setSelectedTime, onBook }) {
  const [mode, setMode] = useState("offline");
  const fees = feesOf(doctor);
  const time = selectedTime[doctor.id];
  const canBook = !!time && isSubmitted;

  return (
    <Card height="100%" className="transition-shadow hover:ring-accent-soft">
      <VStack gap={5} height="100%">
        <HStack gap={4} align="center">
          <Avatar name={doctor.name} src="/image1.png" size="lg" />
          <VStack gap={1} className="min-w-0">
            <Heading level={3} maxLines={1}>
              {doctor.name}
            </Heading>
            <Text color="secondary" type="supporting">
              {doctor.specialization}
            </Text>
          </VStack>
        </HStack>

        <HStack gap={2} wrap="wrap">
          {doctor.qualification && <Token label={doctor.qualification} icon={<Icon icon={GraduationCap} />} size="sm" />}
          {doctor.sample && <Token label="Sample profile" size="sm" />}
        </HStack>

        <Divider />

        <VStack gap={2}>
          <Text type="label" color="secondary">
            Consultation fees
          </Text>
          <HStack gap={2} align="stretch">
            {["offline", "online"].map((m) => (
              <VStack
                key={m}
                gap={0.5}
                padding={3}
                className={`flex-1 rounded-md border border-border transition-colors ${mode === m ? "bg-accent-muted" : ""}`}
              >
                <HStack gap={1.5} align="center">
                  <Icon icon={MODE_COPY[m].icon} size="sm" color={mode === m ? "accent" : "secondary"} />
                  <Text type="supporting" color="secondary">
                    {MODE_COPY[m].label}
                  </Text>
                </HStack>
                <Text size="xl" weight="bold" hasTabularNumbers>
                  ₹{Number(fees[m]).toLocaleString("en-IN")}
                </Text>
                {m === "online" && fees.online < fees.offline && (
                  <Text type="supporting" color="accent">
                    Save ₹{(fees.offline - fees.online).toLocaleString("en-IN")}
                  </Text>
                )}
              </VStack>
            ))}
          </HStack>
        </VStack>

        <VStack gap={2}>
          <Text type="label" color="secondary">
            Consultation type
          </Text>
          <SegmentedControl label={`Consultation type for ${doctor.name}`} value={mode} onChange={setMode} layout="fill">
            {["offline", "online"].map((m) => (
              <SegmentedControlItem
                key={m}
                value={m}
                label={MODE_COPY[m].label}
                icon={<Icon icon={MODE_COPY[m].icon} />}
              />
            ))}
          </SegmentedControl>
          <Text type="supporting" color="secondary">
            {MODE_COPY[mode].hint}
          </Text>
        </VStack>

        <Accordion onFormSubmit={onFormSubmit} />
        <NextThreeDaysPicker />

        {doctor.timings?.length > 0 && (
          <VStack gap={2}>
            <Text type="label" color="secondary">
              Pick a time
            </Text>
            <ToggleButtonGroup
              label={`Times for ${doctor.name}`}
              type="single"
              size="sm"
              value={time || null}
              onChange={(t) => t && setSelectedTime(doctor.id, t)}
            >
              {doctor.timings.map((t) => (
                <ToggleButton key={t} value={t} label={t} />
              ))}
            </ToggleButtonGroup>
          </VStack>
        )}

        <VStack gap={2} className="mt-auto pt-2">
          {email ? (
            <Button
              label={`${MODE_COPY[mode].book} · ₹${Number(fees[mode]).toLocaleString("en-IN")}`}
              variant="primary"
              width="100%"
              endContent={<Icon icon={ArrowRight} />}
              isDisabled={!canBook}
              disabledMessage={!isSubmitted ? "Save patient details first" : "Pick a time first"}
              onClick={() => onBook(mode, fees[mode])}
            />
          ) : (
            <Button label="Sign in to book" variant="primary" width="100%" href="/SignIn" />
          )}
        </VStack>
      </VStack>
    </Card>
  );
}

function DoctorSkeleton({ index }) {
  return (
    <Card>
      <VStack gap={4}>
        <HStack gap={4} align="center">
          <Skeleton width={48} height={48} radius="circle" index={index} />
          <VStack gap={2} className="flex-1">
            <Skeleton width="70%" height={16} index={index} />
            <Skeleton width="40%" height={12} index={index} />
          </VStack>
        </HStack>
        <Skeleton width="100%" height={80} radius={3} index={index} />
        <Skeleton width="100%" height={40} radius={3} index={index} />
      </VStack>
    </Card>
  );
}

export default function Doctors() {
  const { setDoctorName, selectedTime, setSelectedTime, setDoctorId } = useHospitalDoctorStore();
  const { email, url } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const hospitalId = location.state?.hospitalId || sessionStorage.getItem("hospital_id");
  const hospitalName = data?.hospital?.name || location.state?.hospitalName;

  useEffect(() => {
    if (!hospitalId) return;
    const getDataFromServer = async () => {
      try {
        const response = await axios.get(`${url}/api/hospitals/${hospitalId}/doctors`);
        setData(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load doctors for this hospital.");
        setData({ doctors: [] });
      }
    };
    getDataFromServer();
  }, [url, hospitalId]);

  if (!hospitalId) {
    return (
      <PageContainer>
        <Card padding={10}>
          <EmptyState
            icon={<Icon icon={Building2} />}
            title="Choose a hospital first"
            description='Find a hospital, then pick "View doctors" to see who you can book.'
            actions={<Button label="Find a hospital" variant="primary" href="/search" />}
          />
        </Card>
      </PageContainer>
    );
  }

  const doctors = Array.isArray(data?.doctors) ? data.doctors : [];

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer>
        <PageHeader
          eyebrow="Book a doctor"
          title={hospitalName ? `Doctors at ${hospitalName}` : "Doctors"}
          description="Save the patient's details, pick a day and time, then book."
          actions={<Button label="Back to search" variant="ghost" href="/search" />}
        />

        {data?.sample && (
          <Banner
            status="warning"
            title="Sample data"
            description="These doctor profiles are placeholders for demonstrating booking. They are not real doctors at this hospital."
          />
        )}
        {error && <Banner status="error" title={error} />}

        {!data ? (
          <Grid columns={{ minWidth: 300 }} gap={5}>
            {Array.from({ length: 3 }, (_, i) => (
              <DoctorSkeleton key={i} index={i} />
            ))}
          </Grid>
        ) : doctors.length === 0 ? (
          !error && (
            <Card padding={10}>
              <EmptyState
                icon={<Icon icon={Stethoscope} />}
                title="No doctors listed yet"
                description="This hospital hasn't added any doctors. Try another hospital nearby."
                actions={<Button label="Back to search" href="/search" />}
              />
            </Card>
          )
        ) : (
          <Grid columns={{ minWidth: 320 }} gap={5}>
            {doctors.map((doctor, i) => (
              <Reveal key={doctor.id} delay={i * 0.05} className="h-full">
                <DoctorCard
                  doctor={doctor}
                  email={email}
                  isSubmitted={isSubmitted}
                  onFormSubmit={setIsSubmitted}
                  selectedTime={selectedTime}
                  setSelectedTime={setSelectedTime}
                  onBook={(mode, fee) => {
                    setDoctorId(doctor.id);
                    setDoctorName(doctor.name);
                    navigate("/payment", {
                      state: { mode, fee, hospitalId: String(hospitalId), hospitalName, doctorId: doctor.id, doctorName: doctor.name },
                    });
                  }}
                />
              </Reveal>
            ))}
          </Grid>
        )}
      </PageContainer>
    </VStack>
  );
}

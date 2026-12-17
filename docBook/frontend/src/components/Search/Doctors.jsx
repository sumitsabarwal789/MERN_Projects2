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
import { Avatar } from "@astryxdesign/core/Avatar";
import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { SelectableCard } from "@astryxdesign/core/SelectableCard";
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup";
import { ArrowRight, Building2, GraduationCap, Stethoscope, Video } from "lucide-react";
import Accordion from "./Accordian";
import NextThreeDaysPicker from "./Date";
import { useHospitalDoctorStore } from "../store";
import { UserContext } from "../../context/contexts";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";

const MODE_COPY = {
  offline: { label: "Hospital visit", where: "In person", icon: Building2, book: "Book hospital visit" },
  online: { label: "Video consult", where: "From home", icon: Video, book: "Book video consult" },
};

const feesOf = (doctor) => doctor.fees || { offline: doctor.fee, online: doctor.fee };
const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

function DoctorCard({ doctor, email, isSubmitted, onFormSubmit, selectedTime, setSelectedTime, onBook }) {
  // Registered online doctors only take video consultations.
  const modes = doctor.onlineOnly ? ["online"] : ["offline", "online"];
  const [mode, setMode] = useState(modes[0]);
  const fees = feesOf(doctor);
  const time = selectedTime[doctor.id];
  const canBook = !!time && isSubmitted;
  const saving = fees.offline - fees.online;

  return (
    <Card height="100%" padding={6} className="transition duration-300 hover:shadow-xl hover:ring-accent-soft">
      <VStack gap={6} height="100%">
        {/* Who */}
        <HStack gap={4} align="center">
          <Avatar name={doctor.name} src="/image1.png" size="lg" />
          <VStack gap={0.5} className="min-w-0">
            <Heading level={3} maxLines={1}>
              {doctor.name}
            </Heading>
            <Text type="supporting" weight="semibold" color="accent">
              {doctor.specialization}
            </Text>
            {(doctor.experienceYears != null || doctor.languages?.length > 0) && (
              <Text type="supporting" color="secondary" maxLines={1}>
                {[
                  doctor.experienceYears != null && `${doctor.experienceYears} yrs experience`,
                  doctor.languages?.length > 0 && doctor.languages.join(", "),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            )}
            {(doctor.doctorId || doctor.registrationNo) && (
              <Text type="supporting" color="secondary" maxLines={1}>
                {[doctor.doctorId && `ID ${doctor.doctorId}`, doctor.registrationNo && `Reg. no. ${doctor.registrationNo}`]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            )}
            {doctor.qualification && (
              <HStack gap={1.5} align="center">
                <Icon icon={GraduationCap} size="sm" color="secondary" className="shrink-0" />
                <Text type="supporting" color="secondary" maxLines={1}>
                  {doctor.qualification}
                </Text>
              </HStack>
            )}
          </VStack>
        </HStack>

        {doctor.about && (
          <Text type="supporting" color="secondary" textWrap="pretty" maxLines={3}>
            {doctor.about}
          </Text>
        )}

        {/* How, and what it costs */}
        <SelectableCardGroup label="Consultation" isLabelHidden value={mode} onChange={setMode}>
          <Grid columns={modes.length} gap={3} className="w-full">
            {modes.map((m) => (
              <SelectableCard key={m} value={m} label={`${MODE_COPY[m].label}, ${rupees(fees[m])}`} padding={4}>
                <VStack gap={2}>
                  <HStack gap={2} align="center">
                    <Icon icon={MODE_COPY[m].icon} size="sm" color={mode === m ? "accent" : "secondary"} />
                    <Text type="supporting" weight="medium">
                      {MODE_COPY[m].label}
                    </Text>
                  </HStack>
                  <Text size="2xl" weight="bold" hasTabularNumbers>
                    {rupees(fees[m])}
                  </Text>
                  <Text type="supporting" color={m === "online" && saving > 0 && !doctor.onlineOnly ? "accent" : "secondary"}>
                    {m === "online" && saving > 0 && !doctor.onlineOnly ? `Save ${rupees(saving)}` : MODE_COPY[m].where}
                  </Text>
                </VStack>
              </SelectableCard>
            ))}
          </Grid>
        </SelectableCardGroup>

        {/* Booking steps */}
        <VStack gap={5} padding={4} className="rounded-lg border border-border bg-body">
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
        </VStack>

        <VStack gap={2} className="mt-auto">
          {email ? (
            <Button
              label={`${MODE_COPY[mode].book} · ${rupees(fees[mode])}`}
              variant="primary"
              size="lg"
              width="100%"
              endContent={<Icon icon={ArrowRight} />}
              isDisabled={!canBook}
              disabledMessage={!isSubmitted ? "Save patient details first" : "Pick a time first"}
              onClick={() => onBook(mode, fees[mode])}
            />
          ) : (
            <Button label="Sign in to book" variant="primary" size="lg" width="100%" href="/SignIn" />
          )}
          {mode === "online" && (
            <Text type="supporting" color="secondary" justify="center">
              You&apos;ll start the video call from My bookings.
            </Text>
          )}
        </VStack>
      </VStack>
    </Card>
  );
}

function DoctorSkeleton({ index }) {
  return (
    <Card padding={6}>
      <VStack gap={6}>
        <HStack gap={4} align="center">
          <Skeleton width={64} height={64} radius="circle" index={index} />
          <VStack gap={2} className="flex-1">
            <Skeleton width="70%" height={18} index={index} />
            <Skeleton width="40%" height={12} index={index} />
          </VStack>
        </HStack>
        <HStack gap={3}>
          <Skeleton width="50%" height={96} radius={3} index={index} />
          <Skeleton width="50%" height={96} radius={3} index={index} />
        </HStack>
        <Skeleton width="100%" height={160} radius={4} index={index} />
        <Skeleton width="100%" height={44} radius={3} index={index} />
      </VStack>
    </Card>
  );
}

// hospitalId "online" lists the doctors who registered for online consultations.
export default function Doctors({ hospitalId: fixedHospitalId }) {
  const { setDoctorName, selectedTime, setSelectedTime, setDoctorId } = useHospitalDoctorStore();
  const { email, url } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const hospitalId = fixedHospitalId || location.state?.hospitalId || sessionStorage.getItem("hospital_id");
  const isOnlineList = hospitalId === "online";
  const hospitalName = data?.hospital?.name || location.state?.hospitalName;

  useEffect(() => {
    if (!hospitalId) return;
    const getDataFromServer = async () => {
      try {
        const response = await axios.get(`${url}/api/hospitals/${hospitalId}/doctors`);
        setData(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(isOnlineList ? "Failed to load online doctors." : "Failed to load doctors for this hospital.");
        setData({ doctors: [] });
      }
    };
    getDataFromServer();
  }, [url, hospitalId, isOnlineList]);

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
          eyebrow={isOnlineList ? "Video consultations" : "Book a doctor"}
          title={isOnlineList ? "Online doctors" : hospitalName ? `Doctors at ${hospitalName}` : "Doctors"}
          description={
            isOnlineList
              ? "Doctors who consult over video. Save the patient's details, pick a day and time, then book."
              : "Save the patient's details, pick a day and time, then book."
          }
          actions={<Button label={isOnlineList ? "Find a hospital instead" : "Back to search"} variant="ghost" href="/search" />}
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
                title={isOnlineList ? "No online doctors yet" : "No doctors listed yet"}
                description={
                  isOnlineList
                    ? "No doctors have registered for video consultations yet. Doctors can register from their account."
                    : "This hospital hasn't added any doctors. Try another hospital nearby."
                }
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

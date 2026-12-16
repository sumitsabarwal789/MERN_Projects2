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
import { ArrowRight, Building2, GraduationCap, Stethoscope, Video } from "lucide-react";
import Accordion from "./Accordian";
import NextThreeDaysPicker from "./Date";
import { useHospitalDoctorStore } from "../store";
import { UserContext } from "../../context/contexts";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";
import { saveSelection } from "../../screens/consult/consultSelection";

function DoctorCard({ doctor, email, isSubmitted, onFormSubmit, selectedTime, setSelectedTime, onBook, onConsult }) {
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
          <Token label={`₹ ${doctor.fee}`} size="sm" />
          {doctor.qualification && <Token label={doctor.qualification} icon={<Icon icon={GraduationCap} />} size="sm" />}
          {doctor.sample && <Token label="Sample profile" size="sm" />}
        </HStack>

        <Divider />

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
              label="Book appointment"
              variant="primary"
              width="100%"
              endContent={<Icon icon={ArrowRight} />}
              isDisabled={!canBook}
              disabledMessage={!isSubmitted ? "Save patient details first" : "Pick a time first"}
              onClick={onBook}
            />
          ) : (
            <Button label="Sign in to book" variant="primary" width="100%" href="/SignIn" />
          )}
          <Button
            label={`Video consult with ${doctor.name}`}
            variant="ghost"
            width="100%"
            icon={<Icon icon={Video} />}
            isDisabled={!email}
            disabledMessage="Sign in to start a consultation"
            onClick={onConsult}
          />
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
                  onBook={() => {
                    setDoctorId(doctor.id);
                    setDoctorName(doctor.name);
                    navigate("/payment", { state: { amount: doctor.fee } });
                  }}
                  onConsult={() => {
                    if (!email) return;
                    const consult = {
                      hospitalId: String(hospitalId),
                      hospitalName: hospitalName || "",
                      doctorId: doctor.id,
                      doctorName: doctor.name,
                      specialization: doctor.specialization || "",
                    };
                    saveSelection(consult);
                    navigate("/confirm", { state: { consult } });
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

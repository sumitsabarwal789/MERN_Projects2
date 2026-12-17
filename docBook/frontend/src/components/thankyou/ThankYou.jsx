import {
  useState,
  useEffect,
  useContext,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { useLocation, useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { ArrowLeft, CalendarCheck, CalendarDays, Check, CircleCheck, Clock, Copy, Video } from "lucide-react";
import { PageBackdrop } from "../layout/Page";
import Reveal from "../motion/Reveal";
import emailjs from "@emailjs/browser";
import { UserContext } from "../../context/contexts";
import { useHospitalDoctorStore } from "../store";
import ConsultRedirect from "./ConsultRedirect";

const PATIENT_FIELDS = {
  email: "patient_email",
  patientName: "patient_name",
  age: "patient_age",
  patientNo: "patient_no",
};

// Copies each non-empty patient field from the user context over the stored value.
// Returns `current` itself when nothing changed.
function mergePatientFromContext(current, ctx) {
  let next = current;
  for (const key of Object.keys(PATIENT_FIELDS)) {
    const value = ctx[key];
    if (value && String(value).trim() !== "" && String(current[key]) !== String(value)) {
      if (next === current) next = { ...current };
      next[key] = value;
    }
  }
  return next;
}

const ThankYou = () => {
  const { hospitalName, doctorName, passDate, doctorId } =
    useHospitalDoctorStore();
  const selectedTime = useHospitalDoctorStore((state) =>
    state.getSelectedTime(doctorId)
  );

  const formRef = useRef();
  const [showConfetti, setShowConfetti] = useState(true);
  const [sentEmail, setSentEmail] = useState(false);
  const [emailDelivered, setEmailDelivered] = useState(false);
  const [copied, setCopied] = useState(false);

  const userContext = useContext(UserContext);

  const [patientData, setPatientData] = useState({
    email: sessionStorage.getItem("patient_email") || "",
    patientName: sessionStorage.getItem("patient_name") || "",
    age: sessionStorage.getItem("patient_age") || "",
    patientNo: sessionStorage.getItem("patient_no") || "",
  });

  // When the patient details in context arrive or change, merge them into patientData.
  // Done during render rather than in an effect, which avoids an extra render pass.
  const ctx = userContext ?? {};
  const ctxKey = JSON.stringify([ctx.email, ctx.patientName, ctx.age, ctx.patientNo]);
  const [syncedCtxKey, setSyncedCtxKey] = useState(null);
  if (syncedCtxKey !== ctxKey) {
    setSyncedCtxKey(ctxKey);
    const merged = mergePatientFromContext(patientData, ctx);
    if (merged !== patientData) setPatientData(merged);
  }

  // Keep the patient details in sessionStorage so a reload of this page still shows them.
  useEffect(() => {
    Object.entries(PATIENT_FIELDS).forEach(([key, storageKey]) => {
      if (patientData[key]) sessionStorage.setItem(storageKey, String(patientData[key]));
    });
  }, [patientData]);

  const location = useLocation();
  const navigate = useNavigate();

  const locationPaymentId = location.state?.paymentId;
  const isOnline = location.state?.mode === "online";
  const consult = location.state?.consult?.bookingId ? location.state.consult : null;
  const paymentId =
    locationPaymentId || sessionStorage.getItem("payment_id") || "";

  useEffect(() => {
    if (locationPaymentId) {
      sessionStorage.setItem("payment_id", locationPaymentId);
    }
  }, [locationPaymentId]);

  useEffect(() => {
    if (hospitalName) sessionStorage.setItem("hospital_name", hospitalName);
    if (doctorName) sessionStorage.setItem("doctor_name", doctorName);
    if (passDate) sessionStorage.setItem("pass_date", passDate);
    if (selectedTime) sessionStorage.setItem("selected_time", selectedTime);
  }, [hospitalName, doctorName, passDate, selectedTime]);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!patientData.email || sentEmail) return;

    if (!patientData.email.includes("@")) {
      console.warn("Invalid email format, skipping email send");
      return;
    }

    const form = formRef.current;
    if (!form) {
      console.warn("Form reference not available, skipping email send");
      return;
    }

    // Wrapped in a promise so a synchronous throw from sendForm is handled the same
    // way as a failed send. Either way the email is marked as handled afterwards.
    Promise.resolve()
      .then(() =>
        emailjs.sendForm("service_xlebmkm", "template_uivog5s", form, {
          publicKey: "wVA7BqmWrXOSlI8ew",
        })
      )
      .then(() => setEmailDelivered(true))
      .catch((error) => {
        console.error("Email sending failed:", error?.text || error);
      })
      .finally(() => setSentEmail(true));
  }, [patientData.email, sentEmail]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(paymentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Random positions are picked once, when the page mounts.
  const [confettiPieces] = useState(() =>
    Array.from({ length: 50 }, (_, index) => ({
      id: index,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2000}ms`,
      animationDuration: `${Math.random() * 3000 + 2000}ms`,
    }))
  );

  const isDataMissing = useMemo(() => {
    const ageString = String(patientData.age);

    const emailMissing = !patientData.email || patientData.email.trim() === "";
    const nameMissing =
      !patientData.patientName || patientData.patientName.trim() === "";
    const ageMissing = !ageString || ageString.trim() === "";
    const noMissing =
      !patientData.patientNo || String(patientData.patientNo).trim() === "";

    return emailMissing || nameMissing || ageMissing || noMissing;
  }, [patientData]);

  const populateMissingData = useCallback(() => {
    try {
      const updatedData = {
        email:
          userContext?.email && userContext.email.trim() !== ""
            ? userContext.email
            : "patient@example.com",
        patientName:
          userContext?.patientName && userContext.patientName.trim() !== ""
            ? userContext.patientName
            : userContext?.firstName && userContext.firstName.trim() !== ""
            ? `${userContext.firstName} ${userContext.lastName || ""}`.trim()
            : "Patient",
        age:
          userContext?.age && String(userContext.age).trim() !== ""
            ? userContext.age
            : "30",
        patientNo:
          userContext?.patientNo && String(userContext.patientNo).trim() !== ""
            ? userContext.patientNo
            : "12345",
      };

      Object.keys(updatedData).forEach((key) => {
        if (!updatedData[key] || String(updatedData[key]).trim() === "") {
          if (key === "email") updatedData[key] = "patient@example.com";
          else if (key === "patientName") updatedData[key] = "Patient";
          else if (key === "age") updatedData[key] = "30";
          else if (key === "patientNo") updatedData[key] = "12345";
        }
      });

      setPatientData(updatedData);

      if (import.meta.env.DEV) {
        console.log("Patient data populated successfully:", updatedData);
      }
    } catch (error) {
      console.error("Error populating patient data:", error);

      const fallbackData = {
        email: "patient@example.com",
        patientName: "Patient",
        age: "30",
        patientNo: "12345",
      };
      setPatientData(fallbackData);
    }
  }, [userContext]);

  useEffect(() => {
    let isMounted = true;

    if (isDataMissing && isMounted) {
      if (import.meta.env.DEV) {
        console.log("Auto-filling missing patient data");
      }

      const timer = setTimeout(() => {
        if (isMounted) {
          populateMissingData();
        }
      }, 100);

      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [isDataMissing, populateMissingData]);

  // What was just paid for comes first; the store and session copies are fallbacks.
  const paid = location.state?.booking || location.state?.consult || {};
  const shownDoctor = paid.doctorName || doctorName || sessionStorage.getItem("doctor_name");
  const shownHospital = paid.hospitalName || hospitalName || sessionStorage.getItem("hospital_name");
  const shownDate = paid.date || passDate || sessionStorage.getItem("pass_date");
  const shownTime = paid.time || selectedTime || sessionStorage.getItem("selected_time");

  const navigateToPatientDetails = () => {
    navigate("/search");
  };

  return (
    <>
      <form ref={formRef} hidden>
        <input
          type="text"
          name="to_name"
          value={patientData.patientName || ""}
          readOnly
        />
        <input
          type="email"
          name="to_email"
          value={patientData.email || ""}
          readOnly
        />
        <input
          type="text"
          name="patient_no"
          value={patientData.patientNo || ""}
          readOnly
        />
        <input type="text" name="Payment_ID" value={paymentId || ""} readOnly />
        <input
          type="text"
          name="date"
          value={passDate || sessionStorage.getItem("pass_date") || ""}
          readOnly
        />
        <input
          type="text"
          name="time"
          value={selectedTime || sessionStorage.getItem("selected_time") || ""}
          readOnly
        />
        <input
          type="text"
          name="doctor_name"
          value={doctorName || sessionStorage.getItem("doctor_name") || ""}
          readOnly
        />
        <input
          type="text"
          name="hospital_name"
          value={hospitalName || sessionStorage.getItem("hospital_name") || ""}
          readOnly
        />
      </form>

      {showConfetti && (
        <VStack aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {confettiPieces.map(({ id, left, animationDelay, animationDuration }) => (
            <span key={id} className="confetti-piece" style={{ left, animationDelay, animationDuration }} />
          ))}
        </VStack>
      )}

      <VStack className="relative isolate">
        <PageBackdrop />
        <VStack className="mx-auto w-full max-w-xl px-5 py-14 sm:px-8 lg:py-24">
          <Reveal>
            <Card padding={8} elevation="high" className="surface-glass">
              <VStack gap={6}>
                <VStack gap={3} hAlign="center">
                  <VStack className="relative">
                    <VStack aria-hidden className="glow-accent absolute -inset-6" />
                    <HStack justify="center" align="center" className="relative size-16 rounded-full bg-accent-bg text-on-accent">
                      <Icon icon={CircleCheck} size="lg" />
                    </HStack>
                  </VStack>
                  <Heading level={1} type="display-3" justify="center">
                    <span className="text-gradient-accent">You&apos;re booked!</span>
                  </Heading>
                  <Text color="secondary" justify="center" textWrap="balance">
                    Your appointment with <strong>{shownDoctor || "your doctor"}</strong>
                    {shownHospital && (
                      <>
                        {" "}at <strong>{shownHospital}</strong>
                      </>
                    )}{" "}
                    is confirmed.
                  </Text>
                </VStack>

                {consult && <ConsultRedirect consult={consult} />}

                {isDataMissing ? (
                  <VStack gap={3}>
                    <Banner
                      status="warning"
                      title="Some patient details are missing"
                      description="Your appointment was booked, but we need these details for your medical records."
                    />
                    <HStack gap={2} justify="center" wrap="wrap">
                      <Button label="Update patient details" variant="primary" onClick={navigateToPatientDetails} />
                      <Button label="Continue anyway" onClick={populateMissingData} />
                    </HStack>
                  </VStack>
                ) : (
                  <VStack gap={5}>
                    <MetadataList columns={2}>
                      <MetadataListItem label="Patient">{patientData.patientName}</MetadataListItem>
                      <MetadataListItem label="Email">{patientData.email}</MetadataListItem>
                      <MetadataListItem label="Age">{patientData.age}</MetadataListItem>
                      <MetadataListItem label="Patient no.">{patientData.patientNo}</MetadataListItem>
                      <MetadataListItem label="Date" icon={<Icon icon={CalendarDays} />}>
                        {shownDate || "–"}
                      </MetadataListItem>
                      <MetadataListItem label="Time" icon={<Icon icon={Clock} />}>
                        {shownTime || "–"}
                      </MetadataListItem>
                    </MetadataList>

                    {paymentId && (
                      <HStack gap={2} align="center" padding={3} className="rounded-md border border-border bg-body">
                        <VStack gap={0.5} className="min-w-0 flex-1">
                          <Text type="label" color="secondary">
                            Payment ID
                          </Text>
                          <Text weight="medium" className="truncate font-mono">
                            {paymentId}
                          </Text>
                        </VStack>
                        <Button
                          label={copied ? "Copied" : "Copy"}
                          size="sm"
                          icon={<Icon icon={copied ? Check : Copy} />}
                          onClick={copyToClipboard}
                        />
                      </HStack>
                    )}

                    {emailDelivered && (
                      <Banner status="success" title="A confirmation email is on its way." />
                    )}

                    {isOnline && !consult && (
                      <Banner
                        status="info"
                        icon={<Icon icon={Video} />}
                        title="This is a video consultation"
                        description="Start the call from My bookings at your time slot, then share the room code with your doctor."
                      />
                    )}

                    <HStack gap={2} justify="center" wrap="wrap">
                      {!isOnline ? (
                        // Hospital visit: the booking lives in My bookings, so lead there and keep home as a second option.
                        <>
                          <Button label="Go to My bookings" variant="primary" icon={<Icon icon={CalendarCheck} />} href="/bookings" />
                          <Button label="Back to home" icon={<Icon icon={ArrowLeft} />} onClick={() => navigate("/")} />
                        </>
                      ) : !consult ? (
                        <Button label="Go to My bookings" variant="primary" icon={<Icon icon={CalendarCheck} />} href="/bookings" />
                      ) : (
                        <Button label="Back to home" variant="primary" icon={<Icon icon={ArrowLeft} />} onClick={() => navigate("/")} />
                      )}
                      <Button label="Book another" variant="ghost" href="/search" />
                    </HStack>
                  </VStack>
                )}
              </VStack>
            </Card>
          </Reveal>
        </VStack>
      </VStack>
    </>
  );
};

export default ThankYou;

import { useEffect, useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Divider } from "@astryxdesign/core/Divider";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Banner } from "@astryxdesign/core/Banner";
import { Building2, CalendarDays, Clock, Lock, ShieldCheck, Stethoscope, Video, X } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { useHospitalDoctorStore } from "../store";
import { PageBackdrop } from "../layout/Page";
import Reveal from "../motion/Reveal";

export default function Checkout() {
  const { url } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const store = useHospitalDoctorStore();
  const booking = location.state || {};
  const doctorId = booking.doctorId ?? store.doctorId;
  const doctorName = booking.doctorName || store.doctorName;
  const hospitalId = booking.hospitalId || sessionStorage.getItem("hospital_id");
  const hospitalName = booking.hospitalName || store.hospitalName;
  const mode = booking.mode === "online" ? "online" : "offline";
  const { passDate, selectedTime } = store;
  // Shown before paying; the server works out the real price when it creates the order.
  const [amount, setAmount] = useState(booking.fee ?? null);
  const [error, setError] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const currency = "INR";

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  const paymentHandler = async (e) => {
    e.preventDefault();

    if (!hospitalId || doctorId == null) {
      setError("Choose a doctor first.");
      return;
    }
    setError("");
    setIsPaying(true);

    try {
      const response = await fetch(`${url}/api/order`, {
        method: "POST",
        body: JSON.stringify({ hospitalId, doctorId, mode }),
        headers: { "Content-Type": "application/json" },
      });

      const order = await response.json();
      if (!response.ok || !order.id || !order.keyId) {
        setError(order.error || "Couldn't start the payment. Please try again.");
        setIsPaying(false);
        return;
      }
      setAmount(order.fee);

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency,
        name: "DocBook Corp",
        description: mode === "online" ? "Video consultation" : "Hospital visit",
        order_id: order.id,

        handler: async function (response) {
          // Save the booking first: the thank-you page needs its id to open the video
          // room for an online consultation. Signed-in users get it in My bookings.
          const userToken = localStorage.getItem("jwtToken");
          const booking = {
            hospitalId: hospitalId || undefined,
            hospitalName: hospitalName || undefined,
            doctorId: doctorId ?? undefined,
            doctorName: doctorName || undefined,
            date: passDate || undefined,
            time: selectedTime[doctorId] || undefined,
          };
          let bookingId = null;
          try {
            const validateRes = await fetch(`${url}/api/order/validate`, {
              method: "POST",
              body: JSON.stringify({ ...response, booking, patientToken: sessionStorage.getItem("jwtToken") || undefined }),
              headers: {
                "Content-Type": "application/json",
                ...(userToken && { Authorization: `Bearer ${userToken}` }),
              },
            });
            bookingId = (await validateRes.json().catch(() => null))?.bookingId ?? null;
          } catch (err) {
            console.error("Couldn't confirm the payment with the server", err);
          }

          navigate("/thanks", {
            state: {
              paymentId: response.razorpay_payment_id,
              mode,
              booking,
              consult: mode === "online" && bookingId ? { bookingId, ...booking, doctorId, hospitalName: hospitalName || "" } : null,
            },
          });
        },
        prefill: {
          name: "Web Dev Matrix",
          email: "webdevmatrix@example.com",
          contact: "9000000000",
        },
        notes: { address: "Razorpay Corporate Office" },
        theme: { color: "#10b981" },
      };

      const rzp1 = new window.Razorpay({ ...options, modal: { ondismiss: () => setIsPaying(false) } });
      rzp1.on("payment.failed", (response) => {
        setError(`Payment failed: ${response.error.description}`);
        setIsPaying(false);
      });
      rzp1.open();
    } catch (err) {
      console.error("Payment request failed", err);
      setError("Couldn't reach the payment service. Check your connection and try again.");
      setIsPaying(false);
    }
  };

  const time = selectedTime[doctorId];
  const when = passDate
    ? new Date(passDate + 'T00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
    : null;

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <VStack className="mx-auto w-full max-w-lg px-5 py-14 sm:px-8 lg:py-24">
        <Reveal>
          <Card padding={8} elevation="high" className="surface-glass">
            <VStack gap={6}>
              <HStack justify="between" align="start">
                <VStack gap={1}>
                  <Text type="label" color="accent" weight="semibold" className="uppercase tracking-widest">
                    Checkout
                  </Text>
                  <Heading level={1} type="display-3">
                    Confirm your booking
                  </Heading>
                </VStack>
                <IconButton label="Cancel" variant="ghost" icon={<Icon icon={X} />} onClick={() => navigate("/search")} />
              </HStack>

              <MetadataList columns="single" label={{ position: "start", width: 120 }}>
                {doctorName && (
                  <MetadataListItem label="Doctor" icon={<Icon icon={Stethoscope} />}>
                    {doctorName}
                  </MetadataListItem>
                )}
                <MetadataListItem label="Type" icon={<Icon icon={mode === "online" ? Video : Building2} />}>
                  {mode === "online" ? "Video consultation" : "Visit at the hospital"}
                </MetadataListItem>
                {hospitalName && (
                  <MetadataListItem label="Hospital" icon={<Icon icon={Building2} />}>
                    {hospitalName}
                  </MetadataListItem>
                )}
                {when && (
                  <MetadataListItem label="Date" icon={<Icon icon={CalendarDays} />}>
                    {when}
                  </MetadataListItem>
                )}
                {time && (
                  <MetadataListItem label="Time" icon={<Icon icon={Clock} />}>
                    {time}
                  </MetadataListItem>
                )}
              </MetadataList>

              <Divider />
              <HStack justify="between" align="center">
                <Text color="secondary">{mode === "online" ? "Online consultation fee" : "Hospital consultation fee"}</Text>
                <Text size="3xl" weight="bold" hasTabularNumbers>
                  {amount != null ? `₹ ${Number(amount).toLocaleString("en-IN")}` : "—"}
                </Text>
              </HStack>

              {mode === "online" && (
                <Text type="supporting" color="secondary">
                  After paying, start the video call from My bookings at your time slot.
                </Text>
              )}
              {error && <Banner status="error" title={error} />}

              <VStack gap={2}>
                <Button
                  label="Proceed to payment"
                  isLoading={isPaying}
                  variant="primary"
                  size="lg"
                  width="100%"
                  icon={<Icon icon={Lock} />}
                  onClick={paymentHandler}
                />
                <Button label="Cancel" variant="ghost" width="100%" onClick={() => navigate("/search")} />
              </VStack>
              <HStack gap={2} justify="center" align="center">
                <Icon icon={ShieldCheck} size="sm" color="secondary" />
                <Text type="supporting" color="secondary">
                  Payments are processed securely by Razorpay.
                </Text>
              </HStack>
            </VStack>
          </Card>
        </Reveal>
      </VStack>
    </VStack>
  );
}

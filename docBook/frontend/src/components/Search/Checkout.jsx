import { useEffect, useContext } from "react";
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
import { Building2, CalendarDays, Clock, Lock, ShieldCheck, Stethoscope, X } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { useHospitalDoctorStore } from "../store";
import { PageBackdrop } from "../layout/Page";
import Reveal from "../motion/Reveal";

export default function Checkout() {
  const { url } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const { doctorName, hospitalName, passDate, selectedTime, doctorId } = useHospitalDoctorStore();
  const amount = location.state?.amount || 500;
  const currency = "INR";
  const receiptId = "qwsaq1";

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  const paymentHandler = async (e) => {
    e.preventDefault();

    if (!amount) {
      alert("Amount is required");
      return;
    }

    try {
      const response = await fetch(`${url}/api/order`, {
        method: "POST",
        body: JSON.stringify({ amount, currency, receipt: receiptId }),
        headers: { "Content-Type": "application/json" },
      });

      const order = await response.json();
      console.log(order);

      const options = {
        key: "rzp_test_8kA5TtTfWJMWL0",
        amount: amount * 100,
        currency,
        name: "DocBook Corp",
        description: "Test Transaction",
        order_id: order.id,

        handler: async function (response) {
          navigate("/thanks", {
            state: { paymentId: response.razorpay_payment_id },
          });
          // Signed-in users get the booking saved to their account (see My bookings).
          const userToken = localStorage.getItem("jwtToken");
          const validateRes = await fetch(`${url}/api/order/validate`, {
            method: "POST",
            body: JSON.stringify({
              ...response,
              booking: {
                hospitalId: sessionStorage.getItem("hospital_id") || undefined,
                hospitalName: hospitalName || undefined,
                doctorId: doctorId ?? undefined,
                doctorName: doctorName || undefined,
                date: passDate || undefined,
                time: selectedTime[doctorId] || undefined,
              },
              patientToken: sessionStorage.getItem("jwtToken") || undefined,
            }),
            headers: {
              "Content-Type": "application/json",
              ...(userToken && { Authorization: `Bearer ${userToken}` }),
            },
          });

          const jsonRes = await validateRes.json();
          console.log(jsonRes);
        },
        prefill: {
          name: "Web Dev Matrix",
          email: "webdevmatrix@example.com",
          contact: "9000000000",
        },
        notes: { address: "Razorpay Corporate Office" },
        theme: { color: "#10b981" },
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on("payment.failed", (response) => {
        alert(`Payment failed! ${response.error.description}`);
      });
      rzp1.open();
    } catch (error) {
      console.error("Payment request failed", error);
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
                <Text color="secondary">Consultation fee</Text>
                <Text size="3xl" weight="bold" hasTabularNumbers>
                  ₹ {Number(amount).toLocaleString("en-IN")}
                </Text>
              </HStack>

              <VStack gap={2}>
                <Button
                  label="Proceed to payment"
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

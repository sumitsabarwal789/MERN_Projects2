import { useContext, useState } from "react";
import axios from "axios";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { TextInput } from "@astryxdesign/core/TextInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { CircleCheck, UserRound } from "lucide-react";
import { UserContext } from "../../context/contexts";

const Accordion = ({ onFormSubmit }) => {
  const { email, url, setPatient } = useContext(UserContext);
  const [patientData, setPatientData] = useState({ fullname: "", age: "", contact: "" });
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const setField = (name) => (value) => setPatientData((d) => ({ ...d, [name]: value }));

  const sendDataToServer = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);
    try {
      const response = await axios.post(`${url}/api/patients`, patientData);
      console.log("Response from server:", response.data);
      sessionStorage.setItem("jwtToken", response.data.token);
      // The context loads the patient only when the app opens, before this form is filled in,
      // so hand it the new patient directly; the thank-you page reads it from there.
      if (response.data.patient) setPatient?.(response.data.patient);
      setIsSubmitted(true);
      onFormSubmit(true);
    } catch (error) {
      console.error("Error sending data to the server:", error);
      setErrorMessage("Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Collapsible
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      chevronPosition="end"
      trigger={
        <HStack gap={2} align="center">
          <Icon icon={isSubmitted ? CircleCheck : UserRound} size="sm" color={isSubmitted ? "accent" : "secondary"} />
          <Text weight="medium">{isSubmitted ? "Patient details saved" : "Fill patient details"}</Text>
        </HStack>
      }
    >
      <form onSubmit={sendDataToServer}>
        <VStack gap={3} className="pt-3">
          <TextInput
            label="Full name"
            size="sm"
            placeholder="John Doe"
            value={patientData.fullname}
            onChange={setField("fullname")}
            isRequired
          />
          <NumberInput
            label="Age"
            size="sm"
            placeholder="21"
            min={0}
            max={130}
            value={patientData.age === "" ? null : patientData.age}
            onChange={(v) => setField("age")(Math.max(0, Number(v)))}
            isRequired
          />
          <TextInput
            label="Phone number"
            type="tel"
            size="sm"
            placeholder="98765 43210"
            value={patientData.contact}
            onChange={setField("contact")}
            isRequired
          />
          {isSubmitted ? (
            <Banner status="success" title="Details saved" description="Now pick a time and book your appointment." />
          ) : (
            <Button
              label="Save details"
              type="submit"
              variant="secondary"
              width="100%"
              isLoading={loading}
              isDisabled={!email}
              disabledMessage="Sign in to add patient details"
            />
          )}
          {errorMessage && <Banner status="error" title={errorMessage} />}
        </VStack>
      </form>
    </Collapsible>
  );
};

export default Accordion;

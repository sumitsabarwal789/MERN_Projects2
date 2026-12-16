import { useContext, useState } from "react";
import axios from "axios";
import { UserContext } from "../../context/contexts";
import { VStack } from "@astryxdesign/core/VStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { Divider } from "@astryxdesign/core/Divider";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import Reveal from "../motion/Reveal";

const Update = () => {
  const { url, firstName, lastName } = useContext(UserContext);
  const [formData, setFormData] = useState({
    firstName: firstName || "",
    lastName: lastName || "",
    oldPassword: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // When the user's name arrives (or changes) in context, copy it into the form.
  // Done during render rather than in an effect, which avoids an extra render pass.
  const [prevNames, setPrevNames] = useState({ firstName, lastName });
  if (prevNames.firstName !== firstName || prevNames.lastName !== lastName) {
    setPrevNames({ firstName, lastName });
    if (firstName || lastName) {
      setFormData((prev) => ({
        ...prev,
        firstName: firstName || "",
        lastName: lastName || "",
      }));
    }
  }

  const setField = (name) => (value) => setFormData((d) => ({ ...d, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("jwtToken");

      if (!token) {
        setError("You must be logged in to update your profile.");
        setLoading(false);
        return;
      }

      const config = { headers: { Authorization: `Bearer ${token}` } };

      const payload = {};
      if (formData.firstName) payload.firstName = formData.firstName;
      if (formData.lastName) payload.lastName = formData.lastName;
      if (formData.oldPassword && formData.password) {
        payload.oldPassword = formData.oldPassword;
        payload.password = formData.password;
      }

      console.log("Sending update with payload:", payload);

      const response = await axios.post(
        `${url}/api/user/update`,
        payload,
        config
      );

      setMessage(response.data.msg || "Profile updated successfully!");

      setFormData({
        ...formData,
        oldPassword: "",
        password: "",
      });

      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err) {
      console.error("Update error:", err);
      setError(
        err.response?.data?.msg || "Failed to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer>
        <PageHeader
          eyebrow="Account"
          title="Update your details"
          description="Change one detail or all of them at once. Leave a field as it is to keep it."
        />
        <Reveal>
          <Card padding={8} elevation="med" maxWidth={560} className="mx-auto w-full">
            <form onSubmit={handleSubmit}>
              <VStack gap={5}>
                <VStack gap={3}>
                  <Heading level={2}>Profile</Heading>
                  <Grid columns={{ minWidth: 180, repeat: "fit" }} gap={4}>
                    <TextInput label="First name" autoComplete="given-name" value={formData.firstName} onChange={setField("firstName")} />
                    <TextInput label="Last name" autoComplete="family-name" value={formData.lastName} onChange={setField("lastName")} />
                  </Grid>
                </VStack>
                <Divider />
                <VStack gap={3}>
                  <Heading level={2}>Change password</Heading>
                  <TextInput
                    label="Current password"
                    type="password"
                    autoComplete="current-password"
                    value={formData.oldPassword}
                    onChange={setField("oldPassword")}
                  />
                  <TextInput
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={setField("password")}
                  />
                </VStack>
                {message && <Banner status="success" title={message} />}
                {error && <Banner status="error" title={error} />}
                <Button label="Save changes" type="submit" variant="primary" size="lg" width="100%" isLoading={loading} />
              </VStack>
            </form>
          </Card>
        </Reveal>
      </PageContainer>
    </VStack>
  );
};

export default Update;

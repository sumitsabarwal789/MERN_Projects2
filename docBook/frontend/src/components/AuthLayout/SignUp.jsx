import { useContext, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { TextInput } from "@astryxdesign/core/TextInput";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { UserContext } from "../../context/contexts";
import AuthFrame from "./AuthFrame";

const EMPTY = { firstName: "", lastName: "", password: "", email: "" };

function SignUp() {
  const { url } = useContext(UserContext);
  const navigate = useNavigate();
  const [userData, setUserData] = useState(EMPTY);
  const [error, setError] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const setField = (name) => (value) => setUserData((d) => ({ ...d, [name]: value }));

  const sendDataToServer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${url}/api/user/signUp`, userData);
      console.log("Response from server:", response.data);
      setShowAlert(true);
      setTimeout(() => navigate("/SignIn"), 3000);
      setUserData(EMPTY);
      setError("");
    } catch (error) {
      console.error("Error sending data to the server:", error);
      setError(error.response?.data?.message || "User already exists!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame
      title="Create your account"
      subtitle="It takes a minute. Then booking care takes even less."
      footer={
        <HStack gap={1} justify="center" wrap="wrap">
          <Text color="secondary">Already have an account?</Text>
          <Link href="/SignIn" weight="semibold">
            Sign in
          </Link>
        </HStack>
      }
    >
      <form onSubmit={sendDataToServer}>
        <VStack gap={4}>
          <Grid columns={{ minWidth: 160, repeat: "fit" }} gap={4}>
            <TextInput
              label="First name"
              htmlName="firstName"
              autoComplete="given-name"
              value={userData.firstName}
              onChange={setField("firstName")}
              isRequired
            />
            <TextInput
              label="Last name"
              htmlName="lastName"
              autoComplete="family-name"
              value={userData.lastName}
              onChange={setField("lastName")}
              isRequired
            />
          </Grid>
          <TextInput
            label="Email"
            type="email"
            htmlName="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={userData.email}
            onChange={setField("email")}
            isRequired
          />
          <TextInput
            label="Password"
            type={showPassword ? "text" : "password"}
            htmlName="password"
            autoComplete="new-password"
            value={userData.password}
            onChange={setField("password")}
            isRequired
          />
          <CheckboxInput label="Show password" size="sm" value={showPassword} onChange={setShowPassword} />
          {error && <Banner status="error" title={error} />}
          {showAlert && (
            <Banner status="success" title="Account created" description="Taking you to sign in…" />
          )}
          <Button label="Create account" type="submit" variant="primary" size="lg" width="100%" isLoading={loading} />
        </VStack>
      </form>
    </AuthFrame>
  );
}

export default SignUp;

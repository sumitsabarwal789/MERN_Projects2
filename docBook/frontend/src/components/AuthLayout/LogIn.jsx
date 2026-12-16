import { useContext, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { TextInput } from "@astryxdesign/core/TextInput";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { UserContext } from "../../context/contexts";
import AuthFrame from "./AuthFrame";

function Login() {
  const { url } = useContext(UserContext);
  const navigate = useNavigate();
  const [userData, setUserData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const setField = (name) => (value) => setUserData((d) => ({ ...d, [name]: value }));

  const sendDataToServer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${url}/api/user/signIn`, userData);
      localStorage.setItem("jwtToken", response.data.token);
      setShowAlert(true);
      setTimeout(() => navigate("/"), 100);
      setTimeout(() => window.location.reload(), 200);
      setUserData({ email: "", password: "" });
      setError("");
    } catch (error) {
      console.error("Login error:", error);
      setError(error.response?.data?.message || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame
      title="Welcome back"
      subtitle="Sign in to book appointments and manage your care."
      footer={
        <VStack gap={2}>
          <HStack gap={1} justify="center" wrap="wrap">
            <Text color="secondary">New to DocBook?</Text>
            <Link href="/SignUp" weight="semibold">
              Create an account
            </Link>
          </HStack>
          <Text type="supporting" color="secondary" justify="center">
            By signing in you agree to our <Link href="/terms">Terms</Link> and{" "}
            <Link href="/policy">Privacy Policy</Link>.
          </Text>
        </VStack>
      }
    >
      <form onSubmit={sendDataToServer}>
        <VStack gap={4}>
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
            autoComplete="current-password"
            placeholder="Your password"
            value={userData.password}
            onChange={setField("password")}
            isRequired
          />
          <CheckboxInput label="Show password" size="sm" value={showPassword} onChange={setShowPassword} />
          {error && <Banner status="error" title={error} />}
          {showAlert && <Banner status="success" title="Signed in. Taking you home…" />}
          <Button label="Sign in" type="submit" variant="primary" size="lg" width="100%" isLoading={loading} />
        </VStack>
      </form>
    </AuthFrame>
  );
}

export default Login;

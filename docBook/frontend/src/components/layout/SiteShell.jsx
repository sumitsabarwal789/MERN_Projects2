import { useContext, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useNavigationType } from "react-router";
import { AppShell } from "@astryxdesign/core/AppShell";
import { TopNav, TopNavHeading, TopNavItem } from "@astryxdesign/core/TopNav";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Text } from "@astryxdesign/core/Text";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { CalendarCheck, LayoutDashboard, LogOut, Moon, Search, ShieldCheck, Stethoscope, Sun } from "lucide-react";
import { useIsAdmin } from "../../lib/useIsAdmin";
import { UserContext, useColorMode } from "../../context/contexts";
import Footer from "./Footer";
import DoctorNotifications from "./DoctorNotifications";

const NAV = [
  { label: "Home", href: "/", match: (p) => p === "/" },
  { label: "Find care", href: "/search", match: (p) => ["/search", "/doctors", "/payment", "/thanks"].includes(p) },
  {
    label: "Video consult",
    href: "/confirm",
    match: (p) => p === "/confirm" || p === "/online-doctors" || p.startsWith("/room"),
  },
  // Doctor registration, and the dashboard where registered doctors get their room keys.
  { label: "For doctors", href: "/settings/doctor", match: (p) => p === "/settings/doctor" },
  { label: "About", href: "/about", match: (p) => p === "/about" },
  { label: "Contact", href: "/contacts", match: (p) => p === "/contacts" },
];

// Clears the session and returns to the home page with a full reload.
function logout() {
  localStorage.removeItem("jwtToken");
  sessionStorage.removeItem("jwtToken");
  try {
    const isAppKey = (key) => key.includes("docBook") || key.includes("hospital") || key.includes("doctor");
    Object.keys(localStorage).filter(isAppKey).forEach((key) => localStorage.removeItem(key));
    Object.keys(sessionStorage).filter(isAppKey).forEach((key) => sessionStorage.removeItem(key));
  } catch (error) {
    console.error("Error clearing storage:", error);
  }
  window.location.href = "/";
}

function AccountMenu() {
  const { email, firstName, lastName } = useContext(UserContext);
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isAdmin = useIsAdmin();

  if (!email) {
    return (
      <HStack gap={2} align="center">
        <Button label="Sign in" variant="ghost" href="/SignIn" />
        <Button label="Get started" variant="primary" href="/SignUp" />
      </HStack>
    );
  }

  const name = `${firstName} ${lastName}`.trim() || email;

  return (
    <DropdownMenu
      button={{
        label: "Account",
        variant: "ghost",
        isIconOnly: true,
        icon: <Avatar name={name} />,
      }}
      hasChevron={false}
      alignment="end"
      menuWidth={240}
      header={
        <VStack gap={0.5} padding={3}>
          <Text weight="semibold" maxLines={1}>
            {name}
          </Text>
          <Text type="supporting" color="secondary" maxLines={1}>
            {email}
          </Text>
        </VStack>
      }
      items={[
        { label: "Find a hospital", icon: Search, onClick: () => navigate("/search") },
        { label: "Dashboard", icon: LayoutDashboard, onClick: () => navigate("/settings") },
        { label: "My bookings", icon: CalendarCheck, onClick: () => navigate("/bookings") },
        { label: "Doctor profile", icon: Stethoscope, onClick: () => navigate("/settings/doctor") },
        ...(isAdmin ? [{ label: "Admin panel", icon: ShieldCheck, onClick: () => navigate("/admin") }] : []),
        { type: "divider" },
        {
          label: isLoggingOut ? "Signing out…" : "Sign out",
          icon: LogOut,
          variant: "destructive",
          isDisabled: isLoggingOut,
          onClick: () => {
            setIsLoggingOut(true);
            logout();
          },
        },
      ]}
    />
  );
}

// Opening a page through a link starts it at the top. Back and Forward keep the browser's
// own scroll position, and links to a #section scroll to that section instead.
function useScrollToTopOnNavigate(pathname, hash) {
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType === "POP" || hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);
}

export default function SiteShell() {
  const { pathname, hash } = useLocation();
  useScrollToTopOnNavigate(pathname, hash);
  const { mode, toggleMode } = useColorMode();

  return (
    <AppShell
      height="auto"
      variant="surface"
      contentPadding={0}
      mobileNav={{ breakpoint: "lg" }}
      topNav={
        <TopNav
          label="Main navigation"
          heading={
            <TopNavHeading
              heading="DocBook"
              headingHref="/"
              logo={<img src="/logo.png" alt="" className="size-7" />}
            />
          }
          startContent={NAV.map((item) => (
            <TopNavItem
              key={item.href}
              label={item.label}
              href={item.href}
              isSelected={item.match(pathname)}
            />
          ))}
          endContent={
            <HStack gap={2} align="center">
              <IconButton
                label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                tooltip={mode === "dark" ? "Light mode" : "Dark mode"}
                variant="ghost"
                icon={<Icon icon={mode === "dark" ? Sun : Moon} />}
                onClick={toggleMode}
              />
              <DoctorNotifications />
              <AccountMenu />
            </HStack>
          }
        />
      }
    >
      <VStack minHeight="100%">
        <Outlet />
        <Footer />
      </VStack>
    </AppShell>
  );
}

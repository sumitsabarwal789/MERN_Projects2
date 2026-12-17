import { Route, Routes } from "react-router";
import SignUp from "../components/AuthLayout/SignUp";
import Login from "../components/AuthLayout/LogIn";
import SearchInput from "../components/Search/SearchInput";
import Doctors from "../components/Search/Doctors";
import ThankYou from "../components/thankyou/ThankYou";
import Checkout from "../components/Search/Checkout";
import Terms from "../Footer/Terms";
import PrivacyPolicy from "../Footer/PrivacyPolicy";
import Licensing from "../Footer/License";
import AboutDocBook from "../Footer/About";
import Blog from "../Footer/Blog";
import BlogPost from "../Footer/BlogPost";
import ContactUs from "../Footer/Contact";
import Confirm from "../screens/Confirm";
import Room from "../screens/Room";
import Settings from "../components/NavControl/Settings";
import Update from "../components/NavControl/Update";
import Bookings from "../components/Bookings/Bookings";
import DoctorAccount from "../components/NavControl/DoctorAccount";
import AdminPanel from "../components/Admin/AdminPanel";

function AuthLayout() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/SignUp" element={<SignUp />} />
      <Route path="/SignIn" element={<Login />} />

      <Route path="/search" element={<SearchInput />} />
      <Route path="/doctors" element={<Doctors />} />
      <Route path="/online-doctors" element={<Doctors hospitalId="online" />} />

      <Route path="/thanks" element={<ThankYou />} />
      <Route path="/payment" element={<Checkout />} />
      <Route path="/confirm" element={<Confirm />} />
      <Route path="/room/:joiningCode" element={<Room />} />

      {/* Footer Routes */}
      <Route path="/terms" element={<Terms />} />
      <Route path="/policy" element={<PrivacyPolicy />} />
      <Route path="/license" element={<Licensing />} />
      <Route path="/about" element={<AboutDocBook />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/contacts" element={<ContactUs />} />

      {/* settings route */}
      <Route path="/settings" element={<Settings />}></Route>
      <Route path="/settings/update" element={<Update />}></Route>
      <Route path="/settings/doctor" element={<DoctorAccount />} />
      <Route path="/admin" element={<AdminPanel />} />
      <Route path="/bookings" element={<Bookings />} />
    </Routes>
  );
}

export default AuthLayout;

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "./context/AppContext";

// Pages
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Blogs from "./pages/Blogs";
import Plans from "./pages/Plans";
import Offers from "./pages/Offers";
import Bookings from "./pages/Bookings";
import Messages from "./pages/Messages";
import Partners from "./pages/Partners";
import Payments from "./pages/Payments";
import Contact from "./pages/Contact";
import Footer from "./pages/Footer";
import Terms from "./pages/Terms";
import Adverts from "./pages/Adverts";
import Seo from "./pages/Seo";
import Redirects from "./pages/Redirects";

// Components
import Layout from "./components/Layout";

// Private Route Guard
const ProtectedRoute = ({ children }) => {
  const { token } = useApp();
  return token ? children : <Navigate to="/login" replace />;
};

// Public Route Guard (Redirect logged-in users away from Login)
const PublicRoute = ({ children }) => {
  const { token } = useApp();
  return !token ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Route */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Dashboard Main Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="home" element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="blogs" element={<Blogs />} />
          <Route path="plans" element={<Plans />} />
          <Route path="offers" element={<Offers />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="messages" element={<Messages />} />
          <Route path="partners" element={<Partners />} />
          <Route path="payments" element={<Payments />} />
          <Route path="contact" element={<Contact />} />
          <Route path="footer" element={<Footer />} />
          <Route path="terms" element={<Terms />} />
          <Route path="adverts" element={<Adverts />} />
          <Route path="seo" element={<Seo />} />
          <Route path="redirects" element={<Redirects />} />

          {/* Catch all redirect to overview */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

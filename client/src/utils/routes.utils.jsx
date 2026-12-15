import React from "react";
import { Outlet } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import {

  Add,
  Gig,
  Gigs,
  MyGigs,
  Home,
  Message,
  Messages,
  Orders,
  Login,
  Register,
  Pay,
  Success,
  ClientDashboard,
  FreelancerDashboard,
  AdminDashboard,
  AdminCategories,
  ClientProfile,
  AdminUsers,
  AdminPayments,

} from "../pages";

import { Navbar, Footer } from "../components";
import FreelancerProfile from "../pages/FreelancerProfile/FreelancerProfile";
import Services from "../pages/Services/Services";
import AdminServices from "../pages/AdminServices/AdminServices";
import Marketplace from "../pages/Marketplace/Marketplace";
import PostProject from "../pages/PostProject/PostProject";
import MyProjects from "../pages/Projects/MyProjects";
import ServiceDetails from "../pages/ServiceDetails/ServiceDetails";
import PublicFreelancerProfile from "../pages/PublicFreelancerProfile/PublicFreelancerProfile";
import PlaceOrder from "../pages/PlaceOrder/PlaceOrder";
import OrderConfirmation from "../pages/OrderConfirmation/OrderConfirmation";
import MyOrders from "../pages/MyOrders/MyOrders";
import FreelancerOrders from "../pages/FreelancerOrders/FreelancerOrders";
import AdminOrders from "../pages/AdminOrders/AdminOrders";
import AdminProjects from "../pages/AdminProjects/AdminProjects";
import AvailableProjects from "../pages/AvailableProjects/AvailableProjects";
import FreelancerReview from "../pages/FreelancerReview/FreelancerReview";
import AdminReviews from "../pages/AdminReviews/AdminReviews";
import FreelancerOrderDetails from "../pages/FreelancerOrderDetails/FreelancerOrderDetails";
import HowItWorks from "../pages/HowItWorks/HowItWorks";
import ProjectProposals from "../pages/ProjectProposals/ProjectProposals";
import ClientOrderDetails from "../pages/ClientOrderDetails/ClientOrderDetails";
import ClientReviews from "../pages/ClientReviews/ClientReviews"; 
import AdminFreelancerVerification from "../pages/AdminFreelancerVerification/AdminFreelancerVerification";

const Layout = () => {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="app">
        <Navbar />
        <Outlet />
        <Footer />
      </div>
    </QueryClientProvider>
  );
};
const Routes = [
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },

      {
        path: "/how-it-works",
        element: <HowItWorks />,
      },
      // Dashboard routes
      {
        path: "/client-dashboard",
        element: <ClientDashboard />,
      },
      {
        path: "/client-profile",
        element: <ClientProfile />,
      },

      {
        path: "/client/project/:projectId/proposals",
        element: <ProjectProposals />,
      },

      {
        path: "/post-project",
        element: <PostProject />,
      },
      {
        path: "my-projects",
        element: <MyProjects />,
      },
      {
        path: "/freelancer-orders",
        element: <FreelancerOrders />,
      },

      {
        path: "/my-orders",
        element: <MyOrders />,
      },
      {
        path: "/client-order-details/:id",
        element: <ClientOrderDetails />,
      },
      {
        path: "/marketplace",
        element: <Marketplace />,
      },
      {
        path: "/service/:id",
        element: <ServiceDetails />,
      },
      {
        path: "/place-order/:id",
        element: <PlaceOrder />,
      },
      {
        path: "/order-confirmation/:id",
        element: <OrderConfirmation />,
      },
      {
        path: "/freelancer/:id",
        element: <PublicFreelancerProfile />,
      },

      {
        path: "/freelancer-dashboard",
        element: <FreelancerDashboard />,
      },
      {
        path: "/freelancer-profile",
        element: <FreelancerProfile />,
      },
      {
        path: "/freelancer-services",
        element: <Services />,
      },
      {
        path : "/freelancer-order-details/:id",
        element: <FreelancerOrderDetails />,

      },
      {
        path: "/admin/freelancer-verification/:id?",
        element: <AdminFreelancerVerification />,
      },
      {
        path: "/available-projects",
        element: <AvailableProjects />,
      },
      {
        path : "freelancer-reviews",
        element: <FreelancerReview/>
      },
      {
        path: "/client-reviews",
        element: <ClientReviews />,
      },
      {
        path: "/admin-dashboard",
        element: <AdminDashboard />,
      },
      {
        path: "/admin/categories",
        element: <AdminCategories />,
      },
      {
        path: "/admin/services",
        element: <AdminServices />,
      },
      {
        path: "/admin/orders",
        element: <AdminOrders />,
      },
      {
        path: "/admin/projects",
        element: <AdminProjects />,
      },
       {
        path: "/admin/payments",
        element: <AdminPayments />,
      },
       {
        path: "/admin/reviews",
        element: <AdminReviews />,
      },
      {
        path: "/gigs",
        element: <Gigs />,
      },
      {
        path: "/mygigs",
        element: <MyGigs />,
      },
      {
        path: "/orders",
        element: <MyOrders />,
      },
      {
        path: "/gig/:id",
        element: <Gig />,
      },
      {
        path: "/messages",
        element: <Messages />,
      },
      // {
      //   path: "/message/:id",
      //   element: <Message />,
      // },
      { 
        path: "/message",
         element: <Message />
      },
      {
        path: "/add",
        element: <Add />,
      },
      {
        path: "/pay/:id",
        element: <Pay />,
      },
      {
        path: "/success",
        element: <Success />,
      },
      {
        path: "/admin/clients",
        element: <AdminUsers type="clients" />,
      },
      {
        path: "/admin/freelancers",
        element: <AdminUsers type="freelancers" />,
      },
    ],
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
];

export default Routes;

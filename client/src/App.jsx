// import React from "react";
// import { createBrowserRouter, RouterProvider } from "react-router-dom";

// import Routes from "./utils/routes.utils";

// const App = () => {
//   const router = createBrowserRouter(Routes);
//   return <RouterProvider router={router} />;
// };

// export default App;


import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";

import Routes from "./utils/routes.utils";

const App = () => {
  const router = createBrowserRouter(Routes);

  return (
    <>
      <RouterProvider router={router} />

      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={3000}
      />
    </>
  );
};

export default App;

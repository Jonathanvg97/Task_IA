import { BrowserRouter } from "react-router-dom";
import { RouteGuard } from "./utils/middleware/routeGuard";
import { Toaster } from "sonner";

function App() {
  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          className: "bg-slate-800 border-slate-700 text-slate-900",
        }}
      />
      <BrowserRouter>
        <RouteGuard />
      </BrowserRouter>
    </>
  );
}

export default App;

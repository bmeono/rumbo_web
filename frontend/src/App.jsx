import { AuthProvider } from "./context/AuthContext";
import AppRouter from "./router/AppRouter";
import { Toaster } from "sonner";
import "./index.css";

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors />
      <AppRouter />
    </AuthProvider>
  );
}

export default App;

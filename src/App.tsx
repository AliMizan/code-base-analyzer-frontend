import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./components/layout/AppSidebar";
import { Header } from "./components/layout/Header";
import { useIsBigScreen } from "./hooks/use-big-screen";
import Dashboard from "./pages/Dashboard";
import Analysis from "./pages/Analysis";

import Issues from "./pages/Issues";
import NotFound from "./pages/NotFound";
import QA from "./pages/QA";

const queryClient = new QueryClient();

function AppContent() {
  const isBigScreen = useIsBigScreen();

  // Render with sidebar for all screen sizes
  // On mobile: sidebar as overlay/drawer
  // On big screens: sidebar as collapsible side panel  
  return (
    <SidebarProvider defaultOpen={isBigScreen}>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <main className="flex-1 flex flex-col min-w-0">
          <Header />
          <div className="flex-1 p-3 md:p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="/issues" element={<Issues />} />
              <Route path="/qa" element={<QA />} />
              <Route path="/security" element={<Dashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
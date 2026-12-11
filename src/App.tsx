import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { InteractionProvider } from "@/contexts/InteractionContext";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import LotusNavigator from "@/components/three-d/LotusNavigator";
import CornerBorders from "@/components/common/CornerBorders";
import DemoResetButton from "@/components/common/DemoResetButton";
import { DEV_TOOLS_ENABLED } from "@/lib/runtimeFlags";

const Home = lazy(() => import("./pages/Home"));
const Minju = lazy(() => import("./pages/Minju"));
const Guanshi = lazy(() => import("./pages/Guanshi"));
const Zhaidi = lazy(() => import("./pages/Zhaidi"));
const Yuanlin = lazy(() => import("./pages/Yuanlin"));
const Research = lazy(() => import("./pages/Research"));
const PalaceDetail = lazy(() => import("./pages/PalaceDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ModelTest = lazy(() => import("./pages/ModelTest"));
const PngToWebpConverter = lazy(() => import("./pages/PngToWebpConverter"));
const CoordinateDebugger = lazy(() => import("./pages/CoordinateDebugger"));
const BackgroundRemover = lazy(() => import("./pages/BackgroundRemover"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <InteractionProvider>
        <FavoritesProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Suspense fallback={<div className="min-h-screen bg-tang-white" aria-label="页面加载中" />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/minju" element={<Minju />} />
                <Route path="/guanshi" element={<Guanshi />} />
                <Route path="/zhaidi" element={<Zhaidi />} />
                <Route path="/yuanlin" element={<Yuanlin />} />
                <Route path="/research" element={<Research />} />
                {DEV_TOOLS_ENABLED && <Route path="/model-test" element={<ModelTest />} />}
                {DEV_TOOLS_ENABLED && <Route path="/png-to-webp" element={<PngToWebpConverter />} />}
                {DEV_TOOLS_ENABLED && <Route path="/coordinate-debugger" element={<CoordinateDebugger />} />}
                {DEV_TOOLS_ENABLED && <Route path="/background-remover" element={<BackgroundRemover />} />}
                <Route path="/palace/:palaceId" element={<PalaceDetail />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            {/* Global Lotus Navigator - outside Routes to persist across page changes */}
            <LotusNavigator />
            <CornerBorders />
            <DemoResetButton />

          </BrowserRouter>
        </FavoritesProvider>
      </InteractionProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

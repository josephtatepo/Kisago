import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Properties from "@/pages/properties";
import PropertyDetail from "@/pages/property-detail";
import CreateProperty from "@/pages/create-property";
import Features from "@/pages/features";
import LoginPage from "@/pages/login";
import MyProperties from "@/pages/my-properties";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/features" component={Features} />
      <Route path="/properties" component={Properties} />
      <Route path="/properties/new" component={CreateProperty} />
      <Route path="/properties/:id/edit">
        {(params) => <CreateProperty mode="edit" propertyId={params.id} />}
      </Route>
      <Route path="/property/:id">{(params) => <PropertyDetail id={params.id} />}</Route>
      <Route path="/login">{() => <LoginPage mode="login" />}</Route>
      <Route path="/signup">{() => <LoginPage mode="signup" />}</Route>
      <Route path="/my-properties" component={MyProperties} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

import { BrowserRouter } from 'react-router-dom';
import { AppShell } from './components/navigation/AppShell';
import { ToastHost } from './components/ui/ToastHost';
import { RallyProvider } from './context/RallyContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <RallyProvider>
        <AppShell>
          <AppRoutes />
        </AppShell>
        <ToastHost />
      </RallyProvider>
    </BrowserRouter>
  );
}

import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';

/**
 * ERAMS App Root
 * Wraps the application in BrowserRouter and delegates
 * all route definitions to AppRoutes.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

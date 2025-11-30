// client/src/App.js

import * as React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Material UI theming and CSS baseline
import { ThemeProvider, createTheme } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';

// Import your components (assuming these paths)
import Navbar from './components/Navbar'; // Assuming Navbar is in src/components/Navbar.js
import Dashboard from './pages/Dashboard'; // Assuming Dashboard is in src/pages/Dashboard.js
import LeadList from './pages/LeadList';     // Assuming LeadList is in src/pages/LeadList.js
import AddLead from './components/AddLead'; // Renamed from AddLead, assuming it's a form component
import LeadDetail from './pages/LeadDetail'; // Renamed from LeadDetail
import AddCustomer from './components/AddCustomer';
import CustomerList from './pages/CustomerList'; // Assuming CustomerList is in src/pages/CustomerList.js
import CustomerDetail from './pages/CustomerDetail'; // Renamed from CustomerDetail
import FollowUpTasks from './pages/FollowUpTasks';
import Integrations from './pages/Integrations';

const theme = createTheme();

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="flex flex-col min-h-screen bg-gray-100">
          <Navbar />
          <main className="flex-grow p-4 md:p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/leads" element={<LeadList />} />
              <Route path="/leads/add" element={<AddLead />} />
              <Route path="/leads/:id" element={<LeadDetail />} />
              {/* If you prefer a separate edit page for leads:
              <Route path="/leads/:id/edit" element={<EditLead />} /> */}

              <Route path="/customers" element={<CustomerList />} />
              <Route path="/customers/add" element={<AddCustomer />} />
              <Route path="/customers/:id" element={<CustomerDetail />} />
              {/* If you prefer a separate edit page for customers:
              <Route path="/customers/:id/edit" element={<EditCustomer />} /> */}

              <Route path="/followups" element={<FollowUpTasks />}/>
              <Route path="/integrations" element={<Integrations />}/>
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
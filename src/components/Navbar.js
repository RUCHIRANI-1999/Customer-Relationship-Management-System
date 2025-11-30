// client/src/components/Navbar.js (Update this file)
import React from 'react';
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <AppBar position="static" className="shadow-md bg-gradient-to-r from-blue-600 to-indigo-700">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          <Link to="/" className="text-white no-underline hover:text-gray-200 transition-colors">
            CRM System
          </Link>
        </Typography>
        <Button color="inherit" component={Link} to="/leads" className="text-white hover:bg-white hover:bg-opacity-10 transition-colors">
          Leads
        </Button>
        <Button color="inherit" component={Link} to="/leads/add" className="text-white ml-4 hover:bg-white hover:bg-opacity-10 transition-colors">
          Add Lead
        </Button>
        <Button color="inherit" component={Link} to="/customers" className="text-white ml-4 hover:bg-white hover:bg-opacity-10 transition-colors">
          Customers
        </Button>
        <Button color="inherit" component={Link} to="/customers/add" className="text-white ml-4 hover:bg-white hover:bg-opacity-10 transition-colors"> {/* <--- New Button */}
          Add Customer
        </Button>
        <Button color="inherit" component={Link} to="/followups" className="text-white ml-4 hover:bg-white hover:bg-opacity-10 transition-colors">
          Follow-ups
        </Button>
        <Button color="inherit" component={Link} to="/integrations" className="text-white ml-4 hover:bg-white hover:bg-opacity-10 transition-colors"> {/* <--- CHANGE THIS (or add) */}
          Integrations
        </Button>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;
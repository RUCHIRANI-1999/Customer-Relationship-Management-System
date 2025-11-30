import React from 'react';
import { Card, CardContent, Typography, Grid } from '@mui/material';
import { Link } from 'react-router-dom';

function Dashboard() {
  return (
    <div className="container mx-auto mt-8">
      <Typography variant="h4" component="h1" gutterBottom className="text-center mb-6">
        CRM Dashboard
      </Typography>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={6} md={4}>
          <Link to="/leads" className="no-underline">
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardContent>
                <Typography variant="h5" component="h2">
                  Manage Leads
                </Typography>
                <Typography color="text.secondary">
                  View, add, and update potential customer leads.
                </Typography>
              </CardContent>
            </Card>
          </Link>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Link to="/customers" className="no-underline">
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardContent>
                <Typography variant="h5" component="h2">
                  Manage Customers
                </Typography>
                <Typography color="text.secondary">
                  Access existing customer profiles and project history.
                </Typography>
              </CardContent>
            </Card>
          </Link>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Link to="/followups" className="no-underline">
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardContent>
              <Typography variant="h5" component="h2">
                Follow-up Scheduler
              </Typography>
              <Typography color="text.secondary">
                Automated reminders and tasks. 
              </Typography>
            </CardContent>
          </Card>
          </Link>
        </Grid>
      </Grid>
    </div>
  );
}

export default Dashboard;
// client/src/pages/Integrations.js
import React, { useState } from 'react';
import axios from 'axios';
import {
  Typography, Paper, Button, Box, Alert, Grid
} from '@mui/material';
import { CloudUpload as CloudUploadIcon, Google as GoogleIcon, Facebook as FacebookIcon, Email as EmailIcon } from '@mui/icons-material';

const Integrations = () => {
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleIntegrationAction = async (endpoint, successMsg) => {
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      const response = await axios.post(`http://localhost:5000/api/integrations/${endpoint}`);
      setSuccess(successMsg || response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Integration failed.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <Typography variant="h4" component="h2" className="mb-6 text-gray-800">Integration Options</Typography>

      {success && <Alert severity="success" className="mb-4">{success}</Alert>}
      {error && <Alert severity="error" className="mb-4">{error}</Alert>}

      <Paper className="p-6 shadow-lg rounded-lg">
        <Typography variant="h6" className="mb-4 text-gray-700">Lead Capture Integrations</Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box className="border p-4 rounded-md bg-white h-full flex flex-col justify-between">
              <Typography variant="subtitle1" className="font-semibold mb-2">Manual CSV Import</Typography>
              <Typography variant="body2" className="text-gray-600 mb-4">
                Upload a CSV file containing lead data (e.g., firstName, lastName, email, company, source).
              </Typography>
              <Button
                variant="contained"
                startIcon={<CloudUploadIcon />}
                onClick={() => handleIntegrationAction('import-leads-from-csv', 'CSV Import process initiated (backend placeholder).')}
                disabled={loading}
                fullWidth
              >
                Upload CSV (Placeholder)
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box className="border p-4 rounded-md bg-white h-full flex flex-col justify-between">
              <Typography variant="subtitle1" className="font-semibold mb-2">Google Ads API</Typography>
              <Typography variant="body2" className="text-gray-600 mb-4">
                Connect to your Google Ads account to automatically import leads from your campaigns.
              </Typography>
              <Button
                variant="outlined"
                color="info"
                startIcon={<GoogleIcon />}
                onClick={() => handleIntegrationAction('google-ads/authenticate', 'Google Ads authentication initiated (backend placeholder).')}
                disabled={loading}
                fullWidth
                className="mb-2"
              >
                Connect Google Ads (Placeholder)
              </Button>
              <Button
                variant="contained"
                color="info"
                startIcon={<CloudUploadIcon />}
                onClick={() => handleIntegrationAction('google-ads/import-leads', 'Google Ads lead import initiated (backend placeholder).')}
                disabled={loading}
                fullWidth
              >
                Import Leads from Google Ads (Placeholder)
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box className="border p-4 rounded-md bg-white h-full flex flex-col justify-between">
              <Typography variant="subtitle1" className="font-semibold mb-2">Meta Ads (Facebook/Instagram) API</Typography>
              <Typography variant="body2" className="text-gray-600 mb-4">
                Integrate with Meta Ads to pull lead data from Facebook Lead Ads.
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<FacebookIcon />}
                onClick={() => handleIntegrationAction('meta-ads/authenticate', 'Meta Ads authentication initiated (backend placeholder).')}
                disabled={loading}
                fullWidth
                className="mb-2"
              >
                Connect Meta Ads (Placeholder)
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={<CloudUploadIcon />}
                onClick={() => handleIntegrationAction('meta-ads/import-leads', 'Meta Ads lead import initiated (backend placeholder).')}
                disabled={loading}
                fullWidth
              >
                Import Leads from Meta Ads (Placeholder)
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box className="border p-4 rounded-md bg-white h-full flex flex-col justify-between">
              <Typography variant="subtitle1" className="font-semibold mb-2">Email Inquiry Capture (Gmail/Outlook)</Typography>
              <Typography variant="body2" className="text-gray-600 mb-4">
                Connect your email inbox to automatically create leads from new email inquiries.
              </Typography>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<EmailIcon />}
                onClick={() => handleIntegrationAction('email/connect', 'Email connection initiated (backend placeholder).')}
                disabled={loading}
                fullWidth
              >
                Connect Email (Placeholder)
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  );
};

export default Integrations;
// client/src/components/AddCustomerForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  TextField, Button, Typography, Paper, Grid, Alert, InputAdornment, IconButton
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';

const AddCustomer = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    industry: '',
    leadId: '', // To optionally link to an existing lead
  });
  const [leadSearchId, setLeadSearchId] = useState('');
  const [leadFound, setLeadFound] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLeadSearchChange = (e) => {
    setLeadSearchId(e.target.value);
    setLeadFound(false); // Reset lead found status on search ID change
  };

  const handleSearchLead = async () => {
    setError('');
    setSuccess('');
    if (!leadSearchId) {
      setError('Please enter a Lead ID to search.');
      return;
    }
    try {
      const response = await axios.get(`http://localhost:5000/api/leads/${leadSearchId}`);
      const lead = response.data;

      // Check if lead is already converted
      if (lead.status === 'Converted') {
        setError(`Lead with ID ${leadSearchId} is already converted to a customer.`);
        // Optionally, fetch and link to existing customer here or clear form
        setLeadFound(false);
        return;
      }

      // Pre-fill form with lead data and link the lead ID
      setFormData({
        ...formData,
        firstName: lead.firstName || '',
        lastName: lead.lastName || '',
        email: lead.email || '',
        phone: lead.phone || '',
        company: lead.company || '',
        leadId: lead._id, // Set the leadId for submission
      });
      setLeadFound(true);
      setSuccess(`Lead "${lead.firstName} ${lead.lastName}" found and data pre-filled. You can now create a customer from this lead.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Lead not found or error fetching lead.');
      setLeadFound(false);
      console.error(err);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email) {
      setError('First Name, Last Name, and Email are required.');
      return;
    }

    try {
      // Send only relevant data, exclude leadSearchId from the final payload
      const payload = { ...formData };
      if (!payload.leadId) {
        delete payload.leadId; // Ensure leadId is not sent if it's empty
      }

      const response = await axios.post('http://localhost:5000/api/customers', payload);
      setSuccess('Customer added successfully!');
      setTimeout(() => navigate(`/customers/${response.data._id}`), 2000); // Redirect to new customer's detail page
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding customer.');
      console.error(err);
    }
  };

  return (
    <Paper className="p-6 mt-8 shadow-lg rounded-lg max-w-3xl mx-auto">
      <Typography variant="h5" component="h2" className="mb-6 text-center text-gray-800">Add New Customer</Typography>

      {success && <Alert severity="success" className="mb-4">{success}</Alert>}
      {error && <Alert severity="error" className="mb-4">{error}</Alert>}

      {/* Optional Lead Linker */}
      <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
        <Typography variant="h6" className="mb-2 text-gray-700">Optionally Link to a Lead</Typography>
        <TextField
          label="Enter Lead ID (Optional)"
          value={leadSearchId}
          onChange={handleLeadSearchChange}
          fullWidth
          variant="outlined"
          size="small"
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={handleSearchLead} edge="end">
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <Typography variant="caption" className="text-gray-500 mt-2 block">
          Enter a Lead ID to pre-fill customer details from an existing lead and convert its status.
        </Typography>
      </div>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Company"
              name="company"
              value={formData.company}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Industry"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              className="mt-4 py-3 text-lg"
            >
              Add Customer
            </Button>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default AddCustomer;
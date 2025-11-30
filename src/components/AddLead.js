import React, { useState } from 'react';
import axios from 'axios';
import {
  Typography,
  TextField,
  Button,
  Paper,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Box
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

function AddLead() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    source: 'Manual',
    status: 'New',
    priority: 'Cold',
    notes: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/leads', formData);
      Swal.fire('Success!', 'Lead added successfully!', 'success');
      navigate('/leads');
    } catch (error) {
      Swal.fire('Error!', 'Failed to add lead.', 'error');
      console.error('Error adding lead:', error.response ? error.response.data : error.message);
    }
  };

  return (
    <div className="container mx-auto mt-8 p-4">
      <Typography variant="h4" component="h1" gutterBottom className="mb-6 text-center">
        Add New Lead
      </Typography>
      <Paper className="p-6 md:p-8 max-w-2xl mx-auto shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <TextField
            fullWidth
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            label="Phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            label="Company"
            name="company"
            value={formData.company}
            onChange={handleChange}
          />

          <FormControl fullWidth>
            <InputLabel id="source-label">Source</InputLabel>
            <Select
              labelId="source-label"
              id="source"
              name="source"
              value={formData.source}
              label="Source"
              onChange={handleChange}
            >
              {['Website Form', 'Manual', 'Email Inquiry', 'Ad Campaign', 'Other'].map((source) => (
                <MenuItem key={source} value={source}>{source}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="status-label">Status</InputLabel>
            <Select
              labelId="status-label"
              id="status"
              name="status"
              value={formData.status}
              label="Status"
              onChange={handleChange}
            >
              {['New', 'Contacted', 'Proposal Sent', 'Negotiation', 'Converted', 'Lost'].map((status) => (
                <MenuItem key={status} value={status}>{status}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="priority-label">Priority</InputLabel>
            <Select
              labelId="priority-label"
              id="priority"
              name="priority"
              value={formData.priority}
              label="Priority"
              onChange={handleChange}
            >
              {['Hot', 'Warm', 'Cold'].map((priority) => (
                <MenuItem key={priority} value={priority}>{priority}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Notes"
            name="notes"
            multiline
            rows={4}
            value={formData.notes}
            onChange={handleChange}
          />

          <Box className="flex justify-end space-x-4">
            <Button variant="outlined" color="secondary" onClick={() => navigate('/leads')}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="primary">
              Add Lead
            </Button>
          </Box>
        </form>
      </Paper>
    </div>
  );
}

export default AddLead;
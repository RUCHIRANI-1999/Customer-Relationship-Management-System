// client/src/components/AddFollowUpDialog.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, MenuItem, FormControl, InputLabel, Select, Alert
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

const AddFollowUpDialog = ({ open, onClose, onSuccess, onError, initialLeadId, initialCustomerId }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '', 
    dueDate: dayjs().add(1, 'day'), 
    status: 'Pending',
    priority: 'Medium',
    lead: initialLeadId || '',
    customer: initialCustomerId || '',
  });
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setFormError(''); // Clear error on dialog open
      setFormData(prev => ({
        ...prev,
        lead: initialLeadId || '',
        customer: initialCustomerId || '',
        // Reset due date to tomorrow if not explicitly set from context
        dueDate: dayjs().add(1, 'day'),
      }));
      // Fetch leads and customers only when dialog opens
      const fetchRelatedEntities = async () => {
        try {
          setLoadingLeads(true);
          const leadsRes = await axios.get('http://localhost:5000/api/leads');
          setLeads(leadsRes.data);
        } catch (err) {
          console.error('Error fetching leads:', err);
        } finally {
          setLoadingLeads(false);
        }

        try {
          setLoadingCustomers(true);
          const customersRes = await axios.get('http://localhost:5000/api/customers');
          setCustomers(customersRes.data);
        } catch (err) {
          console.error('Error fetching customers:', err);
        } finally {
          setLoadingCustomers(false);
        }
      };
      fetchRelatedEntities();
    }
  }, [open, initialLeadId, initialCustomerId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      dueDate: date
    }));
  };

  const handleRelatedEntityChange = (e) => {
    const { name, value } = e.target;
    // When one is selected, clear the other
    if (name === 'lead') {
      setFormData(prev => ({ ...prev, lead: value, customer: '' }));
    } else if (name === 'customer') {
      setFormData(prev => ({ ...prev, customer: value, lead: '' }));
    }
  };

  const handleSubmit = async () => {
    setFormError(''); // Clear previous form errors
    try {
      // Basic client-side validation
      if (!formData.title || !formData.assignedTo || !formData.dueDate) {
        setFormError('Title, Assigned To, and Due Date are required.');
        return;
      }
      if (!formData.lead && !formData.customer) {
        setFormError('A follow-up task must be linked to either a Lead or a Customer.');
        return;
      }

      // Prepare payload, ensuring only one of lead/customer is sent
      const payload = {
        title: formData.title,
        description: formData.description,
        assignedTo: formData.assignedTo,
        dueDate: formData.dueDate.toISOString(), // Send as ISO string
        status: formData.status,
        priority: formData.priority,
      };
      if (formData.lead) payload.lead = formData.lead;
      if (formData.customer) payload.customer = formData.customer;

      await axios.post('http://localhost:5000/api/followups', payload);
      onSuccess();
      setFormData({ // Reset form data
        title: '',
        description: '',
        assignedTo: '',
        dueDate: dayjs().add(1, 'day'),
        status: 'Pending',
        priority: 'Medium',
        lead: '',
        customer: '',
      });
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error creating follow-up task.');
      onError(err.response?.data?.message || 'Error creating follow-up task.');
      console.error(err);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add New Follow-up Task</DialogTitle>
      <DialogContent>
        {formError && <Alert severity="error" className="mb-4">{formError}</Alert>}
        <TextField
          autoFocus
          margin="dense"
          name="title"
          label="Task Title"
          type="text"
          fullWidth
          required
          value={formData.title}
          onChange={handleChange}
          className="mb-4"
        />
        <TextField
          margin="dense"
          name="description"
          label="Description (Optional)"
          type="text"
          fullWidth
          multiline
          rows={3}
          value={formData.description}
          onChange={handleChange}
          className="mb-4"
        />
        <TextField
          margin="dense"
          name="assignedTo"
          label="Assigned To"
          type="text"
          fullWidth
          required
          value={formData.assignedTo}
          onChange={handleChange}
          className="mb-4"
        />
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="Due Date"
            value={formData.dueDate}
            onChange={handleDateChange}
            renderInput={(params) => <TextField {...params} margin="dense" fullWidth required className="mb-4" />}
          />
        </LocalizationProvider>
        <FormControl fullWidth margin="dense" className="mb-4">
          <InputLabel>Status</InputLabel>
          <Select
            name="status"
            value={formData.status}
            label="Status"
            onChange={handleChange}
          >
            <MenuItem value="Pending">Pending</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
            <MenuItem value="Canceled">Canceled</MenuItem>
          </Select>
        </FormControl>
        <FormControl fullWidth margin="dense" className="mb-4">
          <InputLabel>Priority</InputLabel>
          <Select
            name="priority"
            value={formData.priority}
            label="Priority"
            onChange={handleChange}
          >
            <MenuItem value="Low">Low</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="High">High</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth margin="dense" className="mb-4">
          <InputLabel>Related Lead (Optional)</InputLabel>
          <Select
            name="lead"
            value={formData.lead}
            label="Related Lead (Optional)"
            onChange={handleRelatedEntityChange}
            disabled={loadingLeads || !!formData.customer} // Disable if customer is selected
          >
            <MenuItem value=""><em>None</em></MenuItem>
            {leads.map((lead) => (
              <MenuItem key={lead._id} value={lead._id}>
                {`${lead.firstName} ${lead.lastName} (${lead.email})`}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth margin="dense" className="mb-4">
          <InputLabel>Related Customer (Optional)</InputLabel>
          <Select
            name="customer"
            value={formData.customer}
            label="Related Customer (Optional)"
            onChange={handleRelatedEntityChange}
            disabled={loadingCustomers || !!formData.lead} // Disable if lead is selected
          >
            <MenuItem value=""><em>None</em></MenuItem>
            {customers.map((customer) => (
              <MenuItem key={customer._id} value={customer._id}>
                {`${customer.firstName} ${customer.lastName} (${customer.email})`}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} color="primary">Add Task</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddFollowUpDialog;
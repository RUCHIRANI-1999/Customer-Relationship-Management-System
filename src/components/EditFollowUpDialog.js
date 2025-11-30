// client/src/components/EditFollowUpDialog.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, MenuItem, FormControl, InputLabel, Select, Alert
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

const EditFollowUpDialog = ({ open, onClose, onSuccess, onError, task }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: null,
    status: '',
    priority: '',
    lead: '',
    customer: '',
  });
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open && task) {
      setFormError('');
      setFormData({
        title: task.title || '',
        description: task.description || '',
        assignedTo: task.assignedTo || '',
        dueDate: task.dueDate ? dayjs(task.dueDate) : dayjs().add(1, 'day'),
        status: task.status || 'Pending',
        priority: task.priority || 'Medium',
        lead: task.lead ? task.lead._id : '', // Use _id if populated
        customer: task.customer ? task.customer._id : '', // Use _id if populated
      });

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
  }, [open, task]);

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
    if (name === 'lead') {
      setFormData(prev => ({ ...prev, lead: value, customer: '' }));
    } else if (name === 'customer') {
      setFormData(prev => ({ ...prev, customer: value, lead: '' }));
    }
  };

  const handleSubmit = async () => {
    setFormError('');
    try {
      if (!formData.title || !formData.assignedTo || !formData.dueDate) {
        setFormError('Title, Assigned To, and Due Date are required.');
        return;
      }
      if (!formData.lead && !formData.customer) {
        setFormError('A follow-up task must be linked to either a Lead or a Customer.');
        return;
      }

      const payload = {
        title: formData.title,
        description: formData.description,
        assignedTo: formData.assignedTo,
        dueDate: formData.dueDate.toISOString(),
        status: formData.status,
        priority: formData.priority,
      };
      if (formData.lead) payload.lead = formData.lead; else payload.lead = null; // Ensure null is sent if cleared
      if (formData.customer) payload.customer = formData.customer; else payload.customer = null; // Ensure null is sent if cleared


      await axios.put(`http://localhost:5000/api/followups/${task._id}`, payload);
      onSuccess();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error updating follow-up task.');
      onError(err.response?.data?.message || 'Error updating follow-up task.');
      console.error(err);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit Follow-up Task</DialogTitle>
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
            disabled={loadingLeads || !!formData.customer}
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
            disabled={loadingCustomers || !!formData.lead}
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
        <Button onClick={handleSubmit} color="primary">Update Task</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditFollowUpDialog;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import AddFollowUpDialog from '../components/AddFollowUpDialog'; 
import { Schedule as ScheduleIcon } from '@mui/icons-material';
import {
  Typography,
  Paper,
  Box,
  Button,
  CircularProgress,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, Edit as EditIcon, Save as SaveIcon } from '@mui/icons-material';
import Swal from 'sweetalert2';

function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedLead, setEditedLead] = useState(null);
  const [openAddFollowUpDialog, setOpenAddFollowUpDialog] = useState(false);

  const fetchLead = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/leads/${id}`);
      setLead(response.data);
      setEditedLead(response.data); // Initialize editedLead with current data
    } catch (err) {
      setError('Failed to fetch lead details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLead();
  }, [id]);

  const getStatusChipColor = (status) => {
    switch (status) {
      case 'New': return 'info';
      case 'Contacted': return 'primary';
      case 'Proposal Sent': return 'secondary';
      case 'Negotiation': return 'warning';
      case 'Converted': return 'success';
      case 'Lost': return 'error';
      default: return 'default';
    }
  };

  const getPriorityChipColor = (priority) => {
    switch (priority) {
      case 'Hot': return 'error';
      case 'Warm': return 'warning';
      case 'Cold': return 'info';
      default: return 'default';
    }
  };

  const handleEditChange = (e) => {
    setEditedLead({ ...editedLead, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = async () => {
    try {
      const response = await axios.put(`http://localhost:5000/api/leads/${id}`, editedLead);
      setLead(response.data);
      Swal.fire('Updated!', 'Lead details updated successfully.', 'success');
      setIsEditing(false);
    } catch (error) {
      Swal.fire('Error!', 'Failed to update lead details.', 'error');
      console.error('Error updating lead:', error.response ? error.response.data : error.message);
    }
  };

  const handleConvertToCustomer = async () => {
    Swal.fire({
      title: 'Convert Lead to Customer?',
      text: "This will mark the lead as 'Converted' and create a new customer entry. You can then manage them in the customer section.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, convert!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await axios.patch(`http://localhost:5000/api/leads/${id}/status`, { status: 'Converted' });
          if (response.data.customer) { // Check if the backend returned a new customer object
            Swal.fire('Converted!', 'Lead successfully converted to customer.', 'success');
            setLead(response.data.lead); // Update lead status
            navigate(`/customers/${response.data.customer._id}`); // Redirect to new customer detail page
          } else {
            Swal.fire('Converted!', 'Lead status updated to Converted. Customer already exists or was created.', 'success');
            setLead(response.data.lead);
            navigate('/customers'); // Redirect to customers list
          }
        } catch (error) {
          Swal.fire('Error!', 'Failed to convert lead to customer. It might already be converted or an error occurred.', 'error');
          console.error('Error converting lead:', error.response ? error.response.data : error.message);
        }
      }
    });
  };

  if (loading) {
    return (
      <Box className="flex justify-center items-center h-screen">
        <CircularProgress />
        <Typography variant="h6" className="ml-4">Loading Lead...</Typography>
      </Box>
    );
  }

  if (error) {
    return <Typography color="error" className="text-center mt-8">{error}</Typography>;
  }

  if (!lead) {
    return <Typography className="text-center mt-8">Lead not found.</Typography>;
  }

  return (
    <div className="container mx-auto mt-8 p-4">
      <Box className="flex justify-between items-center mb-6">
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/leads')}
        >
          Back to Leads
        </Button>
        <Typography variant="h4" component="h1" className="flex-grow text-center">
          Lead Details: {lead.firstName} {lead.lastName}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<EditIcon />}
          onClick={() => setIsEditing(true)}
        >
          Edit Lead
        </Button>
        <Button
            variant="outlined"
            color="info" 
            startIcon={<ScheduleIcon />}
            onClick={() => setOpenAddFollowUpDialog(true)} 
            className="mr-2">
            Add Follow-up
          </Button>
      </Box>

      <Paper className="p-6 md:p-8 shadow-lg">
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Contact Information</Typography>
            <Typography><strong>Name:</strong> {lead.firstName} {lead.lastName}</Typography>
            <Typography><strong>Email:</strong> {lead.email}</Typography>
            <Typography><strong>Phone:</strong> {lead.phone || 'N/A'}</Typography>
            <Typography><strong>Company:</strong> {lead.company || 'N/A'}</Typography>
            <Typography><strong>Source:</strong> {lead.source}</Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Lead Status & Priority</Typography>
            <Box className="mb-2">
              <strong>Status:</strong> <Chip label={lead.status} color={getStatusChipColor(lead.status)} className="ml-2" />
            </Box>
            <Box>
              <strong>Priority:</strong> <Chip label={lead.priority} color={getPriorityChipColor(lead.priority)} className="ml-2" />
            </Box>
            <Box className="mt-4">
              {lead.status !== 'Converted' && (
                <Button
                  variant="contained"
                  color="success"
                  onClick={handleConvertToCustomer}
                  className="mr-2"
                >
                  Convert to Customer
                </Button>
              )}
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>Notes</Typography>
            <Typography className="whitespace-pre-wrap">{lead.notes || 'No notes available.'}</Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary">
              Created: {new Date(lead.createdAt).toLocaleString()} | Updated: {new Date(lead.updatedAt).toLocaleString()}
            </Typography>
          </Grid>
        </Grid>
      {lead && (
        <AddFollowUpDialog
          open={openAddFollowUpDialog}
          onClose={() => setOpenAddFollowUpDialog(false)}
          onSuccess={() => {
            setOpenAddFollowUpDialog(false);
          }}
          onError={(msg) => setError(msg)}
          initialLeadId={lead._id} 
        />
      )}
      </Paper>

      {/* Edit Lead Dialog */}
      <Dialog open={isEditing} onClose={() => setIsEditing(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Lead Details</DialogTitle>
        <DialogContent dividers>
          <form className="space-y-4">
            <TextField
              fullWidth
              label="First Name"
              name="firstName"
              value={editedLead?.firstName || ''}
              onChange={handleEditChange}
              required
            />
            <TextField
              fullWidth
              label="Last Name"
              name="lastName"
              value={editedLead?.lastName || ''}
              onChange={handleEditChange}
              required
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={editedLead?.email || ''}
              onChange={handleEditChange}
              required
            />
            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={editedLead?.phone || ''}
              onChange={handleEditChange}
            />
            <TextField
              fullWidth
              label="Company"
              name="company"
              value={editedLead?.company || ''}
              onChange={handleEditChange}
            />
            <FormControl fullWidth>
              <InputLabel id="edit-source-label">Source</InputLabel>
              <Select
                labelId="edit-source-label"
                name="source"
                value={editedLead?.source || ''}
                label="Source"
                onChange={handleEditChange}
              >
                {['Website Form', 'Manual', 'Email Inquiry', 'Ad Campaign', 'Other'].map((source) => (
                  <MenuItem key={source} value={source}>{source}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel id="edit-status-label">Status</InputLabel>
              <Select
                labelId="edit-status-label"
                name="status"
                value={editedLead?.status || ''}
                label="Status"
                onChange={handleEditChange}
              >
                {['New', 'Contacted', 'Proposal Sent', 'Negotiation', 'Converted', 'Lost'].map((status) => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel id="edit-priority-label">Priority</InputLabel>
              <Select
                labelId="edit-priority-label"
                name="priority"
                value={editedLead?.priority || ''}
                label="Priority"
                onChange={handleEditChange}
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
              value={editedLead?.notes || ''}
              onChange={handleEditChange}
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsEditing(false)} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSaveEdit} color="primary" variant="contained" startIcon={<SaveIcon />}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default LeadDetail;
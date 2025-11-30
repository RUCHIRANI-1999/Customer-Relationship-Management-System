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
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Link,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Call as CallIcon,
  Email as EmailIcon,
  MeetingRoom as MeetingRoomIcon,
  Description as DescriptionIcon,
  Work as WorkIcon,
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  CalendarMonth as CalendarMonthIcon
} from '@mui/icons-material';
import Swal from 'sweetalert2';
import moment from 'moment'; // For date formatting

function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedCustomer, setEditedCustomer] = useState(null);
  const [openAddFollowUpDialog, setOpenAddFollowUpDialog] = useState(false);

  // Dialog states for adding new entries
  const [openCommunicationDialog, setOpenCommunicationDialog] = useState(false);
  const [newCommunication, setNewCommunication] = useState({ type: 'Call', notes: '', staff: 'Admin' });
  const [openProjectDialog, setOpenProjectDialog] = useState(false);
  const [newProject, setNewProject] = useState({ projectName: '', startDate: '', endDate: '', status: 'Active', details: '' });
  const [openDocumentDialog, setOpenDocumentDialog] = useState(false);
  const [newDocument, setNewDocument] = useState({ fileName: '', fileURL: '' }); // fileURL will be handled with actual upload in future

  const fetchCustomer = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/customers/${id}`);
      setCustomer(response.data);
      setEditedCustomer(response.data); // Initialize editedCustomer
    } catch (err) {
      setError('Failed to fetch customer details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const handleEditChange = (e) => {
    setEditedCustomer({ ...editedCustomer, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = async () => {
    try {
      const response = await axios.put(`http://localhost:5000/api/customers/${id}`, editedCustomer);
      setCustomer(response.data);
      Swal.fire('Updated!', 'Customer details updated successfully.', 'success');
      setIsEditing(false);
    } catch (error) {
      Swal.fire('Error!', 'Failed to update customer details.', 'error');
      console.error('Error updating customer:', error.response ? error.response.data : error.message);
    }
  };

  // Communication Log Handlers
  const handleOpenCommunicationDialog = () => setOpenCommunicationDialog(true);
  const handleCloseCommunicationDialog = () => {
    setOpenCommunicationDialog(false);
    setNewCommunication({ type: 'Call', notes: '', staff: 'Admin' }); // Reset form
  };
  const handleCommunicationChange = (e) => {
    setNewCommunication({ ...newCommunication, [e.target.name]: e.target.value });
  };
  const handleAddCommunication = async () => {
    try {
      await axios.post(`http://localhost:5000/api/customers/${id}/communication`, newCommunication);
      Swal.fire('Added!', 'Communication log added successfully.', 'success');
      fetchCustomer(); // Re-fetch customer to update log
      handleCloseCommunicationDialog();
    } catch (error) {
      Swal.fire('Error!', 'Failed to add communication log.', 'error');
      console.error('Error adding communication:', error.response ? error.response.data : error.message);
    }
  };

  // Project History Handlers
  const handleOpenProjectDialog = () => setOpenProjectDialog(true);
  const handleCloseProjectDialog = () => {
    setOpenProjectDialog(false);
    setNewProject({ projectName: '', startDate: '', endDate: '', status: 'Active', details: '' }); // Reset form
  };
  const handleProjectChange = (e) => {
    setNewProject({ ...newProject, [e.target.name]: e.target.value });
  };
  const handleAddProject = async () => {
    try {
      await axios.post(`http://localhost:5000/api/customers/${id}/project`, newProject);
      Swal.fire('Added!', 'Project history added successfully.', 'success');
      fetchCustomer(); // Re-fetch customer
      handleCloseProjectDialog();
    } catch (error) {
      Swal.fire('Error!', 'Failed to add project history.', 'error');
      console.error('Error adding project:', error.response ? error.response.data : error.message);
    }
  };

  // Document Handlers (Placeholder for actual file upload)
  const handleOpenDocumentDialog = () => setOpenDocumentDialog(true);
  const handleCloseDocumentDialog = () => {
    setOpenDocumentDialog(false);
    setNewDocument({ fileName: '', fileURL: '' }); // Reset form
  };
  const handleDocumentChange = (e) => {
    setNewDocument({ ...newDocument, [e.target.name]: e.target.value });
  };
  const handleAddDocument = async () => {
    try {
      // In a real app, this would involve uploading a file to S3/Cloudinary and getting a URL
      await axios.post(`http://localhost:5000/api/customers/${id}/document`, newDocument);
      Swal.fire('Added!', 'Document reference added successfully.', 'success');
      fetchCustomer(); // Re-fetch customer
      handleCloseDocumentDialog();
    } catch (error) {
      Swal.fire('Error!', 'Failed to add document reference.', 'error');
      console.error('Error adding document:', error.response ? error.response.data : error.message);
    }
  };


  if (loading) {
    return (
      <Box className="flex justify-center items-center h-screen">
        <CircularProgress />
        <Typography variant="h6" className="ml-4">Loading Customer...</Typography>
      </Box>
    );
  }

  if (error) {
    return <Typography color="error" className="text-center mt-8">{error}</Typography>;
  }

  if (!customer) {
    return <Typography className="text-center mt-8">Customer not found.</Typography>;
  }

  return (
    <div className="container mx-auto mt-8 p-4">
      <Box className="flex justify-between items-center mb-6">
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/customers')}
        >
          Back to Customers
        </Button>
        <Typography variant="h4" component="h1" className="flex-grow text-center">
          Customer Details: {customer.firstName} {customer.lastName}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<EditIcon />}
          onClick={() => setIsEditing(true)}
        >
          Edit Customer
        </Button>
        <Button
            variant="outlined"
            color="info" 
            startIcon={<ScheduleIcon />}
            onClick={() => setOpenAddFollowUpDialog(true)} 
            className="mr-2"
          >
            Add Follow-up
          </Button>
      </Box>

      <Paper className="p-6 md:p-8 shadow-lg mb-8">
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Contact Information</Typography>
            <Typography><strong>Name:</strong> {customer.firstName} {customer.lastName}</Typography>
            <Typography><strong>Email:</strong> {customer.email}</Typography>
            <Typography><strong>Phone:</strong> {customer.phone || 'N/A'}</Typography>
            <Typography><strong>Company:</strong> {customer.company || 'N/A'}</Typography>
            <Typography><strong>Address:</strong> {customer.address || 'N/A'}</Typography>
            <Typography><strong>Industry:</strong> {customer.industry || 'N/A'}</Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>Origin</Typography>
            {customer.lead ? (
              <>
                <Typography><strong>Converted From Lead:</strong>{' '}
                  <Link to={`/leads/${customer.lead._id}`} className="text-blue-600 hover:underline">
                    {customer.lead.firstName} {customer.lead.lastName} ({customer.lead.email})
                  </Link>
                </Typography>
                <Typography><strong>Original Lead Status:</strong>{' '}
                  <Chip
                    label={customer.lead.status}
                    color={customer.lead.status === 'Converted' ? 'success' : 'default'}
                    size="small"
                  />
                </Typography>
              </>
            ) : (
              <Typography><strong>Origin:</strong> Directly added customer</Typography>
            )}
            <Typography variant="caption" color="text.secondary" className="block mt-4">
              Customer since: {new Date(customer.createdAt).toLocaleDateString()}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Communication Log */}
      <Paper className="p-6 md:p-8 shadow-lg mb-8">
        <Box className="flex justify-between items-center mb-4">
          <Typography variant="h5" gutterBottom>Communication Log</Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleOpenCommunicationDialog}
          >
            Add Communication
          </Button>
        </Box>
        <List>
          {customer.communicationLog && customer.communicationLog.length > 0 ? (
            [...customer.communicationLog].reverse().map((log, index) => ( // Reverse for newest first
              <ListItem key={index} divider={index < customer.communicationLog.length - 1}>
                <ListItemIcon>
                  {log.type === 'Call' && <CallIcon color="primary" />}
                  {log.type === 'Email' && <EmailIcon color="secondary" />}
                  {log.type === 'Meeting' && <MeetingRoomIcon color="action" />}
                  {log.type === 'Other' && <DescriptionIcon color="disabled" />}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box className="flex justify-between items-center">
                      <Typography variant="subtitle1">{log.type} on {new Date(log.date).toLocaleString()}</Typography>
                      <Chip label={`By: ${log.staff}`} size="small" />
                    </Box>
                  }
                  secondary={log.notes}
                />
              </ListItem>
            ))
          ) : (
            <Typography className="text-center text-gray-500 mt-4">No communication history.</Typography>
          )}
        </List>
      </Paper>

      {/* Project History */}
      <Paper className="p-6 md:p-8 shadow-lg mb-8">
        <Box className="flex justify-between items-center mb-4">
          <Typography variant="h5" gutterBottom>Project History</Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleOpenProjectDialog}
          >
            Add Project
          </Button>
        </Box>
        {customer.projectHistory && customer.projectHistory.length > 0 ? (
          <div className="space-y-4">
            {[...customer.projectHistory].reverse().map((project, index) => (
              <Accordion key={index} defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Grid container alignItems="center" spacing={2}>
                    <Grid item>
                      <WorkIcon color="action" />
                    </Grid>
                    <Grid item xs={5}>
                      <Typography variant="h6">{project.projectName}</Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <Chip label={project.status} color={project.status === 'Completed' ? 'success' : 'primary'} size="small" />
                    </Grid>
                    <Grid item xs={3}>
                      <Typography variant="body2" color="text.secondary">
                        {moment(project.startDate).format('MMM D, YYYY')} - {project.endDate ? moment(project.endDate).format('MMM D, YYYY') : 'Ongoing'}
                      </Typography>
                    </Grid>
                  </Grid>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" className="whitespace-pre-wrap">
                    {project.details || 'No project details provided.'}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </div>
        ) : (
          <Typography className="text-center text-gray-500 mt-4">No project history.</Typography>
        )}
      </Paper>

      {/* Attached Documents */}
      <Paper className="p-6 md:p-8 shadow-lg mb-8">
        <Box className="flex justify-between items-center mb-4">
          <Typography variant="h5" gutterBottom>Attached Documents</Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleOpenDocumentDialog}
          >
            Add Document
          </Button>
        </Box>
        <List>
          {customer.attachedDocuments && customer.attachedDocuments.length > 0 ? (
            [...customer.attachedDocuments].reverse().map((doc, index) => (
              <ListItem key={index} divider={index < customer.attachedDocuments.length - 1}>
                <ListItemIcon>
                  <DescriptionIcon color="info" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <a href={doc.fileURL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      {doc.fileName}
                    </a>
                  }
                  secondary={`Uploaded: ${new Date(doc.uploadedAt).toLocaleString()}`}
                />
              </ListItem>
            ))
          ) : (
            <Typography className="text-center text-gray-500 mt-4">No documents attached.</Typography>
          )}
        </List>
        {customer && (
        <AddFollowUpDialog
          open={openAddFollowUpDialog}
          onClose={() => setOpenAddFollowUpDialog(false)}
          onSuccess={() => {
            setOpenAddFollowUpDialog(false);
          }}
          onError={(msg) => setError(msg)}
          initialLeadId={customer._id} 
        />
      )}
      </Paper>

      {/* Edit Customer Dialog */}
      <Dialog open={isEditing} onClose={() => setIsEditing(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Customer Details</DialogTitle>
        <DialogContent dividers>
          <form className="space-y-4">
            <TextField
              fullWidth
              label="First Name"
              name="firstName"
              value={editedCustomer?.firstName || ''}
              onChange={handleEditChange}
              required
            />
            <TextField
              fullWidth
              label="Last Name"
              name="lastName"
              value={editedCustomer?.lastName || ''}
              onChange={handleEditChange}
              required
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={editedCustomer?.email || ''}
              onChange={handleEditChange}
              required
            />
            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={editedCustomer?.phone || ''}
              onChange={handleEditChange}
            />
            <TextField
              fullWidth
              label="Company"
              name="company"
              value={editedCustomer?.company || ''}
              onChange={handleEditChange}
            />
            <TextField
              fullWidth
              label="Address"
              name="address"
              value={editedCustomer?.address || ''}
              onChange={handleEditChange}
            />
            <TextField
              fullWidth
              label="Industry"
              name="industry"
              value={editedCustomer?.industry || ''}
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

      {/* Add Communication Dialog */}
      <Dialog open={openCommunicationDialog} onClose={handleCloseCommunicationDialog} maxWidth="xs" fullWidth>
        <DialogTitle>Add Communication Log</DialogTitle>
        <DialogContent dividers>
          <form className="space-y-4">
            <FormControl fullWidth>
              <InputLabel id="comm-type-label">Type</InputLabel>
              <Select
                labelId="comm-type-label"
                name="type"
                value={newCommunication.type}
                label="Type"
                onChange={handleCommunicationChange}
              >
                {['Call', 'Email', 'Meeting', 'Other'].map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Notes"
              name="notes"
              multiline
              rows={4}
              value={newCommunication.notes}
              onChange={handleCommunicationChange}
              required
            />
            <TextField
              fullWidth
              label="Staff (Who made contact)"
              name="staff"
              value={newCommunication.staff}
              onChange={handleCommunicationChange}
              required
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCommunicationDialog} color="secondary">Cancel</Button>
          <Button onClick={handleAddCommunication} color="primary" variant="contained">Add Log</Button>
        </DialogActions>
      </Dialog>

      {/* Add Project Dialog */}
      <Dialog open={openProjectDialog} onClose={handleCloseProjectDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Add Project History</DialogTitle>
        <DialogContent dividers>
          <form className="space-y-4">
            <TextField
              fullWidth
              label="Project Name"
              name="projectName"
              value={newProject.projectName}
              onChange={handleProjectChange}
              required
            />
            <TextField
              fullWidth
              label="Start Date"
              name="startDate"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={newProject.startDate}
              onChange={handleProjectChange}
            />
            <TextField
              fullWidth
              label="End Date"
              name="endDate"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={newProject.endDate}
              onChange={handleProjectChange}
            />
            <FormControl fullWidth>
              <InputLabel id="project-status-label">Status</InputLabel>
              <Select
                labelId="project-status-label"
                name="status"
                value={newProject.status}
                label="Status"
                onChange={handleProjectChange}
              >
                {['Active', 'Pending', 'Completed', 'Cancelled'].map((status) => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Details"
              name="details"
              multiline
              rows={4}
              value={newProject.details}
              onChange={handleProjectChange}
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseProjectDialog} color="secondary">Cancel</Button>
          <Button onClick={handleAddProject} color="primary" variant="contained">Add Project</Button>
        </DialogActions>
      </Dialog>

      {/* Add Document Dialog (Placeholder for actual file upload) */}
      <Dialog open={openDocumentDialog} onClose={handleCloseDocumentDialog} maxWidth="xs" fullWidth>
        <DialogTitle>Add Attached Document</DialogTitle>
        <DialogContent dividers>
          <form className="space-y-4">
            <Typography variant="body2" color="text.secondary">
              Note: In a real application, this would involve a file upload interface. For now, enter a file name and a dummy URL.
            </Typography>
            <TextField
              fullWidth
              label="File Name"
              name="fileName"
              value={newDocument.fileName}
              onChange={handleDocumentChange}
              required
            />
            <TextField
              fullWidth
              label="File URL (e.g., https://example.com/doc.pdf)"
              name="fileURL"
              value={newDocument.fileURL}
              onChange={handleDocumentChange}
              required
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDocumentDialog} color="secondary">Cancel</Button>
          <Button onClick={handleAddDocument} color="primary" variant="contained">Add Document</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default CustomerDetail;
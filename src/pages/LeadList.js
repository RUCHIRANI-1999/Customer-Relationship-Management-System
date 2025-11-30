import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  Box
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, MoreVert as MoreVertIcon } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2'; // For nice alerts

function LeadList() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const navigate = useNavigate();

  const fetchLeads = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/leads');
      setLeads(response.data);
    } catch (err) {
      setError('Failed to fetch leads.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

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

  const handleMenuClick = (event, leadId) => {
    setAnchorEl(event.currentTarget);
    setSelectedLeadId(leadId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedLeadId(null);
  };

  const handleDeleteLead = async () => {
    handleMenuClose();
    if (!selectedLeadId) return;

    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`http://localhost:5000/api/leads/${selectedLeadId}`);
          Swal.fire('Deleted!', 'The lead has been deleted.', 'success');
          fetchLeads(); // Refresh the list
        } catch (error) {
          Swal.fire('Error!', 'Failed to delete lead.', 'error');
          console.error('Error deleting lead:', error);
        }
      }
    });
  };

  const handleConvertToCustomer = async () => {
    handleMenuClose();
    if (!selectedLeadId) return;

    Swal.fire({
      title: 'Convert Lead to Customer?',
      text: "This will mark the lead as 'Converted' and create a new customer entry.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, convert!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.patch(`http://localhost:5000/api/leads/${selectedLeadId}/status`, { status: 'Converted' });
          Swal.fire('Converted!', 'Lead successfully converted to customer.', 'success');
          fetchLeads(); // Refresh leads
          navigate('/customers'); // Redirect to customers list
        } catch (error) {
          Swal.fire('Error!', 'Failed to convert lead to customer. It might already be converted or an error occurred.', 'error');
          console.error('Error converting lead:', error);
        }
      }
    });
  };

  if (loading) {
    return (
      <Box className="flex justify-center items-center h-screen">
        <CircularProgress />
        <Typography variant="h6" className="ml-4">Loading Leads...</Typography>
      </Box>
    );
  }

  if (error) {
    return <Typography color="error" className="text-center mt-8">{error}</Typography>;
  }

  return (
    <div className="container mx-auto mt-8 p-4">
      <div className="flex justify-between items-center mb-6">
        <Typography variant="h4" component="h1">
          Lead Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={Link}
          to="/leads/add"
        >
          Add New Lead
        </Button>
      </div>

      {leads.length === 0 ? (
        <Typography variant="h6" className="text-center text-gray-600 mt-12">No leads found. Add one to get started!</Typography>
      ) : (
        <TableContainer component={Paper} className="shadow-lg">
          <Table stickyHeader aria-label="leads table">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Source</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead._id} className="hover:bg-gray-50">
                  <TableCell>
                    <Link to={`/leads/${lead._id}`} className="text-blue-600 hover:underline">
                      {lead.firstName} {lead.lastName}
                    </Link>
                  </TableCell>
                  <TableCell>{lead.email}</TableCell>
                  <TableCell>{lead.company}</TableCell>
                  <TableCell>{lead.source}</TableCell>
                  <TableCell>
                    <Chip label={lead.status} color={getStatusChipColor(lead.status)} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip label={lead.priority} color={getPriorityChipColor(lead.priority)} size="small" />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      aria-label="more"
                      aria-controls="long-menu"
                      aria-haspopup="true"
                      onClick={(event) => handleMenuClick(event, lead._id)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      id="long-menu"
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl) && selectedLeadId === lead._id}
                      onClose={handleMenuClose}
                      PaperProps={{
                        style: {
                          maxHeight: 48 * 4.5,
                          width: '20ch',
                        },
                      }}
                    >
                      <MenuItem onClick={() => { handleMenuClose(); navigate(`/leads/${lead._id}`); }}>
                        View Details
                      </MenuItem>
                      <MenuItem onClick={() => { handleMenuClose(); navigate(`/leads/${lead._id}/edit`); }}>
                        Edit
                      </MenuItem>
                      {lead.status !== 'Converted' && (
                        <MenuItem onClick={handleConvertToCustomer}>
                          Convert to Customer
                        </MenuItem>
                      )}
                      <MenuItem onClick={handleDeleteLead}>
                        Delete
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </div>
  );
}

export default LeadList;
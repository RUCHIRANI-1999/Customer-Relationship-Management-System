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
import { Add as AddIcon, Delete as DeleteIcon, MoreVert as MoreVertIcon } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const navigate = useNavigate();

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/customers');
      setCustomers(response.data);
    } catch (err) {
      setError('Failed to fetch customers.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleMenuClick = (event, customerId) => {
    setAnchorEl(event.currentTarget);
    setSelectedCustomerId(customerId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedCustomerId(null);
  };

  const handleDeleteCustomer = async () => {
    handleMenuClose();
    if (!selectedCustomerId) return;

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
          await axios.delete(`http://localhost:5000/api/customers/${selectedCustomerId}`);
          Swal.fire('Deleted!', 'The customer has been deleted.', 'success');
          fetchCustomers(); // Refresh the list
        } catch (error) {
          Swal.fire('Error!', 'Failed to delete customer.', 'error');
          console.error('Error deleting customer:', error);
        }
      }
    });
  };

  if (loading) {
    return (
      <Box className="flex justify-center items-center h-screen">
        <CircularProgress />
        <Typography variant="h6" className="ml-4">Loading Customers...</Typography>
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
          Customer Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={Link}
          to="/customers/add" >
          Add New Customer
        </Button>
      </div>

      {customers.length === 0 ? (
        <Typography variant="h6" className="text-center text-gray-600 mt-12">No customers found. Convert a lead or add one directly!</Typography>
      ) : (
        <TableContainer component={Paper} className="shadow-lg">
          <Table stickyHeader aria-label="customers table">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Source Lead Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer._id} className="hover:bg-gray-50">
                  <TableCell>
                    <Link to={`/customers/${customer._id}`} className="text-blue-600 hover:underline">
                      {customer.firstName} {customer.lastName}
                    </Link>
                  </TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.company || 'N/A'}</TableCell>
                  <TableCell>
                    {customer.lead ? (
                       <Chip
                         label={customer.lead.status}
                         color={customer.lead.status === 'Converted' ? 'success' : 'default'}
                         size="small"
                       />
                    ) : (
                      <Chip label="Direct Entry" size="small" />
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      aria-label="more"
                      aria-controls="customer-menu"
                      aria-haspopup="true"
                      onClick={(event) => handleMenuClick(event, customer._id)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      id="customer-menu"
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl) && selectedCustomerId === customer._id}
                      onClose={handleMenuClose}
                      PaperProps={{
                        style: {
                          maxHeight: 48 * 4.5,
                          width: '20ch',
                        },
                      }}
                    >
                      <MenuItem onClick={() => { handleMenuClose(); navigate(`/customers/${customer._id}`); }}>
                        View Details
                      </MenuItem>
                      <MenuItem onClick={() => { handleMenuClose(); navigate(`/customers/${customer._id}/edit`); }}>
                        Edit Customer
                      </MenuItem>
                      <MenuItem onClick={handleDeleteCustomer}>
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

export default CustomerList;
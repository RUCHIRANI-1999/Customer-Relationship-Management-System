// client/src/pages/FollowUpTasks.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Typography, Paper, CircularProgress, Alert, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import AddFollowUpDialog from '../components/AddFollowUpDialog'; // We will create this
import EditFollowUpDialog from '../components/EditFollowUpDialog'; // We will create this

const FollowUpTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [currentTask, setCurrentTask] = useState(null); // For editing

  const fetchTasks = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/followups');
      setTasks(response.data);
    } catch (err) {
      setError('Failed to fetch follow-up tasks.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this follow-up task?')) return;
    setError('');
    setSuccessMessage('');
    try {
      await axios.delete(`http://localhost:5000/api/followups/${taskId}`);
      setSuccessMessage('Task deleted successfully!');
      fetchTasks(); // Refresh list
    } catch (err) {
      setError(err.response?.data?.message || 'Error deleting task.');
      console.error(err);
    }
  };

  const handleToggleTaskStatus = async (task) => {
    setError('');
    setSuccessMessage('');
    const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await axios.put(`http://localhost:5000/api/followups/${task._id}`, { status: newStatus });
      setSuccessMessage(`Task marked as ${newStatus}!`);
      fetchTasks(); // Refresh list
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating task status.');
      console.error(err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Completed': return 'success';
      case 'Canceled': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Low': return 'info';
      default: return 'default';
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen"><CircularProgress /></div>;
  if (error && !tasks.length) return <Typography color="error">{error}</Typography>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <Typography variant="h4" component="h2" className="text-gray-800">Follow-up Tasks</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setOpenAddDialog(true)}
        >
          Add New Task
        </Button>
      </div>

      {successMessage && <Alert severity="success" className="mb-4">{successMessage}</Alert>}
      {error && <Alert severity="error" className="mb-4">{error}</Alert>}

      {tasks.length === 0 ? (
        <Typography variant="body1" className="text-center text-gray-600 mt-8">No follow-up tasks found.</Typography>
      ) : (
        <TableContainer component={Paper} className="shadow-md rounded-lg">
          <Table>
            <TableHead className="bg-gray-100">
              <TableRow>
                <TableCell className="font-semibold">Title</TableCell>
                <TableCell className="font-semibold">Assigned To</TableCell>
                <TableCell className="font-semibold">Due Date</TableCell>
                <TableCell className="font-semibold">Status</TableCell>
                <TableCell className="font-semibold">Priority</TableCell>
                <TableCell className="font-semibold">Related To</TableCell>
                <TableCell className="font-semibold">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task._id} className="hover:bg-gray-50">
                  <TableCell>{task.title}</TableCell>
                  <TableCell>{task.assignedTo}</TableCell>
                  <TableCell>{new Date(task.dueDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip label={task.status} color={getStatusColor(task.status)} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip label={task.priority} color={getPriorityColor(task.priority)} size="small" />
                  </TableCell>
                  <TableCell>
                    {task.lead ? (
                      <Link to={`/leads/${task.lead._id}`} className="text-blue-600 hover:underline">
                        Lead: {task.lead.firstName} {task.lead.lastName}
                      </Link>
                    ) : task.customer ? (
                      <Link to={`/customers/${task.customer._id}`} className="text-purple-600 hover:underline">
                        Cust: {task.customer.firstName} {task.customer.lastName}
                      </Link>
                    ) : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => { setCurrentTask(task); setOpenEditDialog(true); }}
                      className="mr-2"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleDeleteTask(task._id)}
                    >
                      Delete
                    </Button>
                     <Button
                      variant="outlined"
                      size="small"
                      color={task.status === 'Completed' ? 'warning' : 'success'}
                      startIcon={<CheckCircleIcon />}
                      onClick={() => handleToggleTaskStatus(task)}
                      className="ml-2"
                    >
                      {task.status === 'Completed' ? 'Mark Pending' : 'Mark Complete'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <AddFollowUpDialog
        open={openAddDialog}
        onClose={() => setOpenAddDialog(false)}
        onSuccess={() => { setOpenAddDialog(false); fetchTasks(); setSuccessMessage('Task added successfully!'); }}
        onError={(msg) => setError(msg)}
      />

      {currentTask && (
        <EditFollowUpDialog
          open={openEditDialog}
          onClose={() => setOpenEditDialog(false)}
          task={currentTask}
          onSuccess={() => { setOpenEditDialog(false); setCurrentTask(null); fetchTasks(); setSuccessMessage('Task updated successfully!'); }}
          onError={(msg) => setError(msg)}
        />
      )}
    </div>
  );
};

export default FollowUpTasks;
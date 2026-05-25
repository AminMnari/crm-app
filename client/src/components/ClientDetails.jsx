import TaskForm from './TaskForm';
import TaskList from './TaskList';

export default function ClientDetails({ client }) {
  return (
    <div>
      <h3>{client.name} Details</h3>
      {/* Other client info here */}

      <TaskForm clientId={client._id} onSuccess={() => {}} />
      <TaskList clientId={client._id} />
    </div>
  );
}

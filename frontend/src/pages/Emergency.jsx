import EmergencyContacts from '../components/emergency/EmergencyContacts';

const Emergency = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Emergency Helplines</h1>
        <p className="text-gray-500 text-xs mt-1">
          Rapid-response contact list for wildlife conflicts and emergency dispatch form.
        </p>
      </div>

      <EmergencyContacts />
    </div>
  );
};

export default Emergency;

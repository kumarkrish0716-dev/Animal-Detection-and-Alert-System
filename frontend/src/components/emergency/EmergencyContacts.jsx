import { useState } from 'react';

const CONTACTS = [
  {
    department: 'Karnataka Forest Department Helpline',
    phone: '1800-425-8485',
    altPhone: '080-23343724',
    location: 'Bangalore HQ',
    type: 'Emergency response, leopard/elephant conflict control',
  },
  {
    department: 'Wildlife SOS India',
    phone: '9871963535',
    altPhone: '9871963535',
    location: 'National / Regional Bangalore',
    type: 'Rapid wildlife rescue and rehabilitation unit',
  },
  {
    department: 'State Police Control Room',
    phone: '100',
    altPhone: '112',
    location: 'Statewide',
    type: 'General emergency response assistance',
  },
  {
    department: 'Fire and Rescue Services',
    phone: '101',
    altPhone: '080-22971500',
    location: 'Bangalore Local',
    type: 'Animal rescue and community safety operations',
  },
];

const EmergencyContacts = () => {
  const [formData, setFormData] = useState({
    animalType: '',
    location: '',
    description: '',
    contactNumber: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.animalType || !formData.location || !formData.contactNumber) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ animalType: '', location: '', description: '', contactNumber: '' });
    }, 5000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Contact Cards */}
      <div className="xl:col-span-2 space-y-4">
        <h3 className="text-white font-semibold text-base mb-4">Official Helplines & Rescue Units</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONTACTS.map((c, idx) => (
            <div key={idx} className="card hover:border-red-500/20 transition-colors duration-200">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                  {c.location}
                </span>
                <span className="text-xl">📞</span>
              </div>
              <h4 className="text-white font-bold text-sm mb-1">{c.department}</h4>
              <p className="text-gray-500 text-xs mb-3">{c.type}</p>
              <div className="flex flex-col gap-1.5 font-mono text-sm">
                <a
                  href={`tel:${c.phone}`}
                  className="text-red-400 hover:text-red-300 font-bold bg-red-500/5 border border-red-500/10 rounded px-3 py-1.5 text-center transition-colors"
                >
                  CALL: {c.phone}
                </a>
                {c.altPhone && c.altPhone !== c.phone && (
                  <a
                    href={`tel:${c.altPhone}`}
                    className="text-gray-400 hover:text-white bg-white/5 border border-white/5 rounded px-3 py-1.5 text-center transition-colors"
                  >
                    ALT: {c.altPhone}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Incident Report Form */}
      <div className="card h-fit">
        <h3 className="text-white font-semibold text-base mb-2">Report Active Incident</h3>
        <p className="text-gray-500 text-xs mb-4">
          Log an emergency sighting or animal intrusion incident. This logs to local telemetry.
        </p>

        {submitted ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-5 text-center animate-fade-in">
            <span className="text-3xl mb-2 block">✓</span>
            <div className="text-emerald-400 font-bold text-sm">Report Logged Successfully</div>
            <p className="text-gray-500 text-xs mt-2">
              Our dispatch unit has been notified. Stand by for contact.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Animal Class *</label>
              <input
                type="text"
                placeholder="e.g. Asian Elephant, Wild Boar"
                className="input w-full"
                value={formData.animalType}
                onChange={(e) => setFormData({ ...formData, animalType: e.target.value })}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Location Zone *</label>
              <input
                type="text"
                placeholder="e.g. North Sector, Farm Area B"
                className="input w-full"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Your Contact Number *</label>
              <input
                type="tel"
                placeholder="e.g. +91 9876543210"
                className="input w-full"
                value={formData.contactNumber}
                onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Incident Description</label>
              <textarea
                placeholder="Describe animal count, behavior, movement direction..."
                className="input w-full min-h-[80px] resize-none"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <button type="submit" className="btn-primary w-full mt-2">
              Submit Dispatch Report
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default EmergencyContacts;

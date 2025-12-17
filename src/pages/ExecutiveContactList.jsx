import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, PhoneCall, Users } from 'lucide-react';

const executiveContacts = [
  {
    title: 'Owner',
    phone: '2145171053',
    emails: [
      'emilycfernando@yahoo.com',
      'efernando@childrenslighthouse.com'
    ]
  },
  {
    title: 'Executive Director',
    phone: '9722101862',
    emails: [
      'ae_executive@childrenslighthouse.com'
    ]
  },
  {
    title: 'Director of Operations',
    phone: '8179464510',
    emails: [
      'cathygoodman@childrenslighthouse.com'
    ]
  },
  {
    title: 'Executive Member',
    phone: '2149732224',
    emails: [
      'ae_operations@childrenslighthouse.com'
    ]
  }
];

const formatPhoneNumber = (phone) => {
  // Format: (XXX) XXX-XXXX
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

export default function ExecutiveContactList() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin-resources')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Executive Contact List</h1>
          <p className="text-gray-600">Contact information for executive team members</p>
        </div>
      </div>

      {/* Contact Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {executiveContacts.map((contact, index) => (
          <div
            key={index}
            className="card hover:shadow-lg transition-all duration-300 border-2 border-gray-100 hover:border-primary-300"
          >
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 mb-1">{contact.title}</h2>
              </div>
            </div>

            <div className="space-y-4">
              {/* Phone Number */}
              <div className="group">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Phone className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 mb-1">Phone</p>
                    <a
                      href={`tel:${contact.phone}`}
                      className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors break-all"
                    >
                      {formatPhoneNumber(contact.phone)}
                    </a>
                  </div>
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium"
                    title="Call"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Call
                  </a>
                </div>
              </div>

              {/* Email Addresses */}
              <div className="space-y-3">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Email</p>
                {contact.emails.map((email, emailIndex) => (
                  <div key={emailIndex} className="group">
                    <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Mail className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <a
                          href={`mailto:${email}`}
                          className="text-sm font-medium text-gray-900 hover:text-purple-600 transition-colors break-all block"
                        >
                          {email}
                        </a>
                      </div>
                      <a
                        href={`mailto:${email}`}
                        className="flex-shrink-0 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 text-sm font-medium"
                        title="Send Email"
                      >
                        <Mail className="h-4 w-4" />
                        Email
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions Footer */}
      <div className="mt-8 p-6 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl border border-primary-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Need Help?</h3>
            <p className="text-sm text-gray-600">Click on phone numbers to call or email addresses to send an email</p>
          </div>
        </div>
      </div>
    </div>
  );
}


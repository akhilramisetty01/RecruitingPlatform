import { Megaphone, Calendar, Image, Target, ClipboardList, Star, ExternalLink } from 'lucide-react';

export default function MarketingCommunity() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Marketing & Community</h1>
        <p className="text-gray-600">Access marketing calendars, templates, campaigns, and community resources.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Marketing Calendar</h2>
          </div>
          <p className="text-gray-600 mb-4">View and manage marketing activities and campaigns.</p>
          <button className="btn-primary">View Calendar</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Megaphone className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">SoCi</h2>
          </div>
          <p className="text-gray-600 mb-4">Access SoCi marketing resources.</p>
          <button className="btn-primary">View SoCi</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Image className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Canva Templates</h2>
          </div>
          <p className="text-gray-600 mb-4">Access Canva design templates for marketing materials.</p>
          <button className="btn-primary">View Templates</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Target className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">IntelliKids Campaigns</h2>
          </div>
          <p className="text-gray-600 mb-4">View IntelliKids marketing campaigns.</p>
          <button className="btn-primary">View Campaigns</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <ClipboardList className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Event Checklists</h2>
          </div>
          <p className="text-gray-600 mb-4">Access checklists for event planning and execution.</p>
          <button className="btn-primary">View Checklists</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Star className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Enrollment Specials</h2>
          </div>
          <p className="text-gray-600 mb-4">View current enrollment specials and promotions.</p>
          <button className="btn-primary">View Specials</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <ExternalLink className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Review Links</h2>
          </div>
          <p className="text-gray-600 mb-4">Access links to review platforms and resources.</p>
          <button className="btn-primary">View Links</button>
        </div>
      </div>
    </div>
  );
}


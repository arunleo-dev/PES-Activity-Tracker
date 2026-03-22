import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  LayoutDashboard, PlusCircle, List, User, Briefcase, Wrench, 
  Layers, Type, AlertCircle, Calendar, CheckCircle2, ChevronRight 
} from 'lucide-react';

const API_BASE = 'http://localhost:5227/api'; // Updated to match backend launchSettings

type Activity = {
  id?: number;
  project: string;
  tool: string;
  user: string;
  taskType: string;
  taskComplexity: string;
  taskTitle: string;
  taskDescription: string;
  startDate: string;
  endDate?: string;
  status: string;
};

type Stats = {
  employeeOccupancy: { user: string; count: number }[];
  toolWise: { tool: string; count: number }[];
  taskTypeDistribution: { type: string; count: number; percentage: number }[];
};

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function App() {
  const [activeTab, setActiveTab] = useState<'log' | 'dashboard' | 'list'>('log');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Activity>({
    project: '',
    tool: '',
    user: '',
    taskType: 'Development',
    taskComplexity: 'Medium',
    taskTitle: '',
    taskDescription: '',
    startDate: new Date().toISOString().split('T')[0],
    status: 'Pending'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [listRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/activities`),
        axios.get(`${API_BASE}/activities/stats`)
      ]);
      setActivities(listRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/activities`, formData);
      setFormData({
        ...formData,
        taskTitle: '',
        taskDescription: '',
        startDate: new Date().toISOString().split('T')[0]
      });
      fetchData();
      alert('Activity logged successfully!');
    } catch (err) {
      console.error('Error logging activity:', err);
      alert('Failed to log activity. Check connection.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-indigo-900 text-white p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">PES Tracker</h1>
        </div>
        
        <nav className="space-y-2">
          <button 
            onClick={() => setActiveTab('log')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'log' ? 'bg-white/10 text-white shadow-lg shadow-black/20' : 'text-indigo-200 hover:bg-white/5'}`}
          >
            <PlusCircle className="w-5 h-5" />
            <span>Log Activity</span>
          </button>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-white/10 text-white shadow-lg shadow-black/20' : 'text-indigo-200 hover:bg-white/5'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('list')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'list' ? 'bg-white/10 text-white shadow-lg shadow-black/20' : 'text-indigo-200 hover:bg-white/5'}`}
          >
            <List className="w-5 h-5" />
            <span>View All</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h2>
            <p className="text-slate-500">Employee Activity Management System</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-semibold text-slate-700">Office Admin</p>
              <p className="text-xs text-slate-400">Activity Manager</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border-2 border-white shadow-sm">
              OA
            </div>
          </div>
        </header>

        {activeTab === 'log' && (
          <div className="max-w-4xl bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 md:p-10 border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" /> Project
                </label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                  placeholder="e.g., Project Alpha"
                  value={formData.project}
                  onChange={e => setFormData({...formData, project: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                  <Wrench className="w-4 h-4" /> Tool
                </label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                  placeholder="e.g., VS Code"
                  value={formData.tool}
                  onChange={e => setFormData({...formData, tool: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                  <User className="w-4 h-4" /> Employee
                </label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                  placeholder="Employee Name"
                  value={formData.user}
                  onChange={e => setFormData({...formData, user: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                  <Layers className="w-4 h-4" /> Task Type
                </label>
                <select 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  value={formData.taskType}
                  onChange={e => setFormData({...formData, taskType: e.target.value})}
                >
                  <option>Development</option>
                  <option>Testing</option>
                  <option>Documentation</option>
                  <option>Meeting</option>
                  <option>Design</option>
                  <option>Support</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Complexity
                </label>
                <select 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  value={formData.taskComplexity}
                  onChange={e => setFormData({...formData, taskComplexity: e.target.value})}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Start Date
                </label>
                <input 
                  type="date"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  value={formData.startDate}
                  onChange={e => setFormData({...formData, startDate: e.target.value})}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
                  <Type className="w-4 h-4" /> Task Title
                </label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                  placeholder="Brief summary of the task"
                  value={formData.taskTitle}
                  onChange={e => setFormData({...formData, taskTitle: e.target.value})}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-600">Description</label>
                <textarea 
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                  placeholder="Detailed task description..."
                  value={formData.taskDescription}
                  onChange={e => setFormData({...formData, taskDescription: e.target.value})}
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                <button 
                  type="button"
                  onClick={() => setFormData({
                    project: '', tool: '', user: '', taskType: 'Development', 
                    taskComplexity: 'Medium', taskTitle: '', taskDescription: '', 
                    startDate: new Date().toISOString().split('T')[0], status: 'Pending'
                  })}
                  className="px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Clear Form
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="px-10 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-slate-800 transition-all shadow-lg shadow-indigo-200 active:scale-95 disabled:opacity-50"
                >
                  {loading ? 'Logging...' : 'Log Activity'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'dashboard' && stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Employee Occupancy */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
              <h3 className="text-lg font-bold mb-6 text-slate-700">Employee Occupancy (Tasks per User)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.employeeOccupancy}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="user" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    />
                    <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tool Wise Tasks */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
              <h3 className="text-lg font-bold mb-6 text-slate-700">Tool Wise Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.toolWise} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="tool" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    />
                    <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Task Type Percentage */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 lg:col-span-2">
              <h3 className="text-lg font-bold mb-6 text-slate-700">Task Type Distribution (%)</h3>
              <div className="h-80 flex flex-col md:flex-row items-center">
                <div className="w-full md:w-2/3 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.taskTypeDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="percentage"
                        nameKey="type"
                      >
                        {stats.taskTypeDistribution.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                        formatter={(value: number) => `${value.toFixed(1)}%`}
                      />
                      <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-4 w-full md:w-1/3 p-4">
                  {stats.taskTypeDistribution.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{item.type}</p>
                      <p className="text-2xl font-bold text-slate-800">{item.count}</p>
                      <p className="text-xs text-indigo-500 font-medium">{item.percentage.toFixed(1)}%</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Title</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Employee</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Project</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activities.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">{item.taskTitle}</p>
                        <p className="text-xs text-slate-400">{item.taskType} • {item.taskComplexity}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{item.user}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{item.project}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          item.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          <CheckCircle2 className="w-3 h-3" />
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-indigo-600 hover:text-indigo-900 font-medium text-sm flex items-center justify-end gap-1 ml-auto">
                          Details <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {activities.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">
                        No activities found. Start by logging a new activity.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { callAIAgent } from '@/utils/aiAgent'
import {
  Menu, X, Settings, Users, Calendar, BarChart3, RefreshCw, Clock, AlertCircle, CheckCircle, User,
  Plus, Trash2, Edit2, Eye, Filter, Search, ChevronDown, LogOut, Bell, Home
} from 'lucide-react'

// Agent IDs from PRD
const AGENTS = {
  DATA_SYNC: '6925dbde7c7d73f7cbe8599a',
  ENGAGEMENT: '6925dc1123b88b3851040c71',
  PROFILE: '6925dc2bc69ec8d9a0785b5b'
}

// Types
interface Employee {
  id: string
  name: string
  email: string
  phone: string
  designation: string
  department: string
  joiningDate: string
  employmentType: string
  manager: string
  location: string
  status: 'Active' | 'Pending' | 'Onboarded'
  profilePhoto?: string
}

interface Asset {
  id: string
  type: string
  model: string
  serialNumber: string
  assignmentDate: string
  condition: string
  returnDate?: string
}

interface Feedback {
  id: string
  surveyType: string
  submissionDate: string
  score: number
  sentiment: string
  feedback: string
  status: string
}

interface CadenceRule {
  id: string
  daysOffset: number
  templateId: string
  templateSubject: string
  templateBody: string
  type: 'before' | 'after'
}

interface EmployeeProfile {
  personalDetails: Employee
  assets: Asset[]
  onboarding: {
    completionPercentage: number
    completedSteps: string[]
    pendingTasks: string[]
    startDate: string
    expectedEndDate: string
    manager: string
  }
  feedback: Feedback[]
  remarks: { text: string; addedBy: string; date: string }[]
}

// Mock Data
const mockEmployees: Employee[] = [
  {
    id: 'EMP001',
    name: 'John Doe',
    email: 'john.doe@company.com',
    phone: '+1-555-0123',
    designation: 'Software Engineer',
    department: 'Engineering',
    joiningDate: '2024-01-15',
    employmentType: 'Full-time',
    manager: 'Jane Smith',
    location: 'San Francisco, CA',
    status: 'Onboarded'
  },
  {
    id: 'EMP002',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    phone: '+1-555-0124',
    designation: 'Product Manager',
    department: 'Product',
    joiningDate: '2024-02-01',
    employmentType: 'Full-time',
    manager: 'Mike Wilson',
    location: 'New York, NY',
    status: 'Pending'
  },
  {
    id: 'EMP003',
    name: 'Michael Chen',
    email: 'michael.chen@company.com',
    phone: '+1-555-0125',
    designation: 'Data Scientist',
    department: 'Analytics',
    joiningDate: '2024-01-20',
    employmentType: 'Full-time',
    manager: 'Jane Smith',
    location: 'San Francisco, CA',
    status: 'Onboarded'
  }
]

const mockAssets: Asset[] = [
  {
    id: 'ASS001',
    type: 'Laptop',
    model: 'MacBook Pro 16',
    serialNumber: 'ABC123456',
    assignmentDate: '2024-01-10',
    condition: 'Good',
    returnDate: undefined
  },
  {
    id: 'ASS002',
    type: 'Phone',
    model: 'iPhone 15 Pro',
    serialNumber: 'ABC123457',
    assignmentDate: '2024-01-10',
    condition: 'Good',
    returnDate: undefined
  }
]

const mockFeedback: Feedback[] = [
  {
    id: 'FB001',
    surveyType: 'Day 1 Pulse',
    submissionDate: '2024-01-16',
    score: 4.5,
    sentiment: 'positive',
    feedback: 'Great first day experience',
    status: 'completed'
  }
]

// Header Component
function Header({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="p-2 hover:bg-gray-100 rounded-lg">
          <Menu className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Keka Engagement Hub</h1>
      </div>
      <div className="flex items-center gap-4">
        <Bell className="w-5 h-5 text-gray-600 cursor-pointer hover:text-gray-900" />
        <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-medium text-gray-700">HR Admin</span>
        </div>
      </div>
    </div>
  )
}

// Sidebar Navigation
function Sidebar({ isOpen, onClose, activeTab, onTabChange }: any) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'profiles', label: 'Employee Profiles', icon: Users },
    { id: 'cadences', label: 'Cadence Settings', icon: Calendar },
    { id: 'sync', label: 'Sync Status', icon: RefreshCw },
  ]

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={onClose}
        />
      )}
      <div
        className={`fixed md:relative left-0 top-0 h-full w-64 bg-gray-900 text-white transform transition-transform duration-300 z-40 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6">
          <h2 className="text-lg font-bold mb-8">Navigation</h2>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id)
                    onClose()
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
          <div className="mt-8 pt-8 border-t border-gray-700">
            <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-gray-800 rounded-lg transition">
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// Dashboard Screen
function Dashboard({ onSync, syncLoading, lastSyncTime }: any) {
  const [metrics, setMetrics] = useState({
    totalEmployees: 3,
    activeOnboardings: 1,
    assetsPending: 2,
    recentFeedback: 1
  })

  const [activity, setActivity] = useState([
    { id: 1, type: 'sync', message: 'Data sync completed successfully', timestamp: '2 hours ago' },
    { id: 2, type: 'email', message: 'Welcome email sent to 5 new hires', timestamp: '4 hours ago' },
    { id: 3, type: 'feedback', message: 'Day 1 feedback received from John Doe', timestamp: '6 hours ago' }
  ])

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Total Employees</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">{metrics.totalEmployees}</p>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Active Onboardings</p>
                <p className="text-3xl font-bold text-green-900 mt-2">{metrics.activeOnboardings}</p>
              </div>
              <Calendar className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-yellow-600 font-medium">Assets Pending</p>
                <p className="text-3xl font-bold text-yellow-900 mt-2">{metrics.assetsPending}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Recent Feedback</p>
                <p className="text-3xl font-bold text-purple-900 mt-2">{metrics.recentFeedback}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sync Status Card */}
      <Card>
        <CardHeader className="border-b border-gray-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Sync Status</CardTitle>
            <Button
              onClick={onSync}
              disabled={syncLoading}
              size="sm"
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${syncLoading ? 'animate-spin' : ''}`} />
              {syncLoading ? 'Syncing...' : 'Sync Now'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">Connected to Keka HRMS</p>
                <p className="text-sm text-gray-500">API connection active</p>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              Last sync: {lastSyncTime || 'Just now'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activity.map((item) => (
              <div key={item.id} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  item.type === 'sync' ? 'bg-blue-500' :
                  item.type === 'email' ? 'bg-green-500' :
                  'bg-purple-500'
                }`}></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{item.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{item.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Employee Profiles Screen
function EmployeeProfiles() {
  const [employees, setEmployees] = useState(mockEmployees)
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDept, setFilterDept] = useState('all')
  const [profileLoading, setProfileLoading] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState<EmployeeProfile | null>(null)
  const [showRemarksDialog, setShowRemarksDialog] = useState(false)
  const [newRemark, setNewRemark] = useState('')

  const filtered = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || emp.status === filterStatus
    const matchesDept = filterDept === 'all' || emp.department === filterDept

    return matchesSearch && matchesStatus && matchesDept
  })

  const handleViewProfile = async (empId: string) => {
    setSelectedEmployee(empId)
    setProfileLoading(true)

    // Simulate profile loading
    setTimeout(() => {
      const emp = employees.find(e => e.id === empId)
      if (emp) {
        setSelectedProfile({
          personalDetails: emp,
          assets: mockAssets,
          onboarding: {
            completionPercentage: 75,
            completedSteps: ['Account Setup', 'IT Onboarding', 'HR Orientation'],
            pendingTasks: ['Department Orientation', 'Team Meetings'],
            startDate: emp.joiningDate,
            expectedEndDate: '2024-02-15',
            manager: emp.manager
          },
          feedback: mockFeedback,
          remarks: [
            { text: 'Excellent technical skills', addedBy: 'Manager', date: '2024-01-20' }
          ]
        })
      }
      setProfileLoading(false)
    }, 500)
  }

  const depts = [...new Set(employees.map(e => e.department))]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employee List */}
        <div className="lg:col-span-1">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle className="text-lg">Employees</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden flex flex-col">
              <div className="space-y-4 flex-1 overflow-y-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Status</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Onboarded">Onboarded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Department</Label>
                  <Select value={filterDept} onValueChange={setFilterDept}>
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {depts.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t pt-4">
                {filtered.map(emp => (
                  <button
                    key={emp.id}
                    onClick={() => handleViewProfile(emp.id)}
                    className={`w-full text-left p-3 rounded-lg transition ${
                      selectedEmployee === emp.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <p className="font-medium text-sm text-gray-900">{emp.name}</p>
                    <p className="text-xs text-gray-500">{emp.designation}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="text-xs" variant={
                        emp.status === 'Onboarded' ? 'default' :
                        emp.status === 'Pending' ? 'secondary' :
                        'outline'
                      }>
                        {emp.status}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2">
          {selectedProfile ? (
            <Card className="h-full">
              <CardHeader className="border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl">{selectedProfile.personalDetails.name}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">{selectedProfile.personalDetails.designation}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{selectedProfile.personalDetails.status}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {profileLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                  </div>
                ) : (
                  <Tabs defaultValue="details" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="details">Details</TabsTrigger>
                      <TabsTrigger value="assets">Assets</TabsTrigger>
                      <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
                      <TabsTrigger value="feedback">Feedback</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details" className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Email</p>
                          <p className="text-sm text-gray-900">{selectedProfile.personalDetails.email}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Phone</p>
                          <p className="text-sm text-gray-900">{selectedProfile.personalDetails.phone}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Department</p>
                          <p className="text-sm text-gray-900">{selectedProfile.personalDetails.department}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Manager</p>
                          <p className="text-sm text-gray-900">{selectedProfile.personalDetails.manager}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Joining Date</p>
                          <p className="text-sm text-gray-900">{selectedProfile.personalDetails.joiningDate}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Location</p>
                          <p className="text-sm text-gray-900">{selectedProfile.personalDetails.location}</p>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="assets" className="space-y-4 mt-4">
                      {selectedProfile.assets.length > 0 ? (
                        <div className="space-y-3">
                          {selectedProfile.assets.map(asset => (
                            <div key={asset.id} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p className="font-medium text-sm text-gray-900">{asset.type}</p>
                                  <p className="text-xs text-gray-500">{asset.model}</p>
                                </div>
                                <Badge variant="outline" className="text-xs">{asset.condition}</Badge>
                              </div>
                              <p className="text-xs text-gray-500 mt-2">Serial: {asset.serialNumber}</p>
                              <p className="text-xs text-gray-500">Assigned: {asset.assignmentDate}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No assets assigned</p>
                      )}
                    </TabsContent>

                    <TabsContent value="onboarding" className="space-y-4 mt-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900 mb-2">Completion Progress</p>
                        <Progress value={selectedProfile.onboarding.completionPercentage} className="h-2" />
                        <p className="text-xs text-gray-500 mt-1">{selectedProfile.onboarding.completionPercentage}% complete</p>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-2">Completed Steps</p>
                          <div className="space-y-1">
                            {selectedProfile.onboarding.completedSteps.map((step, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-sm">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span className="text-gray-700">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-2">Pending Tasks</p>
                          <div className="space-y-1">
                            {selectedProfile.onboarding.pendingTasks.map((task, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-sm">
                                <AlertCircle className="w-4 h-4 text-yellow-500" />
                                <span className="text-gray-700">{task}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="feedback" className="space-y-4 mt-4">
                      {selectedProfile.feedback.length > 0 ? (
                        <div className="space-y-3">
                          {selectedProfile.feedback.map(fb => (
                            <div key={fb.id} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p className="font-medium text-sm text-gray-900">{fb.surveyType}</p>
                                  <p className="text-xs text-gray-500">{fb.submissionDate}</p>
                                </div>
                                <Badge variant={fb.sentiment === 'positive' ? 'default' : 'secondary'} className="text-xs">
                                  {fb.score.toFixed(1)}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-700 mt-2">{fb.feedback}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No feedback submitted yet</p>
                      )}
                    </TabsContent>
                  </Tabs>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <div className="text-center">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Select an employee to view details</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// Cadence Settings Screen
function CadenceSettings() {
  const [cadences, setCadences] = useState<CadenceRule[]>([
    {
      id: '1',
      daysOffset: -7,
      templateId: 'welcome_7days',
      templateSubject: 'Welcome to the team!',
      templateBody: 'We are excited to have you joining us in 7 days...',
      type: 'before'
    },
    {
      id: '2',
      daysOffset: -3,
      templateId: 'welcome_3days',
      templateSubject: 'Final preparations',
      templateBody: 'Just 3 days until your first day...',
      type: 'before'
    }
  ])

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    daysOffset: 0,
    type: 'before' as const,
    templateSubject: '',
    templateBody: ''
  })

  const handleAddCadence = () => {
    if (editingId) {
      setCadences(cadences.map(c =>
        c.id === editingId
          ? { ...c, daysOffset: formData.daysOffset, type: formData.type, templateSubject: formData.templateSubject, templateBody: formData.templateBody }
          : c
      ))
      setEditingId(null)
    } else {
      setCadences([...cadences, {
        id: Date.now().toString(),
        daysOffset: formData.daysOffset,
        templateId: `template_${Date.now()}`,
        templateSubject: formData.templateSubject,
        templateBody: formData.templateBody,
        type: formData.type
      }])
    }
    setFormData({ daysOffset: 0, type: 'before', templateSubject: '', templateBody: '' })
    setShowAddDialog(false)
  }

  const handleDeleteCadence = (id: string) => {
    setCadences(cadences.filter(c => c.id !== id))
  }

  const handleEditCadence = (cadence: CadenceRule) => {
    setFormData({
      daysOffset: Math.abs(cadence.daysOffset),
      type: cadence.type,
      templateSubject: cadence.templateSubject,
      templateBody: cadence.templateBody
    })
    setEditingId(cadence.id)
    setShowAddDialog(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Engagement Cadences</h2>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Cadence
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Cadence' : 'New Cadence Rule'}</DialogTitle>
              <DialogDescription>
                Configure when to send automated engagement messages
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Timing Type</Label>
                <div className="flex gap-2">
                  <Button
                    variant={formData.type === 'before' ? 'default' : 'outline'}
                    onClick={() => setFormData({ ...formData, type: 'before' })}
                    className="flex-1"
                  >
                    Before Joining
                  </Button>
                  <Button
                    variant={formData.type === 'after' ? 'default' : 'outline'}
                    onClick={() => setFormData({ ...formData, type: 'after' })}
                    className="flex-1"
                  >
                    After Joining
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="days">Days Offset</Label>
                <Input
                  id="days"
                  type="number"
                  value={formData.daysOffset}
                  onChange={(e) => setFormData({ ...formData, daysOffset: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Email Subject</Label>
                <Input
                  id="subject"
                  value={formData.templateSubject}
                  onChange={(e) => setFormData({ ...formData, templateSubject: e.target.value })}
                  placeholder="Welcome to the team!"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="body">Email Body</Label>
                <Textarea
                  id="body"
                  value={formData.templateBody}
                  onChange={(e) => setFormData({ ...formData, templateBody: e.target.value })}
                  placeholder="Email content..."
                  rows={5}
                />
              </div>

              <Button onClick={handleAddCadence} className="w-full">
                {editingId ? 'Update' : 'Create'} Cadence
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {cadences.map(cadence => (
          <Card key={cadence.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={cadence.type === 'before' ? 'default' : 'secondary'}>
                      {cadence.type === 'before' ? `${cadence.daysOffset} days before` : `${cadence.daysOffset} days after`}
                    </Badge>
                  </div>
                  <p className="font-medium text-gray-900">{cadence.templateSubject}</p>
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">{cadence.templateBody}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEditCadence(cadence)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <Edit2 className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => handleDeleteCadence(cadence.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// Sync Status Screen
function SyncStatus() {
  const [syncHistory, setSyncHistory] = useState([
    { id: 1, timestamp: '2024-01-20 14:30', status: 'success', records: 245, message: 'All systems synced successfully' },
    { id: 2, timestamp: '2024-01-20 13:30', status: 'success', records: 243, message: 'Routine sync completed' },
    { id: 3, timestamp: '2024-01-20 12:30', status: 'success', records: 241, message: 'Data updated from Keka' }
  ])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Sync History</h2>
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Records</TableHead>
                  <TableHead>Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {syncHistory.map(item => (
                  <TableRow key={item.id}>
                    <TableCell className="text-sm">{item.timestamp}</TableCell>
                    <TableCell>
                      <Badge variant={item.status === 'success' ? 'default' : 'destructive'}>
                        {item.status === 'success' ? 'Success' : 'Failed'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{item.records}</TableCell>
                    <TableCell className="text-sm text-gray-600">{item.message}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Main App Component
export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [syncLoading, setSyncLoading] = useState(false)
  const [lastSyncTime, setLastSyncTime] = useState('Just now')

  const handleSync = async () => {
    setSyncLoading(true)
    try {
      const response = await callAIAgent(
        JSON.stringify({
          api_key: 'keka_api_key_here',
          subdomain: 'company_subdomain',
          organization_id: 'org_12345',
          sync_frequency: 'hourly',
          data_types: ['employees', 'assets', 'onboarding_status', 'feedback'],
          last_sync_timestamp: new Date().toISOString()
        }),
        AGENTS.DATA_SYNC
      )

      if (response.success) {
        setLastSyncTime('Just now')
      }
    } catch (error) {
      console.error('Sync failed:', error)
    } finally {
      setSyncLoading(false)
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <main className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-7xl mx-auto">
            {activeTab === 'dashboard' && (
              <Dashboard
                onSync={handleSync}
                syncLoading={syncLoading}
                lastSyncTime={lastSyncTime}
              />
            )}
            {activeTab === 'profiles' && <EmployeeProfiles />}
            {activeTab === 'cadences' && <CadenceSettings />}
            {activeTab === 'sync' && <SyncStatus />}
          </div>
        </main>
      </div>
    </div>
  )
}

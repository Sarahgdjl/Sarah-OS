import { Home, Sparkles, GraduationCap, Briefcase, Route, CheckSquare,
  Repeat, Brain, BarChart3, Dumbbell, Palette, BookOpen, Settings } from 'lucide-react'

export const NAV = [
  { path: '/',          label: 'Home',       icon: Home },
  { path: '/tasks',     label: 'Tasks',      icon: CheckSquare },
  { path: '/habits',    label: 'Habits',     icon: Repeat },
  { path: '/academic',  label: 'Academic',   icon: GraduationCap },
  { path: '/career',    label: 'Career',     icon: Briefcase },
  { path: '/learning',  label: 'Learning',   icon: Route },
  { path: '/vision',    label: 'Vision',     icon: Sparkles },
  { path: '/growth',    label: 'Growth',     icon: Brain },
  { path: '/analytics', label: 'Analytics',  icon: BarChart3 },
  { path: '/health',    label: 'Health',     icon: Dumbbell },
  { path: '/hobbies',   label: 'Hobbies',    icon: Palette },
  { path: '/journal',   label: 'Journal',    icon: BookOpen },
  { path: '/settings',  label: 'Settings',   icon: Settings },
]